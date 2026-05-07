import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface DoubleEntry {
    account: string;
    debit: number | null;
    credit: number | null;
}

interface LedgerEntry {
    id: string;
    date: string;
    type: 'collection' | 'fee' | 'transfer' | 'settlement';
    title: string;
    amount: number;
    related_property: string;
    related_unit: string;
    created_by: string;
    status: 'posted' | 'pending';
    double_entries: DoubleEntry[];
    audit_id: string;
}

interface Receivable {
    id: string;
    tenant: string;
    unit: string;
    days_late: number;
    amount_due: number;
    risk_score: 'Low' | 'Medium' | 'High';
    suggested_action: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_LEDGER: LedgerEntry[] = [
    {
        id: 'TXN-0992',
        date: '2026-05-07',
        type: 'transfer',
        title: 'تحويل للمالك (Settlement)',
        amount: -10800,
        related_property: 'أبراج الشموخ A',
        related_unit: 'Multiple',
        created_by: 'النظام البنكي',
        status: 'posted',
        audit_id: 'AUD-991A',
        double_entries: [
            { account: 'Owner Liability (Ossoolli)', debit: 10800, credit: null },
            { account: 'Cash / Bank', debit: null, credit: 10800 }
        ]
    },
    {
        id: 'TXN-0991',
        date: '2026-05-05',
        type: 'fee',
        title: 'استقطاع عمولة أصولي (إدارة وتشغيل)',
        amount: -1200,
        related_property: 'أبراج الشموخ A',
        related_unit: 'PH-402',
        created_by: 'Automated Billing',
        status: 'posted',
        audit_id: 'AUD-991B',
        double_entries: [
            { account: 'Owner Liability', debit: 1200, credit: null },
            { account: 'Ossoolli Revenue (Commission)', debit: null, credit: 1200 }
        ]
    },
    {
        id: 'TXN-0990',
        date: '2026-05-05',
        type: 'collection',
        title: 'تحصيل إيجار',
        amount: 12000,
        related_property: 'أبراج الشموخ A',
        related_unit: 'PH-402',
        created_by: 'بوابة الدفع (PayTabs)',
        status: 'posted',
        audit_id: 'AUD-991C',
        double_entries: [
            { account: 'Cash / Bank', debit: 12000, credit: null },
            { account: 'Owner Liability (Unsettled)', debit: null, credit: 12000 }
        ]
    }
];

const MOCK_RECEIVABLES: Receivable[] = [
    {
        id: 'REC-01',
        tenant: 'شركة النور للتجارة',
        unit: 'G-001 (المجمع تجاري)',
        days_late: 31,
        amount_due: 45000,
        risk_score: 'High',
        suggested_action: 'إصدار إنذار عدلي فوراً (موجود في مركز الاعتمادات)'
    },
    {
        id: 'REC-02',
        tenant: 'محمد العبدالله',
        unit: 'A-101 (رويال ريزيدنس)',
        days_late: 5,
        amount_due: 3500,
        risk_score: 'Low',
        suggested_action: 'جدولة تلقائية عبر رسائل التذكير'
    }
];

// ─── Components ───────────────────────────────────────────────────────────────

const LedgerRow = ({ entry }: { entry: LedgerEntry }) => {
    const [expanded, setExpanded] = useState(false);
    const isPositive = entry.amount > 0;

    return (
        <div className="relative pl-8 md:pl-0 md:pr-8 border-r-2 border-[#D4AF37]/20 pb-8 last:pb-0 group bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl shadow-sm hover:shadow-xl transition-all">
            {/* Timeline Dot */}
            <div className="absolute right-[-9px] top-2 w-4 h-4 rounded-full border-4 border-gray-50 dark:border-[#060818] bg-[#D4AF37] group-hover:scale-125 transition-transform shadow-[0_0_10px_#D4AF37] animate-pulse"></div>
            
            <div 
                onClick={() => setExpanded(!expanded)}
                className="bg-white dark:bg-[#0e1726] border border-gray-100 dark:border-gray-800 p-5 rounded-2xl shadow-sm hover:shadow-xl hover:border-[#D4AF37]/50 transition-all cursor-pointer overflow-hidden relative"
            >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <span className="text-gray-400 text-xs font-black uppercase tracking-widest">{entry.date}</span>
                            <span className="bg-gray-100 dark:bg-gray-800 text-gray-500 text-[9px] px-2 py-0.5 rounded uppercase font-black">{entry.id}</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-black ${entry.status === 'posted' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600'}`}>{entry.status}</span>
                        </div>
                        <h3 className="text-[#001F3F] dark:text-white font-black text-lg mb-1">{entry.title}</h3>
                        <p className="text-gray-500 text-xs font-bold">{entry.related_property} • {entry.related_unit}</p>
                    </div>
                    
                    <div className="text-right">
                        <p className={`font-black text-2xl ${isPositive ? 'text-emerald-500' : 'text-red-500'} font-mono`}>
                            {isPositive ? '+' : ''}{entry.amount.toLocaleString()} <span className="text-sm">دينار</span>
                        </p>
                        <p className="text-gray-400 text-[10px] uppercase tracking-widest mt-1">بواسطة: {entry.created_by}</p>
                    </div>
                </div>

                {expanded && (
                    <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 animate-fade-in-up">
                        <div className="flex justify-between items-end mb-4">
                            <div className="flex items-center gap-2">
                                <span className="bg-[#001F3F] text-[#D4AF37] px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest bg-opacity-80 backdrop-blur-sm">Double Entry Visualization</span>
                            </div>
                            <span className="text-[#D4AF37] text-[10px] font-black uppercase underline cursor-pointer">View Full Audit Log ({entry.audit_id})</span>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800 font-mono text-sm">
                            <table className="w-full text-left" dir="ltr">
                                <thead className="bg-gray-50 dark:bg-gray-800 text-[#001F3F] dark:text-gray-300 text-[10px] uppercase font-black">
                                    <tr>
                                        <th className="px-4 py-2 text-right">Account</th>
                                        <th className="px-4 py-2 border-l border-gray-200 dark:border-gray-700 w-32">Debit (Dr)</th>
                                        <th className="px-4 py-2 border-l border-gray-200 dark:border-gray-700 w-32">Credit (Cr)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {entry.double_entries.map((de, idx) => (
                                        <tr key={idx} className="border-b border-gray-100 dark:border-gray-800 last:border-0 bg-white dark:bg-[#0e1726]">
                                            <td className="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300 text-right">{de.account}</td>
                                            <td className="px-4 py-3 border-l border-gray-200 dark:border-gray-700 text-emerald-600 bg-emerald-50/30 dark:bg-emerald-900/10">
                                                {de.debit ? de.debit.toLocaleString() : '-'}
                                            </td>
                                            <td className="px-4 py-3 border-l border-gray-200 dark:border-gray-700 text-red-600 bg-red-50/30 dark:bg-red-900/10">
                                                {de.credit ? de.credit.toLocaleString() : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default function Ledger() {
    const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLedger = async () => {
            const { data, error } = await supabase
                .from('journal_entries')
                .select(`
                    id, entry_date, description, reference_type, created_by, is_posted,
                    journal_lines ( account_id, debit, credit, chart_of_accounts(account_name) )
                `)
                .order('entry_date', { ascending: false });
                
            if (error) {
                console.error('Error fetching ledger:', error);
                setLoading(false);
                return;
            }
            
            // Map to component format
            const mapped: LedgerEntry[] = (data || []).map(entry => {
                let totalAmount = 0;
                const doubleEntries: DoubleEntry[] = entry.journal_lines.map((line: any) => {
                    const dr = line.debit > 0 ? parseFloat(line.debit) : null;
                    const cr = line.credit > 0 ? parseFloat(line.credit) : null;
                    if (dr && entry.reference_type === 'collection') totalAmount = dr;
                    if (cr && entry.reference_type === 'fee') totalAmount = -cr;
                    if (dr && entry.reference_type === 'transfer') totalAmount = -dr;

                    return {
                        account: line.chart_of_accounts?.account_name || 'Generic Account',
                        debit: dr,
                        credit: cr
                    };
                });
                
                return {
                    id: entry.id.substring(0,8).toUpperCase(),
                    date: entry.entry_date,
                    type: entry.reference_type as any,
                    title: entry.description,
                    amount: totalAmount || entry.journal_lines.reduce((sum:number, l:any) => sum + (l.debit || 0), 0),
                    related_property: 'Linked via Ref', 
                    related_unit: '---', 
                    created_by: 'System / Auth',
                    status: entry.is_posted ? 'posted' : 'pending',
                    double_entries: doubleEntries,
                    audit_id: 'DB-REQ'
                };
            });
            
            setLedgerEntries(mapped);
            setLoading(false);
        };
        
        fetchLedger();
    }, []);

    return (
        <div className="p-6 md:p-10 font-['Tajawal'] min-h-screen bg-gradient-to-br from-[#0e1726] via-[#001F3F] to-[#060818] text-white" dir="rtl">
            {/* Header */}
            <div className="mb-10 flex flex-col md:flex-row justify-between md:items-end gap-6">
                <div>
                     <h1 className="text-4xl text-white font-black tracking-tight flex items-center gap-4">
                         سجل العمليات المالية
                         <span className="px-3 py-1 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl text-xs font-black uppercase tracking-widest">
                             Financial Ledger
                         </span>
                     </h1>
                     <p className="text-gray-400 font-bold mt-2 text-sm">عرض مؤسسي مباشر لكافة التدفقات النقدية، المحصلات، الاقتطاعات والتسويات.</p>
                </div>
                <div className="flex gap-3">
                     <button className="bg-white/5 border border-white/10 hover:border-[#D4AF37] px-4 py-2 rounded-xl text-white font-black text-xs transition-colors flex items-center gap-2">
                         📄 تصدير PDF
                     </button>
                     <button className="bg-emerald-900/20 border border-emerald-500/20 hover:border-emerald-400 px-4 py-2 rounded-xl text-emerald-400 font-black text-xs transition-colors flex items-center gap-2">
                         📊 تصدير Excel
                     </button>
                </div>
            </div>

            {/* Sovereign KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                {[
                    { label: 'الرصيد المتاح للتحويل', value: '43,700', sub: 'Pending Settlement', color: 'text-emerald-500' },
                    { label: 'التحصيل الشهري', value: '85,000', sub: 'July Collection', color: 'text-[#D4AF37]' },
                    { label: 'إيجارات متأخرة', value: '48,500', sub: 'Outstanding Rent', color: 'text-red-500' },
                    { label: 'الصافي المتوقع (بعد التحصيل)', value: '115,200', sub: 'Net Estimated Income', color: 'text-white' },
                ].map((kpi, i) => (
                    <div key={i} className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-3xl shadow-lg hover:shadow-2xl transition-shadow relative overflow-hidden group hover:-translate-y-1">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-white/5 rounded-bl-full group-hover:to-[#D4AF37]/10 transition-colors"></div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">{kpi.sub}</p>
                        <h3 className="text-sm font-bold text-gray-300 mb-2">{kpi.label}</h3>
                        <p className={`text-3xl font-black font-mono tracking-tighter ${kpi.color}`}>{kpi.value}</p>
                    </div>
                ))}
            </div>

            {/* Split View */}
            <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Timeline / Ledger (Col Span 2) */}
                <div className="lg:col-span-2 space-y-8">
                    
                    <div className="flex justify-between items-center bg-gradient-to-r from-[#001F3F] via-[#0e1726] to-[#060818] p-5 rounded-2xl shadow-xl relative overflow-hidden backdrop-blur-md border border-white/10">
                        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.07)_50%,transparent_75%)] bg-[length:250px_250px] animate-[shimmer_3s_linear_infinite]"></div>
                        <div className="relative z-10 flex items-center gap-3 text-white">
                            <span className="text-2xl animate-bounce">⚡</span>
                            <div>
                                <h4 className="font-black text-sm text-[#D4AF37]">شفافية العمولات (Commission Transparency)</h4>
                                <p className="text-xs text-white/80 mt-1">لا يقوم النظام باقتطاع أي نسبة تشغيلية إلا <strong>بعد التحصيل الفعلي</strong> لدفعات الإيجار وإشعاركم بذلك.</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xl font-black text-[#001F3F] dark:text-white mb-6">التسلسل المالي والمحاسبي</h3>
                        <div className="space-y-4 pr-2">
                            {loading ? (
                                <div className="text-center text-white py-10">جاري تحميل القيود المحاسبية الحقيقية (ACID Transaction Layer)...</div>
                            ) : ledgerEntries.length === 0 ? (
                                <div className="text-center text-white/50 py-10 italic">سجل القيود المحاسبية فارغ. سيتم إدراج أي عملية مالية تتم عبر PostgreSQL هنا.</div>
                            ) : (
                                ledgerEntries.map(entry => (
                                    <LedgerRow key={entry.id} entry={entry} />
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Analytics Sidebar */}
                <div className="space-y-6">
                    
                    {/* Outstanding */}
                    <div className="bg-white dark:bg-[#0e1726] p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
                        <h3 className="text-lg font-black text-[#001F3F] dark:text-white mb-4">المتأخرات (Outstanding Receivables)</h3>
                        <div className="space-y-4">
                            {MOCK_RECEIVABLES.map(rec => (
                                <div key={rec.id} className="border border-gray-100 dark:border-gray-800 rounded-2xl p-4 bg-gray-50/50 dark:bg-[#060818]/50">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="font-black text-sm text-[#001F3F] dark:text-white">{rec.tenant}</p>
                                        <span className={`text-[9px] px-2 py-0.5 rounded font-black uppercase ${rec.risk_score === 'High' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>{rec.risk_score} Risk</span>
                                    </div>
                                    <p className="text-[11px] text-gray-500 font-bold mb-3">{rec.unit}</p>
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-[10px] text-gray-400 uppercase tracking-widest leading-none mb-1">المبلغ والمدة</p>
                                            <p className="text-red-500 font-mono font-black text-lg">{rec.amount_due.toLocaleString()} <span className="text-xs">ر.س</span></p>
                                        </div>
                                        <div className="text-left bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded text-[10px] font-black text-red-600">{rec.days_late} أيام تأخير</div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                        <p className="text-[10px] text-[#D4AF37] font-black mb-1">🤖 توصية التدخل:</p>
                                        <p className="text-xs font-bold text-gray-600 dark:text-gray-400">{rec.suggested_action}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Insights */}
                    <div className="bg-[#001F3F] p-6 rounded-3xl shadow-xl relative overflow-hidden">
                        <div className="absolute -top-10 -left-10 w-32 h-32 bg-[#D4AF37]/20 blur-2xl rounded-full"></div>
                        <h3 className="text-[#D4AF37] font-black text-sm mb-4 uppercase tracking-widest flex items-center gap-2">
                            <span>🧠</span> AI Financial Insights
                        </h3>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <span className="mt-0.5 w-2 h-2 rounded-full bg-red-400"></span>
                                <p className="text-white/80 text-xs font-bold leading-relaxed">انخفاض التحصيل هذا الشهر بنسبة 12% مقارنة بالشهر الماضي جراء تأخر مستأجرين في "المجمع التجاري".</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-0.5 w-2 h-2 rounded-full bg-emerald-400"></span>
                                <p className="text-white/80 text-xs font-bold leading-relaxed">عوائد "أبراج الشموخ" في أعلى مستوياتها بنسبة إشغال 100% وبدون تأخير محصلات.</p>
                            </li>
                        </ul>
                    </div>

                </div>

            </div>
        </div>
    );
}

// Add shimmer animation in tailwind classes implicitly through inline custom style or assuming tailwind config supports it
