package com.staynest.pg.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Entity
@Table(name = "pg_properties")
public class PgProperty {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false, length = 120)
    private String area;

    @Column(nullable = false, length = 300)
    private String address;

    @Column(nullable = false, length = 20)
    private String gender;

    @Column(nullable = false)
    private double rating = 4.5;

    @Column(nullable = false)
    private int reviews = 0;

    @Column(length = 255)
    private String image;

    @JsonIgnore
    @Column(name = "gallery_csv", columnDefinition = "TEXT")
    private String galleryCsv;

    @Column(name = "owner_name", nullable = false, length = 120)
    private String ownerName;

    @Column(name = "owner_phone", nullable = false, length = 40)
    private String ownerPhone;

    @Column(name = "owner_upi_id", length = 120)
    private String ownerUpiId;

    @Column(name = "owner_id", length = 64)
    private String ownerId;

    @Column(name = "approval_status", length = 20)
    private String approvalStatus = "APPROVED"; // "APPROVED" | "PENDING" | "REJECTED"

    @Column(name = "deposit_multiplier", nullable = false)
    private int depositMultiplier = 1;

    @Column(name = "notice_period_days", nullable = false)
    private int noticePeriodDays = 30;

    @JsonIgnore
    @Column(name = "amenities_csv", columnDefinition = "TEXT")
    private String amenitiesCsv;

    @JsonIgnore
    @Column(name = "rules_text", columnDefinition = "TEXT")
    private String rulesText;

    @Column(columnDefinition = "TEXT")
    private String description;

    public PgProperty() {}

    @JsonProperty("gallery")
    public List<String> getGallery() {
        return splitCsv(galleryCsv, ",");
    }

    @JsonProperty("gallery")
    public void setGallery(List<String> gallery) {
        this.galleryCsv = gallery == null ? "" : String.join(",", gallery);
    }

    @JsonProperty("amenities")
    public List<String> getAmenities() {
        return splitCsv(amenitiesCsv, ",");
    }

    @JsonProperty("amenities")
    public void setAmenities(List<String> amenities) {
        this.amenitiesCsv = amenities == null ? "" : String.join(",", amenities);
    }

    @JsonProperty("rules")
    public List<String> getRules() {
        return splitCsv(rulesText, "\\|\\|");
    }

    @JsonProperty("rules")
    public void setRules(List<String> rules) {
        this.rulesText = rules == null ? "" : String.join("||", rules);
    }

    private List<String> splitCsv(String raw, String regex) {
        if (raw == null || raw.isBlank()) return Collections.emptyList();
        return Arrays.stream(raw.split(regex))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public int getReviews() { return reviews; }
    public void setReviews(int reviews) { this.reviews = reviews; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getGalleryCsv() { return galleryCsv; }
    public void setGalleryCsv(String galleryCsv) { this.galleryCsv = galleryCsv; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getOwnerPhone() { return ownerPhone; }
    public void setOwnerPhone(String ownerPhone) { this.ownerPhone = ownerPhone; }

    public String getOwnerUpiId() { return ownerUpiId; }
    public void setOwnerUpiId(String ownerUpiId) { this.ownerUpiId = ownerUpiId; }

    public String getOwnerId() { return ownerId; }
    public void setOwnerId(String ownerId) { this.ownerId = ownerId; }

    public String getApprovalStatus() { return approvalStatus == null ? "APPROVED" : approvalStatus; }
    public void setApprovalStatus(String approvalStatus) { this.approvalStatus = approvalStatus; }

    public int getDepositMultiplier() { return depositMultiplier; }
    public void setDepositMultiplier(int depositMultiplier) { this.depositMultiplier = depositMultiplier; }

    public int getNoticePeriodDays() { return noticePeriodDays; }
    public void setNoticePeriodDays(int noticePeriodDays) { this.noticePeriodDays = noticePeriodDays; }

    public String getAmenitiesCsv() { return amenitiesCsv; }
    public void setAmenitiesCsv(String amenitiesCsv) { this.amenitiesCsv = amenitiesCsv; }

    public String getRulesText() { return rulesText; }
    public void setRulesText(String rulesText) { this.rulesText = rulesText; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
