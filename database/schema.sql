
-- =========================================
-- Lead Management System Database Schema
-- =========================================

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS lead_management;

USE lead_management;


-- =========================================
-- 1. LEADS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS leads (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    company VARCHAR(150),
    message TEXT,

    status ENUM(
        'New',
        'Contacted',
        'Qualified',
        'Closed'
    ) NOT NULL DEFAULT 'New',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);


-- =========================================
-- 2. LEAD ANALYSES TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS lead_analyses (
    id INT AUTO_INCREMENT PRIMARY KEY,

    lead_id INT NOT NULL,

    classification ENUM(
        'Hot',
        'Warm',
        'Cold'
    ) NOT NULL,

    summary TEXT NOT NULL,
    recommended_action TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_analysis_lead
        FOREIGN KEY (lead_id)
        REFERENCES leads(id)
        ON DELETE CASCADE
);


-- =========================================
-- 3. INTEGRATION LOGS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS integration_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,

    lead_id INT NULL,

    service VARCHAR(100) NOT NULL,

    action VARCHAR(100) NOT NULL,

    status ENUM(
        'Success',
        'Failed'
    ) NOT NULL,

    response_message TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_integration_lead
        FOREIGN KEY (lead_id)
        REFERENCES leads(id)
        ON DELETE SET NULL
);
