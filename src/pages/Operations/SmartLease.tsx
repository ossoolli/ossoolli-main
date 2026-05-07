import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import {
    RelationalEngine, ValidationEngine, RiskEngine, WorkflowEngine,
    ValidationResult, RiskAssessment, TransactionPreview, UnitContext, LeaseResult,
} from '@/engines/OssoolliERP';
import { SimProperty, SimUnit } from '@/engines/DomainSimulator';

// ═══════════════════════════════════════════════════════════════════════════════
//  🏛️ SMART LEASE — Guided Transaction Workflow (5 Phases)
// ═══════════════════════════════════════════════════════════════════════════════
//
//  Phase 1: Context Resolution     (Pick Unit → Auto-load everything)
//  Phase 2: System Validation      (Engine decides: BLOCK / WARNING / GO)
//  Phase 3: Tenant Intelligence    (Input tenant → AI Risk Score)
//  Phase 4: Financial Preview      (See ledger/commission BEFORE saving)
//  Phase 5: Approval & Activation  (Commit or send to owner queue)
//
// ═══════════════════════════════════════════════════════════════════════════════

const UNIT_TYPE_AR: Record<string, string> = {
    apartment: 'شقة', shop: 'معرض', office: 'مكتب',
    villa: 'فيلا', warehouse: 'مستودع',
};
const STATUS_AR: Record<string, string> = {
    vacant: 'شاغرة', occupied: 'مؤجرة', maintenance: 'صيانة',
    legal_hold: 'حجز قانوني', reserved: 'محجوزة',
};

