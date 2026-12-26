package com.staynest.pg.config;

import com.staynest.pg.entity.AppUser;
import com.staynest.pg.repository.AppUserRepository;
import com.staynest.pg.repository.PgPropertyRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

/**
 * Ensures one platform ADMIN account exists and loads the 50-PG catalog
 * into SQL when fewer than 50 properties are present.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final PgPropertyRepository propertyRepo;
    private final PgCatalogService catalogService;
    private final AppUserRepository userRepo;
    private final DummyAdminDataService dummyAdminDataService;

    @Value("${staynest.catalog.autoload:true}")
    private boolean autoLoadCatalog;

    public DataSeeder(
            PgPropertyRepository propertyRepo,
            PgCatalogService catalogService,
            AppUserRepository userRepo,
            DummyAdminDataService dummyAdminDataService
    ) {
        this.propertyRepo = propertyRepo;
        this.catalogService = catalogService;
        this.userRepo = userRepo;
        this.dummyAdminDataService = dummyAdminDataService;
    }

    @Override
    public void run(String... args) {
        AppUser existingAdmin = userRepo.findAll().stream()
                .filter(u -> "ADMIN".equalsIgnoreCase(u.getRole()))
                .findFirst()
                .orElse(null);
        if (existingAdmin == null) {
            AppUser admin = new AppUser(
                    "u-admin-1",
                    "Platform Admin",
                    "admin@staynest.in",
                    "+91 90000 00000",
                    PasswordUtil.hash("admin123"),
                    "ADMIN",
                    null,
                    LocalDate.now().toString()
            );
            admin.setAdminUniqueId("ADM-100001");
            userRepo.save(admin);
        } else if (existingAdmin.getAdminUniqueId() == null || existingAdmin.getAdminUniqueId().isBlank()) {
            existingAdmin.setAdminUniqueId("ADM-100001");
            userRepo.save(existingAdmin);
        }

        if (autoLoadCatalog && propertyRepo.count() < 50) {
            catalogService.loadCatalogIfMissing();
        }
        dummyAdminDataService.seedIfMissing();
    }
}
