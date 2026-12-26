-- StayNest PG — MySQL 8.0 Database Schema
-- Optional manual script for MySQL Workbench (Spring Boot also auto-creates tables via JPA)

CREATE DATABASE IF NOT EXISTS staynest_pg
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE staynest_pg;

CREATE TABLE IF NOT EXISTS pg_properties (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    city VARCHAR(80) NOT NULL,
    area VARCHAR(120) NOT NULL,
    address VARCHAR(300) NOT NULL,
    gender VARCHAR(20) NOT NULL,
    rating DOUBLE NOT NULL DEFAULT 4.5,
    reviews INT NOT NULL DEFAULT 0,
    image VARCHAR(255),
    gallery_csv TEXT,
    owner_name VARCHAR(120) NOT NULL,
    owner_phone VARCHAR(40) NOT NULL,
    owner_upi_id VARCHAR(120) NULL,
    deposit_multiplier INT NOT NULL DEFAULT 1,
    notice_period_days INT NOT NULL DEFAULT 30,
    amenities_csv TEXT,
    rules_text TEXT,
    description TEXT
);

CREATE TABLE IF NOT EXISTS rooms (
    id VARCHAR(64) PRIMARY KEY,
    property_id VARCHAR(64) NOT NULL,
    room_number VARCHAR(20) NOT NULL,
    floor INT NOT NULL DEFAULT 1,
    sharing VARCHAR(20) NOT NULL,
    total_beds INT NOT NULL,
    rent INT NOT NULL,
    ac BOOLEAN NOT NULL DEFAULT FALSE,
    attached_bath BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_rooms_property FOREIGN KEY (property_id) REFERENCES pg_properties(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    email VARCHAR(120),
    property_id VARCHAR(64) NOT NULL,
    room_id VARCHAR(64) NOT NULL,
    bed_no INT NOT NULL,
    rent INT NOT NULL,
    deposit INT NOT NULL,
    check_in DATE NOT NULL,
    id_type VARCHAR(40) NOT NULL,
    id_verified BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'Active',
    CONSTRAINT fk_tenants_property FOREIGN KEY (property_id) REFERENCES pg_properties(id),
    CONSTRAINT fk_tenants_room FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE IF NOT EXISTS rent_payments (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    rent_month VARCHAR(7) NOT NULL,
    amount INT NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    paid_date DATE NULL,
    payment_mode VARCHAR(30) NULL,
    receipt_no VARCHAR(60) NULL,
    CONSTRAINT fk_payments_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(40),
    password_hash VARCHAR(128) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    tenant_id VARCHAR(64) NULL,
    created_at DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS booking_requests (
    id VARCHAR(64) PRIMARY KEY,
    property_id VARCHAR(64) NOT NULL,
    room_id VARCHAR(64) NOT NULL,
    applicant_name VARCHAR(120) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    email VARCHAR(120),
    move_in_date DATE,
    request_type VARCHAR(40) NOT NULL,
    notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    created_at DATE NOT NULL,
    user_id VARCHAR(64) NULL,
    occupation VARCHAR(40) NULL,
    organization VARCHAR(120) NULL,
    id_proof_type VARCHAR(40) NULL,
    id_proof_number VARCHAR(60) NULL,
    stay_duration VARCHAR(40) NULL,
    emergency_contact VARCHAR(120) NULL,
    payment_option VARCHAR(30) NULL,
    payment_method VARCHAR(40) NULL,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'Unpaid',
    amount_paid INT NOT NULL DEFAULT 0,
    transaction_id VARCHAR(64) NULL,
    paid_at VARCHAR(30) NULL,
    CONSTRAINT fk_bookings_property FOREIGN KEY (property_id) REFERENCES pg_properties(id),
    CONSTRAINT fk_bookings_room FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE IF NOT EXISTS complaints (
    id VARCHAR(64) PRIMARY KEY,
    property_id VARCHAR(64) NOT NULL,
    room_number VARCHAR(20) NOT NULL,
    tenant_name VARCHAR(120) NOT NULL,
    category VARCHAR(40) NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT,
    status VARCHAR(25) NOT NULL DEFAULT 'Open',
    priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
    created_at DATE NOT NULL,
    CONSTRAINT fk_complaints_property FOREIGN KEY (property_id) REFERENCES pg_properties(id)
);

CREATE TABLE IF NOT EXISTS food_menu (
    id VARCHAR(64) PRIMARY KEY,
    day_name VARCHAR(20) NOT NULL,
    day_order INT NOT NULL DEFAULT 1,
    breakfast VARCHAR(200),
    lunch VARCHAR(200),
    dinner VARCHAR(200)
);
