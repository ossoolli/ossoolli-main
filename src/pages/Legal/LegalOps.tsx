import React, { useState, useEffect } from 'react';
import { LegalEngine, STAGE_LABELS, LegalCaseContext } from '@/engines/OssoolliERP';
import { LEGAL_STAGE_ORDER, LegalStage, SimLegalCase } from '@/engines/DomainSimulator';

// ═══════════════════════════════════════════════════════════════════════════════
//  ⚖️ LEGAL OPERATIONS CENTER
// ═══════════════════════════════════════════════════════════════════════════════

const CHANNEL_ICONS: Record<string, string> = { whatsapp: '💬', sms: '📱', email: '📧', phone_call: '📞', visit: '🏠', legal_post: '📮' };
const ROLE_COLORS: Record<string, string> = { employee: 'blue', lawyer: 'purple', court: 'red', system: 'gray' };
const URGENCY_MAP: Record<string, { bg: string; text: string; label: string }> = {
    safe:        { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', label: 'آمن' },
    approaching: { bg: 'bg-amber-50 dark:bg-amber-900/20',    text: 'text-amber-600 dark:text-amber-400',    label: 'يقترب' },
    imminent:    { bg: 'bg-orange-50 dark:bg-orange-900/20',   text: 'text-orange-600 dark:text-orange-400',  label: 'وشيك' },
    overdue:     { bg: 'bg-red-50 dark:bg-red-900/20',         text: 'text-red-600 dark:text-red-400',        label: 'متأخر' },
};

export default function LegalOpsCenter() {
    const [cases, setCases] = useState<SimLegalCase[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [ctx, setCtx] = useState<LegalCaseContext | null>(null);
    const [activeTab, setActiveTab] = useState<'timeline' | 'financial' | 'comms'>('timeline');

    useEffect(() => { setCases(LegalEngine.getAllCases()); }, []);

    useEffect(() => {
        if (selectedId) {
            setCtx(LegalEngine.getCaseContext(selectedId));
        } else {
            setCtx(null);
        }
    }, [selectedId]);

    const handleAdvance = (targetStage: LegalStage) => {
        if (!selectedId) return;
        const res = LegalEngine.advanceStage(selectedId, targetStage, 'موظف العمليات');
        if (res.success) {
            setCases([...LegalEngine.getAllCases()]);
            setCtx(LegalEngine.getCaseContext(selectedId));
        } else {
            alert(res.error);
        }
    };

    return (
        <div className="p-6 md:p-10 font-['Tajawal'] min-h-screen bg-gray-50/50 dark:bg-[#0e1726]" dir="rtl">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-[#001F3F] dark:text-white flex items-center gap-3">
                        ⚖️ مركز العمليات القانونية
                        <span className="bg-red-500/10 text-red-500 px-3 py-1 rounded border border-red-500/20 text-[10px] font-black uppercase tracking-widest">
                            Legal State Machine
                        </span>
                    </h1>
                    <p className="text-gray-500 font-bold mt-2 text-sm">إدارة دورة الحياة القانونية الكاملة: تذكير → إنذار → دعوى → حكم → تنفيذ → تسوية.</p>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white dark:bg-[#1b2e4b] rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">إجمالي القضايا</p>
                        <p className="text-2xl font-black text-[#001F3F] dark:text-white mt-1">{cases.length}</p>
                    </div>
                    <div className="bg-white dark:bg-[#1b2e4b] rounded-xl p-4 border border-red-100 dark:border-red-900/30">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">حرجة</p>
                        <p className="text-2xl font-black text-red-600 mt-1">{cases.filter(c => c.priority === 'critical').length}</p>
                    </div>
                    <div className="bg-white dark:bg-[#1b2e4b] rounded-xl p-4 border border-amber-100 dark:border-amber-900/30">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">عاجلة</p>
                        <p className="text-2xl font-black text-amber-600 mt-1">{cases.filter(c => c.priority === 'urgent').length}</p>
                    </div>
                    <div className="bg-white dark:bg-[#1b2e4b] rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">إجمالي التعرض المالي</p>
                        <p className="text-2xl font-black text-[#001F3F] dark:text-white mt-1">{cases.reduce((s, c) => s + c.total_exposure, 0).toLocaleString()} <span className="text-xs text-gray-400">دينار</span></p>
                    </div>
                    <div className="bg-white dark:bg-[#1b2e4b] rounded-xl p-4 border border-emerald-100 dark:border-emerald-900/30">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">تسويات معروضة</p>
                        <p className="text-2xl font-black text-emerald-600 mt-1">{cases.filter(c => c.settlement_offered).length}</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-6">

                    {/* ─── Cases List ─── */}
                    <div className="lg:col-span-4 flex flex-col gap-3">
                        {cases.map(c => {
                            const cCtx = LegalEngine.getCaseContext(c.id);
                            const isActive = selectedId === c.id;
                            return (
                                <button key={c.id} onClick={() => setSelectedId(c.id)}
                                    className={`text-right w-full p-5 rounded-xl border transition-all ${isActive ? 'bg-[#001F3F] text-white border-[#D4AF37]' : 'bg-white dark:bg-[#1b2e4b] border-gray-100 dark:border-gray-700 hover:border-[#D4AF37]/50'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${c.priority === 'critical' ? 'bg-red-500 text-white' : c.priority === 'urgent' ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                            {c.priority === 'critical' ? '🔴 حرجة' : c.priority === 'urgent' ? '🟡 عاجلة' : '🟢 عادية'}
                                        </span>
                                        <span className={`font-mono text-[10px] ${isActive ? 'text-[#D4AF37]' : 'text-gray-400'}`}>{c.id}</span>
                                    </div>
                                    <p className={`font-black text-sm ${isActive ? '' : 'text-[#001F3F] dark:text-white'}`}>
                                        {cCtx?.tenant?.name || 'مجهول'} — {cCtx?.unit?.unit_number || ''}
                                    </p>
                                    <p className={`text-xs mt-1 ${isActive ? 'text-white/60' : 'text-gray-400'}`}>{cCtx?.property?.name || ''}</p>
                                    <div className="flex justify-between items-center mt-3">
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-[#D4AF37]' : 'text-gray-500'}`}>
                                            {STAGE_LABELS[c.stage]}
                                        </span>
                                        <span className={`text-xs font-bold ${isActive ? 'text-amber-300' : 'text-amber-600'}`}>
                                            {c.claim_amount.toLocaleString()} دينار
                                        </span>
                                    </div>
                                    {/* Stage Progress */}
                                    <div className="mt-3 h-1 bg-white/10 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full transition-all ${isActive ? 'bg-[#D4AF37]' : 'bg-[#001F3F] dark:bg-gray-600'}`}
                                            style={{ width: `${cCtx?.stageProgress || 0}%` }} />
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* ─── Case Detail ─── */}
                    <div className="lg:col-span-8">
                        {ctx ? (
                            <div className="flex flex-col gap-6">

                                {/* State Machine Visualization */}
                                <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-4">Legal Lifecycle — State Machine</p>
                                    <div className="flex gap-1 items-center overflow-x-auto pb-2">
                                        {LEGAL_STAGE_ORDER.map((stage, idx) => {
                                            const currentIdx = LEGAL_STAGE_ORDER.indexOf(ctx.case_.stage);
                                            const isPast = idx < currentIdx;
                                            const isCurrent = idx === currentIdx;
                                            return (
                                                <React.Fragment key={stage}>
                                                    <div className={`flex-shrink-0 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-center ${
                                                        isCurrent ? 'bg-[#001F3F] text-[#D4AF37] ring-2 ring-[#D4AF37]' :
                                                        isPast ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                                                        'bg-gray-100 dark:bg-gray-800 text-gray-400'
                                                    }`}>
                                                        {isPast && '✓ '}{STAGE_LABELS[stage]}
                                                    </div>
                                                    {idx < LEGAL_STAGE_ORDER.length - 1 && <span className="text-gray-300 dark:text-gray-600 text-xs">→</span>}
                                                </React.Fragment>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Deadline Alert */}
                                <div className={`rounded-xl p-5 border ${URGENCY_MAP[ctx.deadlineStatus.urgency].bg} border-current/10`}>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className={`text-[10px] font-black uppercase tracking-widest ${URGENCY_MAP[ctx.deadlineStatus.urgency].text}`}>
                                                Deadline Intelligence — {URGENCY_MAP[ctx.deadlineStatus.urgency].label}
                                            </p>
                                            <p className={`font-bold text-sm mt-1 ${URGENCY_MAP[ctx.deadlineStatus.urgency].text}`}>
                                                {ctx.deadlineStatus.label}
                                            </p>
                                        </div>
                                        <div className="text-left">
                                            <p className={`text-2xl font-black font-mono ${URGENCY_MAP[ctx.deadlineStatus.urgency].text}`}>
                                                {ctx.deadlineStatus.daysRemaining < 0 ? `متأخر ${Math.abs(ctx.deadlineStatus.daysRemaining)} يوم` : `${ctx.deadlineStatus.daysRemaining} يوم`}
                                            </p>
                                            <p className="text-[10px] text-gray-400 font-mono">{ctx.deadlineStatus.date}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="flex gap-1 bg-gray-100 dark:bg-[#0e1726] rounded-xl p-1">
                                    {(['timeline', 'financial', 'comms'] as const).map(tab => (
                                        <button key={tab} onClick={() => setActiveTab(tab)}
                                            className={`flex-1 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-[#001F3F] text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                                            {tab === 'timeline' ? '⏱️ التسلسل الزمني' : tab === 'financial' ? '💰 التعرض المالي' : '📡 سجل الاتصالات'}
                                        </button>
                                    ))}
                                </div>

                                {/* Timeline Tab */}
                                {activeTab === 'timeline' && (
                                    <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                                        <div className="relative">
                                            <div className="absolute top-0 bottom-0 right-[15px] w-px bg-gray-200 dark:bg-gray-700"></div>
                                            <div className="flex flex-col gap-6">
                                                {ctx.timeline.map((ev, idx) => (
                                                    <div key={ev.id} className="relative pr-10">
                                                        <div className={`absolute right-[9px] top-1 w-3 h-3 rounded-full border-2 border-white dark:border-[#1b2e4b] ${
                                                            ev.role === 'lawyer' ? 'bg-purple-500' : ev.role === 'court' ? 'bg-red-500' : ev.role === 'system' ? 'bg-gray-400' : 'bg-blue-500'
                                                        }`} />
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="font-mono text-[10px] text-gray-400">{ev.date}</span>
                                                                <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-${ROLE_COLORS[ev.role]}-100 dark:bg-${ROLE_COLORS[ev.role]}-900/20 text-${ROLE_COLORS[ev.role]}-600 dark:text-${ROLE_COLORS[ev.role]}-400`}>
                                                                    {ev.role === 'employee' ? 'موظف' : ev.role === 'lawyer' ? 'محامي' : ev.role === 'court' ? 'محكمة' : 'نظام'}
                                                                </span>
                                                                <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500`}>
                                                                    {STAGE_LABELS[ev.stage]}
                                                                </span>
                                                            </div>
                                                            <p className="font-bold text-sm text-[#001F3F] dark:text-white">{ev.action}</p>
                                                            {ev.document_generated && (
                                                                <span className="inline-flex items-center gap-1 mt-1 text-[10px] bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded font-bold">
                                                                    📄 {ev.document_generated}
                                                                </span>
                                                            )}
                                                            {ev.notes && <p className="text-xs text-gray-400 mt-1">{ev.notes}</p>}
                                                            <p className="text-[10px] text-gray-400 mt-1">{ev.performed_by}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Financial Exposure Tab */}
                                {activeTab === 'financial' && (
                                    <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                                        <div className="bg-[#060818] p-6 text-white">
                                            <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-widest mb-4">Financial Exposure — التعرض المالي</p>
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                                <div>
                                                    <p className="text-[10px] text-gray-400">إيجارات مستحقة</p>
                                                    <p className="text-xl font-black font-mono text-red-400">{ctx.financialExposure.outstandingRent.toLocaleString()} <span className="text-xs">دينار</span></p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-gray-400">رسوم محكمة</p>
                                                    <p className="text-xl font-black font-mono">{ctx.financialExposure.courtFees.toLocaleString()} <span className="text-xs text-gray-400">دينار</span></p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-gray-400">أتعاب محاماة</p>
                                                    <p className="text-xl font-black font-mono text-purple-400">{ctx.financialExposure.lawyerFees.toLocaleString()} <span className="text-xs">دينار</span></p>
                                                </div>
                                            </div>
                                            <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-3 gap-6">
                                                <div>
                                                    <p className="text-[10px] text-gray-400">إجمالي التعرض</p>
                                                    <p className="text-2xl font-black font-mono text-red-400">{ctx.financialExposure.totalExposure.toLocaleString()} <span className="text-xs">دينار</span></p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-gray-400">الاسترداد المتوقع</p>
                                                    <p className="text-2xl font-black font-mono text-emerald-400">{ctx.financialExposure.expectedRecovery.toLocaleString()} <span className="text-xs">دينار</span></p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-gray-400">صافي الخسارة المحتملة</p>
                                                    <p className={`text-2xl font-black font-mono ${ctx.financialExposure.netExposure > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                                                        {ctx.financialExposure.netExposure.toLocaleString()} <span className="text-xs">دينار</span>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Lawyer Info */}
                                        {ctx.case_.lawyer && (
                                            <div className="p-5 border-t border-gray-100 dark:border-gray-700">
                                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3">الفريق القانوني</p>
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    <div>
                                                        <p className="text-[9px] text-gray-400">المحامي</p>
                                                        <p className="font-bold text-sm">{ctx.case_.lawyer}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] text-gray-400">المكتب</p>
                                                        <p className="font-bold text-sm">{ctx.case_.law_firm}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] text-gray-400">الوكالة</p>
                                                        <p className="font-bold text-sm">{ctx.case_.power_of_attorney ? '✅ موثقة' : '❌ غير موجودة'}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] text-gray-400">المحكمة</p>
                                                        <p className="font-bold text-sm">{ctx.case_.court}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {/* Settlement */}
                                        {ctx.case_.settlement_offered && (
                                            <div className="p-5 border-t border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/50 dark:bg-emerald-900/10">
                                                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mb-2">⚖️ عرض تسوية معلق</p>
                                                <p className="font-bold text-sm">المستأجر عرض دفع <span className="text-emerald-600 font-black">{ctx.case_.settlement_amount?.toLocaleString()} دينار</span> من أصل {ctx.case_.claim_amount.toLocaleString()} دينار</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Communications Tab */}
                                {activeTab === 'comms' && (
                                    <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-4">Communication Registry — سجل الاتصالات الموثق</p>
                                        <div className="flex flex-col gap-4">
                                            {ctx.communications.map(comm => (
                                                <div key={comm.id} className="flex gap-4 p-4 bg-gray-50 dark:bg-[#0e1726] rounded-xl">
                                                    <div className="text-2xl">{CHANNEL_ICONS[comm.channel] || '📨'}</div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-mono text-[10px] text-gray-400">{comm.date}</span>
                                                            <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                                                                {comm.channel.replace('_', ' ')}
                                                            </span>
                                                            {comm.evidence_attached && (
                                                                <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">
                                                                    📎 دليل مرفق
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="font-bold text-sm text-[#001F3F] dark:text-white">{comm.summary}</p>
                                                        <p className="text-[10px] text-gray-400 mt-1">{comm.performed_by}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Next Actions (State Machine Controlled) */}
                                {ctx.nextActions.length > 0 && (
                                    <div className="bg-[#001F3F] rounded-2xl p-6 text-white">
                                        <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-widest mb-4">الإجراءات المتاحة (State Machine Enforced)</p>
                                        <div className="flex flex-wrap gap-3">
                                            {ctx.nextActions.map(a => (
                                                <button key={a.action} onClick={() => handleAdvance(a.action)}
                                                    className={`px-5 py-2.5 rounded-lg text-xs font-black transition-all flex items-center gap-2 ${
                                                        a.requiresApproval
                                                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30'
                                                            : 'bg-white/10 text-white border border-white/10 hover:bg-white/20'
                                                    }`}>
                                                    {a.requiresApproval ? '🔒' : '⚡'} {a.label}
                                                    {a.requiresApproval && <span className="text-[9px] opacity-60">(يتطلب موافقة)</span>}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                        ) : (
                            <div className="bg-white dark:bg-[#1b2e4b] rounded-2xl p-16 text-center border border-gray-100 dark:border-gray-700">
                                <span className="text-5xl block mb-4">⚖️</span>
                                <p className="font-black text-lg text-[#001F3F] dark:text-white">اختر قضية لعرض التفاصيل</p>
                                <p className="text-sm text-gray-400 mt-2">سيتم عرض التسلسل الزمني، التعرض المالي، وآلة الحالة القانونية.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