export default function SmartLease() {
    // ─── State ──────────────────────────────────────────────────────────
    const [step, setStep] = useState(1);
    const [properties] = useState<SimProperty[]>(RelationalEngine.getAllProperties());
    const [units, setUnits] = useState<SimUnit[]>([]);

    // Step 1
    const [propertyId, setPropertyId] = useState('');
    const [unitId, setUnitId] = useState('');

    // Engine outputs
    const [ctx, setCtx] = useState<UnitContext | null>(null);
    const [validation, setValidation] = useState<ValidationResult | null>(null);

    // Step 3
    const [tenantName, setTenantName] = useState('');
    const [tenantNationalId, setTenantNationalId] = useState('');
    const [tenantPhone, setTenantPhone] = useState('');
    const [tenantWorkplace, setTenantWorkplace] = useState('');
    const [hasGuarantor, setHasGuarantor] = useState(false);
    const [guarantorName, setGuarantorName] = useState('');
    const [guarantorPhone, setGuarantorPhone] = useState('');
    const [riskResult, setRiskResult] = useState<RiskAssessment | null>(null);

    // Step 4
    const [rentAmount, setRentAmount] = useState('');
    const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
    const [duration, setDuration] = useState(12);
    const [preview, setPreview] = useState<TransactionPreview | null>(null);

    // Step 5
    const [isCreating, setIsCreating] = useState(false);
    const [result, setResult] = useState<LeaseResult | null>(null);

    // ─── Effects ────────────────────────────────────────────────────────
    useEffect(() => {
        if (propertyId) {
            setUnits(RelationalEngine.getUnitsByProperty(propertyId));
            setUnitId('');
            setCtx(null);
            setValidation(null);
            setStep(1);
        }
    }, [propertyId]);

    useEffect(() => {
        if (unitId) {
            const context = RelationalEngine.getUnitContext(unitId);
            setCtx(context);
            const v = ValidationEngine.validateLeasing(unitId);
            setValidation(v);
            if (context) setRentAmount(context.unit.base_rent.toString());
            setStep(v.severity === 'BLOCK' ? 1 : 2);
        }
    }, [unitId]);

    // ─── Handlers ───────────────────────────────────────────────────────
    const proceedToStep3 = () => {
        if (validation?.severity !== 'BLOCK') setStep(3);
    };

    const runRiskAssessment = () => {
        if (!ctx) return;
        const r = RiskEngine.assessNewTenant({
            name: tenantName, nationalId: tenantNationalId, phone: tenantPhone,
            workplace: tenantWorkplace, hasGuarantor,
            requestedRent: parseFloat(rentAmount), baseRent: ctx.unit.base_rent,
        });
        setRiskResult(r);
        setStep(4);
    };

    const generatePreview = () => {
        const p = WorkflowEngine.previewTransaction({
            unitId, rentAmount: parseFloat(rentAmount),
            startDate, durationMonths: duration,
        });
        setPreview(p);
    };

    useEffect(() => {
        if (step === 4 && unitId && rentAmount) generatePreview();
    }, [step, rentAmount, startDate, duration]);

    const commitLease = async () => {
        setIsCreating(true);
        const res = WorkflowEngine.createLease({
            unitId, tenantName, tenantNationalId, tenantPhone,
            tenantWorkplace, hasGuarantor, guarantorName, guarantorPhone,
            rentAmount: parseFloat(rentAmount), startDate,
            durationMonths: duration, createdBy: 'موظف التشغيل',
        });
        
        // Phase 6: Approvals Flow - Send to Real Database if Risk/Financial mismatch triggers Approval
        if (res.needsApproval) {
            await supabase.from('approvals').insert({
                owner_id: ctx?.owner.id || '00000000-0000-0000-0000-000000000000',
                type: 'tenant_acceptance',
                reference_id: res.contractId, // Note: For real DB, contract needs to be saved first. Using UUID for now.
                description: `تسكين عقد جديد للمستأجر ${tenantName} بمبلغ ${rentAmount} دينار.` +
                             (res.preview?.approvalReason ? ` سبب الموافقة: ${res.preview.approvalReason}` : ''),
                amount: parseFloat(rentAmount),
                status: 'pending',
                ai_recommendation: riskResult?.riskScore && riskResult.riskScore > 70 ? 'reject' : 'review_required',
                ai_risk_score: riskResult?.riskLevel || 'Medium'
            });
        }
        
        setResult(res);
        setStep(5);
        setIsCreating(false);
    };

    // ─── Helpers ────────────────────────────────────────────────────────
    const StepHeader = ({ num, title, subtitle, active }: { num: number; title: string; subtitle: string; active: boolean }) => (
        <div className={`px-6 py-4 flex items-center gap-4 ${active ? 'bg-[#001F3F]' : 'bg-gray-100 dark:bg-gray-800'}`}>
            <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black ${active ? 'bg-[#D4AF37] text-[#001F3F]' : 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'}`}>{num}</span>
            <div>
                <h2 className={`font-black text-sm ${active ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>{title}</h2>
                <p className={`text-[10px] ${active ? 'text-white/60' : 'text-gray-400'}`}>{subtitle}</p>
            </div>
        </div>
    );

    const riskColor = (level: string) => level === 'low' ? 'emerald' : level === 'medium' ? 'amber' : level === 'high' ? 'orange' : 'red';

    // ═══════════════════════════════════════════════════════════════════
    //  RENDER
    // ═══════════════════════════════════════════════════════════════════
    return (
        <div className="p-6 md:p-10 font-['Tajawal'] min-h-screen bg-gray-50/50 dark:bg-[#0e1726]" dir="rtl">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-[#001F3F] dark:text-white flex items-center gap-3">
                        تسكين عقد جديد (Smart Lease)
                        <span className="bg-[#D4AF37]/10 text-[#D4AF37] px-3 py-1 rounded border border-[#D4AF37]/20 text-[10px] font-black uppercase tracking-widest">
                            Guided Transaction Workflow
                        </span>
                    </h1>
                    <p className="text-gray-500 font-bold mt-2 text-sm">
                        5 مراحل متصلة بمحركات: السياق → التحقق → الذكاء → المعاينة المالية → الاعتماد.
                    </p>
                    {/* Step Indicator */}
                    <div className="flex gap-1 mt-4">
                        {[1,2,3,4,5].map(s => (
                            <div key={s} className={`h-1.5 flex-1 rounded-full transition-all ${s <= step ? 'bg-[#D4AF37]' : 'bg-gray-200 dark:bg-gray-700'}`} />
                        ))}
                    </div>
                </div>

                {/* ──────────── SUCCESS SCREEN ──────────── */}
                {result?.success && step === 5 ? (
                    <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl shadow-sm border border-emerald-500/20 p-10 text-center">
                        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">✅</span>
                        </div>
                        <h2 className="text-2xl font-black text-[#001F3F] dark:text-white mb-2">
                            {result.needsApproval ? 'تم الإرسال لمركز الموافقات' : 'تم تفعيل العقد بنجاح'}
                        </h2>
                        <p className="text-gray-500 font-bold mb-8">
                            {result.needsApproval
                                ? 'العقد في حالة (مسودة) بانتظار اعتماد المالك.'
                                : 'تم ترحيل القيد المالي، إنشاء جدول الدفع، وإشعار المالك.'}
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-right bg-gray-50 dark:bg-[#0e1726] p-6 rounded-xl mb-6">
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">رقم العقد</p>
                                <p className="font-mono font-bold text-sm text-[#001F3F] dark:text-white">{result.contractId}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">الجدول الدفتري</p>
                                <p className="font-bold text-sm">{result.preview?.contractDuration} شهر</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">عمولة الإدارة</p>
                                <p className="font-bold text-sm text-[#D4AF37]">{result.preview?.totalCommission} دينار</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">صافي المالك</p>
                                <p className="font-bold text-sm text-emerald-600">{result.preview?.netToOwner} دينار</p>
                            </div>
                        </div>

                        {result.needsApproval && (
                            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-400 p-4 rounded-xl flex items-center gap-3 mb-6">
                                <span className="text-xl">⚠️</span>
                                <p className="font-bold text-sm text-right">تم إرسال العقد لمركز موافقات المالك بسبب سياسة التسعير أو درجة المخاطر.</p>
                            </div>
                        )}

                        <button onClick={() => { setStep(1); setResult(null); setUnitId(''); setPropertyId(''); setTenantName(''); setTenantNationalId(''); setTenantPhone(''); setRiskResult(null); setPreview(null); }}
                            className="bg-[#001F3F] text-white px-8 py-3 rounded-lg font-black hover:bg-[#001F3F]/90 transition-all">
                            تسكين وحدة أخرى
                        </button>
                    </div>
                ) : (

                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* ─── RIGHT: Main Form ─── */}
                        <div className="lg:col-span-8 flex flex-col gap-6">

                            {/* ═══ STEP 1: Context Resolution ═══ */}
                            <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                                <StepHeader num={1} title="محرك السياق (Context Resolution)" subtitle="اختر الوحدة → النظام يجلب كل شيء" active={step >= 1} />
                                <div className="p-6 grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">المجمع / العقار</label>
                                        <select value={propertyId} onChange={e => setPropertyId(e.target.value)}
                                            className="w-full form-select bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-bold py-3">
                                            <option value="">-- اختر العقار --</option>
                                            {properties.map(p => <option key={p.id} value={p.id}>{p.name} ({p.city})</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">الوحدة الإيجارية</label>
                                        <select value={unitId} onChange={e => setUnitId(e.target.value)} disabled={!propertyId}
                                            className="w-full form-select bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-bold py-3 disabled:opacity-40">
                                            <option value="">-- اختر الوحدة --</option>
                                            {units.map(u => (
                                                <option key={u.id} value={u.id}>
                                                    {u.unit_number} ({UNIT_TYPE_AR[u.unit_type] || u.unit_type}) — {STATUS_AR[u.status]}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                {/* Validation Feedback */}
                                {validation && (
                                    <div className={`mx-6 mb-6 p-4 rounded-xl border ${
                                        validation.severity === 'BLOCK' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-700 dark:text-red-400' :
                                        validation.severity === 'WARNING' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-400' :
                                        'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400'
                                    }`}>
                                        <p className="font-black text-[10px] uppercase tracking-widest mb-1">Validation Engine: {validation.code}</p>
                                        <p className="font-bold text-sm">{validation.message}</p>
                                        {validation.severity === 'NONE' && (
                                            <button onClick={proceedToStep3} className="mt-3 bg-emerald-600 text-white px-5 py-2 rounded-lg text-xs font-black hover:bg-emerald-700 transition-all">
                                                متابعة إلى إدخال المستأجر →
                                            </button>
                                        )}
                                        {validation.severity === 'WARNING' && (
                                            <button onClick={proceedToStep3} className="mt-3 bg-amber-600 text-white px-5 py-2 rounded-lg text-xs font-black hover:bg-amber-700 transition-all">
                                                متابعة مع طلب موافقة المالك →
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* ═══ STEP 3: Tenant Intelligence ═══ */}
                            {step >= 3 && ctx && (
                                <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                                    <StepHeader num={3} title="ذكاء المستأجر (Tenant Intelligence)" subtitle="إدخال البيانات → التقييم الآلي" active={step >= 3} />
                                    <div className="p-6 grid grid-cols-2 gap-5">
                                        <div className="col-span-2">
                                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">اسم المستأجر الرباعي / الشركة</label>
                                            <input type="text" value={tenantName} onChange={e => setTenantName(e.target.value)} placeholder="كما يظهر في الهوية الرسمية"
                                                className="w-full form-input bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-bold py-3" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">الرقم الوطني / الإقامة</label>
                                            <input type="text" maxLength={10} value={tenantNationalId} onChange={e => setTenantNationalId(e.target.value)} placeholder="10 أرقام"
                                                className="w-full form-input bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-mono py-3" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">رقم الجوال</label>
                                            <input type="text" value={tenantPhone} onChange={e => setTenantPhone(e.target.value)} placeholder="07XXXXXXXX"
                                                className="w-full form-input bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-mono py-3" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">جهة العمل / مصدر الدخل</label>
                                            <input type="text" value={tenantWorkplace} onChange={e => setTenantWorkplace(e.target.value)} placeholder="اسم الشركة أو الجهة"
                                                className="w-full form-input bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-bold py-3" />
                                        </div>
                                        <div className="flex items-end gap-4">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" checked={hasGuarantor} onChange={e => setHasGuarantor(e.target.checked)} className="form-checkbox rounded text-[#D4AF37]" />
                                                <span className="text-sm font-bold text-gray-600 dark:text-gray-400">يوجد كفيل</span>
                                            </label>
                                        </div>
                                        {hasGuarantor && (
                                            <>
                                                <div>
                                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">اسم الكفيل</label>
                                                    <input type="text" value={guarantorName} onChange={e => setGuarantorName(e.target.value)}
                                                        className="w-full form-input bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-bold py-3" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">هاتف الكفيل</label>
                                                    <input type="text" value={guarantorPhone} onChange={e => setGuarantorPhone(e.target.value)}
                                                        className="w-full form-input bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-mono py-3" />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                    <div className="bg-gray-50 dark:bg-[#0e1726] border-t border-gray-100 dark:border-gray-700 p-4 flex justify-end">
                                        <button onClick={runRiskAssessment}
                                            disabled={!tenantName || tenantNationalId.length < 10 || !tenantPhone}
                                            className="bg-[#001F3F] text-white px-6 py-2.5 rounded-lg text-xs font-black hover:bg-[#001F3F]/90 disabled:opacity-40 transition-all flex items-center gap-2">
                                            🧠 تشغيل محرك المخاطر (AI Risk Engine) →
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ═══ STEP 4: Financial Preview ═══ */}
                            {step >= 4 && riskResult && preview && (
                                <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                                    <StepHeader num={4} title="معاينة مالية (Financial Preview)" subtitle="ماذا سيحدث في الدفاتر قبل الحفظ" active={step >= 4} />

                                    {/* Risk Assessment Result */}
                                    <div className={`mx-6 mt-6 p-4 rounded-xl border bg-${riskColor(riskResult.riskLevel)}-50 dark:bg-${riskColor(riskResult.riskLevel)}-900/20 border-${riskColor(riskResult.riskLevel)}-200 dark:border-${riskColor(riskResult.riskLevel)}-700`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <p className="font-black text-[10px] uppercase tracking-widest">AI Risk Engine Result</p>
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                                                riskResult.riskLevel === 'low' ? 'bg-emerald-500 text-white' :
                                                riskResult.riskLevel === 'medium' ? 'bg-amber-500 text-white' :
                                                'bg-red-500 text-white'
                                            }`}>
                                                {riskResult.riskLevel.toUpperCase()} — {riskResult.riskScore}/100
                                            </span>
                                        </div>
                                        <ul className="flex flex-wrap gap-2 mt-2">
                                            {riskResult.factors.map((f, i) => (
                                                <li key={i} className="text-xs bg-white/60 dark:bg-black/20 px-2 py-1 rounded font-bold">{f}</li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* Financial Controls */}
                                    <div className="p-6 grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">تاريخ البداية</label>
                                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                                                className="w-full form-input bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-mono py-3" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">المدة (أشهر)</label>
                                            <select value={duration} onChange={e => setDuration(parseInt(e.target.value))}
                                                className="w-full form-select bg-gray-50 dark:bg-[#0e1726] border-gray-200 dark:border-gray-600 rounded-xl font-bold py-3">
                                                <option value={6}>6 أشهر</option>
                                                <option value={12}>12 شهر (سنة)</option>
                                                <option value={24}>24 شهر (سنتين)</option>
                                                <option value={36}>36 شهر (3 سنوات)</option>
                                            </select>
                                        </div>
                                        <div className="relative">
                                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">الإيجار الشهري</label>
                                            <div className="relative">
                                                <input type="number" value={rentAmount} onChange={e => setRentAmount(e.target.value)}
                                                    className={`w-full form-input border-gray-200 dark:border-gray-600 rounded-xl font-mono py-3 pr-14 ${
                                                        parseFloat(rentAmount) < (ctx?.unit.base_rent || 0) ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200' : 'bg-gray-50 dark:bg-[#0e1726]'
                                                    }`} />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-gray-400">دينار</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Ledger Preview Table */}
                                    <div className="mx-6 mb-6 bg-[#060818] rounded-xl p-5 text-white">
                                        <p className="text-[#D4AF37] font-black text-[10px] uppercase tracking-widest mb-4">معاينة القيود المحاسبية (Ledger Preview)</p>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                                <p className="text-[10px] text-gray-400">إجمالي الإيجار</p>
                                                <p className="text-lg font-black font-mono">{preview.totalRent.toLocaleString()} <span className="text-xs text-gray-400">دينار</span></p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400">عمولة أصولي ({(preview.commissionRate * 100)}%)</p>
                                                <p className="text-lg font-black font-mono text-[#D4AF37]">{preview.totalCommission.toLocaleString()} <span className="text-xs">دينار</span></p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400">صافي المالك</p>
                                                <p className="text-lg font-black font-mono text-emerald-400">{preview.netToOwner.toLocaleString()} <span className="text-xs">دينار</span></p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-gray-400">التأمين المسترد</p>
                                                <p className="text-lg font-black font-mono">{preview.depositAmount.toLocaleString()} <span className="text-xs text-gray-400">دينار</span></p>
                                            </div>
                                        </div>
                                        {preview.needsApproval && (
                                            <div className="mt-4 pt-3 border-t border-white/10 text-amber-400 text-xs font-bold">
                                                ⚠️ {preview.approvalReason}
                                            </div>
                                        )}
                                    </div>

                                    {/* Commit Button */}
                                    <div className="bg-gray-50 dark:bg-[#0e1726] border-t border-gray-100 dark:border-gray-700 p-5 flex justify-between items-center">
                                        <button onClick={() => setStep(3)} className="text-gray-500 text-xs font-bold hover:text-gray-700 dark:hover:text-gray-300">← رجوع</button>
                                        <button onClick={commitLease} disabled={isCreating}
                                            className="bg-[#001F3F] text-white px-10 py-3 rounded-lg font-black hover:bg-[#001F3F]/90 disabled:opacity-50 transition-all flex items-center gap-2 text-sm">
                                            {isCreating ? (
                                                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> جاري الربط بالأنظمة...</>
                                            ) : (
                                                '⚡ اعتماد وتفعيل العقد (Commit Transaction)'
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* ─── LEFT: Context Panel ─── */}
                        <div className="lg:col-span-4">
                            <div className="bg-[#060818] rounded-2xl p-6 text-white sticky top-24 border border-white/5">
                                <h3 className="text-[#D4AF37] text-[10px] font-black uppercase tracking-widest mb-6">
                                    مخرجات محرك السياق (Context Engine)
                                </h3>
                                {ctx ? (
                                    <div className="flex flex-col gap-5">
                                        <div>
                                            <p className="text-[9px] text-gray-500 mb-1">المالك (طرف أول)</p>
                                            <p className="font-bold text-sm bg-white/5 p-3 rounded-xl border border-white/10">{ctx.auto.ownerName}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-gray-500 mb-1">IBAN التحويل</p>
                                            <p className="font-mono text-[11px] bg-white/5 p-3 rounded-xl border border-white/10 text-gray-400 break-all">{ctx.auto.ownerIBAN}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-gray-500 mb-1">الوصف القانوني</p>
                                            <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-xs leading-relaxed">
                                                <p className="font-bold">{ctx.auto.propertyAddress}</p>
                                                <p className="text-[#D4AF37] mt-1">وحدة {ctx.unit.unit_number} • {UNIT_TYPE_AR[ctx.auto.unitType]} • {ctx.unit.area_sqm} م²</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <p className="text-[9px] text-gray-500 mb-1">القيمة المعيارية</p>
                                                <p className="font-mono font-black text-emerald-400">{ctx.auto.baseRent} <span className="text-[9px] text-gray-500">دينار</span></p>
                                            </div>
                                            <div>
                                                <p className="text-[9px] text-gray-500 mb-1">سياسة التأجير</p>
                                                <p className="font-bold text-xs text-white/70">{ctx.auto.leasingPolicy === 'strict' ? '🔒 صارمة' : ctx.auto.leasingPolicy === 'corporate' ? '🏢 مؤسسية' : '🟢 مرنة'}</p>
                                            </div>
                                        </div>
                                        {ctx.legalCases.length > 0 && (
                                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                                                <p className="text-red-400 text-xs font-black">⚠️ {ctx.legalCases.length} قضية قانونية مفتوحة</p>
                                                <p className="text-[10px] text-gray-400 mt-1">{ctx.legalCases[0].notes?.slice(0, 80)}...</p>
                                            </div>
                                        )}
                                        {ctx.unit.outstanding_balance > 0 && (
                                            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                                                <p className="text-amber-400 text-xs font-black">💰 متأخرات: {ctx.unit.outstanding_balance} دينار</p>
                                            </div>
                                        )}
                                        <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-[10px] font-bold text-gray-500">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                            جاهز للربط الدفتري (Ledger Ready)
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-64 flex flex-col items-center justify-center text-center opacity-40">
                                        <span className="text-4xl mb-4">🧠</span>
                                        <p className="font-bold text-sm">بانتظار تحديد الوحدة...</p>
                                        <p className="text-[10px] text-gray-500 mt-2 max-w-[200px]">سيقوم المحرك بجلب كافة البيانات تلقائياً من الأنظمة المترابطة.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
