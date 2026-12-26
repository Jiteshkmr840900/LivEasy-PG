package com.staynest.pg.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "tenants")
public class Tenant {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 40)
    private String phone;

    @Column(length = 120)
    private String email;

    @Column(name = "property_id", nullable = false, length = 64)
    private String propertyId;

    @Column(name = "room_id", nullable = false, length = 64)
    private String roomId;

    @Column(name = "bed_no", nullable = false)
    private int bedNo = 1;

    @Column(nullable = false)
    private int rent;

    @Column(nullable = false)
    private int deposit;

    @Column(name = "check_in", nullable = false, length = 20)
    private String checkIn;

    @Column(name = "id_type", nullable = false, length = 40)
    private String idType = "Aadhaar";

    @Column(name = "id_verified", nullable = false)
    private boolean idVerified = false;

    @Column(nullable = false, length = 30)
    private String status = "Active";

    public Tenant() {}

    public Tenant(String id, String name, String phone, String email, String propertyId,
                  String roomId, int bedNo, int rent, int deposit, String checkIn,
                  String idType, boolean idVerified, String status) {
        this.id = id;
        this.name = name;
        this.phone = phone;
        this.email = email;
        this.propertyId = propertyId;
        this.roomId = roomId;
        this.bedNo = bedNo;
        this.rent = rent;
        this.deposit = deposit;
        this.checkIn = checkIn;
        this.idType = idType;
        this.idVerified = idVerified;
        this.status = status;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPropertyId() { return propertyId; }
    public void setPropertyId(String propertyId) { this.propertyId = propertyId; }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }

    public int getBedNo() { return bedNo; }
    public void setBedNo(int bedNo) { this.bedNo = bedNo; }

    public int getRent() { return rent; }
    public void setRent(int rent) { this.rent = rent; }

    public int getDeposit() { return deposit; }
    public void setDeposit(int deposit) { this.deposit = deposit; }

    public String getCheckIn() { return checkIn; }
    public void setCheckIn(String checkIn) { this.checkIn = checkIn; }

    public String getIdType() { return idType; }
    public void setIdType(String idType) { this.idType = idType; }

    public boolean isIdVerified() { return idVerified; }
    public void setIdVerified(boolean idVerified) { this.idVerified = idVerified; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
