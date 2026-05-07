-- ═══════════════════════════════════════════════════════════════════════════════
-- 🏛️ OSSOOLLI OMS INSTITUTIONAL SCHEMA (v2.0)
-- ═══════════════════════════════════════════════════════════════════════════════
-- Target: Supabase / PostgreSQL 15+
-- Philosophy: Sovereign Asset Management & Legal Enforcement
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. USER-DEFINED TYPES (State Machines)
CREATE TYPE owner_type_enum AS ENUM ('individual', 'company');
CREATE TYPE leasing_policy_enum AS ENUM ('flexible', 'strict', 'corporate');
CREATE TYPE property_type_enum AS ENUM ('residential', 'commercial', 'mixed');
CREATE TYPE unit_status_enum AS ENUM ('vacant', 'occupied', 'maintenance', 'legal_hold', 'reserved');
CREATE TYPE unit_type_enum AS ENUM ('apartment', 'shop', 'office', 'villa', 'warehouse');
CREATE TYPE tenant_type_enum AS ENUM ('individual', 'company');
CREATE TYPE contract_stage_enum AS ENUM ('draft', 'active', 'late', 'defaulted', 'legal_notice', 'court', 'terminated', 'expired', 'closed');
CREATE TYPE payment_status_enum AS ENUM ('paid', 'late', 'unpaid', 'partial');
CREATE TYPE payment_method_enum AS ENUM ('bank_transfer', 'cash', 'online', 'cheque');
CREATE TYPE legal_stage_enum AS ENUM ('reminder', 'warning', 'legal_notice', 'grace_period', 'case_filed', 'court', 'judgment', 'execution', 'settlement', 'closed');
CREATE TYPE approval_type_enum AS ENUM ('financial_discount', 'legal_action', 'tenant_acceptance', 'rent_reduction', 'contract_termination');
CREATE TYPE approval_status_enum AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE role_enum AS ENUM ('admin', 'employee', 'owner', 'system');
CREATE TYPE comm_channel_enum AS ENUM ('whatsapp', 'sms', 'email', 'phone_call', 'visit', 'legal_post');

-- 3. CORE TABLES

