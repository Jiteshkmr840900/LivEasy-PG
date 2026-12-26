package com.staynest.pg.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "booking_requests")
public class BookingRequest {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "property_id", nullable = false, length = 64)
    private String propertyId;

    @Column(name = "room_id", nullable = false, length = 64)
    private String roomId;

    @Column(name = "applicant_name", nullable = false, length = 120)
    private String applicantName;

    @Column(nullable = false, length = 40)
    private String phone;

    @Column(length = 120)
    private String email;

    @Column(name = "move_in_date", length = 20)
    private String moveInDate;

    @Column(name = "request_type", nullable = false, length = 40)
    private String type;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false, length = 20)
    private String status = "Pending";

    @Column(name = "created_at", nullable = false, length = 20)
    private String createdAt;

    @Column(name = "user_id", length = 64)
    private String userId;

    @Column(length = 40)
    private String occupation;

    @Column(length = 120)
    private String organization;

    @Column(name = "id_proof_type", length = 40)
    private String idProofType;

    @Column(name = "id_proof_number", length = 60)
    private String idProofNumber;

    @Column(name = "stay_duration", length = 40)
    private String stayDuration;

    @Column(name = "emergency_contact", length = 120)
    private String emergencyContact;

    @Column(name = "payment_option", length = 30)
    private String paymentOption;

    @Column(name = "payment_method", length = 40)
    private String paymentMethod;

    @Column(name = "payment_status", length = 20)
    private String paymentStatus = "Unpaid";

    @Column(name = "amount_paid")
    private Integer amountPaid = 0;

    @Column(name = "transaction_id", length = 64)
    private String transactionId;

    @Column(name = "paid_at", length = 30)
    private String paidAt;

    public BookingRequest() {}

    public BookingRequest(String id, String propertyId, String roomId, String applicantName,
                          String phone, String email, String moveInDate, String type,
                          String notes, String status, String createdAt) {
        this.id = id;
        this.propertyId = propertyId;
        this.roomId = roomId;
        this.applicantName = applicantName;
        this.phone = phone;
        this.email = email;
        this.moveInDate = moveInDate;
        this.type = type;
        this.notes = notes;
        this.status = status;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getPropertyId() { return propertyId; }
    public void setPropertyId(String propertyId) { this.propertyId = propertyId; }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }

    public String getApplicantName() { return applicantName; }
    public void setApplicantName(String applicantName) { this.applicantName = applicantName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getMoveInDate() { return moveInDate; }
    public void setMoveInDate(String moveInDate) { this.moveInDate = moveInDate; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getOccupation() { return occupation; }
    public void setOccupation(String occupation) { this.occupation = occupation; }

    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }

    public String getIdProofType() { return idProofType; }
    public void setIdProofType(String idProofType) { this.idProofType = idProofType; }

    public String getIdProofNumber() { return idProofNumber; }
    public void setIdProofNumber(String idProofNumber) { this.idProofNumber = idProofNumber; }

    public String getStayDuration() { return stayDuration; }
    public void setStayDuration(String stayDuration) { this.stayDuration = stayDuration; }

    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }

    public String getPaymentOption() { return paymentOption; }
    public void setPaymentOption(String paymentOption) { this.paymentOption = paymentOption; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public Integer getAmountPaid() { return amountPaid; }
    public void setAmountPaid(Integer amountPaid) { this.amountPaid = amountPaid; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getPaidAt() { return paidAt; }
    public void setPaidAt(String paidAt) { this.paidAt = paidAt; }
}
