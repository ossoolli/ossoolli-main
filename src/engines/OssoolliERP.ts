/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  🏛️ OSSOOLLI ERP ENGINE V2 — Core Operating System
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 *  This is the brain of Ossoolli. Every screen is a CONSUMER of this engine.
 *  No screen contains business logic. All logic lives here.
 *
 *  Architecture:   UI Layer → ERP Engine → Domain Simulator → (future: Supabase)
 *
 *  Engines:
 *    1. Event Engine         — Real-time system-wide event dispatch
 *    2. Relational Engine    — Context-aware data resolution (JOINs)
 *    3. Validation Engine    — Zero human error enforcement
 *    4. Risk Engine          — AI-driven tenant & financial risk assessment
 *    5. Workflow Engine      — Transaction creation & enforcement
 *    6. Audit Engine         — who/when/before/after/reason for everything
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import {
    SIM,
    SimOwner, SimProperty, SimUnit, SimTenant, SimContract,
    SimPayment, SimLegalCase, SimApproval, SimAuditEntry, ContractStage,
    LegalStage, LEGAL_STAGE_ORDER, SimLegalEvent, SimCommunication
} from './DomainSimulator';
import { supabase } from '../lib/supabaseClient';

// ─── 1. Event Engine ────────────────────────────────────────────────────────
export type EventName =
    | 'LEASE_CREATED'
    | 'PAYMENT_RECEIVED'
    | 'CONTRACT_TERMINATED'
    | 'LEGAL_NOTICE_ISSUED'
    | 'CASE_FILED'
    | 'APPROVAL_REQUESTED'
    | 'UNIT_STATUS_CHANGED';

type EventHandler = (payload: any) => void;

class EventBus {
    private listeners: Record<string, EventHandler[]> = {};
    subscribe(event: EventName, fn: EventHandler) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(fn);
    }
    dispatch(event: EventName, payload: any) {
        console.log(`%c[EVENT] ${event}`, 'color: #D4AF37; font-weight: bold;', payload);
        (this.listeners[event] || []).forEach(fn => fn(payload));

        // Push event to Supabase event_store (Async Architecture)
        supabase.from('event_store').insert([{
            event_type: event,
            aggregate_type: payload?.aggregateType || 'system',
            aggregate_id: payload?.aggregateId || null,
            payload: payload
        }]).then(({ error }) => {
            if (error) {
                console.error('❌ Failed to log event to event_store:', error);
            }
        });
    }
}
export const Events = new EventBus();

// ─── 2. Relational Engine ───────────────────────────────────────────────────
export interface UnitContext {
    unit: SimUnit;
    property: SimProperty;
    owner: SimOwner;
    activeContract: SimContract | null;
    tenant: SimTenant | null;
    legalCases: SimLegalCase[];
    pendingApprovals: SimApproval[];
    paymentHistory: SimPayment[];
    auto: {
        ownerName: string;
        ownerPhone: string;
        ownerIBAN: string;
        propertyName: string;
        propertyAddress: string;
        propertyType: string;
        baseRent: number;
        unitType: string;
        commissionRate: number;
        leasingPolicy: string;
        approvalThreshold: number;
    };
}

export class RelationalEngine {
    static getAllProperties() { return SIM.properties; }

    static getUnitsByProperty(propertyId: string) {
        return SIM.units.filter(u => u.property_id === propertyId);
    }

    static getUnitContext(unitId: string): UnitContext | null {
        const unit = SIM.units.find(u => u.id === unitId);
        if (!unit) return null;
        const property = SIM.properties.find(p => p.id === unit.property_id);
        if (!property) return null;
        const owner = SIM.owners.find(o => o.id === property.owner_id);
        if (!owner) return null;

        const activeContract = unit.current_contract_id
            ? SIM.contracts.find(c => c.id === unit.current_contract_id) || null
            : null;
        const tenant = activeContract
            ? SIM.tenants.find(t => t.id === activeContract.tenant_id) || null
            : null;
        const legalCases = SIM.legalCases.filter(c => c.unit_id === unitId);
        const pendingApprovals = SIM.approvals.filter(
            a => a.status === 'pending' && activeContract && a.reference_id === activeContract.id
        );
        const paymentHistory = activeContract
            ? SIM.payments.filter(p => p.contract_id === activeContract.id)
            : [];

        return {
            unit, property, owner, activeContract, tenant,
            legalCases, pendingApprovals, paymentHistory,
            auto: {
                ownerName: owner.full_name,
                ownerPhone: owner.phone,
                ownerIBAN: owner.bank_iban,
                propertyName: property.name,
                propertyAddress: `${property.city}، ${property.region}، ${property.street}`,
                propertyType: property.property_type,
                baseRent: unit.base_rent,
                unitType: unit.unit_type,
                commissionRate: owner.commission_rate,
                leasingPolicy: owner.leasing_policy,
                approvalThreshold: owner.approval_threshold,
            },
        };
    }