-- 🟢 OWNERS
CREATE TABLE owners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Link to Supabase Auth
    owner_type owner_type_enum NOT NULL DEFAULT 'individual',
    full_name TEXT NOT NULL,
    national_id TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    bank_iban TEXT NOT NULL,
    company_name TEXT,
    commercial_register TEXT,
    approval_threshold DECIMAL(12,2) DEFAULT 500,
    commission_rate DECIMAL(5,4) DEFAULT 0.1000, -- 10%
    leasing_policy leasing_policy_enum DEFAULT 'flexible',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 PROPERTIES
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES owners(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    property_type property_type_enum NOT NULL,
    city TEXT NOT NULL,
    region TEXT NOT NULL,
    street TEXT NOT NULL,
    total_units INTEGER DEFAULT 0,
    occupancy_rate DECIMAL(5,4) DEFAULT 0.0000,
    legal_flags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 UNITS
CREATE TABLE units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    unit_number TEXT NOT NULL,
    unit_type unit_type_enum NOT NULL,
    floor INTEGER,
    area_sqm DECIMAL(10,2),
    rooms INTEGER,
    bathrooms INTEGER,
    furnished BOOLEAN DEFAULT FALSE,
    parking BOOLEAN DEFAULT FALSE,
    electricity_meter TEXT,
    water_meter TEXT,
    status unit_status_enum NOT NULL DEFAULT 'vacant',
    base_rent DECIMAL(12,2) NOT NULL,
    current_contract_id UUID, -- Updated via triggers/logic
    outstanding_balance DECIMAL(12,2) DEFAULT 0,
    open_cases_count INTEGER DEFAULT 0,
    risk_level TEXT DEFAULT 'low',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 TENANTS
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    national_id TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    workplace TEXT,
    tenant_type tenant_type_enum DEFAULT 'individual',
    delay_history INTEGER DEFAULT 0,
    risk_score INTEGER DEFAULT 0,
    payment_ratio DECIMAL(5,4) DEFAULT 1.0000,
    legal_history INTEGER DEFAULT 0,
    guarantor_name TEXT,
    guarantor_phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 CONTRACTS
CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    unit_id UUID REFERENCES units(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES owners(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    rent_amount DECIMAL(12,2) NOT NULL,
    deposit_amount DECIMAL(12,2) NOT NULL,
    stage contract_stage_enum DEFAULT 'draft',
    total_paid DECIMAL(12,2) DEFAULT 0,
    total_due DECIMAL(12,2) DEFAULT 0,
    months_late INTEGER DEFAULT 0,
    renewal_count INTEGER DEFAULT 0,
    documents_complete BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 PAYMENTS (Financial Ledger)
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id),
    amount DECIMAL(12,2) NOT NULL,
    due_date DATE NOT NULL,
    paid_date DATE,
    status payment_status_enum DEFAULT 'unpaid',
    method payment_method_enum,
    commission_deducted DECIMAL(12,2) DEFAULT 0,
    net_to_owner DECIMAL(12,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 LEGAL CASES
CREATE TABLE legal_cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
    unit_id UUID REFERENCES units(id),
    tenant_id UUID REFERENCES tenants(id),
    owner_id UUID REFERENCES owners(id),
    stage legal_stage_enum NOT NULL DEFAULT 'reminder',
    lawyer TEXT,
    law_firm TEXT,
    power_of_attorney BOOLEAN DEFAULT FALSE,
    lawyer_fees DECIMAL(12,2) DEFAULT 0,
    court TEXT,
    claim_amount DECIMAL(12,2) NOT NULL,
    court_fees DECIMAL(12,2) DEFAULT 0,
    expected_recovery DECIMAL(12,2) DEFAULT 0,
    total_exposure DECIMAL(12,2) DEFAULT 0,
    filed_date DATE DEFAULT CURRENT_DATE,
    last_update DATE DEFAULT CURRENT_DATE,
    next_deadline DATE,
    next_deadline_label TEXT,
    settlement_offered BOOLEAN DEFAULT FALSE,
    settlement_amount DECIMAL(12,2),
    priority TEXT DEFAULT 'routine',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 LEGAL TIMELINE
CREATE TABLE legal_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES legal_cases(id) ON DELETE CASCADE,
    stage legal_stage_enum NOT NULL,
    event_date DATE DEFAULT CURRENT_DATE,
    action TEXT NOT NULL,
    performed_by TEXT NOT NULL,
    role role_enum NOT NULL,
    document_url TEXT, -- Path to file in storage
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 COMMUNICATION REGISTRY
CREATE TABLE communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES legal_cases(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id),
    channel comm_channel_enum NOT NULL,
    comm_date TIMESTAMPTZ DEFAULT NOW(),
    summary TEXT NOT NULL,
    performed_by TEXT NOT NULL,
    evidence_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 APPROVALS
CREATE TABLE approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES owners(id) ON DELETE CASCADE,
    type approval_type_enum NOT NULL,
    reference_id UUID NOT NULL, -- Flexible ID for Contract or Case
    description TEXT NOT NULL,
    amount DECIMAL(12,2),
    status approval_status_enum DEFAULT 'pending',
    ai_recommendation TEXT,
    ai_risk_score TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

-- 🟢 AUDIT LOG
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    performed_by TEXT NOT NULL,
    role role_enum NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    before_data JSONB,
    after_data JSONB,
    reason TEXT
);

-- 🟢 JOURNAL ENTRIES (Financial Ledger)
CREATE TABLE journal_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
    description TEXT NOT NULL,
    created_by UUID REFERENCES auth.users(id),
    reference_type TEXT, -- e.g., 'contract', 'payment'
    reference_id UUID,
    is_posted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 JOURNAL LINES (Double-Entry lines)
CREATE TABLE journal_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_entry_id UUID REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id TEXT NOT NULL, -- e.g., '1000', '2000'
    debit DECIMAL(12,2) DEFAULT 0,
    credit DECIMAL(12,2) DEFAULT 0,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 🟢 EVENT STORE (Immutable Audit/Event Stream)
CREATE TABLE event_store (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT NOT NULL,
    aggregate_type TEXT,
    aggregate_id UUID,
    payload JSONB NOT NULL,
    actor_id UUID,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    correlation_id UUID
);


-- 4. BUSINESS LOGIC & CONSTRAINTS

-- Ensure no overlapping active contracts for a unit
ALTER TABLE contracts ADD CONSTRAINT no_double_leasing 
EXCLUDE USING gist (unit_id WITH =, daterange(start_date, end_date) WITH &&)
WHERE (stage IN ('active', 'late', 'defaulted'));

-- 5. FUNCTIONAL TRIGGERS

-- A. Auto-update occupancy rate on property
CREATE OR REPLACE FUNCTION update_property_occupancy()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE properties
    SET occupancy_rate = (
        SELECT COUNT(*)::DECIMAL / NULLIF(total_units, 0)
        FROM units
        WHERE property_id = NEW.property_id AND status = 'occupied'
    )
    WHERE id = NEW.property_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_occupancy
AFTER UPDATE OF status ON units
FOR EACH ROW EXECUTE FUNCTION update_property_occupancy();

-- B. Auto-update unit balance from payments
CREATE OR REPLACE FUNCTION update_unit_balance()
RETURNS TRIGGER AS $$
DECLARE
    v_unit_id UUID;
BEGIN
    SELECT unit_id INTO v_unit_id FROM contracts WHERE id = NEW.contract_id;
    
    UPDATE units
    SET outstanding_balance = (
        SELECT COALESCE(SUM(amount), 0)
        FROM payments p
        JOIN contracts c ON p.contract_id = c.id
        WHERE c.unit_id = v_unit_id AND p.status IN ('unpaid', 'partial')
    )
    WHERE id = v_unit_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_balance
AFTER INSERT OR UPDATE ON payments
FOR EACH ROW EXECUTE FUNCTION update_unit_balance();

-- C. Global Audit Trigger (Example for Units)
CREATE OR REPLACE FUNCTION log_unit_changes()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_log (action, entity_type, entity_id, performed_by, role, before_data, after_data)
    VALUES ('UPDATE_UNIT_STATUS', 'unit', NEW.id, 'SYSTEM', 'system', to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_audit_units
AFTER UPDATE OF status ON units
FOR EACH ROW EXECUTE FUNCTION log_unit_changes();

-- D. AUTOMATED SAMPLE DATA GENERATOR
CREATE OR REPLACE FUNCTION setup_new_owner_sample_data()
RETURNS TRIGGER AS $$
DECLARE
    v_owner_id UUID;
    v_prop_id UUID;
    v_unit_id UUID;
    v_tenant_id UUID;
BEGIN
    v_owner_id := NEW.id;

    -- Create Sample Property
    INSERT INTO properties (owner_id, name, property_type, city, region, street, total_units)
    VALUES (v_owner_id, 'برج أصولي 1 (تجريبي)', 'residential', 'عمّان', 'العبدلي', 'شارع الاستثمار', 10)
    RETURNING id INTO v_prop_id;

    -- Create Sample Units
    INSERT INTO units (property_id, unit_number, unit_type, status, base_rent)
    VALUES (v_prop_id, 'A-101', 'apartment', 'occupied', 500)
    RETURNING id INTO v_unit_id;

    INSERT INTO units (property_id, unit_number, unit_type, status, base_rent)
    VALUES (v_prop_id, 'A-102', 'apartment', 'vacant', 550);

    -- Create Sample Tenant
    INSERT INTO tenants (name, national_id, phone, tenant_type, workplace)
    VALUES ('محمد المستأجر (تجريبي)', '9876543210', '078000000', 'individual', 'شركة التقنية الحديثة')
    RETURNING id INTO v_tenant_id;

    -- Create Active Contract
    INSERT INTO contracts (unit_id, tenant_id, owner_id, start_date, end_date, rent_amount, deposit_amount, stage)
    VALUES (
        v_unit_id, 
        v_tenant_id, 
        v_owner_id, 
        CURRENT_DATE - INTERVAL '3 months', 
        CURRENT_DATE + INTERVAL '9 months', 
        500, 
        500, 
        'active'
    );

    -- Create Sample Journal Entry
    INSERT INTO journal_entries (entry_date, description, reference_type, is_posted)
    VALUES (CURRENT_DATE, 'إثبات استحقاق إيجار تجريبي - وحدة A-101', 'contract', true);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_setup_sample_data
AFTER INSERT ON owners
FOR EACH ROW EXECUTE FUNCTION setup_new_owner_sample_data();


-- 6. VIEWS FOR DASHBOARDS

CREATE VIEW owner_financial_summary AS
SELECT 
    o.id AS owner_id,
    o.full_name,
    COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'paid'), 0) AS total_collected,
    COALESCE(SUM(p.amount) FILTER (WHERE p.status IN ('unpaid', 'partial')), 0) AS outstanding_rent,
    COALESCE(SUM(p.net_to_owner) FILTER (WHERE p.status = 'paid'), 0) AS total_net_income
FROM owners o
LEFT JOIN properties pr ON o.id = pr.owner_id
LEFT JOIN units u ON pr.id = u.property_id
LEFT JOIN contracts c ON u.id = c.unit_id
LEFT JOIN payments p ON c.id = p.contract_id
GROUP BY o.id, o.full_name;

-- ═══════════════════════════════════════════════════════════════════════════════
-- SCHEMA READY FOR PRODUCTION
-- ═══════════════════════════════════════════════════════════════════════════════
