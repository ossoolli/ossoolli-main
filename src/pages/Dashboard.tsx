import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

// ─── Types ───────────────────────────────────────────────────────────────────
interface AdminStats {
    totalProperties: number;
    totalUnits: number;
    occupiedUnits: number;
    openLegalCases: number;
    pendingApprovals: number;
    atRiskTenants: number;
    collectionRate: number;
    cashflow: number;
}

interface OwnerStats {
    myProperties: number;
    myUnits: number;
    occupiedUnits: number;
    netRevenue: number;
    activeContracts: number;
    pendingApprovals: number;
    collectionRate: number;
}

interface TenantData {
    contractId: string;
    unitNumber: string;
    propertyName: string;
    rentAmount: number;
    startDate: string;
    endDate: string;
    legalStatus: string;
    pendingAmount: number;
    nextDueDate: string;
    paymentHistory: Array<{ id: string; amount: number; paid_date: string; status: string; payment_method: string }>;
}

interface LegalCase { id: string; case_type: string; stage: string; status: string; created_at: string; }
interface Approval  { id: string; request_type: string; entity_type: string; status: string; created_at: string; }

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color = 'text-[#001F3F]', accent = false }: any) => (
    <div className={`p-7 rounded-3xl shadow-sm border transition-all hover:shadow-xl group cursor-default ${accent ? 'bg-[#001F3F] border-[#D4AF37]/20' : 'bg-white dark:bg-[#0e1726] border-gray-100 dark:border-gray-800'}`}>
        <p className={`text-[10px] font-black uppercase tracking-widest mb-2 group-hover:text-[#D4AF37] transition-colors ${accent ? 'text-[#D4AF37]/70' : 'text-gray-400'}`}>{label}</p>
        <h3 className={`text-4xl font-black tracking-tighter ${accent ? 'text-white' : color}`}>{value}</h3>
        {sub && <p className={`text-xs font-bold mt-2 ${accent ? 'text-white/40' : 'text-gray-400'}`}>{sub}</p>}
    </div>
);

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ title, badge }: { title: string; badge?: string }) => (
    <div className="flex items-center justify-between mb-8">
        <h4 className="text-xl font-black text-[#001F3F] dark:text-white uppercase tracking-tight">{title}</h4>
        {badge && <span className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 text-[10px] font-black rounded-xl border border-emerald-100 dark:border-emerald-900/20">{badge}</span>}
    </div>
);

// ─── Progress Bar ─────────────────────────────────────────────────────────────
const ProgressBar = ({ value, label, market }: { value: number; label?: string; market?: number }) => (
    <div className="space-y-2">
        {label && <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <span>{label}</span>
            {market && <span>معدل السوق {market}%</span>}
        </div>}
        <div className="w-full bg-gray-50 dark:bg-gray-800 h-3 rounded-full overflow-hidden border border-gray-100 dark:border-gray-700">
            <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8962E] h-full rounded-full shadow-[0_0_15px_rgba(212,175,55,0.3)] transition-all duration-700"
                 style={{ width: `${Math.min(value, 100)}%` }} />
        </div>
    </div>
);

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, string> = {
        active: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/10',
        pending: 'bg-amber-50 text-amber-600',
        late: 'bg-red-50 text-red-600',
        open: 'bg-blue-50 text-blue-600',
        paid: 'bg-emerald-50 text-emerald-600',
        warning: 'bg-orange-50 text-orange-600',
        court: 'bg-red-50 text-red-700',
        draft: 'bg-gray-100 text-gray-500',
    };
    const labels: Record<string, string> = {
        active: 'نشط', pending: 'معلق', late: 'متأخر', open: 'مفتوح',
        paid: 'مدفوع', warning: 'تحذير', court: 'محكمة', draft: 'مسودة',
    };
    const cls = map[status] || 'bg-gray-100 text-gray-500';
    return (
        <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${cls}`}>
            {labels[status] || status}
        </span>
    );
};

// ─── MOCK DATA (fallback when Supabase tables haven't been created yet) ────────
const MOCK_ADMIN: AdminStats = {
    totalProperties: 24, totalUnits: 312, occupiedUnits: 289,
    openLegalCases: 7, pendingApprovals: 4, atRiskTenants: 12,
    collectionRate: 94.2, cashflow: 284500,
};
const MOCK_OWNER: OwnerStats = {
    myProperties: 3, myUnits: 38, occupiedUnits: 36,
    netRevenue: 84200, activeContracts: 36, pendingApprovals: 2, collectionRate: 97.1,
};
const MOCK_TENANT: TenantData = {
    contractId: 'CTR-0091', unitNumber: 'PH-402', propertyName: 'رويال ريزيدنس',
    rentAmount: 1500, startDate: '2025-01-01', endDate: '2026-12-20',
    legalStatus: 'active', pendingAmount: 1500, nextDueDate: '2026-10-01',
    paymentHistory: [
        { id: '#فاتورة-009', amount: 1500, paid_date: '2026-09-01', status: 'paid', payment_method: 'بنك الراجحي' },
        { id: '#فاتورة-008', amount: 1500, paid_date: '2026-08-01', status: 'paid', payment_method: 'مدى أصولي' },
        { id: '#فاتورة-007', amount: 1500, paid_date: '2026-07-01', status: 'paid', payment_method: 'فيزا' },
    ],
};
const MOCK_CASES: LegalCase[] = [
    { id: 'LC-001', case_type: 'debt_collection', stage: 'court_hearing', status: 'open', created_at: new Date().toISOString() },
    { id: 'LC-002', case_type: 'eviction', stage: 'legal_warning', status: 'open', created_at: new Date().toISOString() },
];
const MOCK_APPROVALS: Approval[] = [
    { id: 'APR-001', request_type: 'contract', entity_type: 'contracts', status: 'pending', created_at: new Date().toISOString() },
    { id: 'APR-002', request_type: 'legal', entity_type: 'legal_cases', status: 'pending', created_at: new Date().toISOString() },
    { id: 'APR-003', request_type: 'penalty_waiver', entity_type: 'payments', status: 'pending', created_at: new Date().toISOString() },
];

// AI Risk score mock data (من AI Risk Engine)
const MOCK_RISK_TENANTS = [
    { name: 'خالد المنصور', final_risk_score: 84, delay_count: 4, avg_delay_days: 18, legal_flags: 1, classification: 'high' },
    { name: 'سارة الزهراني', final_risk_score: 72, delay_count: 2, avg_delay_days: 10, legal_flags: 0, classification: 'high' },
    { name: 'عمر الشمري', final_risk_score: 61, delay_count: 3, avg_delay_days: 7, legal_flags: 0, classification: 'medium' },
];

// Tenant notifications mock
const MOCK_NOTIFICATIONS = [
    { id: 'N-001', type: 'payment_due', message: 'دفعة إيجار شهر نوفمبر تستحق خلال 12 يوماً', date: new Date().toISOString(), read: false },
    { id: 'N-002', type: 'contract_expiry', message: 'عقدك ينتهي خلال 45 يوماً — يمكن التجديد الآن', date: new Date(Date.now() - 86400000).toISOString(), read: false },
    { id: 'N-003', type: 'maintenance', message: 'تم إغلاق طلب الصيانة #M-0022 بنجاح', date: new Date(Date.now() - 172800000).toISOString(), read: true },
];

// Tenant requests mock
const MOCK_TENANT_REQUESTS = [
    { id: 'REQ-041', type: 'maintenance', description: 'خلل في مكيف الغرفة الرئيسية', status: 'pending', date: new Date(Date.now() - 86400000).toISOString() },
    { id: 'REQ-038', type: 'renewal', description: 'طلب تجديد عقد بنفس الشروط', status: 'approved', date: new Date(Date.now() - 432000000).toISOString() },
];

// Owner approvals mock
const MOCK_OWNER_APPROVALS: Approval[] = [
    { id: 'APR-010', request_type: 'contract', entity_type: 'contracts', status: 'pending', created_at: new Date().toISOString() },
    { id: 'APR-011', request_type: 'eviction', entity_type: 'legal_cases', status: 'pending', created_at: new Date(Date.now() - 86400000).toISOString() },
];

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
const AdminDashboard = ({ stats, cases, approvals }: { stats: AdminStats; cases: LegalCase[]; approvals: Approval[] }) => {
    const occupancyPct = stats.totalUnits ? Math.round((stats.occupiedUnits / stats.totalUnits) * 100) : 0;
    const caseTypeLabel: Record<string, string> = { eviction: 'إخلاء', debt_collection: 'تحصيل دين', maintenance_dispute: 'خلاف صيانة', other: 'أخرى' };
    const stageLabel: Record<string, string> = { notice: 'إشعار', legal_warning: 'إنذار قانوني', case_filed: 'قضية مقدمة', court_hearing: 'جلسة', judgment: 'حكم', execution: 'تنفيذ', closed: 'مغلقة' };
    const approvalLabel: Record<string, string> = { contract: 'عقد', legal: 'قانوني', payment: 'دفعة', eviction: 'إخلاء', penalty_waiver: 'إعفاء غرامة', other: 'أخرى' };

    return (
        <div className="space-y-8">
            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard label="إجمالي العقارات" value={stats.totalProperties} sub="عقار مسجل في المنصة" />
                <StatCard label="إجمالي الوحدات" value={stats.totalUnits} sub={`${stats.occupiedUnits} وحدة مؤجرة`} />
                <StatCard label="نسبة الإشغال" value={`${occupancyPct}%`} color="text-emerald-500" sub={`معدل السوق: 88%`} />
                <StatCard label="نسبة التحصيل" value={`${stats.collectionRate}%`} color="text-[#D4AF37]" sub="من الفواتير الصادرة" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard label="مستأجرون متعثرون" value={stats.atRiskTenants} color="text-red-500" sub="نقاط مخاطر > 70" />
                <StatCard label="قضايا مفتوحة" value={stats.openLegalCases} color="text-orange-500" sub="تحتاج متابعة" />
                <StatCard label="موافقات معلقة" value={stats.pendingApprovals} color="text-amber-500" sub="بانتظار الاعتماد" />
                <StatCard label="التدفق النقدي" value={`${stats.cashflow.toLocaleString('ar-SA')} ر.س`} color="text-[#001F3F]" accent />
            </div>

            {/* Occupancy Progress + COA snapshot */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-[#0e1726] p-8 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
                    <SectionHeader title="مؤشرات الأداء الرئيسية" badge="مزامنة فورية" />
                    <ProgressBar value={occupancyPct} label="نسبة الإشغال" market={88} />
                    <ProgressBar value={stats.collectionRate} label="نسبة التحصيل" market={90} />
                    <ProgressBar value={100 - (stats.atRiskTenants / stats.totalUnits * 100)} label="صحة المحفظة" />

                    {/* Chart of Accounts Mini */}
                    <div className="pt-4 border-t border-gray-50 dark:border-gray-800">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">مصفوفة الشجرة المحاسبية</p>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { code: '1300', label: 'ذمم الإيجار', value: '284,500 ر.س', up: true },
                                { code: '4100', label: 'رسوم الإدارة', value: '28,400 ر.س', up: true },
                                { code: '2100', label: 'مستحقات الملاك', value: '245,000 ر.س', up: false },
                                { code: '5400', label: 'مصاريف الصيانة', value: '12,300 ر.س', up: false },
                            ].map((acc, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl hover:border-[#D4AF37]/20 border border-transparent transition-all">
                                    <div>
                                        <span className="text-[8px] text-[#D4AF37] font-black block">{acc.code}</span>
                                        <span className="text-sm font-black text-[#001F3F] dark:text-gray-300">{acc.label}</span>
                                    </div>
                                    <span className={`text-sm font-black ${acc.up ? 'text-emerald-500' : 'text-red-400'}`}>{acc.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Pending Approvals */}
                <div className="bg-[#001F3F] p-8 rounded-3xl border border-[#D4AF37]/20 shadow-2xl flex flex-col">
                    <SectionHeader title="موافقات معلقة" />
                    <div className="space-y-3 flex-1">
                        {approvals.length === 0
                            ? <p className="text-white/40 text-sm text-center py-8">لا توجد موافقات معلقة</p>
                            : approvals.map((a, i) => (
                                <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between group hover:bg-white/10 transition-all cursor-pointer">
                                    <div>
                                        <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-wider">{approvalLabel[a.request_type] || a.request_type}</p>
                                        <p className="text-white text-xs font-bold">{a.entity_type}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-black hover:bg-emerald-500 hover:text-white transition-all">✓</button>
                                        <button className="w-7 h-7 rounded-xl bg-red-500/20 text-red-400 text-xs font-black hover:bg-red-500 hover:text-white transition-all">✕</button>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                    <button className="mt-6 w-full bg-[#D4AF37] text-[#001F3F] py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-[#B8962E] transition-all">عرض جميع الموافقات</button>
                </div>
            </div>

            {/* Legal Cases Table */}
            <div className="bg-white dark:bg-[#0e1726] rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
                    <h4 className="text-xl font-black text-[#001F3F] dark:text-white uppercase tracking-tight">القضايا القانونية المفتوحة</h4>
                    <span className="flex items-center gap-2 text-[10px] font-black text-red-500">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span> تحتاج متابعة
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                {['رقم القضية','نوع القضية','المرحلة','الحالة','تاريخ الرفع'].map((h, i) => (
                                    <th key={i} className="px-6 py-4 text-right">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {cases.map((c, i) => (
                                <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors cursor-pointer">
                                    <td className="px-6 py-5 font-black text-sm text-[#001F3F] dark:text-gray-400">#{c.id}</td>
                                    <td className="px-6 py-5 text-sm font-bold">{caseTypeLabel[c.case_type] || c.case_type}</td>
                                    <td className="px-6 py-5 text-sm font-bold">{stageLabel[c.stage] || c.stage}</td>
                                    <td className="px-6 py-5"><StatusBadge status={c.status} /></td>
                                    <td className="px-6 py-5 text-xs font-bold text-gray-400">{new Date(c.created_at).toLocaleDateString('ar-SA')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* AI Risk Engine Panel — محرك مخاطر الذكاء الاصطناعي */}
            <div className="bg-white dark:bg-[#0e1726] rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        </div>
                        <h4 className="text-xl font-black text-[#001F3F] dark:text-white uppercase tracking-tight">محرك مخاطر الذكاء الاصطناعي</h4>
                        <span className="px-3 py-1 bg-purple-50 dark:bg-purple-900/10 text-purple-600 text-[9px] font-black rounded-xl border border-purple-100 dark:border-purple-900/20 uppercase tracking-widest">تحليل فقط · للقراءة</span>
                    </div>
                    <span className="text-[10px] font-black text-orange-500 flex items-center gap-2">
                        <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                        {MOCK_RISK_TENANTS.length} مستأجر عالي المخاطر
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                {['المستأجر','درجة المخاطر','مرات التأخر','متوسط أيام التأخر','التحذيرات القانونية','التصنيف'].map((h, i) => (
                                    <th key={i} className="px-6 py-4 text-right">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {MOCK_RISK_TENANTS.map((t, i) => {
                                const riskColor = t.final_risk_score >= 75 ? 'text-red-500' : t.final_risk_score >= 60 ? 'text-orange-500' : 'text-yellow-500';
                                const classBadge: Record<string, string> = { high: 'bg-red-50 text-red-600', medium: 'bg-orange-50 text-orange-600', low: 'bg-emerald-50 text-emerald-600', blacklist: 'bg-black text-white' };
                                const classLabel: Record<string, string> = { high: 'عالي', medium: 'متوسط', low: 'منخفض', blacklist: 'قائمة سوداء' };
                                return (
                                    <tr key={i} className="hover:bg-red-50/30 dark:hover:bg-red-900/5 transition-colors cursor-pointer">
                                        <td className="px-6 py-5 font-black text-sm text-[#001F3F] dark:text-gray-300">{t.name}</td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 bg-gray-100 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden w-24">
                                                    <div className={`h-full rounded-full ${t.final_risk_score >= 75 ? 'bg-red-500' : t.final_risk_score >= 60 ? 'bg-orange-400' : 'bg-yellow-400'}`} style={{ width: `${t.final_risk_score}%` }} />
                                                </div>
                                                <span className={`font-black text-sm ${riskColor}`}>{t.final_risk_score}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-sm font-bold text-center">{t.delay_count} مرات</td>
                                        <td className="px-6 py-5 text-sm font-bold text-center">{t.avg_delay_days} يوم</td>
                                        <td className="px-6 py-5 text-sm font-bold text-center">{t.legal_flags > 0 ? <span className="text-red-500 font-black">{t.legal_flags}</span> : <span className="text-gray-300">—</span>}</td>
                                        <td className="px-6 py-5"><span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${classBadge[t.classification] || 'bg-gray-100 text-gray-500'}`}>{classLabel[t.classification] || t.classification}</span></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="px-8 py-4 bg-purple-50/30 dark:bg-purple-900/5 border-t border-purple-100/50 dark:border-purple-900/10">
                    <p className="text-[10px] text-purple-400 font-black uppercase tracking-widest">⚠ الذكاء الاصطناعي للتحليل والاقتراح فقط — لا يحق له تعديل أي سجل أو منح موافقة تلقائية</p>
                </div>
            </div>
        </div>
    );
};