    static getTenantById(id: string) { return SIM.tenants.find(t => t.id === id) || null; }
    static getContractById(id: string) { return SIM.contracts.find(c => c.id === id) || null; }
    static getAllLegalCases() { return SIM.legalCases; }
    static getPendingApprovals(ownerId?: string) {
        return ownerId
            ? SIM.approvals.filter(a => a.status === 'pending' && a.owner_id === ownerId)
            : SIM.approvals.filter(a => a.status === 'pending');
    }
}

// ─── 3. Validation Engine ───────────────────────────────────────────────────
export interface ValidationResult {
    isValid: boolean;
    severity: 'BLOCK' | 'WARNING' | 'INFO' | 'NONE';
    code: string;
    message: string;
}

export class ValidationEngine {
    static validateLeasing(unitId: string): ValidationResult {
        const ctx = RelationalEngine.getUnitContext(unitId);
        if (!ctx) return { isValid: false, severity: 'BLOCK', code: 'UNIT_NOT_FOUND', message: 'الوحدة غير موجودة في النظام.' };

        const { unit, legalCases, activeContract } = ctx;

        if (unit.status === 'occupied' && activeContract && ['active', 'late'].includes(activeContract.stage)) {
            return { isValid: false, severity: 'BLOCK', code: 'UNIT_OCCUPIED', message: `🛑 الوحدة ${unit.unit_number} مؤجرة حالياً (عقد ${activeContract.id}). لا يمكن إنشاء عقد مزدوج.` };
        }
        if (unit.status === 'legal_hold') {
            return { isValid: false, severity: 'WARNING', code: 'LEGAL_HOLD', message: `⚠️ الوحدة ${unit.unit_number} تحت حجز قانوني (${legalCases.length} قضية مفتوحة). التأجير يتطلب موافقة المالك.` };
        }
        if (unit.status === 'maintenance') {
            return { isValid: false, severity: 'BLOCK', code: 'UNDER_MAINTENANCE', message: `🔧 الوحدة ${unit.unit_number} تحت الصيانة. التأجير محظور حتى انتهاء الأعمال.` };
        }
        if (unit.status === 'reserved') {
            return { isValid: false, severity: 'WARNING', code: 'RESERVED', message: `📌 الوحدة ${unit.unit_number} محجوزة مسبقاً. يرجى التحقق من صلاحية الحجز.` };
        }
        return { isValid: true, severity: 'NONE', code: 'READY', message: `✅ الوحدة ${unit.unit_number} جاهزة للتأجير.` };
    }

    static validateTenantInput(data: { name: string; nationalId: string; phone: string }): ValidationResult {
        if (!data.name || data.name.length < 5) return { isValid: false, severity: 'BLOCK', code: 'NAME_INVALID', message: 'الاسم الكامل مطلوب (5 أحرف على الأقل).' };
        if (!data.nationalId || data.nationalId.length < 10) return { isValid: false, severity: 'BLOCK', code: 'ID_INVALID', message: 'الرقم الوطني يجب أن يكون 10 أرقام.' };
        if (!data.phone || data.phone.length < 10) return { isValid: false, severity: 'BLOCK', code: 'PHONE_INVALID', message: 'رقم الهاتف مطلوب (10 أرقام).' };
        return { isValid: true, severity: 'NONE', code: 'VALID', message: '' };
    }
}

// ─── 4. Risk Engine (AI Assessment) ─────────────────────────────────────────
export interface RiskAssessment {
    riskScore: number;           // 0–100
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    recommendation: 'auto_approve' | 'standard' | 'requires_review' | 'requires_guarantor' | 'reject';
    factors: string[];
    needsApproval: boolean;
}

