import React, { useState } from 'react';

// ─── Interfaces ───────────────────────────────────────────────────────────────
type ApprovalCategory = 'financial' | 'legal' | 'operational';
type AIRecommendation = 'approve' | 'reject' | 'review_required';

interface Attachment {
    name: string;
    type: 'pdf' | 'doc' | 'image';
    url: string;
}

interface ApprovalRequest {
    id: string;
    category: ApprovalCategory;
    title: string;
    requested_by: string;
    role: string;
    date: string;
    property_name: string;
    unit_number: string;
    tenant_name: string;
    reason: string;
    financial_impact: string;
    legal_impact: string;
    ai_recommendation: AIRecommendation;
    ai_risk_score: 'Low' | 'Medium' | 'High';
    ai_notes: string;
    status: 'pending' | 'approved' | 'rejected';
    attachments: Attachment[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_APPROVALS: ApprovalRequest[] = [
    {
        id: 'REQ-2026-F091',
        category: 'financial',
        title: 'طلب تسوية وجدولة متأخرات',
        requested_by: 'أحمد المحاسب',
        role: 'إدارة التحصيل',
        date: '2026-05-07',
        property_name: 'أبراج الشموخ A',
        unit_number: 'PH-402',
        tenant_name: 'خالد المنصور',
        reason: 'تأخر المستأجر عن سداد دفعتين، وطلب جدولتها على 3 أشهر بسب ظروف سيولة طارئة.',
        financial_impact: 'ترحيل 8,500 دينار على 3 دفعات قادمة دون غرامات.',
        legal_impact: 'تجميد الإجراء القانوني مؤقتاً.',
        ai_recommendation: 'approve',
        ai_risk_score: 'Low',
        ai_notes: 'السجل الائتماني للمستأجر ممتاز لآخر سنتين. المخاطرة منخفضة.',
        status: 'pending',
        attachments: [{ name: 'رسالة المستأجر.pdf', type: 'pdf', url: '#' }],
    },
    {
        id: 'REQ-2026-L012',
        category: 'legal',
        title: 'طلب توجيه إنذار عدلي بالإخلاء',
        requested_by: 'م. عبدالله',
        role: 'الشؤون القانونية',
        date: '2026-05-06',
        property_name: 'المجمع التجاري الذهبي',
        unit_number: 'G-001',
        tenant_name: 'شركة النور للتجارة',
        reason: 'تجاوز فترة السماح (30 يوماً) لدفع الإيجار وعدم الاستجابة للمخاطبات.',
        financial_impact: 'تكلفة الإنذار العدلي: 250 دينار.',
        legal_impact: 'أول خطوة لرفع قضية إخلاء ومطالبة مالية.',
        ai_recommendation: 'approve',
        ai_risk_score: 'High',
        ai_notes: 'الشركة المستأجرة عليها 3 قضايا سابقة. التدخل السريع مطلوب.',
        status: 'pending',
        attachments: [
            { name: 'كشف حساب متأخرات.pdf', type: 'pdf', url: '#' },
            { name: 'مسودة الإنذار.doc', type: 'doc', url: '#' }
        ],
    },
    {
        id: 'REQ-2026-O044',
        category: 'operational',
        title: 'قبول مستأجر جديد واعتماد خصم صيانة',
        requested_by: 'ياسر',
        role: 'إدارة الأملاك',
        date: '2026-05-05',
        property_name: 'رويال ريزيدنس',
        unit_number: 'A-101',
        tenant_name: 'سارة الزهراني',
        reason: 'العميلة تطلب خصم 1,500 دينار من الإيجار الأول مقابل قيامها بصيانة طلاء الشقة بالكامل.',
        financial_impact: '-1,500 دينار لمرة واحدة.',
        legal_impact: 'لا يوجد.',
        ai_recommendation: 'review_required',
        ai_risk_score: 'Medium',
        ai_notes: 'قيمة الطلاء في السوق 1,000 دينار كحد أقصى. يُرجى مراجعة القيمة أو الفواتير.',
        status: 'pending',
        attachments: [{ name: 'عرض أسعار الطلاء.pdf', type: 'pdf', url: '#' }],
    }
];

// ─── Components ───────────────────────────────────────────────────────────────

const CategoryBadge = ({ type }: { type: ApprovalCategory }) => {
    switch(type) {
        case 'financial': return <span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border border-amber-100">💰 مالية</span>;
        case 'legal': return <span className="bg-red-50 text-red-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border border-red-100">⚖️ قانونية</span>;
        case 'operational': return <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100">🏢 تشغيلية</span>;
    }
};

const AIBadge = ({ rec, score, notes }: { rec: string; score: string; notes: string }) => {
    const isApprove = rec === 'approve';
    const isReview = rec === 'review_required';
    
    return (
        <div className={`p-4 rounded-2xl border ${isApprove ? 'bg-emerald-500/10 border-emerald-500/20' : isReview ? 'bg-amber-500/10 border-amber-500/20' : 'bg-red-500/10 border-red-500/20'} relative overflow-hidden backdrop-blur-md`}>
            <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 blur-xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-lg animate-pulse">🤖</span>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${isApprove ? 'text-emerald-400' : isReview ? 'text-amber-400' : 'text-red-400'}`}>توصية محرك المخاطر AI</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${score === 'Low' ? 'bg-emerald-500/20 text-emerald-400' : score === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'}`}>
                    مخاطرة: {score}
                </span>
            </div>
            <p className={`font-bold text-sm ${isApprove ? 'text-emerald-300' : isReview ? 'text-amber-300' : 'text-red-300'}`}>{notes}</p>
        </div>
    );
};

export default function ApprovalsCenter() {
    const [activeTab, setActiveTab] = useState<ApprovalCategory | 'all'>('all');
    const [requests, setRequests] = useState(MOCK_APPROVALS);

    const filtered = requests.filter(r => (activeTab === 'all' ? true : r.category === activeTab) && r.status === 'pending');

    const handleAction = (id: string, action: 'approved' | 'rejected') => {
        setRequests(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
    };

    return (
        <div className="p-6 md:p-10 font-['Tajawal'] min-h-screen bg-gradient-to-br from-[#0e1726] via-[#001F3F] to-[#060818] text-white" dir="rtl">
            {/* Header section designed as a Control Center */}
            <div className="mb-10">
                <h1 className="text-4xl text-white font-black tracking-tight flex items-center gap-4">
                     مركز الاعتمادات
                     <span className="px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] rounded-xl text-xs font-black uppercase tracking-widest">
                         Owner Portal
                     </span>
                </h1>
                <p className="text-gray-400 font-bold mt-2">قم بمراجعة واعتماد الطلبات المرفوعة من فريق التشغيل بصلاحياتك السيادية.</p>
            </div>

            {/* Matrix Rule Reminder */}
            <div className="mb-8 bg-gradient-to-l from-[#001F3F] to-[#042f5e] p-6 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
                <div className="absolute left-0 top-0 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
                <div className="relative z-10 flex gap-6 items-center">
                    <div className="w-14 h-14 rounded-2xl bg-[#D4AF37] flex justify-center items-center text-[#001F3F] text-2xl font-black shadow-lg">
                        🛡️
                    </div>
                    <div>
                        <h3 className="text-[#D4AF37] font-black text-lg">مصفوفة الصلاحيات المفوضة تعمل</h3>
                        <p className="text-white/70 text-sm font-bold mt-1">
                            النظام حالياً يقوم بمعالجة الإعفاءات أقل من 20 دينار تلقائياً عبر فريق الإدارة. 
                            <br className="hidden md:block"/> أي خصم أعلى، أو أي إجراء قانوني سيتم إحالته إليك حصراً.
                        </p>
                    </div>
                </div>
                <button className="mt-4 md:mt-0 relative z-10 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-2xl font-black text-sm transition-all border border-white/10">
                    تعديل الصلاحيات ⚙️
                </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-none">
                {[
                    { val: 'all', label: 'جميع الطلبات', icon: '📋' },
                    { val: 'financial', label: 'مالية وتسويات', icon: '💰' },
                    { val: 'legal', label: 'إجراءات قانونية', icon: '⚖️' },
                    { val: 'operational', label: 'قرارات تشغيلية', icon: '🏢' }
                ].map(t => (
                    <button
                        key={t.val}
                        onClick={() => setActiveTab(t.val as any)}
                        className={`whitespace-nowrap px-6 py-3 rounded-2xl font-black text-sm transition-all flex items-center gap-2 border
                            ${activeTab === t.val 
                                ? 'bg-[#001F3F] text-[#D4AF37] border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]' 
                                : 'bg-white/5 text-gray-400 hover:bg-white/10 border-white/10'}
                        `}
                    >
                        {t.icon} {t.label} 
                        {t.val === 'all' && <span className="bg-[#D4AF37] text-[#001F3F] px-2 py-0.5 rounded-lg text-[10px] ml-2">{filtered.length}</span>}
                    </button>
                ))}
            </div>

            {/* Queue */}
            {filtered.length === 0 ? (
                <div className="bg-white dark:bg-[#0e1726] rounded-[3rem] border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center py-32 shadow-sm">
                    <span className="text-6xl mb-4 opacity-50">✨</span>
                    <h3 className="text-[#001F3F] dark:text-white font-black text-2xl">لا توجد موافقات معلقة</h3>
                    <p className="text-gray-400 font-bold mt-2 text-center max-w-sm">أنت في السليم! جميع العمليات التشغيلية تجري دون الحاجة لتدخلك في هذه اللحظة.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {filtered.map(req => (
                        <div key={req.id} className="bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 shadow-lg hover:shadow-2xl transition-all overflow-hidden flex flex-col xl:flex-row group">
                            
                            {/* Main Info Column */}
                            <div className="p-8 flex-1 border-b xl:border-b-0 xl:border-l border-white/10">
                                <div className="flex items-center justify-between mb-6">
                                    <CategoryBadge type={req.category} />
                                    <span className="text-gray-500 text-[10px] font-black tracking-widest uppercase">{req.id}</span>
                                </div>
                                <h2 className="text-2xl font-black text-white mb-2 group-hover:text-[#D4AF37] transition-colors">{req.title}</h2>
                                <div className="flex flex-wrap gap-4 text-xs font-bold text-gray-400 mb-6">
                                    <div className="flex items-center gap-1">👤 المستأجر: <span className="text-white">{req.tenant_name}</span></div>
                                    <div className="flex items-center gap-1">🏢 الوحدة: <span className="text-white">{req.property_name} • {req.unit_number}</span></div>
                                </div>

                                <div className="bg-white/5 p-5 rounded-2xl mb-6 border border-white/10">
                                    <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest mb-2">أسباب الطلب والمبررات</p>
                                    <p className="text-gray-300 text-sm font-bold leading-relaxed">{req.reason}</p>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="bg-[#D4AF37]/5 p-4 rounded-xl border border-[#D4AF37]/10">
                                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">التأثير المالي 📉</p>
                                        <p className="text-white font-bold text-sm">{req.financial_impact}</p>
                                    </div>
                                    <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                                        <p className="text-[10px] text-red-400 font-black uppercase tracking-widest mb-1">التأثير القانوني ⚖️</p>
                                        <p className="text-red-300 font-bold text-sm">{req.legal_impact}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Logic & Actions Column */}
                            <div className="w-full xl:w-[400px] bg-gray-50/50 dark:bg-black/20 p-8 flex flex-col">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-sm font-black text-[#001F3F] dark:text-white">
                                        {req.requested_by.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">رفع بواسطة</p>
                                        <p className="text-sm font-black text-[#001F3F] dark:text-white">{req.requested_by}</p>
                                        <p className="text-xs font-bold text-[#D4AF37]">{req.role}</p>
                                    </div>
                                </div>

                                <AIBadge rec={req.ai_recommendation} score={req.ai_risk_score} notes={req.ai_notes} />

                                {req.attachments.length > 0 && (
                                    <div className="mt-6 mb-auto">
                                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-3">الملفات المرفقة ({req.attachments.length})</p>
                                        <div className="space-y-2">
                                            {req.attachments.map((file, i) => (
                                                <div key={i} className="flex justify-between items-center bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm cursor-pointer hover:border-[#D4AF37] transition-all group">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-lg">{file.type === 'pdf' ? '📄' : '📝'}</span>
                                                        <span className="text-xs font-bold text-[#001F3F] dark:text-gray-300 truncate max-w-[150px]">{file.name}</span>
                                                    </div>
                                                    <span className="text-[9px] bg-gray-100 dark:bg-gray-700 text-gray-500 px-2 py-1 rounded font-black group-hover:bg-[#D4AF37] group-hover:text-[#001F3F] transition-all">فتح</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 space-y-3">
                                    <button 
                                        onClick={() => handleAction(req.id, 'approved')}
                                        className="w-full bg-[#001F3F] text-[#D4AF37] hover:bg-black py-4 rounded-2xl font-black shadow-lg flex justify-center items-center gap-2 transition-all active:scale-95"
                                    >
                                        ✅ اعتماد وموافقة
                                    </button>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            className="bg-white dark:bg-gray-800 border-2 border-[#001F3F]/10 dark:border-white/10 text-[#001F3F] dark:text-white py-3 rounded-xl font-black text-xs hover:border-[#001F3F] transition-all"
                                        >
                                            طلب إيضاح 💬
                                        </button>
                                        <button 
                                            onClick={() => handleAction(req.id, 'rejected')}
                                            className="bg-red-50 text-red-500 dark:bg-red-900/10 dark:text-red-400 py-3 rounded-xl font-black text-xs border border-transparent hover:border-red-200 transition-all"
                                        >
                                            رفض نهائي ❌
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
