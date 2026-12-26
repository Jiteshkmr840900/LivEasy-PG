package com.staynest.pg.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "leaving_requests")
public class LeavingRequest {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "user_id", length = 64)
    private String userId;

    @Column(name = "property_id", nullable = false, length = 64)
    private String propertyId;

    @Column(name = "room_id", length = 64)
    private String roomId;

    @Column(name = "tenant_name", nullable = false, length = 120)
    private String tenantName;

    @Column(name = "room_number", length = 20)
    private String roomNumber;

    @Column(name = "notice_submission_date", nullable = false, length = 20)
    private String noticeSubmissionDate;

    @Column(name = "proposed_leaving_date", nullable = false, length = 20)
    private String proposedLeavingDate;

    @Column(length = 200)
    private String reason;

    @Column(columnDefinition = "TEXT")
    private String message;

    @Column(name = "original_deposit", nullable = false)
    private int originalDeposit;

    @Column(name = "refundable_amount", nullable = false)
    private int refundableAmount;

    @Column(name = "non_refundable_amount", nullable = false)
    private int nonRefundableAmount;

    @Column(name = "outstanding_rent", nullable = false)
    private int outstandingRent;

    @Column(name = "final_refund_payable", nullable = false)
    private int finalRefundPayable;

    @Column(name = "refund_eligibility", nullable = false, length = 30)
    private String refundEligibility; // REFUND_ELIGIBLE | REFUND_NOT_ELIGIBLE

    @Column(name = "notice_status", nullable = false, length = 30)
    private String noticeStatus = "NOTICE_SUBMITTED"; // NOTICE_SUBMITTED | NOTICE_APPROVED | NOTICE_REJECTED

    @Column(name = "refund_status", nullable = false, length = 30)
    private String refundStatus = "REFUND_PENDING"; // REFUND_PENDING | REFUNDED | NOT_APPLICABLE

    @Column(name = "owner_response", length = 255)
    private String ownerResponse;

    public LeavingRequest() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getPropertyId() { return propertyId; }
    public void setPropertyId(String propertyId) { this.propertyId = propertyId; }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }

    public String getTenantName() { return tenantName; }
    public void setTenantName(String tenantName) { this.tenantName = tenantName; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getNoticeSubmissionDate() { return noticeSubmissionDate; }
    public void setNoticeSubmissionDate(String noticeSubmissionDate) { this.noticeSubmissionDate = noticeSubmissionDate; }

    public String getProposedLeavingDate() { return proposedLeavingDate; }
    public void setProposedLeavingDate(String proposedLeavingDate) { this.proposedLeavingDate = proposedLeavingDate; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public int getOriginalDeposit() { return originalDeposit; }
    public void setOriginalDeposit(int originalDeposit) { this.originalDeposit = originalDeposit; }

    public int getRefundableAmount() { return refundableAmount; }
    public void setRefundableAmount(int refundableAmount) { this.refundableAmount = refundableAmount; }

    public int getNonRefundableAmount() { return nonRefundableAmount; }
    public void setNonRefundableAmount(int nonRefundableAmount) { this.nonRefundableAmount = nonRefundableAmount; }

    public int getOutstandingRent() { return outstandingRent; }
    public void setOutstandingRent(int outstandingRent) { this.outstandingRent = outstandingRent; }

    public int getFinalRefundPayable() { return finalRefundPayable; }
    public void setFinalRefundPayable(int finalRefundPayable) { this.finalRefundPayable = finalRefundPayable; }

    public String getRefundEligibility() { return refundEligibility; }
    public void setRefundEligibility(String refundEligibility) { this.refundEligibility = refundEligibility; }

    public String getNoticeStatus() { return noticeStatus; }
    public void setNoticeStatus(String noticeStatus) { this.noticeStatus = noticeStatus; }

    public String getRefundStatus() { return refundStatus; }
    public void setRefundStatus(String refundStatus) { this.refundStatus = refundStatus; }

    public String getOwnerResponse() { return ownerResponse; }
    public void setOwnerResponse(String ownerResponse) { this.ownerResponse = ownerResponse; }
}
