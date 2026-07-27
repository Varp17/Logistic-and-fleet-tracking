-- ============================================================
-- FleetTrack Pro — MySQL Database Schema
-- Run this file first, then seed.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS fleettrack_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fleettrack_db;

-- ─── 1. USERS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('customer','driver','fleet_manager','warehouse','admin') NOT NULL,
    company VARCHAR(150),
    is_active BOOLEAN DEFAULT TRUE,
    profile_image VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB;

-- ─── 2. VEHICLES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vehicles (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    registration_number VARCHAR(20) UNIQUE NOT NULL,
    type ENUM('truck','van','container','refrigerated','bike','tempo') NOT NULL,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    capacity_kg INT NOT NULL,
    volume_cbm DECIMAL(8,2),
    fuel_type ENUM('diesel','petrol','cng','electric','hybrid') NOT NULL,
    fuel_tank_capacity INT,
    avg_mileage DECIMAL(5,2),
    purchase_date DATE,
    status ENUM('available','assigned','loading','in_transit','maintenance','out_of_service') DEFAULT 'available',
    depot_location VARCHAR(100),
    current_lat DECIMAL(10,7),
    current_lng DECIMAL(10,7),
    current_speed INT DEFAULT 0,
    fuel_level INT DEFAULT 100,
    engine_status ENUM('on','off','idle') DEFAULT 'off',
    odometer INT DEFAULT 0,
    maintenance_score INT DEFAULT 100,
    total_trips INT DEFAULT 0,
    assigned_driver_id VARCHAR(36),
    gps_device_id VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_registration (registration_number)
) ENGINE=InnoDB;

-- ─── 3. DRIVERS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS drivers (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    license_number VARCHAR(30) UNIQUE NOT NULL,
    license_expiry DATE NOT NULL,
    experience INT DEFAULT 0,
    rating DECIMAL(3,1) DEFAULT 5.0,
    driving_score INT DEFAULT 100,
    status ENUM('available','on_trip','off_duty','on_leave','suspended') DEFAULT 'available',
    assigned_vehicle_id VARCHAR(36),
    trips_this_month INT DEFAULT 0,
    total_trips INT DEFAULT 0,
    total_km INT DEFAULT 0,
    salary DECIMAL(10,2),
    violations INT DEFAULT 0,
    join_date DATE,
    emergency_contact VARCHAR(100),
    blood_group VARCHAR(5),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_user (user_id)
) ENGINE=InnoDB;