export class RiskEngine {
    static assessNewTenant(data: {
        name: string;
        nationalId: string;
        phone: string;
        workplace: string;
        hasGuarantor: boolean;
        requestedRent: number;
        baseRent: number;
    }): RiskAssessment {
        let score = 20; // Base score
        const factors: string[] = [];

        // Check if tenant already exists (repeat tenant)
        const existing = SIM.tenants.find(t => t.national_id === data.nationalId);
        if (existing) {
            score = existing.risk_score;
            if (existing.delay_history > 2) { factors.push(`تاريخ تأخير: ${existing.delay_history} مرات`); score += 15; }
            if (existing.legal_history > 0) { factors.push(`سوابق قانونية: ${existing.legal_history} قضية`); score += 25; }
            if (existing.payment_ratio < 0.7) { factors.push(`نسبة السداد: ${(existing.payment_ratio * 100).toFixed(0)}%`); score += 10; }
            if (existing.payment_ratio >= 0.95) { factors.push('سجل سداد ممتاز'); score -= 10; }
        } else {
            factors.push('مستأجر جديد — لا يوجد سجل سابق');
            score += 10;
        }

        // Guarantor
        if (!data.hasGuarantor && data.requestedRent > 500) {
            factors.push('لا يوجد كفيل لعقد يتجاوز 500 دينار');
            score += 10;
        }
        if (data.hasGuarantor) { factors.push('يوجد كفيل'); score -= 5; }

        // Rent deviation
        if (data.requestedRent < data.baseRent * 0.85) {
            factors.push(`السعر المطلوب أقل من 85% من القيمة المعيارية`);
            score += 5;
        }

        // Workplace stability
        if (!data.workplace || data.workplace === 'أعمال حرة') {
            factors.push('دخل غير ثابت (أعمال حرة)');
            score += 8;
        }

        score = Math.max(0, Math.min(100, score));

        const riskLevel = score <= 25 ? 'low' : score <= 50 ? 'medium' : score <= 75 ? 'high' : 'critical';
        const recommendation =
            score <= 20 ? 'auto_approve' :
            score <= 40 ? 'standard' :
            score <= 60 ? 'requires_review' :
            score <= 80 ? 'requires_guarantor' : 'reject';

        return {
            riskScore: score,
            riskLevel,
            recommendation,
            factors,
            needsApproval: score > 40,
        };
    }
}

// ─── 5. Workflow Engine (Transaction Creation) ──────────────────────────────
export interface TransactionPreview {
    monthlyRent: number;
    contractDuration: number;  // months
    totalRent: number;
    commissionRate: number;
    totalCommission: number;
    netToOwner: number;
    depositAmount: number;
    paymentSchedule: { month: number; due_date: string; amount: number }[];
    needsApproval: boolean;
    approvalReason?: string;
}

export interface LeaseResult {
    success: boolean;
    error?: string;
    contractId?: string;
    tenantId?: string;
    preview?: TransactionPreview;
    needsApproval?: boolean;
}

export class WorkflowEngine {

    /**
     * Phase 4: Transaction Simulation — shows what WILL happen before committing.
     */
    static previewTransaction(params: {
        unitId: string;
        rentAmount: number;
        startDate: string;
        durationMonths: number;
    }): TransactionPreview | null {
        const ctx = RelationalEngine.getUnitContext(params.unitId);
        if (!ctx) return null;

        const total = params.rentAmount * params.durationMonths;
        const commission = total * ctx.auto.commissionRate;
        const net = total - commission;

        // Generate schedule
        const schedule = Array.from({ length: params.durationMonths }, (_, i) => {
            const d = new Date(params.startDate);
            d.setMonth(d.getMonth() + i);
            return { month: i + 1, due_date: d.toISOString().slice(0, 10), amount: params.rentAmount };
        });

        // Determine if approval is needed
        let needsApproval = false;
        let approvalReason: string | undefined;

        if (params.rentAmount < ctx.unit.base_rent) {
            needsApproval = true;
            approvalReason = `السعر المطلوب (${params.rentAmount} دينار) أقل من القيمة المعيارية (${ctx.unit.base_rent} دينار). يتطلب موافقة المالك.`;
        }

        return {
            monthlyRent: params.rentAmount,
            contractDuration: params.durationMonths,
            totalRent: total,
            commissionRate: ctx.auto.commissionRate,
            totalCommission: commission,
            netToOwner: net,
            depositAmount: params.rentAmount,
            paymentSchedule: schedule,
            needsApproval,
            approvalReason,
        };
    }

