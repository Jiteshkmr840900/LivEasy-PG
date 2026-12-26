package com.staynest.pg.config;

import com.staynest.pg.entity.PgProperty;
import com.staynest.pg.entity.Room;
import com.staynest.pg.repository.PgPropertyRepository;
import com.staynest.pg.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class PgCatalogService {

    private final PgPropertyRepository propertyRepo;
    private final RoomRepository roomRepo;
    private final RealtimeEventService realtimeEvents;

    private static final String[] IMAGES = {
            "/images/pg-koramangala.jpg",
            "/images/pg-hinjewadi.jpg",
            "/images/pg-noida.jpg",
            "/images/pg-pune-common.jpg"
    };

    private static final String[][] AMENITY_SETS = {
            {"WiFi", "Food Included", "AC", "Laundry", "Power Backup", "Housekeeping", "CCTV"},
            {"WiFi", "AC", "Laundry", "Parking", "Power Backup", "CCTV"},
            {"WiFi", "Food Included", "Laundry", "Housekeeping", "CCTV", "Power Backup"},
            {"WiFi", "Food Included", "AC", "Housekeeping", "Parking", "CCTV"},
            {"WiFi", "Power Backup", "Housekeeping", "CCTV", "Laundry"}
    };

    private static final List<String> DEFAULT_RULES = List.of(
            "No loud music after 10:30 PM",
            "Biometric / CCTV secured entry 24/7",
            "Visitors permitted in common lounge till 9:00 PM",
            "Monthly rent payable on or before the 5th"
    );

    // 50 realistic Indian PG entries: {id, name, city, area, address, gender, ownerName, ownerPhone, depositMult, noticeDays, baseSingleRent, baseDoubleRent, baseTripleRent, rating, reviews, amenitySetIdx, imgIdx}
    private record CatalogRow(
            String id, String name, String city, String area, String address, String gender,
            String owner, String phone, int depositMult, int noticeDays,
            int singleRent, int doubleRent, int tripleRent,
            double rating, int reviews, int amenityIdx, int imgIdx
    ) {}

    private static final List<CatalogRow> CATALOG = List.of(
            // --- Bengaluru (5) ---
            new CatalogRow("pg-01", "StayNest Koramangala Residency", "Bengaluru", "Koramangala 4th Block", "42, 80 Feet Road, Near Sony World Signal, Bengaluru 560034", "Co-ed", "Rajesh Nair", "+91 98450 11201", 2, 30, 15500, 9500, 6800, 4.8, 124, 0, 0),
            new CatalogRow("pg-02", "GreenPark Tech Living", "Bengaluru", "HSR Layout Sector 2", "18, 27th Main Road, Near BDA Complex, Bengaluru 560102", "Co-ed", "Karthik Shetty", "+91 98450 11202", 2, 30, 16000, 9800, 7000, 4.7, 98, 3, 1),
            new CatalogRow("pg-03", "Lotus Blossom Ladies PG", "Bengaluru", "BTM Layout 2nd Stage", "7, 16th Main Road, Near Udupi Garden, Bengaluru 560076", "Girls", "Lakshmi Menon", "+91 98450 11203", 1, 30, 12500, 7900, 5800, 4.9, 142, 0, 2),
            new CatalogRow("pg-04", "Bellandur Urban Nest", "Bengaluru", "Bellandur", "103, Outer Ring Road, Near Ecospace, Bengaluru 560103", "Boys", "Mahesh Gowda", "+91 98450 11204", 2, 30, 14500, 8900, 6400, 4.6, 86, 1, 1),
            new CatalogRow("pg-05", "Indiranagar Metro Suites", "Bengaluru", "Indiranagar 100ft Rd", "29, 12th Main, Near CMH Metro, Bengaluru 560038", "Co-ed", "Anitha Rao", "+91 98450 11205", 2, 30, 17500, 10800, 7600, 4.8, 164, 0, 3),

            // --- Pune (5) ---
            new CatalogRow("pg-06", "Hinjewadi Executive Stay", "Pune", "Hinjewadi Phase 1", "Plot 18, Infotech Park Gate 2, Pune 411057", "Boys", "Sandeep Deshmukh", "+91 97654 22101", 2, 30, 13500, 8200, 6000, 4.6, 89, 1, 1),
            new CatalogRow("pg-07", "Wakad Comfort Co-Living", "Pune", "Wakad", "54, Datta Mandir Road, Near Phoenix Mall, Pune 411057", "Co-ed", "Pooja Kulkarni", "+91 97654 22102", 2, 30, 13000, 7800, 5600, 4.7, 112, 0, 0),
            new CatalogRow("pg-08", "Viman Nagar Rose PG", "Pune", "Viman Nagar", "11, Clover Park Lane, Near Symbiosis, Pune 411014", "Girls", "Sunita Joshi", "+91 97654 22103", 1, 30, 14000, 8600, 6200, 4.8, 131, 0, 2),
            new CatalogRow("pg-09", "Baner Breeze Residency", "Pune", "Baner", "88, High Street Road, Near Balewadi Phata, Pune 411045", "Co-ed", "Nitin Pawar", "+91 97654 22104", 2, 30, 13800, 8400, 6100, 4.5, 76, 3, 3),
            new CatalogRow("pg-10", "Kothrud Student Haven", "Pune", "Kothrud", "23, Paud Road, Near MIT College, Pune 411038", "Boys", "Amit Patil", "+91 97654 22105", 1, 15, 10500, 6500, 4800, 4.6, 94, 2, 1),

            // --- Hyderabad (5) ---
            new CatalogRow("pg-11", "Gachibowli Cyber Homes", "Hyderabad", "Gachibowli", "Plot 45, DLF Cyber City Road, Hyderabad 500032", "Co-ed", "Srinivas Reddy", "+91 98490 33101", 2, 30, 14000, 8500, 6100, 4.7, 118, 0, 0),
            new CatalogRow("pg-12", "Madhapur Prime Men's PG", "Hyderabad", "Madhapur", "12, Kavuri Hills, Near Hitech Metro, Hyderabad 500081", "Boys", "Venkat Rao", "+91 98490 33102", 1, 30, 12500, 7500, 5400, 4.5, 92, 2, 1),
            new CatalogRow("pg-13", "Kondapur Grace Women's PG", "Hyderabad", "Kondapur", "76, Botanical Garden Road, Hyderabad 500084", "Girls", "Padma Lakshmi", "+91 98490 33103", 1, 30, 13000, 7900, 5600, 4.9, 154, 0, 2),
            new CatalogRow("pg-14", "Ameerpet Scholars PG", "Hyderabad", "Ameerpet", "9, Maitrivanam Lane, Near Metro, Hyderabad 500038", "Boys", "Ramesh Babu", "+91 98490 33104", 1, 15, 9500, 5900, 4400, 4.4, 105, 4, 3),
            new CatalogRow("pg-15", "Hitech City Sky Lounge", "Hyderabad", "HITEC City", "31, Mindspace Road, Hyderabad 500081", "Co-ed", "Harish Naidu", "+91 98490 33105", 2, 30, 15500, 9400, 6800, 4.8, 129, 3, 0),

            // --- Noida (5) ---
            new CatalogRow("pg-16", "Blossom Girls Residency", "Noida", "Sector 62", "B-27, Institutional Area, Near Metro, Noida 201309", "Girls", "Meenakshi Kapoor", "+91 98112 44101", 1, 30, 14000, 8800, 6500, 4.9, 156, 0, 2),
            new CatalogRow("pg-17", "TechZone Living Sector 18", "Noida", "Sector 18", "D-14, Near Atta Market Metro, Noida 201301", "Co-ed", "Alok Srivastava", "+91 98112 44102", 1, 30, 13500, 8200, 5900, 4.6, 84, 1, 1),
            new CatalogRow("pg-18", "Amity Campus Boys PG", "Noida", "Sector 125", "C-9, Raipur Khadar Road, Noida 201313", "Boys", "Gaurav Tyagi", "+91 98112 44103", 1, 15, 11200, 6900, 5100, 4.5, 73, 2, 0),
            new CatalogRow("pg-19", "Emerald Heights Sector 63", "Noida", "Sector 63", "H-42, Electronic City Link Rd, Noida 201301", "Boys", "Sanjay Sharma", "+91 98112 44104", 1, 30, 12000, 7400, 5400, 4.6, 68, 3, 3),
            new CatalogRow("pg-20", "Flora Safe Stay Sector 50", "Noida", "Sector 50", "E-19, Central Park Avenue, Noida 201307", "Girls", "Ritu Agarwal", "+91 98112 44105", 1, 30, 13200, 8100, 5900, 4.8, 108, 0, 2),

            // --- Delhi (5) ---
            new CatalogRow("pg-21", "Scholar Hub Mukherjee Nagar", "Delhi", "Mukherjee Nagar", "109, Main Road, Near Batra Cinema, New Delhi 110009", "Boys", "Vikram Malhotra", "+91 99100 55101", 1, 15, 10200, 6200, 4600, 4.5, 74, 2, 3),
            new CatalogRow("pg-22", "North Campus Orchid PG", "Delhi", "Kamla Nagar", "34-B, Bungalow Road, Near DU, New Delhi 110007", "Girls", "Neha Sethi", "+91 99100 55102", 1, 30, 13800, 8500, 6200, 4.8, 136, 0, 2),
            new CatalogRow("pg-23", "Saket Metro Executive PG", "Delhi", "Saket", "J-12, Freedom Fighter Enclave, New Delhi 110068", "Co-ed", "Deepak Verma", "+91 99100 55103", 2, 30, 15000, 9200, 6700, 4.7, 99, 0, 0),
            new CatalogRow("pg-24", "Laxmi Nagar Study Villa", "Delhi", "Laxmi Nagar", "G-8, Vikas Marg, Near Metro Gate 3, New Delhi 110092", "Boys", "Pankaj Jain", "+91 99100 55104", 1, 15, 9200, 5600, 4200, 4.4, 88, 4, 1),
            new CatalogRow("pg-25", "Hauz Khas Courtyard Stay", "Delhi", "Hauz Khas", "19, Gautam Nagar Road, New Delhi 110049", "Co-ed", "Kiran Chopra", "+91 99100 55105", 2, 30, 16500, 10200, 7400, 4.9, 147, 3, 3),

            // --- Gurugram (5) ---
            new CatalogRow("pg-26", "CyberHub Premier Suites", "Gurugram", "DLF Phase 3", "U-22/14, Moulsari Avenue, Gurugram 122010", "Co-ed", "Arjun Khanna", "+91 98101 66101", 2, 30, 16800, 10200, 7300, 4.8, 162, 0, 0),
            new CatalogRow("pg-27", "Sohna Road Prime Living", "Gurugram", "Sector 48", "Plot 61, Near Subhash Chowk, Gurugram 122018", "Boys", "Manish Yadav", "+91 98101 66102", 1, 30, 13000, 7900, 5800, 4.5, 79, 1, 1),
            new CatalogRow("pg-28", "Maple Leaf Girls Stay", "Gurugram", "Sector 45", "C-108, Near Huda City Metro, Gurugram 122003", "Girls", "Shalini Bhatia", "+91 98101 66103", 1, 30, 14800, 9100, 6600, 4.9, 128, 0, 2),
            new CatalogRow("pg-29", "Golf Course Breeze PG", "Gurugram", "Sector 54", "A-16, Near Rapid Metro, Gurugram 122011", "Co-ed", "Rohan Kapoor", "+91 98101 66104", 2, 30, 17800, 10900, 7900, 4.8, 95, 3, 3),
            new CatalogRow("pg-30", "Udyog Vihar Smart Rooms", "Gurugram", "Sector 21", "44, Dundahera Main Road, Gurugram 122016", "Boys", "Devendra Singh", "+91 98101 66105", 1, 30, 11800, 7100, 5200, 4.5, 67, 2, 1),

            // --- Chennai (5) ---
            new CatalogRow("pg-31", "OMR Tech Breeze PG", "Chennai", "Sholinganallur", "15, Elcot Avenue, OMR Road, Chennai 600119", "Co-ed", "Senthil Kumar", "+91 98400 77101", 2, 30, 12500, 7600, 5500, 4.7, 104, 0, 0),
            new CatalogRow("pg-32", "Velachery Pearl Ladies PG", "Chennai", "Velachery", "8, 100ft Bypass Road, Near Phoenix, Chennai 600042", "Girls", "Revathi Sundar", "+91 98400 77102", 1, 30, 12000, 7300, 5300, 4.8, 119, 0, 2),
            new CatalogRow("pg-33", "Adyar Courtyard Men's PG", "Chennai", "Adyar", "27, Gandhi Nagar 2nd Main, Chennai 600020", "Boys", "Balaji Krishnan", "+91 98400 77103", 2, 30, 13200, 8100, 5900, 4.6, 81, 1, 1),
            new CatalogRow("pg-34", "Guindy Metro Nest", "Chennai", "Guindy", "49, Mount Road, Near SIDCO, Chennai 600032", "Boys", "Prakash Iyer", "+91 98400 77104", 1, 30, 11500, 7000, 5100, 4.5, 65, 2, 3),
            new CatalogRow("pg-35", "Thoraipakkam Co-Living", "Chennai", "Thoraipakkam", "63, MCN Nagar, OMR, Chennai 600097", "Co-ed", "Divya Natarajan", "+91 98400 77105", 2, 30, 13500, 8300, 6000, 4.7, 93, 3, 0),

            // --- Mumbai (5) ---
            new CatalogRow("pg-36", "Andheri West Studio PG", "Mumbai", "Andheri West", "202, Veera Desai Road, Mumbai 400053", "Co-ed", "Siddhesh Sawant", "+91 98200 88101", 2, 30, 18500, 11500, 8400, 4.8, 151, 0, 0),
            new CatalogRow("pg-37", "Powai Lakeview Residency", "Mumbai", "Powai", "14, Hiranandani Link Road, Mumbai 400076", "Co-ed", "Roshni Merchant", "+91 98200 88102", 2, 30, 19500, 12200, 8900, 4.9, 138, 3, 3),
            new CatalogRow("pg-38", "Bandra Bloom Girls Hostel", "Mumbai", "Bandra East", "7, Kalanagar Service Rd, Mumbai 400051", "Girls", "Farah Shaikh", "+91 98200 88103", 2, 30, 17800, 11000, 8000, 4.8, 114, 0, 2),
            new CatalogRow("pg-39", "Thane West Metro Rooms", "Mumbai", "Thane West", "81, Ghodbunder Road, Near Viviana, Thane 400601", "Boys", "Ketan Kulkarni", "+91 98200 88104", 2, 30, 14500, 8900, 6400, 4.6, 82, 1, 1),
            new CatalogRow("pg-40", "Goregaon Corporate Stay", "Mumbai", "Goregaon East", "38, Aarey Road, Near NESCO, Mumbai 400063", "Boys", "Rakesh Gupta", "+91 98200 88105", 2, 30, 16200, 9900, 7200, 4.6, 77, 1, 1),

            // --- Jaipur (5) ---
            new CatalogRow("pg-41", "Malviya Nagar Pink Stay", "Jaipur", "Malviya Nagar", "B-14, Gaurav Tower Marg, Jaipur 302017", "Co-ed", "Harshvardhan Rathore", "+91 98290 99101", 1, 30, 10500, 6400, 4700, 4.7, 91, 0, 0),
            new CatalogRow("pg-42", "Mansarovar Study PG", "Jaipur", "Mansarovar", "42/7, Shipra Path, Near Metro, Jaipur 302020", "Boys", "Mahendra Sharma", "+91 98290 99102", 1, 15, 8800, 5400, 4200, 4.5, 69, 2, 1),
            new CatalogRow("pg-43", "Vaishali Grace Girls PG", "Jaipur", "Vaishali Nagar", "16, Amrapali Circle, Jaipur 302021", "Girls", "Kavita Shekhawat", "+91 98290 99103", 1, 30, 10800, 6600, 4900, 4.8, 102, 0, 2),
            new CatalogRow("pg-44", "C-Scheme Heritage Rooms", "Jaipur", "C-Scheme", "28, Ashok Marg, Jaipur 302001", "Co-ed", "Yashwant Joshi", "+91 98290 99104", 1, 30, 12200, 7500, 5500, 4.8, 84, 3, 3),
            new CatalogRow("pg-45", "Sitapura Tech Scholars", "Jaipur", "Sitapura", "9, Tonk Road, Near JECRC, Jaipur 302022", "Boys", "Lokesh Meena", "+91 98290 99105", 1, 15, 8500, 5200, 4200, 4.4, 58, 4, 1),

            // --- Indore (5) ---
            new CatalogRow("pg-46", "Vijay Nagar Classic PG", "Indore", "Vijay Nagar", "Plot 22, Scheme 54, Near C21 Mall, Indore 452010", "Co-ed", "Abhishek Tiwari", "+91 98260 12101", 1, 30, 10200, 6200, 4600, 4.7, 97, 0, 0),
            new CatalogRow("pg-47", "Bhawarkua Scholars Nest", "Indore", "Bhawarkua", "15, Tower Square Road, Indore 452001", "Boys", "Saurabh Dubey", "+91 98260 12102", 1, 15, 8400, 5100, 4200, 4.5, 83, 2, 3),
            new CatalogRow("pg-48", "Palasia Lotus Girls PG", "Indore", "Old Palasia", "31, Race Course Road, Indore 452001", "Girls", "Archana Jain", "+91 98260 12103", 1, 30, 10600, 6500, 4800, 4.9, 115, 0, 2),
            new CatalogRow("pg-49", "LIG Smart Living", "Indore", "LIG Colony", "64, AB Road, Near Industry House, Indore 452008", "Boys", "Pradeep Verma", "+91 98260 12104", 1, 15, 9000, 5500, 4300, 4.5, 62, 1, 1),
            new CatalogRow("pg-50", "Super Corridor IT Homes", "Indore", "Super Corridor", "19, Near TCS Campus, Indore 452005", "Co-ed", "Nikhil Patidar", "+91 98260 12105", 1, 30, 11000, 6800, 5000, 4.7, 74, 3, 0)
    );

    public PgCatalogService(
            PgPropertyRepository propertyRepo,
            RoomRepository roomRepo,
            RealtimeEventService realtimeEvents
    ) {
        this.propertyRepo = propertyRepo;
        this.roomRepo = roomRepo;
        this.realtimeEvents = realtimeEvents;
    }

    @Transactional
    public Map<String, Object> loadCatalogIfMissing() {
        List<PgProperty> existingProps = propertyRepo.findAll();
        java.util.Set<String> existingNames = new java.util.HashSet<>();
        for (PgProperty ep : existingProps) {
            if (ep.getName() != null) {
                existingNames.add(ep.getName().trim().toLowerCase());
            }
        }

        List<PgProperty> newProps = new ArrayList<>();
        List<Room> newRooms = new ArrayList<>();

        for (CatalogRow row : CATALOG) {
            String normalizedName = row.name().trim().toLowerCase();
            if (!propertyRepo.existsById(row.id()) && !existingNames.contains(normalizedName)) {
                existingNames.add(normalizedName);
                PgProperty p = new PgProperty();
                p.setId(row.id());
                p.setName(row.name());
                p.setCity(row.city());
                p.setArea(row.area());
                p.setAddress(row.address());
                p.setGender(row.gender());
                p.setRating(row.rating());
                p.setReviews(row.reviews());
                String mainImg = IMAGES[row.imgIdx() % IMAGES.length];
                String altImg = IMAGES[(row.imgIdx() + 1) % IMAGES.length];
                p.setImage(mainImg);
                p.setGallery(List.of(mainImg, altImg));
                p.setOwnerName(row.owner());
                p.setOwnerPhone(row.phone());
                p.setApprovalStatus("APPROVED");
                p.setDepositMultiplier(row.depositMult());
                p.setNoticePeriodDays(row.noticeDays());
                p.setAmenities(List.of(AMENITY_SETS[row.amenityIdx() % AMENITY_SETS.length]));
                p.setRules(DEFAULT_RULES);
                p.setDescription(
                        "Well-maintained " + row.gender() + " PG in " + row.area + ", " + row.city
                                + " with reliable high-speed WiFi, clean ventilated rooms, and flexible Single, Double & Triple sharing plans."
                );
                newProps.add(p);

                // 3 rooms per PG = 150 rooms across 50 PGs
                newRooms.add(new Room(row.id() + "-r1", row.id(), "101", 1, "Single", 1, row.singleRent(), true, true));
                newRooms.add(new Room(row.id() + "-r2", row.id(), "102", 1, "Double", 2, row.doubleRent(), true, true));
                newRooms.add(new Room(row.id() + "-r3", row.id(), "201", 2, "Triple", 3, row.tripleRent(), false, row.imgIdx() != 3));
            }
        }

        if (!newProps.isEmpty()) {
            propertyRepo.saveAll(newProps);
        }
        if (!newRooms.isEmpty()) {
            roomRepo.saveAll(newRooms);
        }
        if (!newProps.isEmpty() || !newRooms.isEmpty()) {
            realtimeEvents.broadcast("catalog_loaded", "Added " + newProps.size() + " PG properties");
        }
        return Map.of(
                "addedProperties", newProps.size(),
                "addedRooms", newRooms.size(),
                "totalProperties", propertyRepo.count()
        );
    }
}
