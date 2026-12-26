package com.staynest.pg.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "food_menu")
public class FoodMenuItem {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "day_name", nullable = false, length = 20)
    private String day;

    @Column(name = "day_order", nullable = false)
    private int dayOrder = 1;

    @Column(length = 200)
    private String breakfast;

    @Column(length = 200)
    private String lunch;

    @Column(length = 200)
    private String dinner;

    public FoodMenuItem() {}

    public FoodMenuItem(String id, String day, int dayOrder, String breakfast, String lunch, String dinner) {
        this.id = id;
        this.day = day;
        this.dayOrder = dayOrder;
        this.breakfast = breakfast;
        this.lunch = lunch;
        this.dinner = dinner;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDay() { return day; }
    public void setDay(String day) { this.day = day; }

    public int getDayOrder() { return dayOrder; }
    public void setDayOrder(int dayOrder) { this.dayOrder = dayOrder; }

    public String getBreakfast() { return breakfast; }
    public void setBreakfast(String breakfast) { this.breakfast = breakfast; }

    public String getLunch() { return lunch; }
    public void setLunch(String lunch) { this.lunch = lunch; }

    public String getDinner() { return dinner; }
    public void setDinner(String dinner) { this.dinner = dinner; }
}