    /**
     * Phase 5: Commit the lease — creates contract, updates unit, dispatches events.
     */
    static createLease(params: {
        unitId: string;
        tenantName: string;
        tenantNationalId: string;
        tenantPhone: string;
        tenantWorkplace: string;
        hasGuarantor: boolean;
        guarantorName?: string;
        guarantorPhone?: string;
        rentAmount: number;
        startDate: string;
        durationMonths: number;
        createdBy: string;
    }): LeaseResult {
        // 1. Validate unit
        const unitV = ValidationEngine.validateLeasing(params.unitId);
        if (!unitV.isValid && unitV.severity === 'BLOCK') {
            return { success: false, error: unitV.message };
        }

        // 2. Validate tenant
        const tenantV = ValidationEngine.validateTenantInput({
            name: params.tenantName,
            nationalId: params.tenantNationalId,
            phone: params.tenantPhone,
        });
        if (!tenantV.isValid) return { success: false, error: tenantV.message };

        // 3. Preview
        const preview = WorkflowEngine.previewTransaction({
            unitId: params.unitId,
            rentAmount: params.rentAmount,
            startDate: params.startDate,
            durationMonths: params.durationMonths,
        });
        if (!preview) return { success: false, error: 'فشل في توليد معاينة العملية.' };

        // 4. Risk assessment
        const ctx = RelationalEngine.getUnitContext(params.unitId)!;
        const risk = RiskEngine.assessNewTenant({
            name: params.tenantName,
            nationalId: params.tenantNationalId,
            phone: params.tenantPhone,
            workplace: params.tenantWorkplace,
            hasGuarantor: params.hasGuarantor,
            requestedRent: params.rentAmount,
            baseRent: ctx.unit.base_rent,
        });

        // 5. Generate IDs
        const contractId = `CTR-${Date.now().toString(36).toUpperCase().slice(-6)}`;
        const tenantId = SIM.tenants.find(t => t.national_id === params.tenantNationalId)?.id
            || `TNT-${Date.now().toString(36).toUpperCase().slice(-6)}`;

        // 6. Commit to SIM database
        const endDate = new Date(params.startDate);
        endDate.setMonth(endDate.getMonth() + params.durationMonths);

        // Create tenant if new
        if (!SIM.tenants.find(t => t.national_id === params.tenantNationalId)) {
            SIM.tenants.push({
                id: tenantId,
                name: params.tenantName,
                national_id: params.tenantNationalId,
                phone: params.tenantPhone,
                workplace: params.tenantWorkplace,
                tenant_type: 'individual',
                delay_history: 0,
                risk_score: risk.riskScore,
                payment_ratio: 1.0,
                legal_history: 0,
                guarantor_name: params.guarantorName,
                guarantor_phone: params.guarantorPhone,
                created_at: new Date().toISOString().slice(0, 10),
            });
        }

        // Create contract
        SIM.contracts.push({
            id: contractId,
            unit_id: params.unitId,
            tenant_id: tenantId,
            owner_id: ctx.owner.id,
            start_date: params.startDate,
            end_date: endDate.toISOString().slice(0, 10),
            rent_amount: params.rentAmount,
            deposit_amount: params.rentAmount,
            stage: (preview.needsApproval || risk.needsApproval) ? 'draft' : 'active',
            total_paid: 0,
            total_due: preview.totalRent,
            months_late: 0,
            renewal_count: 0,
            documents_complete: false,
            created_at: new Date().toISOString().slice(0, 10),
        });

        // Update unit status
        const unit = SIM.units.find(u => u.id === params.unitId);
        if (unit) {
            unit.status = 'occupied';
            unit.current_contract_id = contractId;
        }

        // 7. Audit
        AuditEngine.log({
            action: 'LEASE_CREATED',
            entity_type: 'contract',
            entity_id: contractId,
            performed_by: params.createdBy,
            role: 'employee',
            reason: `تسكين مستأجر جديد: ${params.tenantName} في الوحدة ${ctx.unit.unit_number}`,
        });

        // 8. Events
        Events.dispatch('LEASE_CREATED', {
            contractId, tenantId, unitId: params.unitId,
            ownerNotified: true,
            monthlyRent: params.rentAmount,
            riskScore: risk.riskScore,
        });

        if (preview.needsApproval || risk.needsApproval) {
            Events.dispatch('APPROVAL_REQUESTED', {
                type: 'tenant_acceptance',
                contractId,
                reason: preview.approvalReason || `درجة مخاطر المستأجر: ${risk.riskScore}/100`,
            });
        }

        return {
            success: true,
            contractId,
            tenantId,
            preview,
            needsApproval: preview.needsApproval || risk.needsApproval,
        };
    }
}

