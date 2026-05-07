/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  🏛️ OSSOOLLI DOMAIN SIMULATOR — Mini Domain Simulation Layer
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 *  This is NOT test data. This is a **living simulation** of a real property
 *  management company operating under pressure:
 *
 *    - Defaulting tenants
 *    - Legal holds
 *    - Incomplete contracts
 *    - Late payments
 *    - Pending approvals
 *    - Risk escalations
 *
 *  Every relationship is enforced: Owner → Property → Unit → Contract → Tenant → Payments
 *  Nothing is orphaned. Nothing is duplicated. Everything is queryable.
 *
 *  Production swap: Replace this file with Supabase/PostgreSQL queries.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ─── Extended Domain Types ────────────────────────────────────────────────────

export interface SimOwner {
    id: string;
    owner_type: 'individual' | 'company';
    full_name: string;
    national_id: string;
    phone: string;
    email: string;
    bank_iban: string;
    company_name?: string;
    commercial_register?: string;
    // Business Rules
    approval_threshold: number;       // Above this → needs owner approval (JOD)
    commission_rate: number;           // e.g. 0.10 = 10%
    leasing_policy: 'flexible' | 'strict' | 'corporate';
    created_at: string;
}

export interface SimProperty {
    id: string;
    owner_id: string;
    name: string;
    property_type: 'residential' | 'commercial' | 'mixed';
    city: string;
    region: string;
    street: string;
    total_units: number;
    occupancy_rate: number;           // calculated
    legal_flags: string[];            // e.g. ['active_case', 'pending_notice']
    created_at: string;
}

export interface SimUnit {
    id: string;
    property_id: string;
    unit_number: string;
    unit_type: 'apartment' | 'shop' | 'office' | 'villa' | 'warehouse';
    floor: number;
    area_sqm: number;
    rooms: number;
    bathrooms: number;
    furnished: boolean;
    parking: boolean;
    electricity_meter: string;
    water_meter: string;
    status: 'vacant' | 'occupied' | 'maintenance' | 'legal_hold' | 'reserved';
    base_rent: number;               // Standard monthly rent (JOD)
    current_contract_id: string | null;
    outstanding_balance: number;      // Unpaid rent (JOD)
    open_cases_count: number;
    risk_level: 'low' | 'medium' | 'high' | 'critical';
}

export interface SimTenant {
    id: string;
    name: string;
    national_id: string;
    phone: string;
    workplace: string;
    tenant_type: 'individual' | 'company';
    // Behavioral Intelligence
    delay_history: number;            // Number of late payments
    risk_score: number;               // 0-100 (higher = riskier)
    payment_ratio: number;            // 0.0-1.0 (% of payments made on time)
    legal_history: number;            // Number of past legal cases
    guarantor_name?: string;
    guarantor_phone?: string;
    created_at: string;
}

export type ContractStage = 'draft' | 'active' | 'late' | 'defaulted' | 'legal_notice' | 'court' | 'terminated' | 'expired' | 'closed';

export interface SimContract {
    id: string;
    unit_id: string;
    tenant_id: string;
    owner_id: string;                 // Denormalized for quick access
    start_date: string;
    end_date: string;
    rent_amount: number;
    deposit_amount: number;
    stage: ContractStage;
    total_paid: number;
    total_due: number;
    months_late: number;
    renewal_count: number;
    documents_complete: boolean;      // All mandatory docs uploaded?
    created_at: string;
}

export interface SimPayment {
    id: string;
    contract_id: string;
    tenant_id: string;
    amount: number;
    due_date: string;
    paid_date: string | null;
    status: 'paid' | 'late' | 'unpaid' | 'partial';
    method: 'bank_transfer' | 'cash' | 'online' | 'cheque';
    commission_deducted: number;
    net_to_owner: number;
}

export type LegalStage = 'reminder' | 'warning' | 'legal_notice' | 'grace_period' | 'case_filed' | 'court' | 'judgment' | 'execution' | 'settlement' | 'closed';

export const LEGAL_STAGE_ORDER: LegalStage[] = ['reminder','warning','legal_notice','grace_period','case_filed','court','judgment','execution','settlement','closed'];

