package com.staynest.pg.config;

import com.staynest.pg.entity.AppUser;
import com.staynest.pg.entity.PgProperty;
import com.staynest.pg.entity.Room;
import com.staynest.pg.repository.AppUserRepository;
import com.staynest.pg.repository.PgPropertyRepository;
import com.staynest.pg.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Seeds clearly identifiable dummy PG Owners (dummy-owner-*) and dummy PG
 * Properties (dummy-pg-*) for Admin Dashboard preview & testing.
 * Never overwrites or deletes existing records.
 */
@Service
public class DummyAdminDataService {

    private final AppUserRepository userRepo;
    private final PgPropertyRepository propertyRepo;
    private final RoomRepository roomRepo;

    public DummyAdminDataService(
            AppUserRepository userRepo,
            PgPropertyRepository propertyRepo,
            RoomRepository roomRepo
    ) {
        this.userRepo = userRepo;
        this.propertyRepo = propertyRepo;
        this.roomRepo = roomRepo;
    }

    @Transactional
    public void seedIfMissing() {
        // 5 Dummy PG Owners (4 Active, 1 Inactive)
        List<AppUser> dummyOwners = List.of(
                makeOwner("dummy-owner-1", "Arjun Nair", "arjun.nair@staynest-demo.in", "+91 98451 10201", true, "2026-08-10"),
                makeOwner("dummy-owner-2", "Meenakshi Verma", "meenakshi.verma@staynest-demo.in", "+91 98112 20302", true, "2026-09-02"),
                makeOwner("dummy-owner-3", "Sandeep Kulkarni", "sandeep.kulkarni@staynest-demo.in", "+91 97654 30403", true, "2026-09-18"),
                makeOwner("dummy-owner-4", "Priya Reddy", "priya.reddy@staynest-demo.in", "+91 98490 40504", true, "2026-10-05"),
                makeOwner("dummy-owner-5", "Vikram Malhotra", "vikram.malhotra@staynest-demo.in", "+91 99100 50605", false, "2026-10-21")
        );
        for (AppUser owner : dummyOwners) {
            if (!userRepo.existsById(owner.getId()) && userRepo.findByEmailIgnoreCase(owner.getEmail()).isEmpty()) {
                userRepo.save(owner);
            }
        }

        // 10 Dummy PG Properties linked to those 5 owners (multiple PGs per owner!)
        List<PgProperty> dummyPgs = List.of(
                makePg("dummy-pg-01", "Aurora Co-Living HSR", "Bengaluru", "HSR Layout", "12, 27th Main Road, HSR Layout Sector 1, Bengaluru 560102", "Co-ed", "dummy-owner-1", "Arjun Nair", "+91 98451 10201", "APPROVED", "/images/pg-koramangala.jpg", List.of("WiFi", "Food Included", "AC", "Laundry", "Power Backup")),
                makePg("dummy-pg-02", "Aurora Executive Bellandur", "Bengaluru", "Bellandur", "88, Outer Ring Road, Near Ecospace, Bengaluru 560103", "Boys", "dummy-owner-1", "Arjun Nair", "+91 98451 10201", "PENDING", "/images/pg-hinjewadi.jpg", List.of("WiFi", "AC", "Parking", "CCTV", "Power Backup")),
                makePg("dummy-pg-03", "Lotus Grace Girls PG", "Noida", "Sector 62", "B-14, Institutional Area, Near Metro, Noida 201309", "Girls", "dummy-owner-2", "Meenakshi Verma", "+91 98112 20302", "APPROVED", "/images/pg-noida.jpg", List.of("WiFi", "Food Included", "AC", "Housekeeping", "CCTV")),
                makePg("dummy-pg-04", "Lotus Safe Haven Sector 50", "Noida", "Sector 50", "E-21, Central Avenue, Sector 50, Noida 201307", "Girls", "dummy-owner-2", "Meenakshi Verma", "+91 98112 20302", "PENDING", "/images/pg-noida.jpg", List.of("WiFi", "Food Included", "Laundry", "CCTV")),
                makePg("dummy-pg-05", "Sahyadri Comfort Stay", "Pune", "Hinjewadi Phase 1", "Plot 29, Infotech Park Road, Pune 411057", "Boys", "dummy-owner-3", "Sandeep Kulkarni", "+91 97654 30403", "APPROVED", "/images/pg-hinjewadi.jpg", List.of("WiFi", "AC", "Parking", "Laundry", "Power Backup")),
                makePg("dummy-pg-06", "Sahyadri Urban Wakad", "Pune", "Wakad", "45, Datta Mandir Road, Wakad, Pune 411057", "Co-ed", "dummy-owner-3", "Sandeep Kulkarni", "+91 97654 30403", "APPROVED", "/images/pg-pune-common.jpg", List.of("WiFi", "Food Included", "Housekeeping", "CCTV")),
                makePg("dummy-pg-07", "Deccan Cyber Nest", "Hyderabad", "Gachibowli", "Plot 11, DLF Cyber City Road, Hyderabad 500032", "Co-ed", "dummy-owner-4", "Priya Reddy", "+91 98490 40504", "APPROVED", "/images/pg-koramangala.jpg", List.of("WiFi", "Food Included", "AC", "Power Backup", "Parking")),
                makePg("dummy-pg-08", "Deccan Pearl Women's PG", "Hyderabad", "Kondapur", "73, Botanical Garden Road, Hyderabad 500084", "Girls", "dummy-owner-4", "Priya Reddy", "+91 98490 40504", "REJECTED", "/images/pg-noida.jpg", List.of("WiFi", "Food Included", "CCTV", "Housekeeping")),
                makePg("dummy-pg-09", "Capital Scholar Residency", "Delhi", "Mukherjee Nagar", "104, Main Road, Near Batra Cinema, New Delhi 110009", "Boys", "dummy-owner-5", "Vikram Malhotra", "+91 99100 50605", "PENDING", "/images/pg-pune-common.jpg", List.of("WiFi", "Food Included", "Power Backup", "CCTV")),
                makePg("dummy-pg-10", "CyberHub Breeze Gurugram", "Gurugram", "DLF Phase 3", "U-18/22, Moulsari Avenue, Gurugram 122010", "Co-ed", "dummy-owner-5", "Vikram Malhotra", "+91 99100 50605", "REJECTED", "/images/pg-hinjewadi.jpg", List.of("WiFi", "AC", "Parking", "Laundry"))
        );

        for (PgProperty p : dummyPgs) {
            if (!propertyRepo.existsById(p.getId())) {
                propertyRepo.save(p);
                roomRepo.saveAll(List.of(
                        new Room(p.getId() + "-r1", p.getId(), "101", 1, "Single", 1, 14500, true, true),
                        new Room(p.getId() + "-r2", p.getId(), "102", 1, "Double", 2, 8900, true, true),
                        new Room(p.getId() + "-r3", p.getId(), "201", 2, "Triple", 3, 6200, false, true)
                ));
            }
        }
    }

