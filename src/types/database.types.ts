export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            owners: {
                Row: {
                    id: string
                    user_id: string | null
                    owner_type: 'individual' | 'company'
                    full_name: string
                    national_id: string
                    phone: string
                    email: string
                    bank_iban: string
                    company_name: string | null
                    commercial_register: string | null
                    approval_threshold: number
                    commission_rate: number
                    leasing_policy: 'flexible' | 'strict' | 'corporate'
                    created_at: string
                    updated_at: string
                }
            }
            properties: {
                Row: {
                    id: string
                    owner_id: string
                    name: string
                    property_type: 'residential' | 'commercial' | 'mixed'
                    city: string
                    region: string
                    street: string
                    total_units: number
                    occupancy_rate: number
                    legal_flags: string[]
                    created_at: string
                }
            }
            units: {
                Row: {
                    id: string
                    property_id: string
                    unit_number: string
                    unit_type: 'apartment' | 'shop' | 'office' | 'villa' | 'warehouse'
                    floor: number | null
                    area_sqm: number | null
                    rooms: number | null
                    bathrooms: number | null
                    furnished: boolean
                    parking: boolean
                    electricity_meter: string | null
                    water_meter: string | null
                    status: 'vacant' | 'occupied' | 'maintenance' | 'legal_hold' | 'reserved'
                    base_rent: number
                    current_contract_id: string | null
                    outstanding_balance: number
                    open_cases_count: number
                    risk_level: string
                    created_at: string
                }
            }
            tenants: {
                Row: {
                    id: string
                    name: string
                    national_id: string
                    phone: string
                    workplace: string | null
                    tenant_type: 'individual' | 'company'
                    delay_history: number
                    risk_score: number
                    payment_ratio: number
                    legal_history: number
                    guarantor_name: string | null
                    guarantor_phone: string | null
                    created_at: string
                }
            }
            contracts: {
                Row: {
                    id: string
                    unit_id: string
                    tenant_id: string
                    owner_id: string
                    start_date: string
                    end_date: string
                    rent_amount: number
                    deposit_amount: number
                    stage: 'draft' | 'active' | 'late' | 'defaulted' | 'legal_notice' | 'court' | 'terminated' | 'expired' | 'closed'
                    total_paid: number
                    total_due: number
                    months_late: number
                    renewal_count: number
                    documents_complete: boolean
                    created_at: string
                }
            }
            payments: {
                Row: {
                    id: string
                    contract_id: string
                    tenant_id: string
                    amount: number
                    due_date: string
                    paid_date: string | null
                    status: 'paid' | 'late' | 'unpaid' | 'partial'
                    method: 'bank_transfer' | 'cash' | 'online' | 'cheque' | null
                    commission_deducted: number
                    net_to_owner: number
                    created_at: string
                }
            }
            journal_entries: {
                Row: {
                    id: string
                    entry_date: string
                    description: string
                    created_by: string | null
                    reference_type: string | null
                    reference_id: string | null
                    is_posted: boolean
                    created_at: string
                }
            }
            journal_lines: {
                Row: {
                    id: string
                    journal_entry_id: string
                    account_id: string
                    debit: number
                    credit: number
                    description: string | null
                }
            }
            event_store: {
                Row: {
                    id: string
                    event_type: string
                    aggregate_type: string | null
                    aggregate_id: string | null
                    payload: Json
                    actor_id: string | null
                    timestamp: string
                    correlation_id: string | null
                }
            }
        }
    }
}