// ─── OWNER DASHBOARD ──────────────────────────────────────────────────────────
const OwnerDashboard = ({ stats }: { stats: OwnerStats }) => {
    const occupancyPct = stats.myUnits ? Math.round((stats.occupiedUnits / stats.myUnits) * 100) : 0;
    const assets = [
        { name: 'أبراج الشموخ A', units: '12 وحدة', status: 'active', city: 'الرياض' },
        { name: 'رويال ريزيدنس', units: 'بنتهاوس', status: 'active', city: 'جدة' },
        { name: 'المجمع التجاري الذهبي', units: '20 وحدة تجارية', status: 'pending', city: 'الدمام' },
    ];
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-[#001F3F] text-white p-10 rounded-[3rem] border border-[#D4AF37]/20 shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[#D4AF37] text-xs font-black uppercase tracking-[0.3em] mb-4 opacity-80">إجمالي قيمة المحفظة</p>
                        <h3 className="text-5xl font-black mb-5 tracking-tighter">12,450,000 ر.س</h3>
                        <div className="flex items-center gap-2 text-emerald-400 text-sm font-black">
                            <span className="text-lg">↑</span><span>+4.2% نمو في الربع الحالي</span>
                        </div>
                    </div>
                    <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#D4AF37]/5 rounded-full blur-3xl group-hover:opacity-100 opacity-50 transition-opacity"></div>
                </div>
                <div className="bg-white dark:bg-[#0e1726] p-10 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between">
                    <div>
                        <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-2">نسبة الإشغال</p>
                        <h3 className="text-5xl font-black text-[#001F3F] dark:text-white mb-6 tracking-tighter">{occupancyPct}%</h3>
                    </div>
                    <ProgressBar value={occupancyPct} label="الإشغال الحالي" market={88} />
                </div>
                <div className="bg-white dark:bg-[#0e1726] p-10 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                    <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-2">صافي الإيجار الشهري</p>
                    <h3 className="text-5xl font-black text-[#D4AF37] mb-5 tracking-tighter">{stats.netRevenue.toLocaleString('ar-SA')} ر.س</h3>
                    <div className="p-4 bg-[#D4AF37]/5 rounded-2xl border border-dashed border-[#D4AF37]/30">
                        <p className="text-[#001F3F] dark:text-gray-300 text-xs font-bold">التحويل القادم: <span className="font-black underline decoration-2 underline-offset-4">01 نوفمبر 2026</span></p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard label="عقاراتي" value={stats.myProperties} sub="عقار مسجل باسمي" />
                <StatCard label="وحداتي" value={stats.myUnits} sub={`${stats.occupiedUnits} مؤجرة`} />
                <StatCard label="عقود نشطة" value={stats.activeContracts} sub="عقد ساري المفعول" />
                <StatCard label="نسبة التحصيل" value={`${stats.collectionRate}%`} color="text-emerald-500" sub="من المستحقات" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                    <SectionHeader title="أصولي العقارية" badge="3 عقارات" />
                    <div className="space-y-4">
                        {assets.map((a, i) => (
                            <div key={i} className="flex items-center justify-between p-6 bg-gray-50/50 dark:bg-gray-800/20 rounded-3xl border border-transparent hover:border-[#D4AF37]/30 transition-all cursor-pointer group hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[#001F3F] rounded-2xl flex items-center justify-center text-[#D4AF37] font-black text-xs shadow-inner group-hover:rotate-6 transition-transform">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <span className="font-black text-lg text-[#001F3F] dark:text-white block group-hover:text-[#D4AF37] transition-colors">{a.name}</span>
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{a.units} · {a.city}</span>
                                    </div>
                                </div>
                                <StatusBadge status={a.status} />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                    <SectionHeader title="دورة التحصيل المالي" />
                    <div className="space-y-4">
                        {[
                            { step: '01', label: 'إصدار الفاتورة', status: 'مكتمل', color: 'emerald' },
                            { step: '02', label: 'انتظار الدفع من المستأجر', status: 'نشط', color: 'amber' },
                            { step: '03', label: 'خصم عمولة أصولي', status: 'تلقائي', color: 'blue' },
                            { step: '04', label: 'تحويل صافي الإيجار', status: 'مجدول', color: 'gray' },
                            { step: '05', label: 'قيد محاسبي وأرشفة', status: 'مجدول', color: 'gray' },
                        ].map((s, i) => (
                            <div key={i} className="flex items-center gap-5 p-4 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800/20 transition-all">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs ${s.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' : s.color === 'amber' ? 'bg-amber-100 text-amber-600' : s.color === 'blue' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                                    {s.step}
                                </div>
                                <span className="flex-1 text-sm font-bold text-[#001F3F] dark:text-gray-300">{s.label}</span>
                                <span className={`text-[9px] font-black uppercase tracking-widest ${s.color === 'emerald' ? 'text-emerald-500' : s.color === 'amber' ? 'text-amber-500' : s.color === 'blue' ? 'text-blue-500' : 'text-gray-300'}`}>{s.status}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Owner Pending Approvals — الموافقات المطلوبة من المالك */}
            <div className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                <SectionHeader title="الموافقات المطلوبة مني" badge={`${MOCK_OWNER_APPROVALS.length} معلق`} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {MOCK_OWNER_APPROVALS.map((a, i) => {
                        const approvalLabel: Record<string, string> = { contract: 'عقد إيجار', legal: 'إجراء قانوني', payment: 'دفعة', eviction: 'إخلاء مستأجر', penalty_waiver: 'إعفاء غرامة' };
                        const approvalIcon: Record<string, string> = { contract: '📄', legal: '⚖️', payment: '💰', eviction: '🔑', penalty_waiver: '🏷️' };
                        return (
                            <div key={i} className="p-6 bg-amber-50/50 dark:bg-amber-900/5 rounded-3xl border border-amber-100 dark:border-amber-900/20 flex items-center justify-between group hover:shadow-md transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-xl">
                                        {approvalIcon[a.request_type] || '📋'}
                                    </div>
                                    <div>
                                        <p className="font-black text-sm text-[#001F3F] dark:text-white">{approvalLabel[a.request_type] || a.request_type}</p>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{a.id} · {new Date(a.created_at).toLocaleDateString('ar-SA')}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl text-[10px] font-black hover:bg-emerald-500 hover:text-white transition-all">موافقة</button>
                                    <button className="px-4 py-2 bg-red-100 text-red-500 rounded-xl text-[10px] font-black hover:bg-red-500 hover:text-white transition-all">رفض</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

// ─── TENANT DASHBOARD ─────────────────────────────────────────────────────────
const TenantDashboard = ({ data }: { data: TenantData }) => {
    const daysLeft = Math.ceil((new Date(data.endDate).getTime() - Date.now()) / 86400000);
    const paidPct = 75;

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Payment status card */}
                <div className="lg:col-span-2 bg-white dark:bg-[#0e1726] p-10 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col md:flex-row items-center gap-12">
                    <div className="relative w-48 h-48 shrink-0">
                        <svg className="w-full h-full -rotate-90">
                            <circle cx="96" cy="96" r="80" fill="transparent" stroke="currentColor" strokeWidth="16" className="text-gray-50 dark:text-gray-800" />
                            <circle cx="96" cy="96" r="80" fill="transparent" stroke="currentColor" strokeWidth="16"
                                strokeDasharray={502} strokeDashoffset={502 - (502 * paidPct / 100)}
                                strokeLinecap="round" className="text-emerald-500" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-5xl font-black text-[#001F3F] dark:text-white">{paidPct}%</span>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">نسبة السداد</span>
                        </div>
                    </div>
                    <div className="flex-1 space-y-6 text-right">
                        <h3 className="text-4xl font-black text-[#001F3F] dark:text-white tracking-tighter">حالة العقد الإيجاري</h3>
                        <p className="text-gray-500 text-lg font-bold leading-relaxed">
                            الدفعة القادمة <span className="text-[#001F3F] dark:text-white font-black underline decoration-[#D4AF37] decoration-4 underline-offset-6">{new Date(data.nextDueDate).toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })}</span> تستحق خلال
                            <span className="text-red-500 font-black mx-2 px-4 py-1 bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100">12 يوماً</span>
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <button className="bg-[#001F3F] text-white px-10 py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest shadow-[0_20px_40px_rgba(0,31,63,0.3)] hover:bg-black transition-all active:scale-95">
                                سداد {data.rentAmount.toLocaleString('ar-SA')} ر.س
                            </button>
                            <button className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-8 py-5 rounded-[1.5rem] font-black text-sm border border-gray-100 dark:border-gray-700 hover:bg-gray-100 transition-all">
                                تفاصيل السداد
                            </button>
                        </div>
                    </div>
                </div>

                {/* Lease card */}
                <div className="bg-[#001F3F] p-10 rounded-[3rem] text-white border border-white/10 shadow-2xl flex flex-col justify-between relative overflow-hidden group">
                    <div>
                        <div className="flex items-center gap-3 mb-10">
                            <div className="w-3 h-3 bg-[#D4AF37] rounded-full animate-pulse shadow-[0_0_15px_rgba(212,175,55,0.6)]"></div>
                            <h4 className="text-[10px] font-black text-[#D4AF37] tracking-[0.4em] uppercase">بوابة السكن الرقمية</h4>
                        </div>
                        <div className="space-y-7">
                            {[
                                { label: 'رقم الوحدة', value: `${data.unitNumber}، ${data.propertyName}` },
                                { label: 'قيمة الإيجار الشهري', value: `${data.rentAmount.toLocaleString('ar-SA')} ر.س` },
                                { label: 'تاريخ انتهاء العقد', value: new Date(data.endDate).toLocaleDateString('ar-SA', { day: 'numeric', month: 'long', year: 'numeric' }) },
                                { label: 'المتبقي من العقد', value: `${daysLeft} يوم` },
                            ].map((row, i) => (
                                <div key={i}>
                                    <p className="text-white/30 text-[10px] font-black uppercase tracking-widest mb-1">{row.label}</p>
                                    <p className="text-xl font-black leading-tight">{row.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <p className="text-[10px] font-black text-[#D4AF37]/40 uppercase tracking-[0.3em] font-mono mt-8">Verified · Ossoolli Registry</p>
                    <div className="absolute -bottom-10 -left-10 opacity-10 group-hover:scale-110 transition-transform duration-[3s]">
                        <svg className="w-64 h-64" fill="currentColor" viewBox="0 0 24 24"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Payment history */}
                <div className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                    <SectionHeader title="سجل الدفعات" badge={`${data.paymentHistory.length} مدفوعات`} />
                    <div className="space-y-4">
                        {data.paymentHistory.map((p, i) => (
                            <div key={i} className="flex items-center justify-between p-6 bg-gray-50/50 dark:bg-gray-800/30 rounded-3xl border border-transparent hover:border-[#D4AF37]/30 transition-all group cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className="w-4 h-4 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]"></div>
                                    <div>
                                        <p className="font-black text-base text-[#001F3F] dark:text-white uppercase">{p.id}</p>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{new Date(p.paid_date).toLocaleDateString('ar-SA')} · {p.payment_method}</p>
                                    </div>
                                </div>
                                <div className="text-left">
                                    <p className="text-xl font-black text-[#001F3F] dark:text-white">{p.amount.toLocaleString('ar-SA')} ر.س</p>
                                    <StatusBadge status={p.status} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Maintenance request */}
                <div className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                    <SectionHeader title="طلب صيانة أو خدمة" />
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">وصف المشكلة</label>
                            <textarea className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent focus:border-[#D4AF37] focus:bg-white rounded-3xl p-6 text-sm font-bold outline-none transition-all placeholder:text-gray-300 min-h-[100px] resize-none" placeholder="مثال: خلل في تبريد المكيف بالغرفة الرئيسية..." />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">التصنيف</label>
                                <select className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-transparent focus:border-[#D4AF37] rounded-2xl p-5 text-sm font-black outline-none transition-all appearance-none cursor-pointer">
                                    <option>التكييف والتبريد (5202)</option>
                                    <option>السباكة والصرف (5203)</option>
                                    <option>الكهرباء والإنارة (5101)</option>
                                    <option>النظافة العامة (5102)</option>
                                </select>
                            </div>
                            <div className="flex items-end">
                                <button className="w-full bg-[#D4AF37] text-[#001F3F] h-[64px] rounded-2xl font-black text-sm uppercase tracking-widest shadow-[0_15px_30px_rgba(212,175,55,0.3)] hover:bg-[#B8962E] transition-all active:scale-95">
                                    إرسال الطلب
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 bg-[#001F3F]/5 dark:bg-white/5 rounded-3xl border border-dashed border-[#001F3F]/10">
                            <div className="w-3 h-3 bg-blue-500 rounded-full animate-ping"></div>
                            <span className="text-[11px] text-gray-500 font-black uppercase tracking-widest">فريق الدعم متاح — متوسط الرد: 24 دقيقة</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notifications — الإشعارات */}
            <div className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                <SectionHeader title="الإشعارات" badge={`${MOCK_NOTIFICATIONS.filter(n => !n.read).length} جديد`} />
                <div className="space-y-3">
                    {MOCK_NOTIFICATIONS.map((n, i) => {
                        const typeIcon: Record<string, string> = { payment_due: '💳', contract_expiry: '📅', maintenance: '🔧', legal: '⚖️' };
                        const typeColor: Record<string, string> = { payment_due: 'border-amber-200 bg-amber-50/50', contract_expiry: 'border-blue-200 bg-blue-50/50', maintenance: 'border-emerald-200 bg-emerald-50/50', legal: 'border-red-200 bg-red-50/50' };
                        return (
                            <div key={i} className={`flex items-start gap-4 p-5 rounded-3xl border transition-all cursor-pointer hover:shadow-sm ${n.read ? 'opacity-60 bg-gray-50/30 dark:bg-gray-800/10 border-gray-100' : typeColor[n.type] || 'border-gray-200 bg-gray-50/50'} dark:border-gray-700/50`}>
                                <div className="w-10 h-10 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center text-lg shadow-sm shrink-0">{typeIcon[n.type] || '🔔'}</div>
                                <div className="flex-1">
                                    <p className={`text-sm font-bold text-[#001F3F] dark:text-gray-200 ${!n.read ? 'font-black' : ''}`}>{n.message}</p>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{new Date(n.date).toLocaleDateString('ar-SA')}</p>
                                </div>
                                {!n.read && <div className="w-2.5 h-2.5 bg-[#D4AF37] rounded-full mt-2 shrink-0 shadow-[0_0_8px_rgba(212,175,55,0.5)]"></div>}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Tenant Requests — طلباتي */}
            <div className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                <SectionHeader title="طلباتي" badge={`${MOCK_TENANT_REQUESTS.length} طلبات`} />
                <div className="space-y-4">
                    {MOCK_TENANT_REQUESTS.map((req, i) => {
                        const reqIcon: Record<string, string> = { maintenance: '🔧', renewal: '🔄', complaint: '📝' };
                        const reqLabel: Record<string, string> = { maintenance: 'صيانة', renewal: 'تجديد عقد', complaint: 'شكوى' };
                        const statusStyle: Record<string, string> = { pending: 'bg-amber-50 text-amber-600', approved: 'bg-emerald-50 text-emerald-600', rejected: 'bg-red-50 text-red-500', closed: 'bg-gray-100 text-gray-500' };
                        const statusLabel: Record<string, string> = { pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض', closed: 'مغلق' };
                        return (
                            <div key={i} className="flex items-center justify-between p-6 bg-gray-50/50 dark:bg-gray-800/20 rounded-3xl border border-transparent hover:border-[#D4AF37]/30 transition-all cursor-pointer group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center text-xl shadow-sm">{reqIcon[req.type] || '📋'}</div>
                                    <div>
                                        <p className="font-black text-sm text-[#001F3F] dark:text-white">{req.id} — {reqLabel[req.type] || req.type}</p>
                                        <p className="text-xs text-gray-400 font-bold mt-0.5">{req.description}</p>
                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1">{new Date(req.date).toLocaleDateString('ar-SA')}</p>
                                    </div>
                                </div>
                                <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${statusStyle[req.status] || 'bg-gray-100 text-gray-500'}`}>{statusLabel[req.status] || req.status}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────
const Dashboard = () => {
    const userRole = localStorage.getItem('userRole') || 'owner';
    const userName = localStorage.getItem('userName') || 'المستخدم';

    const [loading, setLoading] = useState(true);
    const [adminStats, setAdminStats]     = useState<AdminStats>(MOCK_ADMIN);
    const [ownerStats, setOwnerStats]     = useState<OwnerStats>(MOCK_OWNER);
    const [tenantData, setTenantData]     = useState<TenantData>(MOCK_TENANT);
    const [legalCases, setLegalCases]     = useState<LegalCase[]>(MOCK_CASES);
    const [approvals, setApprovals]       = useState<Approval[]>(MOCK_APPROVALS);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            if (userRole === 'employee') {
                const [{ data: props }, { data: units }, { data: cases }, { data: apps }] = await Promise.all([
                    supabase.from('properties').select('id,status'),
                    supabase.from('units').select('id,status'),
                    supabase.from('legal_cases').select('*').eq('status','open'),
                    supabase.from('approvals').select('*').eq('status','pending'),
                ]);
                if (props && units) {
                    const occ = units.filter((u: any) => u.status === 'occupied').length;
                    setAdminStats(s => ({
                        ...s,
                        totalProperties: props.length,
                        totalUnits: units.length,
                        occupiedUnits: occ,
                        openLegalCases: cases?.length || s.openLegalCases,
                        pendingApprovals: apps?.length || s.pendingApprovals,
                    }));
                }
                if (cases) setLegalCases(cases);
                if (apps)  setApprovals(apps);
            }
        } catch (e) {
            console.warn('Using mock data — Supabase tables may not exist yet.');
        } finally {
            setLoading(false);
        }
    }, [userRole]);

    useEffect(() => { fetchData(); }, [fetchData]);

    // Realtime subscriptions
    useEffect(() => {
        const channel = supabase.channel('oms-realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, fetchData)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'approvals' }, fetchData)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'legal_cases' }, fetchData)
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [fetchData]);

    const roleLabel: Record<string, string> = { employee: 'الإدارة', owner: 'المالك', tenant: 'المستأجر' };

    return (
        <div className="p-8 space-y-12 font-['Tajawal'] max-w-[1600px] mx-auto pb-24">
            {/* Platform Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b-2 border-gray-50 dark:border-gray-800/50">
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="bg-[#001F3F] w-14 h-14 rounded-2xl flex items-center justify-center text-[#D4AF37] font-black text-3xl shadow-2xl hover:rotate-3 transition-transform">O</div>
                        <h1 className="text-6xl font-black text-[#001F3F] dark:text-white uppercase tracking-tighter leading-none">
                            أصولي <span className="text-[#D4AF37] font-light italic">نظام</span>
                        </h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <p className="text-gray-400 font-bold text-base">الهوية الرقمية: <span className="text-[#001F3F] dark:text-[#D4AF37] font-black">{userName}</span></p>
                        <span className="w-1.5 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full"></span>
                        <span className="text-gray-400 font-mono text-[10px] font-black uppercase border border-gray-100 dark:border-gray-700 px-3 py-1 rounded-full">ID: OS-{Date.now().toString(36).toUpperCase()}</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-emerald-50 dark:bg-emerald-900/10 px-6 py-3 rounded-2xl flex items-center gap-3 border border-emerald-100 dark:border-emerald-900/20">
                        <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.5)]"></span>
                        <span className="text-emerald-700 dark:text-emerald-400 text-xs font-black uppercase tracking-[0.25em]">بوابة {roleLabel[userRole] || userRole} · نشطة</span>
                    </div>
                    <button onClick={fetchData} disabled={loading}
                        className="bg-white dark:bg-[#0e1726] border-2 border-gray-50 dark:border-gray-800 p-4 rounded-2xl text-gray-400 hover:bg-[#D4AF37] hover:text-[#001F3F] hover:border-[#D4AF37] transition-all shadow-sm active:scale-95 group"
                        title="تحديث البيانات">
                        <svg className={`w-6 h-6 ${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Role-based content */}
            <div className="relative">
                {userRole === 'employee' && <AdminDashboard stats={adminStats} cases={legalCases} approvals={approvals} />}
                {userRole === 'owner'    && <OwnerDashboard  stats={ownerStats} />}
                {userRole === 'tenant'   && <TenantDashboard data={tenantData} />}
            </div>

            {/* Loading toast */}
            {loading && (
                <div className="fixed bottom-10 left-10 bg-[#001F3F] text-white px-8 py-5 rounded-[2rem] shadow-[0_20px_50px_rgba(0,31,63,0.5)] z-[999] flex items-center gap-5 border border-white/10">
                    <div className="w-6 h-6 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
                    <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.3em] leading-none mb-1">OSSOOLLI CORE SYNC</p>
                        <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest">تحديث السجل المالي الآمن...</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