export interface SimLegalCase {
    id: string;
    contract_id: string;
    unit_id: string;
    tenant_id: string;
    owner_id: string;
    stage: LegalStage;
    // Lawyer & Court
    lawyer: string;
    law_firm: string;
    power_of_attorney: boolean;
    lawyer_fees: number;
    court: string;
    // Financial Exposure
    claim_amount: number;
    court_fees: number;
    expected_recovery: number;
    total_exposure: number;           // claim + fees + lawyer
    // Dates & Deadlines
    filed_date: string;
    last_update: string;
    next_deadline: string;
    next_deadline_label: string;
    // Settlement
    settlement_offered: boolean;
    settlement_amount?: number;
    // Meta
    priority: 'routine' | 'urgent' | 'critical';
    notes: string;
}

export interface SimLegalEvent {
    id: string;
    case_id: string;
    stage: LegalStage;
    date: string;
    action: string;
    performed_by: string;
    role: 'employee' | 'lawyer' | 'court' | 'system';
    document_generated?: string;
    notes?: string;
}

export interface SimCommunication {
    id: string;
    case_id: string;
    tenant_id: string;
    channel: 'whatsapp' | 'sms' | 'email' | 'phone_call' | 'visit' | 'legal_post';
    date: string;
    summary: string;
    performed_by: string;
    evidence_attached: boolean;
}

export interface SimApproval {
    id: string;
    owner_id: string;
    type: 'financial_discount' | 'legal_action' | 'tenant_acceptance' | 'rent_reduction' | 'contract_termination';
    reference_id: string;            // Contract or Case ID
    description: string;
    amount?: number;
    status: 'pending' | 'approved' | 'rejected';
    ai_recommendation: 'approve' | 'reject' | 'review_required';
    ai_risk_score: 'Low' | 'Medium' | 'High';
    created_at: string;
    resolved_at?: string;
}