    private AppUser makeOwner(String id, String name, String email, String phone, boolean active, String createdAt) {
        AppUser u = new AppUser(id, name, email, phone, PasswordUtil.hash("owner123"), "PG_OWNER", null, createdAt);
        u.setActive(active);
        return u;
    }

    private PgProperty makePg(
            String id, String name, String city, String area, String address, String gender,
            String ownerId, String ownerName, String ownerPhone, String approvalStatus,
            String image, List<String> amenities
    ) {
        PgProperty p = new PgProperty();
        p.setId(id);
        p.setName(name);
        p.setCity(city);
        p.setArea(area);
        p.setAddress(address);
        p.setGender(gender);
        p.setOwnerId(ownerId);
        p.setOwnerName(ownerName);
        p.setOwnerPhone(ownerPhone);
        p.setApprovalStatus(approvalStatus);
        p.setRating(4.6);
        p.setReviews(42);
        p.setDepositMultiplier(2);
        p.setNoticePeriodDays(30);
        p.setImage(image);
        p.setGallery(List.of(image, "/images/pg-pune-common.jpg"));
        p.setAmenities(amenities);
        p.setRules(List.of("No loud music after 10:30 PM", "24/7 CCTV secured entry", "Rent due by 5th of every month"));
        p.setDescription("Well-maintained " + gender + " PG in " + area + ", " + city + " (dummy test listing).");
        return p;
    }
}