// ─── 6. Audit Engine ────────────────────────────────────────────────────────
export class AuditEngine {
    static log(entry: Omit<SimAuditEntry, 'id' | 'timestamp'>) {
        const record: SimAuditEntry = {
            ...entry,
            id: `AUD-${SIM.auditLog.length + 1}`.padStart(7, '0'),
            timestamp: new Date().toISOString(),
        };
        SIM.auditLog.push(record);
        console.log(`%c[AUDIT] ${entry.action}`, 'color: #888; font-style: italic;', record);
    }

    static getTrail(entityType: string, entityId: string) {
        return SIM.auditLog.filter(a => a.entity_type === entityType && a.entity_id === entityId);
    }
}

// ─── 7. Legal Operations Engine ─────────────────────────────────────────────

// Valid transitions (state machine)
const LEGAL_TRANSITIONS: Record<LegalStage, LegalStage[]> = {
    reminder:      ['warning', 'settlement', 'closed'],
    warning:       ['legal_notice', 'settlement', 'closed'],
    legal_notice:  ['grace_period', 'settlement'],
    grace_period:  ['case_filed', 'settlement', 'closed'],
    case_filed:    ['court'],
    court:         ['judgment', 'settlement'],
    judgment:      ['execution', 'settlement', 'closed'],
    execution:     ['settlement', 'closed'],
    settlement:    ['closed'],
    closed:        [],
};

export interface LegalCaseContext {
    case_: typeof SIM.legalCases[0];
    tenant: typeof SIM.tenants[0] | null;
    contract: typeof SIM.contracts[0] | null;
    unit: typeof SIM.units[0] | null;
    property: typeof SIM.properties[0] | null;
    owner: typeof SIM.owners[0] | null;
    timeline: SimLegalEvent[];
    communications: SimCommunication[];
    financialExposure: {
        outstandingRent: number;
        courtFees: number;
        lawyerFees: number;
        totalExposure: number;
        expectedRecovery: number;
        netExposure: number;
    };
    deadlineStatus: {
        label: string;
        date: string;
        daysRemaining: number;
        urgency: 'safe' | 'approaching' | 'imminent' | 'overdue';
    };
    nextActions: { action: LegalStage; label: string; requiresApproval: boolean }[];
    stageProgress: number; // 0-100
}

export class LegalEngine {

    static getAllCases() { return SIM.legalCases; }

    static getCasesByOwner(ownerId: string) {
        return SIM.legalCases.filter(c => c.owner_id === ownerId);
    }

    static getCaseContext(caseId: string): LegalCaseContext | null {
        const case_ = SIM.legalCases.find(c => c.id === caseId);
        if (!case_) return null;

        const tenant = SIM.tenants.find(t => t.id === case_.tenant_id) || null;
        const contract = SIM.contracts.find(c => c.id === case_.contract_id) || null;
        const unit = SIM.units.find(u => u.id === case_.unit_id) || null;
        const property = unit ? SIM.properties.find(p => p.id === unit.property_id) || null : null;
        const owner = SIM.owners.find(o => o.id === case_.owner_id) || null;
        const timeline = (SIM.legalTimeline || []).filter(e => e.case_id === caseId).sort((a, b) => a.date.localeCompare(b.date));
        const communications = (SIM.communications || []).filter(c => c.case_id === caseId).sort((a, b) => a.date.localeCompare(b.date));

        // Financial Exposure
        const unpaidPayments = contract ? SIM.payments.filter(p => p.contract_id === contract.id && (p.status === 'unpaid' || p.status === 'partial')) : [];
        const outstandingRent = unpaidPayments.reduce((sum, p) => sum + (p.status === 'partial' ? p.amount * 0.5 : p.amount), 0);
        const financialExposure = {
            outstandingRent,
            courtFees: case_.court_fees,
            lawyerFees: case_.lawyer_fees,
            totalExposure: outstandingRent + case_.court_fees + case_.lawyer_fees,
            expectedRecovery: case_.expected_recovery,
            netExposure: (outstandingRent + case_.court_fees + case_.lawyer_fees) - case_.expected_recovery,
        };

        // Deadline Intelligence
        const now = new Date();
        const deadline = new Date(case_.next_deadline);
        const diffMs = deadline.getTime() - now.getTime();
        const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        const urgency: 'safe' | 'approaching' | 'imminent' | 'overdue' =
            daysRemaining < 0 ? 'overdue' : daysRemaining <= 2 ? 'imminent' : daysRemaining <= 7 ? 'approaching' : 'safe';
        const deadlineStatus = {
            label: case_.next_deadline_label,
            date: case_.next_deadline,
            daysRemaining,
            urgency,
        };

        // Next valid transitions
        const validNext = LEGAL_TRANSITIONS[case_.stage] || [];
        const nextActions = validNext.map(s => ({
            action: s,
            label: STAGE_LABELS[s] || s,
            requiresApproval: ['case_filed', 'settlement', 'execution'].includes(s),
        }));

        // Stage progress
        const currentIdx = LEGAL_STAGE_ORDER.indexOf(case_.stage);
        const stageProgress = Math.round(((currentIdx + 1) / LEGAL_STAGE_ORDER.length) * 100);

        return { case_, tenant, contract, unit, property, owner, timeline, communications, financialExposure, deadlineStatus, nextActions, stageProgress };
    }

