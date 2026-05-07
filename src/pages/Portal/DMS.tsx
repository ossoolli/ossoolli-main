import React, { useState } from 'react';

// ─── Interfaces ───────────────────────────────────────────────────────────────
type DocumentStatus = 'Pending' | 'Verified' | 'Rejected' | 'Archived';
type ContractStage = 'Draft' | 'Signed' | 'Activated' | 'Late Payment' | 'Warning' | 'Legal Notice' | 'Court' | 'Execution' | 'Closed';

interface DocumentMeta {
    doc_id: string; // e.g. DOC-CTR-2026-000154
    title: string;
    type: 'Contract' | 'Addendum' | 'Warning' | 'Legal Notice' | 'Court Ruling' | 'ID' | 'Deed';
    version: string;
    uploaded_by: string;
    verified_by?: string;
    upload_date: string;
    status: DocumentStatus;
    hash_signature: string;
}

interface ContractLifecycleEvent {
    id: string;
    stage: ContractStage;
    date: string;
    description: string;
    triggered_by: string; // System or User
    linked_doc_id?: string;
}

interface ContractEntity {
    id: string;
    tenant_name: string;
    property_name: string;
    unit_number: string;
    current_stage: ContractStage;
    documents: DocumentMeta[];
    timeline: ContractLifecycleEvent[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_CONTRACT: ContractEntity = {
    id: 'CTR-2026-8801',
    tenant_name: 'شركة النور للتجارة',
    property_name: 'المجمع التجاري الذهبي',
    unit_number: 'G-001',
    current_stage: 'Legal Notice',
    documents: [
        {
            doc_id: 'DOC-CTR-2026-000154',
            title: 'عقد الإيجار الأساسي الموحد',
            type: 'Contract',
            version: 'v2.1',
            uploaded_by: 'ياسر (التشغيل)',
            verified_by: 'النظام الآلي',
            upload_date: '2026-01-01',
            status: 'Verified',
            hash_signature: '0x9d3b4...a1f'
        },
        {
            doc_id: 'DOC-NT-2026-000301',
            title: 'إنذار تأخر سداد - الشهر الثالث',
            type: 'Warning',
            version: 'v1.0',
            uploaded_by: 'أحمد (التحصيل)',
            upload_date: '2026-04-05',
            status: 'Verified',
            hash_signature: '0x3a1c9...e2d'
        },
        {
            doc_id: 'DOC-LG-2026-000411',
            title: 'إنذار عدلي بالإخلاء',
            type: 'Legal Notice',
            version: 'v1.0',
            uploaded_by: 'م. عبدالله (قانوني)',
            upload_date: '2026-05-01',
            status: 'Pending',
            hash_signature: '0x8f2b1...d2c'
        }
    ],
    timeline: [
        { id: 'TL-1', stage: 'Draft', date: '2025-12-25', description: 'إنشاء مسودة العقد', triggered_by: 'م. التشغيل' },
        { id: 'TL-2', stage: 'Signed', date: '2026-01-01', description: 'توقيع إلكتروني من الطرفين', triggered_by: 'النظام', linked_doc_id: 'DOC-CTR-2026-000154' },
        { id: 'TL-3', stage: 'Activated', date: '2026-01-02', description: 'تفعيل العقد وبدء الفوترة', triggered_by: 'النظام' },
        { id: 'TL-4', stage: 'Late Payment', date: '2026-04-01', description: 'تأخر عن سداد الدفعة الثانية 30 يوم', triggered_by: 'محرك التحصيل' },
        { id: 'TL-5', stage: 'Warning', date: '2026-04-05', description: 'إصدار إشعار تأخير داخلي', triggered_by: 'أحمد المحاسب', linked_doc_id: 'DOC-NT-2026-000301' },
        { id: 'TL-6', stage: 'Legal Notice', date: '2026-05-01', description: 'إصدار إنذار عدلي بعد انتهاء السماح', triggered_by: 'قسم الشؤون القانونية', linked_doc_id: 'DOC-LG-2026-000411' }
    ]
};

// ─── Components ───────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: DocumentStatus }) => {
    switch (status) {
        case 'Verified': return <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest shadow-[0_0_10px_rgba(52,211,153,0.1)]">موثق (Verified)</span>;
        case 'Pending': return <span className="bg-amber-500/10 border border-amber-500/20 text-amber-500 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest animate-pulse">قيد المراجعة (Pending)</span>;
        default: return <span className="bg-white/5 border border-white/10 text-gray-400 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">{status}</span>;
    }
};

const TimelineItem = ({ event, isCurrent }: { event: ContractLifecycleEvent, isCurrent: boolean }) => (
    <div className={`relative pl-8 pb-8 border-l-2 ${isCurrent ? 'border-[#D4AF37]' : 'border-white/10'} last:border-0 last:pb-0`}>
        <div className={`absolute left-[-9px] top-0 w-4 h-4 rounded-full border-4 border-[#060818] ${isCurrent ? 'bg-[#D4AF37] shadow-[0_0_15px_#D4AF37]' : 'bg-white/20'}`}></div>
        <div className={`flex flex-col gap-1 ${isCurrent ? 'opacity-100' : 'opacity-50 hover:opacity-100 transition-opacity'}`}>
            <span className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">{event.date}</span>
            <h4 className={`font-black text-sm ${isCurrent ? 'text-white' : 'text-gray-300'}`}>{event.stage}</h4>
            <p className="text-xs text-gray-400 font-bold">{event.description}</p>
            {event.linked_doc_id && (
                <div className="mt-2 inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-300 w-fit cursor-pointer hover:bg-white/10 transition-colors">
                    <span>📄</span> {event.linked_doc_id}
                </div>
            )}
        </div>
    </div>
);

export default function DMS() {
    const [selectedDoc, setSelectedDoc] = useState<DocumentMeta>(MOCK_CONTRACT.documents[0]);

    return (
        <div className="p-6 md:p-8 font-['Tajawal'] min-h-screen bg-gradient-to-br from-[#0e1726] via-[#001F3F] to-[#060818] text-white" dir="rtl">
            {/* Header: Legal Vault Theme */}
            <div className="mb-8 flex flex-col md:flex-row justify-between md:items-end gap-6 border-b border-white/10 pb-6">
                <div>
                     <h1 className="text-3xl text-white font-black tracking-tight flex items-center gap-4">
                         مركز العقود والوثائق (DMS)
                         <span className="px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] rounded-xl text-[10px] font-black uppercase tracking-widest">
                             Legal Banking Vault
                         </span>
                     </h1>
                     <p className="text-gray-400 font-bold mt-2 text-sm max-w-2xl">
                         نظام أرشفة قانوني مؤسسي. لا يعتمد على أسماء الملفات بل على (الكيانات، التحقق، والتسلسل الزمني).
                     </p>
                </div>
                <div className="flex gap-3">
                     <button className="bg-white/5 border border-white/10 hover:border-[#D4AF37] px-5 py-2.5 rounded-xl text-white font-black text-xs transition-all flex items-center gap-2">
                         🔍 بحث متقدم في المحتوى (OCR)
                     </button>
                </div>
            </div>

            {/* Three Column Layout */}
            <div className="grid lg:grid-cols-12 gap-6 h-[80vh]">
                
                {/* Left Column: Hierarchy & Document List */}
                <div className="lg:col-span-3 flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
                    {/* Hierarchy Breadcrumb */}
                    <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col gap-2 relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-1 bg-[#D4AF37] h-full"></div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">مسار الكيان (Entity Relation)</p>
                        <div className="flex flex-col gap-1 text-xs font-bold text-gray-300">
                            <span>🏢 {MOCK_CONTRACT.property_name}</span>
                            <span className="pr-4 border-r border-[#D4AF37]/30 mr-2 opacity-80">🚪 الوحدة: {MOCK_CONTRACT.unit_number}</span>
                            <span className="pr-8 border-r border-[#D4AF37]/30 mr-2 text-white font-black">{MOCK_CONTRACT.tenant_name}</span>
                        </div>
                    </div>

                    <h3 className="text-[#D4AF37] font-black text-xs uppercase tracking-widest mt-2 mb-1">الوثائق المرتبطة (Linked Docs)</h3>
                    
                    {MOCK_CONTRACT.documents.map(doc => (
                        <div 
                            key={doc.doc_id}
                            onClick={() => setSelectedDoc(doc)}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                                selectedDoc.doc_id === doc.doc_id 
                                    ? 'bg-[#001F3F] border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.1)]' 
                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] bg-white/10 text-white px-2 py-0.5 rounded uppercase font-mono tracking-wider">{doc.doc_id}</span>
                                <span className="text-[10px] text-gray-400">{doc.version}</span>
                            </div>
                            <h4 className="font-bold text-sm text-white mb-2 line-clamp-2">{doc.title}</h4>
                            <div className="flex justify-between items-center">
                                <StatusBadge status={doc.status} />
                                <span className="text-[10px] text-gray-500 font-mono">{doc.upload_date}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Center Column: Smart Viewer & Metadata */}
                <div className="lg:col-span-6 flex flex-col gap-4">
                    {/* Metadata Strip */}
                    <div className="bg-[#001F3F]/50 border border-white/10 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-4">
                        <div>
                            <p className="text-[9px] text-[#D4AF37] font-black uppercase tracking-widest">البصمة الرقمية (Hash)</p>
                            <p className="text-xs font-mono text-gray-300">{selectedDoc.hash_signature}</p>
                        </div>
                        <div>
                            <p className="text-[9px] text-[#D4AF37] font-black uppercase tracking-widest">تم الرفع بواسطة</p>
                            <p className="text-xs font-bold text-white">{selectedDoc.uploaded_by}</p>
                        </div>
                        {selectedDoc.verified_by && (
                            <div>
                                <p className="text-[9px] text-[#D4AF37] font-black uppercase tracking-widest">التدقيق</p>
                                <p className="text-xs font-bold text-emerald-400 flex items-center gap-1">✅ {selectedDoc.verified_by}</p>
                            </div>
                        )}
                    </div>

                    {/* PDF Viewer Placeholder */}
                    <div className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center group shadow-2xl">
                        <div className="absolute top-0 right-0 p-4 w-full flex justify-between items-center bg-gradient-to-b from-[#060818] to-transparent z-10 backdrop-blur-sm">
                             <div className="flex gap-2">
                                 <button className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex justify-center items-center transition-all">🔍</button>
                                 <button className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex justify-center items-center transition-all">⬇️</button>
                             </div>
                             <button className="bg-[#D4AF37] text-[#001F3F] px-4 py-1.5 rounded-lg text-xs font-black shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:scale-105 transition-transform">طباعة</button>
                        </div>
                        <div className="opacity-30 text-center animate-fade-in">
                            <span className="text-8xl mb-6 block drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">📄</span>
                            <h3 className="text-2xl font-black mb-2 text-white">{selectedDoc.title}</h3>
                            <p className="font-mono text-sm max-w-sm text-gray-400">Smart PDF Viewer Initialized. Ready for OCR and Clause Extraction.</p>
                        </div>
                        <div className="absolute bottom-0 w-full p-6 bg-[#001F3F]/90 backdrop-blur-xl border-t border-[#D4AF37]/20 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                             <p className="text-[10px] text-[#D4AF37] font-black uppercase mb-3 tracking-[0.2em]">رؤى الذكاء الاصطناعي (AI Contract Analysis)</p>
                             <div className="flex gap-4">
                                 <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex-1">
                                     <p className="text-[9px] text-gray-400 uppercase font-black">قيمة الإيجار المستخرجة</p>
                                     <p className="text-lg font-black text-white">45,000 <span className="text-xs">دينار</span></p>
                                 </div>
                                 <div className="bg-red-500/10 p-3 rounded-xl border border-red-500/20 flex-1">
                                     <p className="text-[9px] text-red-400 uppercase font-black">الشرط الجزائي</p>
                                     <p className="text-sm font-black text-red-300">يوجد شرط إخلاء قانوني</p>
                                 </div>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Timeline & Linked Actions */}
                <div className="lg:col-span-3 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
                    
                    {/* Actions Matrix */}
                    <div className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl shadow-xl">
                        <h3 className="text-[#D4AF37] font-black text-[10px] uppercase tracking-[0.2em] mb-4">الإجراءات المتاحة (Linked Actions)</h3>
                        <div className="grid grid-cols-2 gap-3">
                             <button className="bg-[#001F3F] border border-[#D4AF37]/20 hover:border-[#D4AF37] text-white p-4 rounded-2xl text-center flex flex-col items-center gap-2 transition-all shadow-lg hover:-translate-y-1">
                                 <span className="text-2xl">⚖️</span>
                                 <span className="text-[9px] font-black uppercase tracking-wider">رفع قضية إخلاء</span>
                             </button>
                             <button className="bg-white/5 border border-white/10 hover:border-[#D4AF37]/50 text-white p-4 rounded-2xl text-center flex flex-col items-center gap-2 transition-all shadow-lg hover:-translate-y-1">
                                 <span className="text-2xl">✍️</span>
                                 <span className="text-[9px] font-black uppercase tracking-wider">إنشاء ملحق عقد</span>
                             </button>
                             <button className="bg-white/5 border border-white/10 hover:border-[#D4AF37]/50 text-white p-4 rounded-2xl text-center flex flex-col items-center gap-2 transition-all shadow-lg hover:-translate-y-1">
                                 <span className="text-2xl">🔄</span>
                                 <span className="text-[9px] font-black uppercase tracking-wider">تجديد العقد</span>
                             </button>
                             <button className="bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 p-4 rounded-2xl text-center flex flex-col items-center gap-2 transition-all shadow-lg hover:-translate-y-1">
                                 <span className="text-2xl">🛑</span>
                                 <span className="text-[9px] font-black uppercase tracking-wider">إنهاء العقد</span>
                             </button>
                        </div>
                    </div>

                    {/* Active Timeline */}
                    <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex-1">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-[#D4AF37] font-black text-xs uppercase tracking-widest">مسار حياة العقد (Lifecycle)</h3>
                            <span className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded text-[10px] font-black uppercase shadow-[0_0_10px_rgba(239,68,68,0.2)] animate-pulse">
                                Active Issue
                            </span>
                        </div>
                        
                        <div className="pr-2">
                            {MOCK_CONTRACT.timeline.map((event, idx) => (
                                <TimelineItem 
                                    key={event.id} 
                                    event={event} 
                                    isCurrent={idx === MOCK_CONTRACT.timeline.length - 1} 
                                />
                            ))}
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
}

// Ensure global styles can handle absolute full height elements and transparent scrollbars