export interface SimAuditEntry {
    id: string;
    action: string;
    entity_type: string;
    entity_id: string;
    performed_by: string;
    role: 'admin' | 'employee' | 'owner' | 'system';
    timestamp: string;
    before?: string;
    after?: string;
    reason?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
//  📦 THE SIMULATION DATABASE
// ═══════════════════════════════════════════════════════════════════════════════

export const SIM = {
    // ─── OWNERS ─────────────────────────────────────────────────────────────────
    owners: [
        {
            id: 'OWN-001',
            owner_type: 'individual',
            full_name: 'عبدالرحمن الحربي',
            national_id: '9901234567',
            phone: '0791234567',
            email: 'alharbi@ossoolli.com',
            bank_iban: 'JO94CBJO0010000000000131000302',
            approval_threshold: 500,
            commission_rate: 0.10,
            leasing_policy: 'flexible',
            created_at: '2025-06-01',
        },
        {
            id: 'OWN-002',
            owner_type: 'company',
            full_name: 'نورة القحطاني',
            national_id: '9807654321',
            phone: '0797654321',
            email: 'nora@royalres.jo',
            bank_iban: 'JO94CBJO0010000000000131000501',
            company_name: 'رويال ريزيدنس للتطوير',
            commercial_register: 'CR-44512',
            approval_threshold: 200,
            commission_rate: 0.08,
            leasing_policy: 'strict',
            created_at: '2025-08-15',
        },
    ] as SimOwner[],

    // ─── PROPERTIES ─────────────────────────────────────────────────────────────
    properties: [
        {
            id: 'PROP-001',
            owner_id: 'OWN-001',
            name: 'أبراج الشموخ A',
            property_type: 'residential',
            city: 'عمّان',
            region: 'عبدون',
            street: 'شارع الأمير حسن',
            total_units: 6,
            occupancy_rate: 0.67,
            legal_flags: [],
            created_at: '2025-06-05',
        },
        {
            id: 'PROP-002',
            owner_id: 'OWN-001',
            name: 'المجمع التجاري الذهبي',
            property_type: 'commercial',
            city: 'عمّان',
            region: 'الشميساني',
            street: 'شارع الملكة نور',
            total_units: 4,
            occupancy_rate: 0.50,
            legal_flags: ['active_case'],
            created_at: '2025-07-01',
        },
        {
            id: 'PROP-003',
            owner_id: 'OWN-002',
            name: 'رويال ريزيدنس',
            property_type: 'mixed',
            city: 'عمّان',
            region: 'الرابية',
            street: 'شارع وصفي التل',
            total_units: 4,
            occupancy_rate: 0.75,
            legal_flags: [],
            created_at: '2025-09-01',
        },
    ] as SimProperty[],

    // ─── UNITS ──────────────────────────────────────────────────────────────────
    units: [
        // PROP-001: أبراج الشموخ A (Residential)
        { id: 'U-001', property_id: 'PROP-001', unit_number: 'A-101', unit_type: 'apartment', floor: 1, area_sqm: 120, rooms: 3, bathrooms: 2, furnished: false, parking: true, electricity_meter: 'ELC-9912', water_meter: 'WTR-4401', status: 'vacant',      base_rent: 350,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-002', property_id: 'PROP-001', unit_number: 'A-202', unit_type: 'apartment', floor: 2, area_sqm: 95,  rooms: 2, bathrooms: 1, furnished: true,  parking: false, electricity_meter: 'ELC-9913', water_meter: 'WTR-4402', status: 'occupied',    base_rent: 280,  current_contract_id: 'CTR-001', outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-003', property_id: 'PROP-001', unit_number: 'A-301', unit_type: 'apartment', floor: 3, area_sqm: 110, rooms: 3, bathrooms: 2, furnished: false, parking: true,  electricity_meter: 'ELC-9914', water_meter: 'WTR-4403', status: 'maintenance', base_rent: 320,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-004', property_id: 'PROP-001', unit_number: 'PH-402', unit_type: 'apartment', floor: 4, area_sqm: 200, rooms: 4, bathrooms: 3, furnished: true,  parking: true,  electricity_meter: 'ELC-9920', water_meter: 'WTR-4410', status: 'occupied',    base_rent: 700,  current_contract_id: 'CTR-002', outstanding_balance: 1400,  open_cases_count: 0, risk_level: 'medium' },
        { id: 'U-005', property_id: 'PROP-001', unit_number: 'A-502', unit_type: 'apartment', floor: 5, area_sqm: 95,  rooms: 2, bathrooms: 1, furnished: false, parking: false, electricity_meter: 'ELC-9921', water_meter: 'WTR-4411', status: 'vacant',      base_rent: 300,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-006', property_id: 'PROP-001', unit_number: 'A-601', unit_type: 'apartment', floor: 6, area_sqm: 130, rooms: 3, bathrooms: 2, furnished: true,  parking: true,  electricity_meter: 'ELC-9922', water_meter: 'WTR-4412', status: 'reserved',    base_rent: 400,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },

        // PROP-002: المجمع التجاري الذهبي (Commercial)
        { id: 'U-007', property_id: 'PROP-002', unit_number: 'G-001', unit_type: 'shop',      floor: 0, area_sqm: 80,  rooms: 1, bathrooms: 1, furnished: false, parking: true,  electricity_meter: 'ELC-7701', water_meter: 'WTR-3301', status: 'legal_hold',  base_rent: 1500, current_contract_id: 'CTR-003', outstanding_balance: 4500,  open_cases_count: 1, risk_level: 'critical' },
        { id: 'U-008', property_id: 'PROP-002', unit_number: 'G-002', unit_type: 'shop',      floor: 0, area_sqm: 65,  rooms: 1, bathrooms: 1, furnished: false, parking: true,  electricity_meter: 'ELC-7702', water_meter: 'WTR-3302', status: 'occupied',    base_rent: 1200, current_contract_id: 'CTR-004', outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-009', property_id: 'PROP-002', unit_number: 'OF-201', unit_type: 'office',   floor: 2, area_sqm: 60,  rooms: 2, bathrooms: 1, furnished: true,  parking: false, electricity_meter: 'ELC-7703', water_meter: 'WTR-3303', status: 'vacant',      base_rent: 450,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-010', property_id: 'PROP-002', unit_number: 'WH-B1', unit_type: 'warehouse', floor: -1, area_sqm: 200, rooms: 0, bathrooms: 1, furnished: false, parking: true,  electricity_meter: 'ELC-7704', water_meter: 'WTR-3304', status: 'vacant',      base_rent: 800,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },

        // PROP-003: رويال ريزيدنس (Mixed)
        { id: 'U-011', property_id: 'PROP-003', unit_number: 'R-101', unit_type: 'apartment',  floor: 1, area_sqm: 150, rooms: 3, bathrooms: 2, furnished: true,  parking: true,  electricity_meter: 'ELC-5501', water_meter: 'WTR-2201', status: 'vacant',      base_rent: 500,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-012', property_id: 'PROP-003', unit_number: 'R-201', unit_type: 'apartment',  floor: 2, area_sqm: 140, rooms: 3, bathrooms: 2, furnished: true,  parking: true,  electricity_meter: 'ELC-5502', water_meter: 'WTR-2202', status: 'occupied',    base_rent: 480,  current_contract_id: 'CTR-005', outstanding_balance: 960,   open_cases_count: 0, risk_level: 'medium' },
        { id: 'U-013', property_id: 'PROP-003', unit_number: 'R-301', unit_type: 'villa',      floor: 3, area_sqm: 250, rooms: 5, bathrooms: 3, furnished: true,  parking: true,  electricity_meter: 'ELC-5503', water_meter: 'WTR-2203', status: 'occupied',    base_rent: 900,  current_contract_id: 'CTR-006', outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
        { id: 'U-014', property_id: 'PROP-003', unit_number: 'SH-G01', unit_type: 'shop',      floor: 0, area_sqm: 100, rooms: 1, bathrooms: 1, furnished: false, parking: true,  electricity_meter: 'ELC-5504', water_meter: 'WTR-2204', status: 'vacant',      base_rent: 650,  current_contract_id: null,      outstanding_balance: 0,     open_cases_count: 0, risk_level: 'low' },
    ] as SimUnit[],

    // ─── TENANTS (Behavioral Profiles) ──────────────────────────────────────────
    tenants: [
        { id: 'TNT-001', name: 'محمد العبدالله',        national_id: '9912345678', phone: '0791112233', workplace: 'البنك العربي', tenant_type: 'individual', delay_history: 0,  risk_score: 12, payment_ratio: 1.00, legal_history: 0, guarantor_name: 'أحمد العبدالله', guarantor_phone: '0794443322', created_at: '2025-12-01' },
        { id: 'TNT-002', name: 'خالد المنصور',          national_id: '9923456789', phone: '0792223344', workplace: 'شركة خاصة',   tenant_type: 'individual', delay_history: 3,  risk_score: 58, payment_ratio: 0.72, legal_history: 0, guarantor_name: 'فهد المنصور',   guarantor_phone: '0795554433', created_at: '2025-12-15' },
        { id: 'TNT-003', name: 'شركة النور للتجارة',     national_id: '7012345678', phone: '0793334455', workplace: 'ذاتي',        tenant_type: 'company',    delay_history: 5,  risk_score: 89, payment_ratio: 0.40, legal_history: 1, created_at: '2025-05-15' },
        { id: 'TNT-004', name: 'عمر الراشد',            national_id: '9934567890', phone: '0794445566', workplace: 'وزارة التربية', tenant_type: 'individual', delay_history: 0,  risk_score: 8,  payment_ratio: 1.00, legal_history: 0, guarantor_name: 'سعد الراشد',   guarantor_phone: '0796665544', created_at: '2026-01-10' },
        { id: 'TNT-005', name: 'سارة الزهراني',          national_id: '9845678901', phone: '0795556677', workplace: 'مستشفى خاص',  tenant_type: 'individual', delay_history: 2,  risk_score: 35, payment_ratio: 0.85, legal_history: 0, created_at: '2025-10-01' },
        { id: 'TNT-006', name: 'فهد بن سالم الدوسري',    national_id: '9956789012', phone: '0796667788', workplace: 'أعمال حرة',   tenant_type: 'individual', delay_history: 0,  risk_score: 15, payment_ratio: 0.95, legal_history: 0, guarantor_name: 'عبدالله الدوسري', guarantor_phone: '0797778899', created_at: '2025-11-01' },
    ] as SimTenant[],

    // ─── CONTRACTS ──────────────────────────────────────────────────────────────
    contracts: [
        // CTR-001: Healthy contract (TNT-001 in U-002)
        { id: 'CTR-001', unit_id: 'U-002', tenant_id: 'TNT-001', owner_id: 'OWN-001', start_date: '2026-01-01', end_date: '2026-12-31', rent_amount: 280, deposit_amount: 280,  stage: 'active',        total_paid: 1400, total_due: 1400, months_late: 0, renewal_count: 0, documents_complete: true,  created_at: '2025-12-25' },
        // CTR-002: Late contract (TNT-002 in U-004) - 2 months late
        { id: 'CTR-002', unit_id: 'U-004', tenant_id: 'TNT-002', owner_id: 'OWN-001', start_date: '2026-01-01', end_date: '2026-12-31', rent_amount: 700, deposit_amount: 700,  stage: 'late',          total_paid: 2100, total_due: 3500, months_late: 2, renewal_count: 0, documents_complete: true,  created_at: '2025-12-25' },
        // CTR-003: Legal hold (TNT-003 in U-007) - eviction in progress
        { id: 'CTR-003', unit_id: 'U-007', tenant_id: 'TNT-003', owner_id: 'OWN-001', start_date: '2025-06-01', end_date: '2026-05-31', rent_amount: 1500, deposit_amount: 3000, stage: 'legal_notice',  total_paid: 4500, total_due: 18000, months_late: 3, renewal_count: 0, documents_complete: false, created_at: '2025-05-20' },
        // CTR-004: Healthy commercial (TNT-004 in U-008)
        { id: 'CTR-004', unit_id: 'U-008', tenant_id: 'TNT-004', owner_id: 'OWN-001', start_date: '2026-02-01', end_date: '2027-01-31', rent_amount: 1200, deposit_amount: 2400, stage: 'active',        total_paid: 4800, total_due: 4800, months_late: 0, renewal_count: 0, documents_complete: true,  created_at: '2026-01-20' },
        // CTR-005: Late (TNT-005 in U-012) - OWN-002 strict policy
        { id: 'CTR-005', unit_id: 'U-012', tenant_id: 'TNT-005', owner_id: 'OWN-002', start_date: '2025-11-01', end_date: '2026-10-31', rent_amount: 480, deposit_amount: 480,  stage: 'late',          total_paid: 1920, total_due: 3840, months_late: 2, renewal_count: 0, documents_complete: true,  created_at: '2025-10-20' },
        // CTR-006: Healthy premium (TNT-006 in U-013)
        { id: 'CTR-006', unit_id: 'U-013', tenant_id: 'TNT-006', owner_id: 'OWN-002', start_date: '2025-12-01', end_date: '2026-11-30', rent_amount: 900, deposit_amount: 1800, stage: 'active',        total_paid: 5400, total_due: 5400, months_late: 0, renewal_count: 0, documents_complete: true,  created_at: '2025-11-15' },
    ] as SimContract[],

    // ─── PAYMENTS (Generates ledger entries) ────────────────────────────────────
    payments: [
        // CTR-001: All paid on time
        { id: 'PAY-001', contract_id: 'CTR-001', tenant_id: 'TNT-001', amount: 280, due_date: '2026-01-01', paid_date: '2026-01-01', status: 'paid', method: 'bank_transfer', commission_deducted: 28, net_to_owner: 252 },
        { id: 'PAY-002', contract_id: 'CTR-001', tenant_id: 'TNT-001', amount: 280, due_date: '2026-02-01', paid_date: '2026-02-01', status: 'paid', method: 'online',        commission_deducted: 28, net_to_owner: 252 },
        { id: 'PAY-003', contract_id: 'CTR-001', tenant_id: 'TNT-001', amount: 280, due_date: '2026-03-01', paid_date: '2026-03-02', status: 'paid', method: 'online',        commission_deducted: 28, net_to_owner: 252 },
        { id: 'PAY-004', contract_id: 'CTR-001', tenant_id: 'TNT-001', amount: 280, due_date: '2026-04-01', paid_date: '2026-04-01', status: 'paid', method: 'bank_transfer', commission_deducted: 28, net_to_owner: 252 },
        { id: 'PAY-005', contract_id: 'CTR-001', tenant_id: 'TNT-001', amount: 280, due_date: '2026-05-01', paid_date: '2026-05-01', status: 'paid', method: 'online',        commission_deducted: 28, net_to_owner: 252 },
        // CTR-002: 3 paid, 2 late/unpaid
        { id: 'PAY-006', contract_id: 'CTR-002', tenant_id: 'TNT-002', amount: 700, due_date: '2026-01-01', paid_date: '2026-01-05', status: 'late', method: 'cash',           commission_deducted: 70, net_to_owner: 630 },
        { id: 'PAY-007', contract_id: 'CTR-002', tenant_id: 'TNT-002', amount: 700, due_date: '2026-02-01', paid_date: '2026-02-10', status: 'late', method: 'cash',           commission_deducted: 70, net_to_owner: 630 },
        { id: 'PAY-008', contract_id: 'CTR-002', tenant_id: 'TNT-002', amount: 700, due_date: '2026-03-01', paid_date: '2026-03-01', status: 'paid', method: 'bank_transfer', commission_deducted: 70, net_to_owner: 630 },
        { id: 'PAY-009', contract_id: 'CTR-002', tenant_id: 'TNT-002', amount: 700, due_date: '2026-04-01', paid_date: null,         status: 'unpaid', method: 'bank_transfer', commission_deducted: 0,  net_to_owner: 0 },
        { id: 'PAY-010', contract_id: 'CTR-002', tenant_id: 'TNT-002', amount: 700, due_date: '2026-05-01', paid_date: null,         status: 'unpaid', method: 'bank_transfer', commission_deducted: 0,  net_to_owner: 0 },
        // CTR-003: Partial/unpaid (Legal case active)
        { id: 'PAY-011', contract_id: 'CTR-003', tenant_id: 'TNT-003', amount: 1500, due_date: '2025-07-01', paid_date: '2025-07-15', status: 'late',    method: 'cheque',       commission_deducted: 150, net_to_owner: 1350 },
        { id: 'PAY-012', contract_id: 'CTR-003', tenant_id: 'TNT-003', amount: 1500, due_date: '2025-08-01', paid_date: '2025-08-20', status: 'late',    method: 'cash',         commission_deducted: 150, net_to_owner: 1350 },
        { id: 'PAY-013', contract_id: 'CTR-003', tenant_id: 'TNT-003', amount: 1500, due_date: '2025-09-01', paid_date: '2025-09-25', status: 'late',    method: 'cash',         commission_deducted: 150, net_to_owner: 1350 },
        { id: 'PAY-014', contract_id: 'CTR-003', tenant_id: 'TNT-003', amount: 750,  due_date: '2025-10-01', paid_date: '2025-11-01', status: 'partial', method: 'cash',         commission_deducted: 75,  net_to_owner: 675 },
        { id: 'PAY-015', contract_id: 'CTR-003', tenant_id: 'TNT-003', amount: 1500, due_date: '2025-11-01', paid_date: null,         status: 'unpaid',  method: 'cash',         commission_deducted: 0,   net_to_owner: 0 },
        { id: 'PAY-016', contract_id: 'CTR-003', tenant_id: 'TNT-003', amount: 1500, due_date: '2025-12-01', paid_date: null,         status: 'unpaid',  method: 'cash',         commission_deducted: 0,   net_to_owner: 0 },
        { id: 'PAY-017', contract_id: 'CTR-003', tenant_id: 'TNT-003', amount: 1500, due_date: '2026-01-01', paid_date: null,         status: 'unpaid',  method: 'cash',         commission_deducted: 0,   net_to_owner: 0 },
    ] as SimPayment[],

    // ─── LEGAL CASES ────────────────────────────────────────────────────────────
    legalCases: [
        {
            id: 'CASE-001',
            contract_id: 'CTR-003',
            unit_id: 'U-007',
            tenant_id: 'TNT-003',
            owner_id: 'OWN-001',
            stage: 'legal_notice',
            lawyer: 'م. عبدالله القانوني',
            law_firm: 'مكتب القانوني للمحاماة',
            power_of_attorney: true,
            lawyer_fees: 500,
            court: 'محكمة عمّان الابتدائية',
            claim_amount: 13500,
            court_fees: 120,
            expected_recovery: 10000,
            total_exposure: 14120,
            filed_date: '2026-02-15',
            last_update: '2026-05-01',
            next_deadline: '2026-05-14',
            next_deadline_label: 'انتهاء مهلة الإنذار العدلي',
            settlement_offered: false,
            priority: 'critical',
            notes: 'مستأجر تجاري متعثر بشكل كامل منذ 3 أشهر. إنذار عدلي صادر. بانتظار قرار المالك لرفع الدعوى.',
        },
        {
            id: 'CASE-002',
            contract_id: 'CTR-005',
            unit_id: 'U-012',
            tenant_id: 'TNT-005',
            owner_id: 'OWN-002',
            stage: 'warning',
            lawyer: '',
            law_firm: '',
            power_of_attorney: false,
            lawyer_fees: 0,
            court: '',
            claim_amount: 960,
            court_fees: 0,
            expected_recovery: 960,
            total_exposure: 960,
            filed_date: '2026-05-01',
            last_update: '2026-05-05',
            next_deadline: '2026-05-15',
            next_deadline_label: 'آخر موعد للسداد قبل الإنذار',
            settlement_offered: true,
            settlement_amount: 800,
            priority: 'urgent',
            notes: 'مستأجرة متأخرة شهرين. تم إرسال تحذير رسمي. عرضت دفع 800 من أصل 960 دينار.',
        },
    ] as SimLegalCase[],

    // ─── LEGAL TIMELINE (Procedural Events) ─────────────────────────────────────
    legalTimeline: [
        // CASE-001 timeline
        { id: 'LE-001', case_id: 'CASE-001', stage: 'reminder',      date: '2026-02-15', action: 'إرسال تذكير بالسداد عبر WhatsApp',             performed_by: 'أحمد (التحصيل)',      role: 'employee', document_generated: 'تذكير سداد' },
        { id: 'LE-002', case_id: 'CASE-001', stage: 'reminder',      date: '2026-02-22', action: 'اتصال هاتفي — المستأجر طلب مهلة أسبوع',        performed_by: 'أحمد (التحصيل)',      role: 'employee', notes: 'وعد بالسداد خلال أسبوع' },
        { id: 'LE-003', case_id: 'CASE-001', stage: 'warning',       date: '2026-03-01', action: 'إصدار تحذير رسمي مكتوب',                       performed_by: 'أحمد (التحصيل)',      role: 'employee', document_generated: 'خطاب تحذير' },
        { id: 'LE-004', case_id: 'CASE-001', stage: 'warning',       date: '2026-03-10', action: 'زيارة ميدانية — المحل مغلق',                   performed_by: 'سالم (العمليات)',     role: 'employee', notes: 'المحل مغلق أثناء ساعات العمل' },
        { id: 'LE-005', case_id: 'CASE-001', stage: 'legal_notice',  date: '2026-04-01', action: 'إصدار إنذار عدلي رسمي عبر كاتب العدل',         performed_by: 'م. عبدالله القانوني', role: 'lawyer',   document_generated: 'إنذار عدلي' },
        { id: 'LE-006', case_id: 'CASE-001', stage: 'legal_notice',  date: '2026-04-15', action: 'تبليغ الإنذار العدلي للمستأجر شخصياً',          performed_by: 'كاتب العدل',          role: 'court',    document_generated: 'سند تبليغ' },
        { id: 'LE-007', case_id: 'CASE-001', stage: 'grace_period',  date: '2026-04-16', action: 'بدء مهلة السماح القانونية (30 يوم)',             performed_by: 'النظام',              role: 'system',   notes: 'المهلة تنتهي 2026-05-14' },
        // CASE-002 timeline
        { id: 'LE-008', case_id: 'CASE-002', stage: 'reminder',      date: '2026-04-10', action: 'تذكير تلقائي عبر SMS',                         performed_by: 'النظام',              role: 'system',   document_generated: 'SMS تذكير' },
        { id: 'LE-009', case_id: 'CASE-002', stage: 'reminder',      date: '2026-04-20', action: 'اتصال هاتفي — المستأجرة أبدت رغبة بالتسوية', performed_by: 'أحمد (التحصيل)',      role: 'employee', notes: 'عرضت سداد 800 من 960 دينار' },
        { id: 'LE-010', case_id: 'CASE-002', stage: 'warning',       date: '2026-05-01', action: 'إصدار تحذير رسمي — تصعيد المرحلة',             performed_by: 'أحمد (التحصيل)',      role: 'employee', document_generated: 'خطاب تحذير' },
    ] as SimLegalEvent[],

    // ─── COMMUNICATION REGISTRY ─────────────────────────────────────────────────
    communications: [
        { id: 'COM-001', case_id: 'CASE-001', tenant_id: 'TNT-003', channel: 'whatsapp',   date: '2026-02-15', summary: 'تذكير بالمبلغ المستحق — لم يُقرأ',                  performed_by: 'أحمد (التحصيل)', evidence_attached: true },
        { id: 'COM-002', case_id: 'CASE-001', tenant_id: 'TNT-003', channel: 'phone_call', date: '2026-02-22', summary: 'اتصال — المستأجر طلب مهلة أسبوع إضافي',           performed_by: 'أحمد (التحصيل)', evidence_attached: false },
        { id: 'COM-003', case_id: 'CASE-001', tenant_id: 'TNT-003', channel: 'visit',      date: '2026-03-10', summary: 'زيارة ميدانية — المحل مغلق أثناء ساعات العمل',     performed_by: 'سالم (العمليات)', evidence_attached: true },
        { id: 'COM-004', case_id: 'CASE-001', tenant_id: 'TNT-003', channel: 'legal_post', date: '2026-04-15', summary: 'تبليغ الإنذار العدلي عبر كاتب العدل',              performed_by: 'م. عبدالله القانوني', evidence_attached: true },
        { id: 'COM-005', case_id: 'CASE-002', tenant_id: 'TNT-005', channel: 'sms',        date: '2026-04-10', summary: 'رسالة تذكير تلقائية — تم التوصيل',                  performed_by: 'النظام', evidence_attached: false },
        { id: 'COM-006', case_id: 'CASE-002', tenant_id: 'TNT-005', channel: 'phone_call', date: '2026-04-20', summary: 'المستأجرة عرضت تسوية جزئية 800 من 960 دينار',     performed_by: 'أحمد (التحصيل)', evidence_attached: false },
    ] as SimCommunication[],

    // ─── APPROVALS (Pending owner decisions) ────────────────────────────────────
    approvals: [
        {
            id: 'APR-001',
            owner_id: 'OWN-001',
            type: 'financial_discount',
            reference_id: 'CTR-002',
            description: 'طلب جدولة الدفعات المتأخرة للمستأجر خالد المنصور (PH-402) على 3 أشهر.',
            amount: 1400,
            status: 'pending',
            ai_recommendation: 'approve',
            ai_risk_score: 'Medium',
            created_at: '2026-05-05',
        },
        {
            id: 'APR-002',
            owner_id: 'OWN-001',
            type: 'legal_action',
            reference_id: 'CTR-003',
            description: 'تحويل الإنذار العدلي إلى دعوى إخلاء رسمية ضد شركة النور للتجارة (G-001).',
            amount: 13500,
            status: 'pending',
            ai_recommendation: 'approve',
            ai_risk_score: 'High',
            created_at: '2026-05-01',
        },
        {
            id: 'APR-003',
            owner_id: 'OWN-002',
            type: 'rent_reduction',
            reference_id: 'CTR-005',
            description: 'طلب تخفيض الإيجار للمستأجرة سارة الزهراني من 480 إلى 420 دينار مقابل تجديد العقد سنة إضافية.',
            amount: 60,
            status: 'pending',
            ai_recommendation: 'review_required',
            ai_risk_score: 'Low',
            created_at: '2026-05-03',
        },
    ] as SimApproval[],

    // ─── AUDIT TRAIL ────────────────────────────────────────────────────────────
    auditLog: [
        { id: 'AUD-001', action: 'CONTRACT_CREATED',   entity_type: 'contract', entity_id: 'CTR-001', performed_by: 'ياسر (التشغيل)',     role: 'employee', timestamp: '2025-12-25T10:00:00', reason: 'تسكين مستأجر جديد' },
        { id: 'AUD-002', action: 'PAYMENT_RECEIVED',    entity_type: 'payment',  entity_id: 'PAY-001', performed_by: 'النظام الآلي',       role: 'system',   timestamp: '2026-01-01T09:00:00' },
        { id: 'AUD-003', action: 'LEGAL_NOTICE_ISSUED', entity_type: 'case',     entity_id: 'CASE-001', performed_by: 'م. عبدالله القانوني', role: 'employee', timestamp: '2026-04-15T14:30:00', reason: 'تجاوز فترة السماح 90 يوم' },
        { id: 'AUD-004', action: 'APPROVAL_REQUESTED',  entity_type: 'approval', entity_id: 'APR-001', performed_by: 'أحمد (التحصيل)',     role: 'employee', timestamp: '2026-05-05T11:00:00', reason: 'طلب جدولة بناء على طلب المستأجر' },
        { id: 'AUD-005', action: 'UNIT_STATUS_CHANGED', entity_type: 'unit',     entity_id: 'U-003',   performed_by: 'سالم (الصيانة)',     role: 'employee', timestamp: '2026-04-01T08:00:00', before: 'vacant', after: 'maintenance', reason: 'أعمال صيانة طارئة للسباكة' },
    ] as SimAuditEntry[],
};