    /**
     * Advance a case to the next stage (state machine enforced).
     */
    static advanceStage(caseId: string, targetStage: LegalStage, performedBy: string, notes?: string): { success: boolean; error?: string } {
        const case_ = SIM.legalCases.find(c => c.id === caseId);
        if (!case_) return { success: false, error: 'القضية غير موجودة.' };

        const validTransitions = LEGAL_TRANSITIONS[case_.stage];
        if (!validTransitions.includes(targetStage)) {
            return { success: false, error: `لا يمكن الانتقال من "${STAGE_LABELS[case_.stage]}" إلى "${STAGE_LABELS[targetStage]}". الانتقالات المتاحة: ${validTransitions.map(s => STAGE_LABELS[s]).join('، ')}.` };
        }

        const previousStage = case_.stage;
        case_.stage = targetStage;
        case_.last_update = new Date().toISOString().slice(0, 10);

        // Add timeline event
        SIM.legalTimeline.push({
            id: `LE-${SIM.legalTimeline.length + 1}`.padStart(6, '0'),
            case_id: caseId,
            stage: targetStage,
            date: new Date().toISOString().slice(0, 10),
            action: `تصعيد المرحلة: ${STAGE_LABELS[previousStage]} → ${STAGE_LABELS[targetStage]}`,
            performed_by: performedBy,
            role: 'employee',
            notes,
        });

        // Audit
        AuditEngine.log({
            action: `LEGAL_STAGE_ADVANCED`,
            entity_type: 'case',
            entity_id: caseId,
            performed_by: performedBy,
            role: 'employee',
            before: previousStage,
            after: targetStage,
            reason: notes || `تصعيد قانوني`,
        });

        Events.dispatch('CASE_FILED', { caseId, from: previousStage, to: targetStage });

        return { success: true };
    }
}

const STAGE_LABELS: Record<LegalStage, string> = {
    reminder: 'تذكير',
    warning: 'تحذير',
    legal_notice: 'إنذار عدلي',
    grace_period: 'مهلة قانونية',
    case_filed: 'رفع الدعوى',
    court: 'المحكمة',
    judgment: 'حكم',
    execution: 'تنفيذ',
    settlement: 'تسوية',
    closed: 'مغلقة',
};
export { STAGE_LABELS };

// ─── Event Subscribers (Connected Services) ─────────────────────────────────
Events.subscribe('LEASE_CREATED', (p) => {
    console.log('📝 [Contract Service] Draft generated:', p.contractId);
    console.log('💰 [Ledger Service] Payment schedule created');
    console.log('📊 [Dashboard Service] KPIs refreshed');
    console.log('🔔 [Notification Service] Owner notified via WhatsApp');
});

Events.subscribe('APPROVAL_REQUESTED', (p) => {
    console.log('🛡️ [Approval Queue] Request added:', p.type, '→', p.contractId);
});

Events.subscribe('CASE_FILED', (p) => {
    console.log('⚖️ [Legal Engine] Case stage advanced:', p.caseId, p.from, '→', p.to);
    console.log('📄 [DMS] Legal document generated');
    console.log('🔔 [Notification] Owner + Lawyer notified');
});
