package com.staynest.pg.controller;

import com.staynest.pg.config.AuthService;
import com.staynest.pg.config.PasswordUtil;
import com.staynest.pg.config.PgCatalogService;
import com.staynest.pg.config.RealtimeEventService;
import com.staynest.pg.entity.*;
import com.staynest.pg.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class PgApiController {

    private final PgPropertyRepository propertyRepo;
    private final RoomRepository roomRepo;
    private final TenantRepository tenantRepo;
    private final RentPaymentRepository paymentRepo;
    private final BookingRequestRepository bookingRepo;
    private final ComplaintRepository complaintRepo;
    private final AppUserRepository userRepo;
    private final FoodMenuRepository menuRepo;
    private final RealtimeEventService realtimeEvents;
    private final PgCatalogService catalogService;
    private final AuthService authService;
    private final LeavingRequestRepository leavingRepo;

    public PgApiController(
            PgPropertyRepository propertyRepo,
            RoomRepository roomRepo,
            TenantRepository tenantRepo,
            RentPaymentRepository paymentRepo,
            BookingRequestRepository bookingRepo,
            ComplaintRepository complaintRepo,
            AppUserRepository userRepo,
            FoodMenuRepository menuRepo,
            RealtimeEventService realtimeEvents,
            PgCatalogService catalogService,
            AuthService authService,
            LeavingRequestRepository leavingRepo) {
        this.propertyRepo = propertyRepo;
        this.roomRepo = roomRepo;
        this.tenantRepo = tenantRepo;
        this.paymentRepo = paymentRepo;
        this.bookingRepo = bookingRepo;
        this.complaintRepo = complaintRepo;
        this.userRepo = userRepo;
        this.menuRepo = menuRepo;
        this.realtimeEvents = realtimeEvents;
        this.catalogService = catalogService;
        this.authService = authService;
        this.leavingRepo = leavingRepo;
    }

    private Optional<AppUser> currentUser(String authHeader) {
        return authService.resolveUserFromHeader(authHeader);
    }

    private boolean isAdmin(AppUser user) {
        return user != null && "ADMIN".equalsIgnoreCase(AuthService.normalizeRole(user.getRole()));
    }

    private boolean isOwner(AppUser user) {
        return user != null && "PG_OWNER".equalsIgnoreCase(AuthService.normalizeRole(user.getRole()));
    }

    private boolean canManageProperty(AppUser user, PgProperty property) {
        if (user == null || property == null)
            return false;
        if (isAdmin(user))
            return true;
        if (!isOwner(user))
            return false;
        return property.getOwnerId() == null || property.getOwnerId().isBlank()
                || user.getId().equals(property.getOwnerId());
    }

    // ---------- REAL-TIME SSE STREAM ----------
    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream() {
        return realtimeEvents.subscribe();
    }

    // ---------- HEALTH & BOOTSTRAP ----------
    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "service", "LivEasy PG API");
    }

    private List<PgProperty> sortPropertiesAlpha(List<PgProperty> list) {
        return list.stream()
                .sorted(Comparator.comparing(
                        p -> p.getName() == null ? "" : p.getName().trim(),
                        String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @GetMapping("/bootstrap")
    public Map<String, Object> bootstrap(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> userOpt = currentUser(authHeader);
        boolean admin = userOpt.map(this::isAdmin).orElse(false);
        boolean owner = userOpt.map(this::isOwner).orElse(false);

        List<PgProperty> allProps = sortPropertiesAlpha(propertyRepo.findAll());
        List<PgProperty> visibleProps;
        if (admin) {
            visibleProps = allProps;
        } else if (owner) {
            String ownerId = userOpt.get().getId();
            visibleProps = allProps.stream()
                    .filter(p -> ownerId.equals(p.getOwnerId()))
                    .toList();
        } else {
            // Public guests & standard users only see APPROVED listings
            visibleProps = allProps.stream()
                    .filter(p -> "APPROVED".equalsIgnoreCase(p.getApprovalStatus()))
                    .toList();
        }

        Set<String> ownerPropIds = owner
                ? visibleProps.stream().map(PgProperty::getId).collect(Collectors.toSet())
                : Collections.emptySet();

        List<Room> rooms = owner
                ? roomRepo.findAll().stream().filter(r -> ownerPropIds.contains(r.getPropertyId())).toList()
                : roomRepo.findAll();
        List<Tenant> tenants = admin ? List.of()
                : owner ? tenantRepo.findAll().stream().filter(t -> ownerPropIds.contains(t.getPropertyId())).toList()
                        : tenantRepo.findAll();
        Set<String> tenantIds = tenants.stream().map(Tenant::getId).collect(Collectors.toSet());
        List<RentPayment> payments = admin ? List.of()
                : owner ? paymentRepo.findAll().stream().filter(p -> tenantIds.contains(p.getTenantId())).toList()
                        : paymentRepo.findAll();
        List<BookingRequest> bookings = admin ? List.of()
                : owner ? bookingRepo.findAll().stream().filter(b -> ownerPropIds.contains(b.getPropertyId())).toList()
                        : bookingRepo.findAll();
        List<Complaint> complaints = admin ? List.of()
                : owner ? complaintRepo.findAll().stream().filter(c -> ownerPropIds.contains(c.getPropertyId()))
                        .toList()
                        : complaintRepo.findAll();
        List<LeavingRequest> leavingRequests = admin ? List.of()
                : owner ? leavingRepo.findAll().stream().filter(l -> ownerPropIds.contains(l.getPropertyId())).toList()
                        : leavingRepo.findAll();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("properties", visibleProps);
        res.put("rooms", rooms);
        res.put("tenants", tenants);
        res.put("payments", payments);
        res.put("bookings", bookings);
        res.put("complaints", complaints);
        res.put("leavingRequests", leavingRequests);
        res.put("foodMenu", menuRepo.findAllByOrderByDayOrderAsc());
        res.put("users", admin
                ? userRepo.findAll().stream()
                        .filter(u -> "PG_OWNER".equalsIgnoreCase(AuthService.normalizeRole(u.getRole())))
                        .toList()
                : List.of());
        return res;
    }

    @GetMapping("/owner/pgs")
    public ResponseEntity<?> getOwnerPgs(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || !isOwner(caller.get())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Owner access required."));
        }
        String ownerId = caller.get().getId();
        return ResponseEntity.ok(sortPropertiesAlpha(
                propertyRepo.findAll().stream()
                        .filter(p -> ownerId.equals(p.getOwnerId()))
                        .toList()));
    }

    private String buildRoleUniqueId(String role, String phone) {
        String digits = phone == null ? "" : phone.replaceAll("\\D", "");
        if (digits.length() < 4) {
            return null;
        }
        String last4 = digits.substring(digits.length() - 4);
        String prefix = switch (role) {
            case "ADMIN" -> "ADM-";
            case "PG_OWNER" -> "OWN-";
            default -> "USR-";
        };
        return prefix + last4;
    }

    // ---------- AUTH & PROFILES ----------
    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String name = body.getOrDefault("name", "").trim();
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String phone = body.getOrDefault("phone", "").trim();
        String password = body.getOrDefault("password", "");
        String confirmPassword = body.getOrDefault("confirmPassword", password);
        String role = AuthService.normalizeRole(body.getOrDefault("role", "USER"));

        if (name.isEmpty() || email.isEmpty() || phone.isEmpty() || password.length() < 4) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Full name, email, mobile number, and password (min 4 chars) are required."));
        }
        if (!password.equals(confirmPassword)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Password and Confirm Password do not match."));
        }
        String uniqueId = buildRoleUniqueId(role, phone);
        if (uniqueId == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please enter a valid mobile number (at least 4 digits)."));
        }
        if (userRepo.findByEmailIgnoreCase(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An account with this email already exists."));
        }
        if (userRepo.findByAdminUniqueIdIgnoreCase(uniqueId).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Account ID " + uniqueId
                            + " already exists for this role. Please use a different mobile number."));
        }

        String linkedTenantId = "USER".equals(role)
                ? tenantRepo.findByStatus("Active").stream()
                        .filter(t -> t.getEmail() != null && t.getEmail().equalsIgnoreCase(email))
                        .map(Tenant::getId)
                        .findFirst()
                        .orElse(null)
                : null;

        AppUser user = new AppUser(
                "u-" + System.currentTimeMillis(),
                name,
                email,
                phone,
                PasswordUtil.hash(password),
                role,
                linkedTenantId,
                LocalDate.now().toString());
        user.setActive(true);
        user.setAdminUniqueId(uniqueId);
        AppUser saved = userRepo.save(user);
        realtimeEvents.broadcast("user_registered", name + " registered (" + uniqueId + ")");
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "success", true,
                        "message", "Registration successful",
                        "uniqueId", uniqueId,
                        "role", role,
                        "user", saved));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String identifier = body.getOrDefault("uniqueId",
                body.getOrDefault("adminUniqueId",
                        body.getOrDefault("email", "")))
                .trim();
        String password = body.getOrDefault("password", "");

        if (identifier.isEmpty() || password.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Unique ID and password are required."));
        }

        Optional<AppUser> userOpt = userRepo.findByAdminUniqueIdIgnoreCase(identifier);
        if (userOpt.isEmpty() && identifier.contains("@")) {
            userOpt = userRepo.findByEmailIgnoreCase(identifier.toLowerCase());
        }
        if (userOpt.isEmpty() || !PasswordUtil.matches(password, userOpt.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid Unique ID or password."));
        }
        AppUser user = userOpt.get();
        if (!user.isActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Your account has been deactivated by the Admin."));
        }
        String normalized = AuthService.normalizeRole(user.getRole());
        if (!normalized.equals(user.getRole())) {
            user.setRole(normalized);
            userRepo.save(user);
        }
        String token = authService.createSession(user);
        return ResponseEntity.ok(Map.of("token", token, "user", user));
    }

    @PostMapping("/auth/logout")
    public Map<String, Object> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        authService.revokeToken(authHeader);
        return Map.of("ok", true);
    }

    private String generateUniqueAdminId() {
        String candidate;
        do {
            int num = 100000 + new java.util.Random().nextInt(900000);
            candidate = "ADM-" + num;
        } while (userRepo.findByAdminUniqueIdIgnoreCase(candidate).isPresent());
        return candidate;
    }

    @PostMapping("/auth/admin/register")
    public ResponseEntity<?> adminRegister(@RequestBody Map<String, String> body) {
        String name = body.getOrDefault("name", "").trim();
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String phone = body.getOrDefault("phone", "").trim();
        String password = body.getOrDefault("password", "");

        if (name.isEmpty() || email.isEmpty() || password.length() < 4) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Name, email, and password (min 4 chars) are required."));
        }
        if (userRepo.findByEmailIgnoreCase(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An account with this email already exists."));
        }

        String uniqueAdminId = generateUniqueAdminId();
        AppUser admin = new AppUser(
                "u-adm-" + System.currentTimeMillis(),
                name,
                email,
                phone,
                PasswordUtil.hash(password),
                "ADMIN",
                null,
                LocalDate.now().toString());
        admin.setActive(true);
        admin.setAdminUniqueId(uniqueAdminId);
        AppUser saved = userRepo.save(admin);
        String token = authService.createSession(saved);
        realtimeEvents.broadcast("admin_registered", "New Admin registered (" + uniqueAdminId + ")");
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("token", token, "user", saved, "adminUniqueId", uniqueAdminId));
    }

    @PostMapping("/auth/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> body) {
        String adminUniqueId = body.getOrDefault("adminUniqueId", "").trim().toUpperCase();
        String password = body.getOrDefault("password", "");

        if (adminUniqueId.isEmpty() || password.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Unique Admin ID and password are required."));
        }

        Optional<AppUser> userOpt = userRepo.findByAdminUniqueIdIgnoreCase(adminUniqueId);
        if (userOpt.isEmpty()
                || !"ADMIN".equalsIgnoreCase(userOpt.get().getRole())
                || !PasswordUtil.matches(password, userOpt.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid Unique Admin ID or password."));
        }
        AppUser admin = userOpt.get();
        if (!admin.isActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "This Admin account is deactivated."));
        }
        String token = authService.createSession(admin);
        return ResponseEntity.ok(Map.of("token", token, "user", admin));
    }

    // ---------- ADMIN MANAGEMENT (PG Owners & Listings ONLY) ----------
    @GetMapping("/admin/users")
    public ResponseEntity<?> adminListUsers(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || !isAdmin(caller.get())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required."));
        }
        List<AppUser> owners = userRepo.findAll().stream()
                .filter(u -> "PG_OWNER".equalsIgnoreCase(AuthService.normalizeRole(u.getRole())))
                .toList();
        return ResponseEntity.ok(owners);
    }

    @PatchMapping("/admin/users/{id}/toggle-active")
    @Transactional
    public ResponseEntity<?> adminToggleUserActive(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || !isAdmin(caller.get())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required."));
        }
        return userRepo.findById(id)
                .map(u -> {
                    if (!"PG_OWNER".equalsIgnoreCase(AuthService.normalizeRole(u.getRole()))) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("message", "Admin can only manage PG Owner accounts."));
                    }
                    u.setActive(!u.isActive());
                    AppUser saved = userRepo.save(u);
                    if (!saved.isActive()) {
                        authService.revokeUserSessions(saved.getId());
                    }
                    realtimeEvents.broadcast("user_status_changed",
                            saved.getName() + (saved.isActive() ? " activated" : " deactivated"));
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/admin/properties")
    public ResponseEntity<?> adminFilterProperties(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String type,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || !isAdmin(caller.get())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required."));
        }

        Map<String, Boolean> ownerActiveMap = new HashMap<>();
        for (AppUser u : userRepo.findAll()) {
            ownerActiveMap.put(u.getId(), u.isActive());
        }

        String normStatus = status == null ? "" : status.trim().toUpperCase();
        String normLoc = location == null ? "" : location.trim().toLowerCase();
        String normType = type == null ? "" : type.trim().toLowerCase();

        List<PgProperty> filtered = propertyRepo.findAll().stream()
                .filter(p -> {
                    if (normStatus.isEmpty() || "ALL".equals(normStatus))
                        return true;
                    String approval = p.getApprovalStatus() == null ? "APPROVED" : p.getApprovalStatus().toUpperCase();
                    boolean ownerActive = p.getOwnerId() == null || ownerActiveMap.getOrDefault(p.getOwnerId(), true);
                    return switch (normStatus) {
                        case "PENDING" -> "PENDING".equals(approval);
                        case "APPROVED" -> "APPROVED".equals(approval);
                        case "REJECTED" -> "REJECTED".equals(approval);
                        case "ACTIVE" -> "APPROVED".equals(approval) && ownerActive;
                        case "INACTIVE" -> !"APPROVED".equals(approval) || !ownerActive;
                        default -> true;
                    };
                })
                .filter(p -> {
                    if (normLoc.isEmpty() || "all".equals(normLoc))
                        return true;
                    String city = p.getCity() == null ? "" : p.getCity().toLowerCase();
                    String area = p.getArea() == null ? "" : p.getArea().toLowerCase();
                    String addr = p.getAddress() == null ? "" : p.getAddress().toLowerCase();
                    return city.contains(normLoc) || area.contains(normLoc) || addr.contains(normLoc);
                })
                .filter(p -> {
                    if (normType.isEmpty() || "all".equals(normType) || "all types".equals(normType))
                        return true;
                    String g = p.getGender() == null ? "" : p.getGender().toLowerCase();
                    if (normType.contains("boy"))
                        return g.contains("boy");
                    if (normType.contains("girl"))
                        return g.contains("girl");
                    if (normType.contains("co") || normType.contains("unisex")) {
                        return g.contains("co") || g.contains("unisex");
                    }
                    return g.equals(normType);
                })
                .toList();

        return ResponseEntity.ok(sortPropertiesAlpha(filtered));
    }

    @GetMapping("/admin/properties/{id}/details")
    public ResponseEntity<?> adminGetPropertyDetails(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || !isAdmin(caller.get())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required."));
        }
        Optional<PgProperty> propOpt = propertyRepo.findById(id);
        if (propOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "PG property not found."));
        }
        PgProperty property = propOpt.get();
        List<Room> pgRooms = roomRepo.findByPropertyId(id);
        List<Tenant> activeTenants = tenantRepo.findByStatus("Active").stream()
                .filter(t -> id.equals(t.getPropertyId()))
                .toList();

        int totalBeds = pgRooms.stream().mapToInt(Room::getTotalBeds).sum();
        int occupiedBeds = activeTenants.size();
        int availableBeds = Math.max(0, totalBeds - occupiedBeds);
        int availableRooms = (int) pgRooms.stream()
                .filter(r -> activeTenants.stream().filter(t -> r.getId().equals(t.getRoomId())).count() < r
                        .getTotalBeds())
                .count();
        int minRent = pgRooms.stream().mapToInt(Room::getRent).min().orElse(0);
        int maxRent = pgRooms.stream().mapToInt(Room::getRent).max().orElse(0);
        List<String> sharingTypes = pgRooms.stream().map(Room::getSharing).distinct().toList();
        boolean foodAvailable = property.getAmenities().stream()
                .anyMatch(a -> a.toLowerCase().contains("food"));

        // Resolve associated PG Owner
        AppUser owner = null;
        if (property.getOwnerId() != null && !property.getOwnerId().isBlank()) {
            owner = userRepo.findById(property.getOwnerId()).orElse(null);
        }
        if (owner == null && property.getOwnerName() != null) {
            owner = userRepo.findAll().stream()
                    .filter(u -> "PG_OWNER".equalsIgnoreCase(AuthService.normalizeRole(u.getRole()))
                            && u.getName() != null
                            && u.getName().equalsIgnoreCase(property.getOwnerName().trim()))
                    .findFirst()
                    .orElse(null);
        }

        final String resolvedOwnerId = owner != null ? owner.getId() : property.getOwnerId();
        final String resolvedOwnerName = property.getOwnerName();
        List<PgProperty> allOwnerProps = sortPropertiesAlpha(
                propertyRepo.findAll().stream()
                        .filter(p -> (resolvedOwnerId != null && resolvedOwnerId.equals(p.getOwnerId()))
                                || (resolvedOwnerName != null && p.getOwnerName() != null
                                        && p.getOwnerName().equalsIgnoreCase(resolvedOwnerName)))
                        .toList());
        List<PgProperty> otherProperties = allOwnerProps.stream()
                .filter(p -> !id.equals(p.getId()))
                .toList();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalRooms", pgRooms.size());
        summary.put("availableRooms", availableRooms);
        summary.put("totalBeds", totalBeds);
        summary.put("occupiedBeds", occupiedBeds);
        summary.put("availableBeds", availableBeds);
        summary.put("minRent", minRent);
        summary.put("maxRent", maxRent);
        summary.put("sharingTypes", sharingTypes);
        summary.put("foodAvailable", foodAvailable);

        Map<String, Object> ownerInfo = new LinkedHashMap<>();
        ownerInfo.put("id", owner != null ? owner.getId() : null);
        ownerInfo.put("name", owner != null ? owner.getName() : property.getOwnerName());
        ownerInfo.put("email", owner != null ? owner.getEmail() : null);
        ownerInfo.put("phone", owner != null && owner.getPhone() != null && !owner.getPhone().isBlank()
                ? owner.getPhone()
                : property.getOwnerPhone());
        ownerInfo.put("active", owner == null || owner.isActive());
        ownerInfo.put("createdAt", owner != null ? owner.getCreatedAt() : null);
        ownerInfo.put("totalProperties", allOwnerProps.size());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("property", property);
        res.put("rooms", pgRooms);
        res.put("summary", summary);
        res.put("owner", ownerInfo);
        res.put("otherProperties", otherProperties);
        return ResponseEntity.ok(res);
    }

    @PatchMapping("/admin/properties/{id}/approval")
    public ResponseEntity<?> adminSetPropertyApproval(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || !isAdmin(caller.get())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required."));
        }
        String status = body.getOrDefault("status", "APPROVED").trim().toUpperCase();
        if (!Set.of("APPROVED", "PENDING", "REJECTED").contains(status)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid approval status."));
        }
        return propertyRepo.findById(id)
                .map(p -> {
                    p.setApprovalStatus(status);
                    PgProperty saved = propertyRepo.save(p);
                    realtimeEvents.broadcast("property_approval", saved.getName() + " marked " + status);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/auth/users/{id}")
    public ResponseEntity<?> getUser(@PathVariable String id) {
        return userRepo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/auth/users/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable String id, @RequestBody Map<String, String> body) {
        return userRepo.findById(id)
                .map(u -> {
                    if (body.get("name") != null && !body.get("name").isBlank()) {
                        u.setName(body.get("name").trim());
                    }
                    if (body.get("phone") != null) {
                        u.setPhone(body.get("phone").trim());
                    }
                    if (body.get("role") != null) {
                        String nextRole = body.get("role").trim().toUpperCase();
                        if ("OWNER".equals(nextRole) || "USER".equals(nextRole)) {
                            u.setRole(nextRole);
                        }
                    }
                    AppUser saved = userRepo.save(u);
                    realtimeEvents.broadcast("user_updated", "Profile updated");
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ---------- PROPERTIES ----------
    @GetMapping("/properties")
    public List<PgProperty> getProperties() {
        return sortPropertiesAlpha(propertyRepo.findAll());
    }

    @PostMapping("/properties/load-catalog")
    public Map<String, Object> loadCatalog50() {
        return catalogService.loadCatalogIfMissing();
    }

    @PostMapping("/properties")
    public ResponseEntity<?> createProperty(
            @RequestBody PgProperty property,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only PG Owners or Admin can add properties."));
        }
        if (property.getId() == null || property.getId().isBlank()) {
            property.setId("pg-" + System.currentTimeMillis());
        }
        if (property.getImage() == null || property.getImage().isBlank()) {
            property.setImage("/images/pg-koramangala.jpg");
        }
        if (property.getGallery() == null || property.getGallery().isEmpty()) {
            property.setGallery(List.of(property.getImage()));
        }
        if (isOwner(caller.get())) {
            property.setOwnerId(caller.get().getId());
            property.setApprovalStatus("PENDING");
        } else if (property.getApprovalStatus() == null || property.getApprovalStatus().isBlank()) {
            property.setApprovalStatus("APPROVED");
        }
        PgProperty saved = propertyRepo.save(property);
        realtimeEvents.broadcast("property_created", "New PG added: " + saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/properties/{id}")
    public ResponseEntity<?> updateProperty(
            @PathVariable String id,
            @RequestBody PgProperty body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only the PG Owner or Admin can update this property."));
        }
        return propertyRepo.findById(id)
                .map(existing -> {
                    if (!canManageProperty(caller.get(), existing)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("message", "You can only update your own PG properties."));
                    }
                    existing.setName(body.getName());
                    existing.setCity(body.getCity());
                    existing.setArea(body.getArea());
                    existing.setAddress(body.getAddress());
                    existing.setGender(body.getGender());
                    existing.setOwnerName(body.getOwnerName());
                    existing.setOwnerPhone(body.getOwnerPhone());
                    if (body.getOwnerUpiId() != null) {
                        existing.setOwnerUpiId(body.getOwnerUpiId().trim());
                    }
                    existing.setDepositMultiplier(body.getDepositMultiplier());
                    existing.setNoticePeriodDays(body.getNoticePeriodDays());
                    existing.setAmenities(body.getAmenities());
                    existing.setRules(body.getRules());
                    existing.setDescription(body.getDescription());
                    if (body.getImage() != null && !body.getImage().isBlank()) {
                        existing.setImage(body.getImage());
                        existing.setGallery(body.getGallery().isEmpty() ? List.of(body.getImage()) : body.getGallery());
                    }
                    PgProperty saved = propertyRepo.save(existing);
                    realtimeEvents.broadcast("property_updated", "PG updated: " + saved.getName());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/properties/{id}/upi")
    public ResponseEntity<?> updatePropertyUpi(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only the PG Owner or Admin can update UPI ID."));
        }
        String upiId = body.getOrDefault("ownerUpiId", "").trim();
        if (!upiId.isEmpty() && !upiId.contains("@")) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please enter a valid UPI ID (example: name@okhdfcbank)."));
        }
        return propertyRepo.findById(id)
                .map(p -> {
                    if (!canManageProperty(caller.get(), p)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("message", "You can only update UPI ID for your own PG."));
                    }
                    p.setOwnerUpiId(upiId);
                    PgProperty saved = propertyRepo.save(p);
                    realtimeEvents.broadcast("property_updated", "UPI ID updated for " + saved.getName());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/properties/{id}")
    @Transactional
    public ResponseEntity<?> deleteProperty(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only the PG Owner or Admin can delete this property."));
        }
        Optional<PgProperty> propOpt = propertyRepo.findById(id);
        if (propOpt.isPresent() && !canManageProperty(caller.get(), propOpt.get())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "You can only delete your own PG properties."));
        }
        boolean hasActiveTenants = tenantRepo.findByStatus("Active").stream()
                .anyMatch(t -> id.equals(t.getPropertyId()));
        if (hasActiveTenants) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Check out active tenants before deleting this PG property."));
        }
        complaintRepo.findAll().stream()
                .filter(c -> id.equals(c.getPropertyId()))
                .forEach(complaintRepo::delete);
        bookingRepo.findAll().stream()
                .filter(b -> id.equals(b.getPropertyId()))
                .forEach(bookingRepo::delete);
        tenantRepo.findAll().stream()
                .filter(t -> id.equals(t.getPropertyId()))
                .forEach(t -> {
                    paymentRepo.findByTenantId(t.getId()).forEach(paymentRepo::delete);
                    tenantRepo.delete(t);
                });
        roomRepo.findByPropertyId(id).forEach(roomRepo::delete);
        propertyRepo.deleteById(id);
        realtimeEvents.broadcast("property_deleted", "PG property removed");
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    // ---------- ROOMS ----------
    @GetMapping("/rooms")
    public List<Room> getRooms() {
        return roomRepo.findAll();
    }

    @PostMapping("/rooms")
    public Room createRoom(@RequestBody Room room) {
        if (room.getId() == null || room.getId().isBlank()) {
            room.setId("r-" + System.currentTimeMillis());
        }
        Room saved = roomRepo.save(room);
        realtimeEvents.broadcast("room_created", "Room " + saved.getNumber() + " added");
        return saved;
    }

    @DeleteMapping("/rooms/{id}")
    public ResponseEntity<?> deleteRoom(@PathVariable String id) {
        List<Tenant> active = tenantRepo.findByRoomIdAndStatus(id, "Active");
        if (!active.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Vacate active tenants before deleting this room."));
        }
        bookingRepo.findAll().stream()
                .filter(b -> id.equals(b.getRoomId()))
                .forEach(bookingRepo::delete);
        tenantRepo.findAll().stream()
                .filter(t -> id.equals(t.getRoomId()))
                .forEach(t -> {
                    paymentRepo.findByTenantId(t.getId()).forEach(paymentRepo::delete);
                    tenantRepo.delete(t);
                });
        roomRepo.deleteById(id);
        realtimeEvents.broadcast("room_deleted", "Room removed");
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    // ---------- TENANTS ----------
    @GetMapping("/tenants")
    public List<Tenant> getTenants() {
        return tenantRepo.findAll();
    }

    @PostMapping("/tenants")
    @Transactional
    public Map<String, Object> createTenant(
            @RequestBody Tenant tenant,
            @RequestParam(required = false) String month) {
        String rentMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        String id = "t-" + System.currentTimeMillis();
        tenant.setId(id);
        tenant.setStatus("Active");
        if (tenant.getCheckIn() == null || tenant.getCheckIn().isBlank()) {
            tenant.setCheckIn(LocalDate.now().toString());
        }
        Tenant savedTenant = tenantRepo.save(tenant);

        if (savedTenant.getEmail() != null && !savedTenant.getEmail().isBlank()) {
            userRepo.findByEmailIgnoreCase(savedTenant.getEmail().trim()).ifPresent(u -> {
                u.setTenantId(id);
                userRepo.save(u);
            });
        }

        RentPayment payment = new RentPayment(
                "p-" + System.currentTimeMillis(),
                id,
                rentMonth,
                savedTenant.getRent(),
                rentMonth + "-05",
                "Pending",
                null,
                null,
                null);
        RentPayment savedPayment = paymentRepo.save(payment);
        realtimeEvents.broadcast("tenant_created", savedTenant.getName() + " onboarded");
        return Map.of("tenant", savedTenant, "payment", savedPayment);
    }

    @PatchMapping("/tenants/{id}/checkout")
    public ResponseEntity<?> checkoutTenant(@PathVariable String id) {
        return tenantRepo.findById(id)
                .map(t -> {
                    t.setStatus("Checked Out");
                    Tenant saved = tenantRepo.save(t);
                    realtimeEvents.broadcast("tenant_checkout", saved.getName() + " checked out");
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/tenants/{id}/verify-id")
    public ResponseEntity<?> toggleVerifyId(@PathVariable String id) {
        return tenantRepo.findById(id)
                .map(t -> {
                    t.setIdVerified(!t.isIdVerified());
                    Tenant saved = tenantRepo.save(t);
                    realtimeEvents.broadcast("tenant_verified", saved.getName() + " KYC updated");
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ---------- PAYMENTS ----------
    @GetMapping("/payments")
    public List<RentPayment> getPayments() {
        return paymentRepo.findAll();
    }

    @PostMapping("/payments/{id}/submit")
    public ResponseEntity<?> submitPaymentForVerification(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Login required to submit payment."));
        }
        String mode = body.getOrDefault("mode", "UPI");
        String transactionRef = body.getOrDefault("transactionRef", "").trim();
        return paymentRepo.findById(id)
                .map(p -> {
                    if ("PAID".equalsIgnoreCase(p.getStatus())) {
                        return ResponseEntity.badRequest()
                                .body(Map.of("message", "This invoice is already paid."));
                    }
                    p.setStatus("VERIFICATION_PENDING");
                    p.setMode(mode);
                    p.setTransactionRef(transactionRef);
                    p.setPaidDate(LocalDate.now().toString());
                    p.setRejectionReason(null);
                    RentPayment saved = paymentRepo.save(p);
                    realtimeEvents.broadcast("payment_submitted",
                            "Payment awaiting Owner approval (Ref: "
                                    + (transactionRef.isEmpty() ? mode : transactionRef) + ")");
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/payments/{id}/approve")
    public ResponseEntity<?> approvePayment(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only the PG Owner can approve payments."));
        }
        return paymentRepo.findById(id)
                .map(p -> {
                    p.setStatus("PAID");
                    p.setApprovedBy(caller.get().getId());
                    p.setApprovedAt(LocalDate.now().toString());
                    if (p.getPaidDate() == null || p.getPaidDate().isBlank()) {
                        p.setPaidDate(LocalDate.now().toString());
                    }
                    if (p.getReceiptNo() == null || p.getReceiptNo().isBlank()) {
                        String suffix = String.valueOf(System.currentTimeMillis());
                        suffix = suffix.substring(Math.max(0, suffix.length() - 4));
                        p.setReceiptNo("SN-" + p.getMonth().replace("-", "") + "-" + suffix);
                    }
                    RentPayment saved = paymentRepo.save(p);
                    realtimeEvents.broadcast("payment_approved", "Payment approved (" + saved.getReceiptNo() + ")");
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/payments/{id}/reject")
    public ResponseEntity<?> rejectPayment(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only the PG Owner can reject payments."));
        }
        String reason = body.getOrDefault("reason", "").trim();
        if (reason.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Rejection reason is required."));
        }
        return paymentRepo.findById(id)
                .map(p -> {
                    p.setStatus("REJECTED");
                    p.setRejectionReason(reason);
                    p.setApprovedBy(caller.get().getId());
                    p.setApprovedAt(LocalDate.now().toString());
                    RentPayment saved = paymentRepo.save(p);
                    realtimeEvents.broadcast("payment_rejected", "Payment rejected: " + reason);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/payments/{id}/pay")
    public ResponseEntity<?> markPaymentPaid(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> body) {
        String mode = (body != null && body.get("mode") != null) ? body.get("mode") : "UPI";
        return paymentRepo.findById(id)
                .map(p -> {
                    p.setStatus("Paid");
                    p.setPaidDate(LocalDate.now().toString());
                    p.setMode(mode);
                    if (p.getReceiptNo() == null || p.getReceiptNo().isBlank()) {
                        String suffix = String.valueOf(System.currentTimeMillis());
                        suffix = suffix.substring(Math.max(0, suffix.length() - 4));
                        p.setReceiptNo("SN-" + p.getMonth().replace("-", "") + "-" + suffix);
                    }
                    RentPayment saved = paymentRepo.save(p);
                    realtimeEvents.broadcast("payment_paid", "Rent payment received (" + mode + ")");
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/payments/generate")
    @Transactional
    public Map<String, Object> generateMonthlyRent(@RequestParam String month) {
        Set<String> existingTenantIds = paymentRepo.findByMonth(month)
                .stream()
                .map(RentPayment::getTenantId)
                .collect(Collectors.toSet());

        List<Tenant> activeTenants = tenantRepo.findByStatus("Active");
        List<RentPayment> created = new ArrayList<>();
        long now = System.currentTimeMillis();
        int i = 0;
        for (Tenant t : activeTenants) {
            if (!existingTenantIds.contains(t.getId())) {
                created.add(new RentPayment(
                        "p-" + now + "-" + (i++),
                        t.getId(),
                        month,
                        t.getRent(),
                        month + "-05",
                        "Pending",
                        null,
                        null,
                        null));
            }
        }
        if (!created.isEmpty()) {
            paymentRepo.saveAll(created);
            realtimeEvents.broadcast("rent_generated", "Generated " + created.size() + " rent entries for " + month);
        }
        return Map.of("addedCount", created.size(), "created", created);
    }

    // ---------- BOOKINGS ----------
    @GetMapping("/bookings")
    public List<BookingRequest> getBookings() {
        return bookingRepo.findAll();
    }

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest booking) {
        if (booking.getUserId() == null || booking.getUserId().isBlank()
                || userRepo.findById(booking.getUserId()).isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Login is mandatory to book a room or schedule a visit."));
        }
        booking.setId("b-" + System.currentTimeMillis());
        booking.setStatus("Pending");
        booking.setCreatedAt(LocalDate.now().toString());
        if (booking.getAmountPaid() != null && booking.getAmountPaid() > 0) {
            String requestedStatus = booking.getPaymentStatus();
            if ("Verification Pending".equalsIgnoreCase(requestedStatus)) {
                booking.setPaymentStatus("Verification Pending");
            } else {
                booking.setPaymentStatus("Paid");
            }
            if (booking.getTransactionId() == null || booking.getTransactionId().isBlank()) {
                String suffix = String.valueOf(System.currentTimeMillis());
                suffix = suffix.substring(Math.max(0, suffix.length() - 5));
                booking.setTransactionId("TXN-" + LocalDate.now().toString().replace("-", "") + "-" + suffix);
            }
            if (booking.getPaidAt() == null || booking.getPaidAt().isBlank()) {
                booking.setPaidAt(LocalDate.now().toString());
            }
        } else {
            booking.setPaymentStatus("Unpaid");
            booking.setAmountPaid(0);
            if (booking.getPaymentOption() == null || booking.getPaymentOption().isBlank()) {
                booking.setPaymentOption("PAY_LATER");
            }
            if (booking.getPaymentMethod() == null || booking.getPaymentMethod().isBlank()) {
                booking.setPaymentMethod("Pay Later");
            }
        }
        BookingRequest saved = bookingRepo.save(booking);
        String note = "Verification Pending".equals(saved.getPaymentStatus())
                ? " (UTR submitted: " + saved.getTransactionId() + " — verify ₹" + saved.getAmountPaid() + ")"
                : "Paid".equals(saved.getPaymentStatus())
                        ? " (Paid ₹" + saved.getAmountPaid() + " via " + saved.getPaymentMethod() + ")"
                        : "";
        realtimeEvents.broadcast("booking_created", "New booking request from " + saved.getApplicantName() + note);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PatchMapping("/bookings/{id}/verify-payment")
    public ResponseEntity<?> verifyBookingPayment(@PathVariable String id) {
        return bookingRepo.findById(id)
                .map(b -> {
                    b.setPaymentStatus("Paid");
                    if (b.getPaidAt() == null || b.getPaidAt().isBlank()) {
                        b.setPaidAt(LocalDate.now().toString());
                    }
                    BookingRequest saved = bookingRepo.save(b);
                    realtimeEvents.broadcast("booking_payment_verified",
                            "Payment verified for " + saved.getApplicantName());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/bookings/{id}/cancel")
    public ResponseEntity<?> cancelBooking(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Login required to cancel a booking."));
        }
        return bookingRepo.findById(id)
                .map(b -> {
                    boolean ownsBooking = caller.get().getId().equals(b.getUserId())
                            || (b.getEmail() != null && b.getEmail().equalsIgnoreCase(caller.get().getEmail()));
                    if (!ownsBooking && !isAdmin(caller.get())) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("message", "You can only cancel your own booking."));
                    }
                    b.setStatus("Cancelled");
                    BookingRequest saved = bookingRepo.save(b);
                    realtimeEvents.broadcast("booking_cancelled", "Booking cancelled by " + saved.getApplicantName());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/bookings/{id}/reject")
    public ResponseEntity<?> rejectBooking(@PathVariable String id) {
        return bookingRepo.findById(id)
                .map(b -> {
                    b.setStatus("Rejected");
                    BookingRequest saved = bookingRepo.save(b);
                    realtimeEvents.broadcast("booking_rejected", "Booking rejected");
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/bookings/{id}/approve")
    @Transactional
    public ResponseEntity<?> approveBookingToTenant(
            @PathVariable String id,
            @RequestParam(required = false) String month) {
        String rentMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        Optional<BookingRequest> bookingOpt = bookingRepo.findById(id);
        if (bookingOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "message", "Booking not found"));
        }
        BookingRequest booking = bookingOpt.get();
        Optional<Room> roomOpt = roomRepo.findById(booking.getRoomId());
        Optional<PgProperty> propOpt = propertyRepo.findById(booking.getPropertyId());
        if (roomOpt.isEmpty() || propOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "message", "Associated room or PG not found"));
        }
        Room room = roomOpt.get();
        PgProperty property = propOpt.get();

        Set<Integer> occupiedBeds = tenantRepo.findByRoomIdAndStatus(room.getId(), "Active")
                .stream()
                .map(Tenant::getBedNo)
                .collect(Collectors.toSet());

        Integer freeBed = null;
        for (int b = 1; b <= room.getTotalBeds(); b++) {
            if (!occupiedBeds.contains(b)) {
                freeBed = b;
                break;
            }
        }
        if (freeBed == null) {
            return ResponseEntity.badRequest().body(Map.of(
                    "ok", false,
                    "message", "Room " + room.getNumber() + " is currently full. Free a bed first."));
        }

        booking.setStatus("Approved");
        bookingRepo.save(booking);

        String tenantId = "t-" + System.currentTimeMillis();
        Tenant tenant = new Tenant(
                tenantId,
                booking.getApplicantName(),
                booking.getPhone(),
                booking.getEmail(),
                booking.getPropertyId(),
                booking.getRoomId(),
                freeBed,
                room.getRent(),
                room.getRent() * property.getDepositMultiplier(),
                (booking.getMoveInDate() != null && !booking.getMoveInDate().isBlank())
                        ? booking.getMoveInDate()
                        : LocalDate.now().toString(),
                (booking.getIdProofType() != null && !booking.getIdProofType().isBlank())
                        ? booking.getIdProofType()
                        : "Aadhaar",
                false,
                "Active");
        tenantRepo.save(tenant);

        if (booking.getUserId() != null && !booking.getUserId().isBlank()) {
            userRepo.findById(booking.getUserId()).ifPresent(u -> {
                u.setTenantId(tenantId);
                userRepo.save(u);
            });
        }

        int alreadyPaid = booking.getAmountPaid() != null ? booking.getAmountPaid() : 0;
        boolean coversFullRent = "Paid".equalsIgnoreCase(booking.getPaymentStatus()) && alreadyPaid >= room.getRent();
        int remainingRent = coversFullRent ? room.getRent() : Math.max(0, room.getRent() - alreadyPaid);
        String payMode = booking.getPaymentMethod() != null ? booking.getPaymentMethod() : "UPI";
        String suffix = String.valueOf(System.currentTimeMillis());
        suffix = suffix.substring(Math.max(0, suffix.length() - 4));
        String receiptNo = coversFullRent
                ? ("SN-" + rentMonth.replace("-", "") + "-" + suffix)
                : null;

        RentPayment payment = new RentPayment(
                "p-" + System.currentTimeMillis(),
                tenantId,
                rentMonth,
                remainingRent,
                rentMonth + "-05",
                coversFullRent ? "Paid" : "Pending",
                coversFullRent ? (booking.getPaidAt() != null ? booking.getPaidAt() : LocalDate.now().toString())
                        : null,
                coversFullRent ? payMode : null,
                receiptNo);
        paymentRepo.save(payment);

        realtimeEvents.broadcast("booking_approved",
                booking.getApplicantName() + " approved to Room " + room.getNumber());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("message",
                booking.getApplicantName() + " onboarded to Room " + room.getNumber() + " (Bed " + freeBed + ")");
        res.put("tenant", tenant);
        res.put("payment", payment);
        res.put("booking", booking);
        return ResponseEntity.ok(res);
    }

    // ---------- COMPLAINTS ----------
    @GetMapping("/complaints")
    public List<Complaint> getComplaints() {
        return complaintRepo.findAll();
    }

    @PostMapping("/complaints")
    public Complaint createComplaint(@RequestBody Complaint complaint) {
        complaint.setId("c-" + System.currentTimeMillis());
        complaint.setStatus("Open");
        complaint.setCreatedAt(LocalDate.now().toString());
        Complaint saved = complaintRepo.save(complaint);
        realtimeEvents.broadcast("complaint_created", "New complaint: " + saved.getTitle());
        return saved;
    }

    @PatchMapping("/complaints/{id}/status")
    public ResponseEntity<?> updateComplaintStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "Open");
        return complaintRepo.findById(id)
                .map(c -> {
                    c.setStatus(status);
                    Complaint saved = complaintRepo.save(c);
                    realtimeEvents.broadcast("complaint_updated", "Ticket status updated to " + status);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ---------- LEAVING NOTICES & 50% DEPOSIT REFUND ----------
    @GetMapping("/leaving-requests")
    public List<LeavingRequest> getLeavingRequests() {
        return leavingRepo.findAll();
    }

    @PostMapping("/leaving-requests")
    @Transactional
    public ResponseEntity<?> submitLeavingNotice(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> callerOpt = currentUser(authHeader);
        if (callerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Login required to submit a PG leaving notice."));
        }
        AppUser caller = callerOpt.get();
        String tenantId = caller.getTenantId();
        Tenant tenant = (tenantId != null && !tenantId.isBlank())
                ? tenantRepo.findById(tenantId).orElse(null)
                : tenantRepo.findByStatus("Active").stream()
                        .filter(t -> t.getEmail() != null && t.getEmail().equalsIgnoreCase(caller.getEmail()))
                        .findFirst()
                        .orElse(null);

        if (tenant == null || !"Active".equalsIgnoreCase(tenant.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "No active PG tenancy found for your account."));
        }

        boolean hasActiveNotice = leavingRepo.findByTenantId(tenant.getId()).stream()
                .anyMatch(r -> "NOTICE_SUBMITTED".equals(r.getNoticeStatus())
                        || "NOTICE_APPROVED".equals(r.getNoticeStatus()));
        if (hasActiveNotice) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "You already have an active leaving notice submitted."));
        }

        String proposedStr = body.getOrDefault("proposedLeavingDate", "").trim();
        LocalDate today = LocalDate.now(java.time.ZoneId.of("Asia/Kolkata"));
        LocalDate proposedDate;
        try {
            proposedDate = LocalDate.parse(proposedStr);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please select a valid proposed leaving date."));
        }
        if (proposedDate.isBefore(today)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Proposed leaving date cannot be in the past."));
        }

        boolean eligible = !proposedDate.isBefore(today.plusMonths(1));
        int originalDeposit = tenant.getDeposit();
        int refundable = eligible ? (originalDeposit / 2) : 0;
        int nonRefundable = originalDeposit - refundable;
        int outstandingRent = paymentRepo.findByTenantId(tenant.getId()).stream()
                .filter(p -> !"PAID".equalsIgnoreCase(p.getStatus()))
                .mapToInt(RentPayment::getAmount)
                .sum();
        int finalPayable = Math.max(0, refundable - outstandingRent);

        Room room = roomRepo.findById(tenant.getRoomId()).orElse(null);
        LeavingRequest req = new LeavingRequest();
        req.setId("lr-" + System.currentTimeMillis());
        req.setTenantId(tenant.getId());
        req.setUserId(caller.getId());
        req.setPropertyId(tenant.getPropertyId());
        req.setRoomId(tenant.getRoomId());
        req.setTenantName(tenant.getName());
        req.setRoomNumber(room != null ? room.getNumber() : "—");
        req.setNoticeSubmissionDate(today.toString());
        req.setProposedLeavingDate(proposedDate.toString());
        req.setReason(body.getOrDefault("reason", "").trim());
        req.setMessage(body.getOrDefault("message", "").trim());
        req.setOriginalDeposit(originalDeposit);
        req.setRefundableAmount(refundable);
        req.setNonRefundableAmount(nonRefundable);
        req.setOutstandingRent(outstandingRent);
        req.setFinalRefundPayable(finalPayable);
        req.setRefundEligibility(eligible ? "REFUND_ELIGIBLE" : "REFUND_NOT_ELIGIBLE");
        req.setNoticeStatus("NOTICE_SUBMITTED");
        req.setRefundStatus(eligible ? "REFUND_PENDING" : "NOT_APPLICABLE");

        LeavingRequest saved = leavingRepo.save(req);
        realtimeEvents.broadcast("leaving_notice_created", "New PG leaving notice from " + saved.getTenantName());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PatchMapping("/leaving-requests/{id}/approve")
    public ResponseEntity<?> approveLeavingNotice(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only the PG Owner can approve leaving notices."));
        }
        return leavingRepo.findById(id)
                .map(r -> {
                    if ("NOTICE_REJECTED".equals(r.getNoticeStatus())) {
                        return ResponseEntity.badRequest()
                                .body(Map.of("message", "Rejected notices cannot be approved for refund."));
                    }
                    LocalDate today = LocalDate.now(java.time.ZoneId.of("Asia/Kolkata"));
                    LocalDate submitted = LocalDate.parse(r.getNoticeSubmissionDate());
                    LocalDate eligibleDate = submitted.plusMonths(1);
                    if (today.isBefore(eligibleDate)) {
                        long daysLeft = java.time.temporal.ChronoUnit.DAYS.between(today, eligibleDate);
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of(
                                        "message",
                                        "Waiting period active: approval becomes available on " + eligibleDate
                                                + " (" + daysLeft + " day(s) remaining).",
                                        "eligibleDate", eligibleDate.toString(),
                                        "daysRemaining", daysLeft,
                                        "status", "WAITING_PERIOD"));
                    }
                    r.setNoticeStatus("NOTICE_APPROVED");
                    if (body != null && body.get("response") != null) {
                        r.setOwnerResponse(body.get("response").trim());
                    }
                    LeavingRequest saved = leavingRepo.save(r);
                    realtimeEvents.broadcast("leaving_notice_updated",
                            "Leaving notice approved for " + saved.getTenantName());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/leaving-requests/{id}/reject")
    public ResponseEntity<?> rejectLeavingNotice(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only the PG Owner can reject leaving notices."));
        }
        String reason = body.getOrDefault("reason", "").trim();
        if (reason.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Rejection reason is required."));
        }
        return leavingRepo.findById(id)
                .map(r -> {
                    r.setNoticeStatus("NOTICE_REJECTED");
                    r.setOwnerResponse(reason);
                    LeavingRequest saved = leavingRepo.save(r);
                    realtimeEvents.broadcast("leaving_notice_updated",
                            "Leaving notice rejected for " + saved.getTenantName());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ---------- FOOD MENU ----------
    @GetMapping("/menu")
    public List<FoodMenuItem> getMenu() {
        return menuRepo.findAllByOrderByDayOrderAsc();
    }

    @PostMapping("/menu")
    public ResponseEntity<?> createMenuItem(
            @RequestBody FoodMenuItem item,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only PG Owners can add food menu items."));
        }
        if (item.getId() == null || item.getId().isBlank()) {
            item.setId("m-" + System.currentTimeMillis());
        }
        FoodMenuItem saved = menuRepo.save(item);
        realtimeEvents.broadcast("menu_updated", "Food menu updated for " + saved.getDay());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/menu/{id}")
    public ResponseEntity<?> updateMenuItem(
            @PathVariable String id,
            @RequestBody FoodMenuItem body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only PG Owners can edit food menu items."));
        }
        return menuRepo.findById(id)
                .map(existing -> {
                    existing.setDay(body.getDay());
                    existing.setDayOrder(body.getDayOrder());
                    existing.setBreakfast(body.getBreakfast());
                    existing.setLunch(body.getLunch());
                    existing.setDinner(body.getDinner());
                    FoodMenuItem saved = menuRepo.save(existing);
                    realtimeEvents.broadcast("menu_updated", "Food menu updated for " + saved.getDay());
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/menu/{id}")
    public ResponseEntity<?> deleteMenuItem(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AppUser> caller = currentUser(authHeader);
        if (caller.isEmpty() || (!isOwner(caller.get()) && !isAdmin(caller.get()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only PG Owners can delete food menu items."));
        }
        menuRepo.deleteById(id);
        realtimeEvents.broadcast("menu_updated", "Food menu item removed");
        return ResponseEntity.ok(Map.of("deleted", id));
    }
}
