package com.staynest.pg.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "rent_payments")
public class RentPayment {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "rent_month", nullable = false, length = 7)
    private String month;

    @Column(nullable = false)
    private int amount;

    @Column(name = "due_date", nullable = false, length = 20)
    private String dueDate;

    @Column(nullable = false, length = 20)
    private String status = "Pending";

    @Column(name = "paid_date", length = 20)
    private String paidDate;

    @Column(name = "payment_mode", length = 30)
    private String mode;

    @Column(name = "receipt_no", length = 60)
    private String receiptNo;

    @Column(name = "monthly_rent")
    private Integer monthlyRent;

    @Column(name = "security_deposit")
    private Integer securityDeposit = 0;

    @Column(name = "late_fee")
    private Integer lateFee = 0;

    @Column(name = "transaction_ref", length = 80)
    private String transactionRef;

    @Column(name = "rejection_reason", length = 255)
    private String rejectionReason;

    @Column(name = "approved_by", length = 64)
    private String approvedBy;

    @Column(name = "approved_at", length = 20)
    private String approvedAt;

    public RentPayment() {}

    public RentPayment(String id, String tenantId, String month, int amount, String dueDate,
                       String status, String paidDate, String mode, String receiptNo) {
        this.id = id;
        this.tenantId = tenantId;
        this.month = month;
        this.amount = amount;
        this.dueDate = dueDate;
        this.status = status;
        this.paidDate = paidDate;
        this.mode = mode;
        this.receiptNo = receiptNo;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }

    public int getAmount() { return amount; }
    public void setAmount(int amount) { this.amount = amount; }

    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPaidDate() { return paidDate; }
    public void setPaidDate(String paidDate) { this.paidDate = paidDate; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public String getReceiptNo() { return receiptNo; }
    public void setReceiptNo(String receiptNo) { this.receiptNo = receiptNo; }

    public Integer getMonthlyRent() { return monthlyRent != null ? monthlyRent : amount; }
    public void setMonthlyRent(Integer monthlyRent) { this.monthlyRent = monthlyRent; }

    public Integer getSecurityDeposit() { return securityDeposit != null ? securityDeposit : 0; }
    public void setSecurityDeposit(Integer securityDeposit) { this.securityDeposit = securityDeposit; }

    public Integer getLateFee() { return lateFee != null ? lateFee : 0; }
    public void setLateFee(Integer lateFee) { this.lateFee = lateFee; }

    public String getTransactionRef() { return transactionRef; }
    public void setTransactionRef(String transactionRef) { this.transactionRef = transactionRef; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public String getApprovedBy() { return approvedBy; }
    public void setApprovedBy(String approvedBy) { this.approvedBy = approvedBy; }

    public String getApprovedAt() { return approvedAt; }
    public void setApprovedAt(String approvedAt) { this.approvedAt = approvedAt; }
}
