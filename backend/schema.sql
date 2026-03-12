-- ============================================================
-- SMARTLIB - Smart Library Management System
-- Complete Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUM TYPES
-- ============================================================

CREATE TYPE user_role AS ENUM ('admin', 'staff', 'student');
CREATE TYPE issue_status AS ENUM ('issued', 'returned', 'overdue', 'lost');
CREATE TYPE reservation_status AS ENUM ('pending', 'ready', 'collected', 'cancelled', 'expired');
CREATE TYPE notification_type AS ENUM ('issued', 'due_soon', 'overdue', 'returned', 'reserved', 'fine', 'general');
CREATE TYPE fine_status AS ENUM ('pending', 'paid', 'waived');
CREATE TYPE book_condition AS ENUM ('excellent', 'good', 'fair', 'poor', 'damaged');

-- ============================================================
-- ROLES TABLE
-- ============================================================

CREATE TABLE roles (
    id          SERIAL PRIMARY KEY,
    name        user_role NOT NULL UNIQUE,
    description TEXT,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO roles (name, description) VALUES
    ('admin',   'Full system access and configuration'),
    ('staff',   'Can issue and return books, manage records'),
    ('student', 'Can search, reserve and borrow books');

-- ============================================================
-- USERS TABLE
-- ============================================================

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(150) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            user_role NOT NULL DEFAULT 'student',
    student_id      VARCHAR(50) UNIQUE,           -- for students
    staff_id        VARCHAR(50) UNIQUE,            -- for staff/admin
    department      VARCHAR(100),
    phone           VARCHAR(20),
    address         TEXT,
    avatar_url      TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    last_login      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email    ON users(email);
CREATE INDEX idx_users_role     ON users(role);
CREATE INDEX idx_users_student_id ON users(student_id);

-- ============================================================
-- LIBRARY SETTINGS / CONFIGURATION
-- ============================================================

CREATE TABLE library_settings (
    id                      SERIAL PRIMARY KEY,
    setting_key             VARCHAR(100) NOT NULL UNIQUE,
    setting_value           TEXT NOT NULL,
    description             TEXT,
    updated_by              UUID REFERENCES users(id),
    updated_at              TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO library_settings (setting_key, setting_value, description) VALUES
    ('fine_per_day',         '5',  'Fine amount in currency per overdue day'),
    ('max_borrow_days',      '14', 'Default maximum borrow period in days'),
    ('max_books_student',    '3',  'Maximum books a student can borrow at once'),
    ('max_books_staff',      '5',  'Maximum books a staff member can borrow at once'),
    ('reservation_expiry',   '3',  'Days before a reservation expires if not collected'),
    ('due_soon_alert_days',  '2',  'Days before due date to send reminder alert'),
    ('library_name',         'SmartLib - Smart Library Management System', 'Library name'),
    ('library_email',        'library@smartlib.edu', 'Library contact email'),
    ('library_phone',        '+1-555-0100', 'Library contact phone'),
    ('currency_symbol',      '$',  'Currency symbol for fines');

-- ============================================================
-- CATEGORIES TABLE
-- ============================================================

CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    slug        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    color       VARCHAR(7) DEFAULT '#6366f1',   -- hex color for UI badge
    icon        VARCHAR(50) DEFAULT 'Book',     -- lucide-react icon name
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    book_count  INTEGER DEFAULT 0,
    created_by  UUID REFERENCES users(id),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO categories (name, slug, description, color, icon) VALUES
    ('Computer Science',     'computer-science',     'Programming, algorithms, software engineering', '#3b82f6', 'Monitor'),
    ('Artificial Intelligence', 'artificial-intelligence', 'Machine learning, deep learning, AI systems', '#8b5cf6', 'Brain'),
    ('Data Science',         'data-science',         'Data analysis, statistics, visualization', '#06b6d4', 'BarChart2'),
    ('Networking',           'networking',           'Computer networks, protocols, security', '#f59e0b', 'Wifi'),
    ('Mathematics',          'mathematics',          'Pure and applied mathematics', '#10b981', 'Calculator'),
    ('Literature',           'literature',           'Fiction, poetry, drama, essays', '#ec4899', 'BookOpen'),
    ('History',              'history',              'World history, biographies, civilizations', '#f97316', 'Globe'),
    ('Physics',              'physics',              'Classical and modern physics', '#6366f1', 'Atom'),
    ('Chemistry',            'chemistry',            'Organic, inorganic and physical chemistry', '#84cc16', 'FlaskConical'),
    ('Economics',            'economics',            'Micro and macro economics, finance', '#14b8a6', 'TrendingUp'),
    ('Psychology',           'psychology',           'Human behavior, cognitive science', '#fb7185', 'Brain'),
    ('Engineering',          'engineering',          'Civil, mechanical, electrical engineering', '#a78bfa', 'Wrench'),
    ('Medicine',             'medicine',             'Medical science, pharmacology, anatomy', '#f43f5e', 'Heart'),
    ('Law',                  'law',                  'Constitutional, criminal, civil law', '#d97706', 'Scale'),
    ('Business',             'business',             'Management, marketing, entrepreneurship', '#0ea5e9', 'Briefcase');

-- ============================================================
-- BOOKS TABLE
-- ============================================================

CREATE TABLE books (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id         VARCHAR(20) NOT NULL UNIQUE,  -- human-readable ID like LIB-0001
    title           VARCHAR(255) NOT NULL,
    author          VARCHAR(255) NOT NULL,
    isbn            VARCHAR(20) UNIQUE,
    category_id     INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    publisher       VARCHAR(150),
    edition         VARCHAR(50),
    language        VARCHAR(50) DEFAULT 'English',
    total_copies    INTEGER NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
    available_copies INTEGER NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
    shelf_location  VARCHAR(50),
    description     TEXT,
    cover_url       TEXT,
    qr_code         TEXT,                         -- base64 QR code image
    condition       book_condition DEFAULT 'good',
    publication_year VARCHAR(4),
    pages           INTEGER,
    tags            TEXT[],                       -- searchable tags array
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    times_borrowed  INTEGER DEFAULT 0,
    date_added      TIMESTAMPTZ DEFAULT NOW(),
    added_by        UUID REFERENCES users(id),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_books_title         ON books USING gin(to_tsvector('english', title));
CREATE INDEX idx_books_author        ON books USING gin(to_tsvector('english', author));
CREATE INDEX idx_books_category      ON books(category_id);
CREATE INDEX idx_books_available     ON books(available_copies);
CREATE INDEX idx_books_book_id       ON books(book_id);
CREATE INDEX idx_books_isbn          ON books(isbn);

-- ============================================================
-- BOOK ISSUES TABLE
-- ============================================================

CREATE TABLE issues (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    issue_number    VARCHAR(20) NOT NULL UNIQUE, -- e.g. ISS-2024-0001
    book_id         UUID NOT NULL REFERENCES books(id) ON DELETE RESTRICT,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    issued_by       UUID NOT NULL REFERENCES users(id),  -- staff who issued
    issue_date      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_date        TIMESTAMPTZ NOT NULL,
    return_date     TIMESTAMPTZ,
    status          issue_status NOT NULL DEFAULT 'issued',
    notes           TEXT,
    fine_amount     DECIMAL(10,2) DEFAULT 0.00,
    fine_paid       BOOLEAN DEFAULT FALSE,
    fine_waived     BOOLEAN DEFAULT FALSE,
    renewal_count   INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_issues_book_id   ON issues(book_id);
CREATE INDEX idx_issues_user_id   ON issues(user_id);
CREATE INDEX idx_issues_status    ON issues(status);
CREATE INDEX idx_issues_due_date  ON issues(due_date);

-- ============================================================
-- RETURNS TABLE (detailed return records)
-- ============================================================

CREATE TABLE returns (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    issue_id        UUID NOT NULL REFERENCES issues(id),
    return_number   VARCHAR(20) NOT NULL UNIQUE,
    returned_by_user UUID NOT NULL REFERENCES users(id),    -- the borrower
    accepted_by     UUID NOT NULL REFERENCES users(id),     -- staff who accepted
    return_date     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_date        TIMESTAMPTZ NOT NULL,
    days_overdue    INTEGER DEFAULT 0,
    fine_amount     DECIMAL(10,2) DEFAULT 0.00,
    fine_collected  DECIMAL(10,2) DEFAULT 0.00,
    book_condition  book_condition DEFAULT 'good',
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_returns_issue_id ON returns(issue_id);

-- ============================================================
-- FINES TABLE
-- ============================================================

CREATE TABLE fines (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fine_number     VARCHAR(20) NOT NULL UNIQUE,
    issue_id        UUID REFERENCES issues(id),
    return_id       UUID REFERENCES returns(id),
    user_id         UUID NOT NULL REFERENCES users(id),
    amount          DECIMAL(10,2) NOT NULL,
    days_overdue    INTEGER DEFAULT 0,
    reason          TEXT,
    status          fine_status NOT NULL DEFAULT 'pending',
    paid_at         TIMESTAMPTZ,
    waived_by       UUID REFERENCES users(id),
    waived_at       TIMESTAMPTZ,
    waive_reason    TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_fines_user_id ON fines(user_id);
CREATE INDEX idx_fines_status  ON fines(status);

-- ============================================================
-- RESERVATIONS TABLE
-- ============================================================

CREATE TABLE reservations (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_number VARCHAR(20) NOT NULL UNIQUE,
    book_id         UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reservation_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expiry_date     TIMESTAMPTZ NOT NULL,
    status          reservation_status NOT NULL DEFAULT 'pending',
    notified_at     TIMESTAMPTZ,
    collected_at    TIMESTAMPTZ,
    cancelled_at    TIMESTAMPTZ,
    cancel_reason   TEXT,
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reservations_book_id ON reservations(book_id);
CREATE INDEX idx_reservations_user_id ON reservations(user_id);
CREATE INDEX idx_reservations_status  ON reservations(status);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================

CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    message         TEXT NOT NULL,
    type            notification_type NOT NULL DEFAULT 'general',
    related_book_id UUID REFERENCES books(id) ON DELETE SET NULL,
    related_issue_id UUID REFERENCES issues(id) ON DELETE SET NULL,
    is_read         BOOLEAN DEFAULT FALSE,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ============================================================
-- ACTIVITY LOGS TABLE
-- ============================================================

CREATE TABLE activity_logs (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
    action      VARCHAR(100) NOT NULL,
    entity      VARCHAR(50),
    entity_id   TEXT,
    description TEXT,
    ip_address  INET,
    user_agent  TEXT,
    metadata    JSONB,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_user_id   ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_action    ON activity_logs(action);
CREATE INDEX idx_activity_logs_created   ON activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_entity    ON activity_logs(entity, entity_id);

-- ============================================================
-- BOOK REVIEWS TABLE
-- ============================================================

CREATE TABLE book_reviews (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id     UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating      INTEGER CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(book_id, user_id)
);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_books_updated_at
    BEFORE UPDATE ON books FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_issues_updated_at
    BEFORE UPDATE ON issues FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_fines_updated_at
    BEFORE UPDATE ON fines FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_reservations_updated_at
    BEFORE UPDATE ON reservations FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_categories_updated_at
    BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to auto-generate sequential book_id
CREATE SEQUENCE book_seq START 1;
CREATE OR REPLACE FUNCTION generate_book_id()
RETURNS VARCHAR AS $$
BEGIN
    RETURN 'LIB-' || LPAD(nextval('book_seq')::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to auto-generate issue numbers
CREATE SEQUENCE issue_seq START 1;
CREATE OR REPLACE FUNCTION generate_issue_number()
RETURNS VARCHAR AS $$
BEGIN
    RETURN 'ISS-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('issue_seq')::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to generate return numbers
CREATE SEQUENCE return_seq START 1;
CREATE OR REPLACE FUNCTION generate_return_number()
RETURNS VARCHAR AS $$
BEGIN
    RETURN 'RET-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('return_seq')::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to generate fine numbers
CREATE SEQUENCE fine_seq START 1;
CREATE OR REPLACE FUNCTION generate_fine_number()
RETURNS VARCHAR AS $$
BEGIN
    RETURN 'FIN-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('fine_seq')::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to generate reservation numbers
CREATE SEQUENCE reservation_seq START 1;
CREATE OR REPLACE FUNCTION generate_reservation_number()
RETURNS VARCHAR AS $$
BEGIN
    RETURN 'RES-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('reservation_seq')::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================

CREATE OR REPLACE VIEW active_issues_view AS
SELECT
    i.id,
    i.issue_number,
    b.title AS book_title,
    b.author,
    b.book_id AS book_code,
    u.name AS borrower_name,
    u.email AS borrower_email,
    u.role AS borrower_role,
    u.student_id,
    s.name AS issued_by_name,
    i.issue_date,
    i.due_date,
    i.status,
    i.renewal_count,
    GREATEST(0, EXTRACT(DAY FROM NOW() - i.due_date)::INTEGER) AS days_overdue,
    CASE WHEN NOW() > i.due_date AND i.status = 'issued' THEN TRUE ELSE FALSE END AS is_overdue
FROM issues i
JOIN books b ON i.book_id = b.id
JOIN users u ON i.user_id = u.id
JOIN users s ON i.issued_by = s.id
WHERE i.status IN ('issued', 'overdue');

CREATE OR REPLACE VIEW overdue_books_view AS
SELECT * FROM active_issues_view WHERE is_overdue = TRUE;

CREATE OR REPLACE VIEW dashboard_stats_view AS
SELECT
    (SELECT COUNT(*) FROM books WHERE is_active = TRUE) AS total_books,
    (SELECT SUM(total_copies) FROM books WHERE is_active = TRUE) AS total_copies,
    (SELECT SUM(available_copies) FROM books WHERE is_active = TRUE) AS available_copies,
    (SELECT COUNT(*) FROM issues WHERE status IN ('issued','overdue')) AS books_issued,
    (SELECT COUNT(*) FROM issues WHERE status = 'overdue' OR (status = 'issued' AND due_date < NOW())) AS overdue_books,
    (SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = TRUE) AS total_students,
    (SELECT COUNT(*) FROM users WHERE role = 'staff' AND is_active = TRUE) AS total_staff,
    (SELECT COUNT(*) FROM reservations WHERE status = 'pending') AS pending_reservations,
    (SELECT COALESCE(SUM(amount),0) FROM fines WHERE status = 'pending') AS pending_fines;