-- ─── 4. SHIPMENTS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shipments (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    tracking_number VARCHAR(30) UNIQUE NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    customer_name VARCHAR(100),
    driver_id VARCHAR(36),
    vehicle_id VARCHAR(36),
    status ENUM('submitted','confirmed','vehicle_assigned','driver_assigned','loaded','in_transit','at_checkpoint','out_for_delivery','delivered','cancelled','returned','delayed') DEFAULT 'submitted',
    priority ENUM('standard','express','critical') DEFAULT 'standard',

    -- Pickup Address
    pickup_street VARCHAR(200),
    pickup_city VARCHAR(100) NOT NULL,
    pickup_state VARCHAR(100),
    pickup_pincode VARCHAR(10),
    pickup_country VARCHAR(50) DEFAULT 'India',
    pickup_contact_name VARCHAR(100),
    pickup_contact_phone VARCHAR(20),
    pickup_date DATE,
    pickup_time_slot VARCHAR(50),

    -- Delivery Address
    delivery_street VARCHAR(200),
    delivery_city VARCHAR(100) NOT NULL,
    delivery_state VARCHAR(100),
    delivery_pincode VARCHAR(10),
    delivery_country VARCHAR(50) DEFAULT 'India',
    delivery_contact_name VARCHAR(100),
    delivery_contact_phone VARCHAR(20),

    -- Cargo
    cargo_type VARCHAR(100),
    cargo_weight DECIMAL(10,2),
    cargo_volume DECIMAL(10,2),
    cargo_quantity INT,
    cargo_description TEXT,
    cargo_value DECIMAL(12,2),
    is_fragile BOOLEAN DEFAULT FALSE,
    is_hazardous BOOLEAN DEFAULT FALSE,
    requires_cold_chain BOOLEAN DEFAULT FALSE,

    -- Pricing
    price DECIMAL(12,2),
    base_rate DECIMAL(12,2),
    fuel_surcharge DECIMAL(10,2),
    gst DECIMAL(10,2),
    distance_km INT,

    -- Dates
    estimated_delivery DATETIME,
    actual_delivery DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL,
    INDEX idx_tracking (tracking_number),
    INDEX idx_customer (customer_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- ─── 5. SHIPMENT STATUS HISTORY ──────────────────────────────
CREATE TABLE IF NOT EXISTS shipment_status_history (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    shipment_id VARCHAR(36) NOT NULL,
    status VARCHAR(50) NOT NULL,
    note TEXT,
    location VARCHAR(200),
    created_by VARCHAR(36),
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
    INDEX idx_shipment (shipment_id)
) ENGINE=InnoDB;

-- ─── 6. ROUTES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS routes (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    shipment_id VARCHAR(36),
    vehicle_id VARCHAR(36),
    driver_id VARCHAR(36),
    start_city VARCHAR(100),
    start_lat DECIMAL(10,7),
    start_lng DECIMAL(10,7),
    end_city VARCHAR(100),
    end_lat DECIMAL(10,7),
    end_lng DECIMAL(10,7),
    total_distance INT,
    estimated_duration INT,
    actual_duration INT,
    status ENUM('planned','active','completed','cancelled') DEFAULT 'planned',
    optimization_type ENUM('fastest','shortest','least_fuel') DEFAULT 'fastest',
    fuel_estimate DECIMAL(10,2),
    toll_cost DECIMAL(10,2),
    started_at DATETIME,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE SET NULL,
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- ─── 7. MAINTENANCE RECORDS ──────────────────────────────────
CREATE TABLE IF NOT EXISTS maintenance_records (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    vehicle_id VARCHAR(36) NOT NULL,
    type ENUM('oil_change','brake_check','tyre_rotation','battery','alignment','general','engine','transmission','electrical') NOT NULL,
    description TEXT,
    status ENUM('scheduled','in_progress','completed','overdue','cancelled') DEFAULT 'scheduled',
    scheduled_date DATE,
    completed_date DATE,
    cost DECIMAL(10,2) DEFAULT 0,
    technician VARCHAR(100),
    service_center VARCHAR(200),
    odometer_at_service INT,
    next_service_km INT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    INDEX idx_vehicle (vehicle_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- ─── 8. FUEL LOGS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fuel_logs (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    vehicle_id VARCHAR(36) NOT NULL,
    driver_id VARCHAR(36),
    quantity DECIMAL(8,2) NOT NULL,
    price_per_liter DECIMAL(6,2) NOT NULL,
    total_cost DECIMAL(10,2) NOT NULL,
    station VARCHAR(200),
    city VARCHAR(100),
    odometer INT,
    fuel_type ENUM('diesel','petrol','cng','electric') DEFAULT 'diesel',
    receipt_number VARCHAR(50),
    receipt_image_url VARCHAR(255),
    verified BOOLEAN DEFAULT FALSE,
    verified_by VARCHAR(36),
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL,
    INDEX idx_vehicle (vehicle_id),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB;

-- ─── 9. INVOICES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    invoice_number VARCHAR(30) UNIQUE NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    shipment_id VARCHAR(36),
    status ENUM('draft','sent','paid','overdue','cancelled') DEFAULT 'draft',
    subtotal DECIMAL(12,2) NOT NULL,
    gst DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(12,2) NOT NULL,
    currency VARCHAR(5) DEFAULT 'INR',
    issued_date DATE,
    due_date DATE,
    paid_date DATE,
    payment_method VARCHAR(50),
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE SET NULL,
    INDEX idx_customer (customer_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- ─── 10. INVOICE LINE ITEMS ──────────────────────────────────
CREATE TABLE IF NOT EXISTS invoice_line_items (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    invoice_id VARCHAR(36) NOT NULL,
    description VARCHAR(255) NOT NULL,
    quantity INT DEFAULT 1,
    rate DECIMAL(10,2) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    sort_order INT DEFAULT 0,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ─── 11. PACKAGES ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS packages (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    shipment_id VARCHAR(36),
    barcode VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255),
    weight DECIMAL(8,2),
    dimensions VARCHAR(50),
    status ENUM('received','stored','loaded','in_transit','delivered','damaged','lost') DEFAULT 'received',
    location VARCHAR(100),
    scanned_at DATETIME,
    delivered_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE SET NULL,
    INDEX idx_barcode (barcode),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- ─── 12. LOADING DOCKS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS loading_docks (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(50) UNIQUE NOT NULL,
    warehouse_location VARCHAR(100),
    status ENUM('available','loading','unloading','maintenance','closed') DEFAULT 'available',
    vehicle_id VARCHAR(36),
    shipment_id VARCHAR(36),
    assigned_at DATETIME,
    estimated_completion DATETIME,
    notes VARCHAR(255),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ─── 13. NOTIFICATIONS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    type ENUM('info','warning','success','error','alert') DEFAULT 'info',
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    link VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_unread (user_id, is_read),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- ─── 14. AUDIT LOGS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36),
    user_email VARCHAR(150),
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100),
    resource_id VARCHAR(36),
    old_value JSON,
    new_value JSON,
    ip_address VARCHAR(45),
    status ENUM('success','error','warning') DEFAULT 'success',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB;

-- ─── 15. SUPPORT TICKETS ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS support_tickets (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    ticket_number VARCHAR(20) UNIQUE NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    shipment_id VARCHAR(36),
    subject VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('open','in_progress','resolved','closed') DEFAULT 'open',
    priority ENUM('low','medium','high','critical') DEFAULT 'medium',
    assigned_to VARCHAR(36),
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_customer (customer_id)
) ENGINE=InnoDB;

-- ─── 16. TICKET MESSAGES ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS ticket_messages (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    ticket_id VARCHAR(36) NOT NULL,
    sender_id VARCHAR(36),
    sender_name VARCHAR(100),
    message TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE
) ENGINE=InnoDB;
