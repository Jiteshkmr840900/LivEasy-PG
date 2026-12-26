package com.staynest.pg.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "property_id", nullable = false, length = 64)
    private String propertyId;

    @Column(name = "room_number", nullable = false, length = 20)
    private String number;

    @Column(nullable = false)
    private int floor = 1;

    @Column(nullable = false, length = 20)
    private String sharing;

    @Column(name = "total_beds", nullable = false)
    private int totalBeds = 1;

    @Column(nullable = false)
    private int rent;

    @Column(nullable = false)
    private boolean ac = false;

    @Column(name = "attached_bath", nullable = false)
    private boolean attachedBath = false;

    public Room() {}

    public Room(String id, String propertyId, String number, int floor, String sharing,
                int totalBeds, int rent, boolean ac, boolean attachedBath) {
        this.id = id;
        this.propertyId = propertyId;
        this.number = number;
        this.floor = floor;
        this.sharing = sharing;
        this.totalBeds = totalBeds;
        this.rent = rent;
        this.ac = ac;
        this.attachedBath = attachedBath;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getPropertyId() { return propertyId; }
    public void setPropertyId(String propertyId) { this.propertyId = propertyId; }

    public String getNumber() { return number; }
    public void setNumber(String number) { this.number = number; }

    public int getFloor() { return floor; }
    public void setFloor(int floor) { this.floor = floor; }

    public String getSharing() { return sharing; }
    public void setSharing(String sharing) { this.sharing = sharing; }

    public int getTotalBeds() { return totalBeds; }
    public void setTotalBeds(int totalBeds) { this.totalBeds = totalBeds; }

    public int getRent() { return rent; }
    public void setRent(int rent) { this.rent = rent; }

    public boolean isAc() { return ac; }
    public void setAc(boolean ac) { this.ac = ac; }

    public boolean isAttachedBath() { return attachedBath; }
    public void setAttachedBath(boolean attachedBath) { this.attachedBath = attachedBath; }
}
