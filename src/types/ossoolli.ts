export type OwnerType = 'individual' | 'company';
export type PropertyType = 'residential' | 'commercial' | 'mixed' | 'industrial';
export type UnitType = 'apartment' | 'house' | 'villa' | 'shop' | 'office' | 'showroom' | 'warehouse' | 'hangar' | 'land';
export type UnitStatus = 'occupied' | 'vacant' | 'maintenance' | 'defaulted' | 'legal';
export type DocumentCategory = 'deed' | 'purchase_contract' | 'land_plan' | 'occupational_license' | 'building_permit' | 'occupancy_permit' | 'management_mandate' | 'lease_agreement' | 'meter_reading' | 'unit_photos' | 'handover_protocol' | 'return_protocol' | 'tenant_id' | 'income_proof' | 'commercial_register' | 'guarantor' | 'legal_notice' | 'court_ruling';
export type ApprovalType = 'financial_discount' | 'financial_installment' | 'financial_settlement' | 'financial_writeoff' | 'financial_maintenance' | 'legal_warning' | 'legal_case' | 'legal_execution' | 'legal_settlement' | 'legal_eviction' | 'operational_renew' | 'operational_accept_tenant' | 'operational_reject_tenant' | 'operational_rent_change' | 'operational_maintenance';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type LegalCaseStage = 'reminder' | 'warning' | 'legal_notice' | 'case_filed' | 'court' | 'judgment' | 'execution' | 'settlement' | 'closed';

// ─── Core Models ─────────────────────────────────────────────────────────────

export interface Owner {
    id: string;
    owner_type: OwnerType;
    
    // Individual Details
    full_name: string;
    national_id: string; // or passport
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    bank_iban: string;

    // Corporate Details (if owner_type === 'company')
    company_name?: string;
    commercial_register?: string;
    tax_number?: string;
    authorized_signatory?: string;

    created_at: string;
    updated_at: string;
}

export interface Property {
    id: string;
    owner_id: string;
    name: string;
    property_type: PropertyType;
    
    // Address Details
    city: string;
    region: string;
    street: string;
    plot_number: string;
    basin_number: string;
    building_number: string;
    
    // Structure
    total_floors: number;
    total_units: number;

    created_at: string;
    updated_at: string;
}

export interface Unit {
    id: string;
    property_id: string;
    unit_type: UnitType;
    unit_number: string;
    floor: number;
    
    // Details
    area_sqm: number;
    rooms_count: number;
    bathrooms_count: number;
    
    // Features
    is_furnished: boolean;
    has_ac: boolean;
    has_parking: boolean;
    electricity_meter_number: string;
    water_meter_number: string;
    
    status: UnitStatus;
    base_monthly_rent: number;

    created_at: string;
    updated_at: string;
}

export interface Document {
    id: string;
    entity_type: 'owner' | 'property' | 'unit' | 'tenant' | 'contract' | 'legal_case';
    entity_id: string;
    category: DocumentCategory;
    file_url: string;
    file_name: string;
    uploaded_by: string; // User ID
    uploaded_at: string;
}

export interface Contract {
    id: string;
    unit_id: string;
    tenant_id: string;
    start_date: string;
    end_date: string;
    rent_amount: number;
    deposit_amount: number;
    status: 'active' | 'expired' | 'terminated' | 'legal_hold';
    created_at: string;
    updated_at: string;
}

export interface Approval {
    id: string;
    owner_id: string;
    requested_by: string; // Employee ID
    approval_type: ApprovalType;
    reference_entity_type: 'contract' | 'payment' | 'legal_case' | 'maintenance_request';
    reference_entity_id: string;
    description: string;
    amount?: number; // if financial
    status: ApprovalStatus;
    created_at: string;
    resolved_at?: string;
    owner_notes?: string;
}

export interface AuditLog {
    id: string;
    action: 'create' | 'update' | 'delete' | 'approve' | 'reject' | 'upload_doc';
    entity_type: string;
    entity_id: string;
    performed_by: string; // User ID
    performed_by_role: 'admin' | 'owner' | 'tenant' | 'employee';
    timestamp: string;
    details: any;
}
