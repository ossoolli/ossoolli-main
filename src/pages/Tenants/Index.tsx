import React, { useState, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Tenant {
    id: string;
    full_name: string;
    national_id: string;
    phone: string;
    email: string;
    address: string;
    unit: string;
    property: string;
    workplace: string;
    work_phone: string;
    rent_amount: number;
    start_date: string;
    end_date: string;
    emergency_contact: string;
    emergency_phone: string;
    notes: string;
    contract_file: string | null;
    classification: 'low' | 'medium' | 'high';
    status: 'active' | 'inactive' | 'legal_hold';
    created_at: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_TENANTS: Tenant[] = [
    {
        id: 'TNT-001', full_name: 'خالد المنصور', national_id: '1082345678', phone: '0501234567',
        email: 'khalid@email.com', address: 'الرياض، حي العليا، شارع الأمير محمد', unit: 'PH-402',
        property: 'أبراج الشموخ A', workplace: 'شركة الاتصالات السعودية', work_phone: '0112345678',
        rent_amount: 8500, start_date: '2025-01-01', end_date: '2026-12-31',
        emergency_contact: 'عبدالله المنصور', emergency_phone: '0509876543',
        notes: 'مستأجر ملتزم، مع تأخير بسيط في الدفع', contract_file: 'عقد_خالد.pdf',
        classification: 'high', status: 'active', created_at: '2025-01-01',
    },
    {
        id: 'TNT-002', full_name: 'سارة الزهراني', national_id: '2034567890', phone: '0557654321',
        email: 'sara@email.com', address: 'جدة، حي الزهراء، شارع التحلية', unit: 'A-101',
        property: 'رويال ريزيدنس', workplace: 'مستشفى الدكتور سليمان الحبيب', work_phone: '0126789000',
        rent_amount: 6200, start_date: '2025-03-01', end_date: '2026-02-28',
        emergency_contact: 'فاطمة الزهراني', emergency_phone: '0508765432',
        notes: '', contract_file: null,
        classification: 'medium', status: 'active', created_at: '2025-03-01',
    },
];

// ─── Helper Components ────────────────────────────────────────────────────────
const FormField = ({ label, required, children, col = 1 }: { label: string; required?: boolean; children: React.ReactNode; col?: number }) => (
    <div className={`space-y-2 ${col === 2 ? 'sm:col-span-2' : ''}`}>
        <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest flex gap-1">
            {label} {required && <span className="text-red-400">*</span>}
        </label>
        {children}
    </div>
);

const inputCls = "w-full bg-gray-50 dark:bg-[#1a2335] border-2 border-transparent focus:border-[#D4AF37] focus:bg-white dark:focus:bg-[#1f2d3f] rounded-2xl px-5 py-4 text-sm font-bold text-[#001F3F] dark:text-white outline-none transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600";
const selectCls = `${inputCls} cursor-pointer appearance-none`;

const ClassBadge = ({ cls }: { cls: string }) => {
    const map: Record<string, string> = {
        low: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/10',
        medium: 'bg-amber-50 text-amber-600',
        high: 'bg-red-50 text-red-600',
        blacklist: 'bg-black text-white',
    };
    const lbl: Record<string, string> = { low: 'منخفض', medium: 'متوسط', high: 'عالي', blacklist: 'قائمة سوداء' };
    return <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${map[cls] || 'bg-gray-100 text-gray-500'}`}>{lbl[cls] || cls}</span>;
};

const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, string> = { active: 'bg-emerald-50 text-emerald-600', inactive: 'bg-gray-100 text-gray-500', legal_hold: 'bg-red-50 text-red-600' };
    const lbl: Record<string, string> = { active: 'نشط', inactive: 'غير نشط', legal_hold: 'إجراء قانوني' };
    return <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${map[status] || 'bg-gray-100 text-gray-500'}`}>{lbl[status] || status}</span>;
};

// ─── Add Tenant Modal ─────────────────────────────────────────────────────────
const AddTenantModal = ({ onClose, onSave }: { onClose: () => void; onSave: (t: Tenant) => void }) => {
    const fileRef = useRef<HTMLInputElement>(null);
    const [contractFileName, setContractFileName] = useState<string | null>(null);
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({
        full_name: '', national_id: '', phone: '', email: '', address: '',
        unit: '', property: '', workplace: '', work_phone: '',
        rent_amount: '', start_date: '', end_date: '',
        emergency_contact: '', emergency_phone: '', notes: '',
        classification: 'low', status: 'active',
    });

    const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) setContractFileName(file.name);
    };

    const handleSave = () => {
        const tenant: Tenant = {
            id: `TNT-${Date.now().toString(36).toUpperCase()}`,
            ...form,
            rent_amount: parseFloat(form.rent_amount) || 0,
            contract_file: contractFileName,
            created_at: new Date().toISOString().split('T')[0],
        } as Tenant;
        onSave(tenant);
    };

    const steps = ['البيانات الشخصية', 'بيانات السكن', 'بيانات العقد', 'ملاحظات ومرفقات'];

    return (
        <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
            <div className="bg-white dark:bg-[#0d1b2a] rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100 dark:border-gray-800">

                {/* Header */}
                <div className="bg-[#001F3F] p-8 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tighter">إضافة مستأجر جديد</h2>
                        <p className="text-[#D4AF37]/60 text-[10px] font-black uppercase tracking-widest mt-1">نظام أصولي · سجل المستأجرين</p>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-2xl bg-white/10 text-white hover:bg-red-500/30 transition-all font-black text-lg flex items-center justify-center">✕</button>
                </div>

                {/* Steps */}
                <div className="px-8 pt-6 shrink-0">
                    <div className="flex items-center gap-2">
                        {steps.map((s, i) => (
                            <React.Fragment key={i}>
                                <button
                                    onClick={() => setStep(i + 1)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${step === i + 1 ? 'bg-[#001F3F] text-[#D4AF37]' : step > i + 1 ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 dark:bg-gray-800 text-gray-400'}`}
                                >
                                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] ${step === i + 1 ? 'bg-[#D4AF37] text-[#001F3F]' : step > i + 1 ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>{step > i + 1 ? '✓' : i + 1}</span>
                                    <span className="hidden sm:inline">{s}</span>
                                </button>
                                {i < steps.length - 1 && <div className={`flex-1 h-0.5 rounded ${step > i + 1 ? 'bg-emerald-300' : 'bg-gray-100 dark:bg-gray-800'}`} />}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Form Body */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6">

                    {/* Step 1: Personal Data */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="الاسم الكامل" required>
                                <input className={inputCls} placeholder="مثال: خالد عبدالله المنصور" value={form.full_name} onChange={e => set('full_name', e.target.value)} />
                            </FormField>
                            <FormField label="رقم الهوية الوطنية" required>
                                <input className={inputCls} placeholder="10 أرقام" maxLength={10} value={form.national_id} onChange={e => set('national_id', e.target.value)} />
                            </FormField>
                            <FormField label="رقم الجوال" required>
                                <input className={inputCls} placeholder="05XXXXXXXX" value={form.phone} onChange={e => set('phone', e.target.value)} />
                            </FormField>
                            <FormField label="البريد الإلكتروني">
                                <input className={inputCls} type="email" placeholder="example@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
                            </FormField>
                            <FormField label="العنوان السكني الكامل" required col={2}>
                                <input className={inputCls} placeholder="المدينة، الحي، الشارع، رقم المبنى" value={form.address} onChange={e => set('address', e.target.value)} />
                            </FormField>
                            <FormField label="جهة الاتصال للطوارئ">
                                <input className={inputCls} placeholder="اسم الشخص" value={form.emergency_contact} onChange={e => set('emergency_contact', e.target.value)} />
                            </FormField>
                            <FormField label="هاتف الطوارئ">
                                <input className={inputCls} placeholder="05XXXXXXXX" value={form.emergency_phone} onChange={e => set('emergency_phone', e.target.value)} />
                            </FormField>
                        </div>
                    )}

                    {/* Step 2: Housing Data */}
                    {step === 2 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="العقار" required>
                                <select className={selectCls} value={form.property} onChange={e => set('property', e.target.value)}>
                                    <option value="">— اختر العقار —</option>
                                    <option>أبراج الشموخ A</option>
                                    <option>رويال ريزيدنس</option>
                                    <option>المجمع التجاري الذهبي</option>
                                </select>
                            </FormField>
                            <FormField label="رقم الوحدة" required>
                                <select className={selectCls} value={form.unit} onChange={e => set('unit', e.target.value)}>
                                    <option value="">— اختر الوحدة —</option>
                                    <option>PH-402</option>
                                    <option>A-101</option>
                                    <option>B-205</option>
                                    <option>G-001</option>
                                    <option>C-310</option>
                                </select>
                            </FormField>
                            <FormField label="قيمة الإيجار الشهري (ر.س)" required>
                                <input className={inputCls} type="number" placeholder="0.00" value={form.rent_amount} onChange={e => set('rent_amount', e.target.value)} />
                            </FormField>
                            <FormField label="تصنيف المخاطر">
                                <select className={selectCls} value={form.classification} onChange={e => set('classification', e.target.value)}>
                                    <option value="low">منخفض</option>
                                    <option value="medium">متوسط</option>
                                    <option value="high">عالي</option>
                                </select>
                            </FormField>
                            <FormField label="جهة العمل">
                                <input className={inputCls} placeholder="اسم الشركة أو المؤسسة" value={form.workplace} onChange={e => set('workplace', e.target.value)} />
                            </FormField>
                            <FormField label="هاتف العمل">
                                <input className={inputCls} placeholder="011XXXXXXX" value={form.work_phone} onChange={e => set('work_phone', e.target.value)} />
                            </FormField>
                        </div>
                    )}

                    {/* Step 3: Contract Data */}
                    {step === 3 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="تاريخ بداية العقد" required>
                                <input className={inputCls} type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
                            </FormField>
                            <FormField label="تاريخ انتهاء العقد" required>
                                <input className={inputCls} type="date" value={form.end_date} onChange={e => set('end_date', e.target.value)} />
                            </FormField>
                            <FormField label="حالة المستأجر">
                                <select className={selectCls} value={form.status} onChange={e => set('status', e.target.value)}>
                                    <option value="active">نشط</option>
                                    <option value="inactive">غير نشط</option>
                                    <option value="legal_hold">إجراء قانوني</option>
                                </select>
                            </FormField>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">رفع صورة / ملف العقد</label>
                                <div
                                    onClick={() => fileRef.current?.click()}
                                    className={`w-full border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all ${contractFileName ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-[#D4AF37] bg-gray-50/50 dark:bg-gray-800/20'}`}
                                >
                                    {contractFileName ? (
                                        <>
                                            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-2xl">✅</div>
                                            <p className="text-sm font-black text-emerald-600">{contractFileName}</p>
                                            <p className="text-[10px] text-emerald-400 font-bold">تم رفع الملف · اضغط للتغيير</p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center text-2xl">📄</div>
                                            <p className="text-sm font-black text-gray-500">اسحب الملف هنا أو اضغط للاختيار</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">PDF · JPG · PNG · حتى 10 MB</p>
                                        </>
                                    )}
                                    <input ref={fileRef} type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFile} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Notes */}
                    {step === 4 && (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ملاحظات داخلية</label>
                                <textarea
                                    className={`${inputCls} min-h-[140px] resize-none`}
                                    placeholder="أضف أي ملاحظات خاصة بالمستأجر، تاريخ الدفع، سلوك الالتزام، إلخ..."
                                    value={form.notes}
                                    onChange={e => set('notes', e.target.value)}
                                />
                            </div>
                            {/* Summary */}
                            <div className="bg-[#001F3F]/5 dark:bg-white/5 rounded-3xl p-6 border border-dashed border-[#001F3F]/10 dark:border-white/10 space-y-3">
                                <p className="text-[10px] font-black text-[#001F3F] dark:text-gray-400 uppercase tracking-widest mb-4">ملخص البيانات</p>
                                {[
                                    { k: 'الاسم', v: form.full_name || '—' },
                                    { k: 'الهاتف', v: form.phone || '—' },
                                    { k: 'العقار / الوحدة', v: form.property && form.unit ? `${form.property} · ${form.unit}` : '—' },
                                    { k: 'الإيجار الشهري', v: form.rent_amount ? `${parseFloat(form.rent_amount).toLocaleString('ar-SA')} ر.س` : '—' },
                                    { k: 'مدة العقد', v: form.start_date && form.end_date ? `${form.start_date} ← ${form.end_date}` : '—' },
                                    { k: 'مكان العمل', v: form.workplace || '—' },
                                    { k: 'ملف العقد', v: contractFileName || 'لم يُرفع' },
                                ].map((row, i) => (
                                    <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{row.k}</span>
                                        <span className="text-sm font-black text-[#001F3F] dark:text-white">{row.v}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#0d1b2a]">
                    <button
                        onClick={() => step > 1 ? setStep(s => s - 1) : onClose()}
                        className="px-8 py-4 bg-gray-50 dark:bg-gray-800 text-gray-500 rounded-2xl font-black text-sm hover:bg-gray-100 transition-all"
                    >
                        {step > 1 ? 'السابق' : 'إلغاء'}
                    </button>
                    <div className="text-[10px] font-black text-gray-300 dark:text-gray-600 uppercase tracking-widest">خطوة {step} من {steps.length}</div>
                    {step < steps.length ? (
                        <button
                            onClick={() => setStep(s => s + 1)}
                            className="px-8 py-4 bg-[#001F3F] text-[#D4AF37] rounded-2xl font-black text-sm hover:bg-black transition-all shadow-[0_10px_30px_rgba(0,31,63,0.3)]"
                        >
                            التالي ←
                        </button>
                    ) : (
                        <button
                            onClick={handleSave}
                            className="px-10 py-4 bg-[#D4AF37] text-[#001F3F] rounded-2xl font-black text-sm hover:bg-[#B8962E] transition-all shadow-[0_10px_30px_rgba(212,175,55,0.4)] active:scale-95"
                        >
                            ✓ حفظ المستأجر
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// ─── Tenant Detail Modal ──────────────────────────────────────────────────────
const TenantDetailModal = ({ tenant, onClose }: { tenant: Tenant; onClose: () => void }) => (
    <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white dark:bg-[#0d1b2a] rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-800">
            <div className="bg-[#001F3F] p-8 flex items-center justify-between rounded-t-[2.5rem]">
                <div>
                    <h2 className="text-2xl font-black text-white">{tenant.full_name}</h2>
                    <p className="text-[#D4AF37]/60 text-[10px] font-black uppercase tracking-widest mt-1">{tenant.id} · {tenant.property} · {tenant.unit}</p>
                </div>
                <button onClick={onClose} className="w-10 h-10 rounded-2xl bg-white/10 text-white hover:bg-red-500/30 transition-all font-black text-lg flex items-center justify-center">✕</button>
            </div>
            <div className="p-8 space-y-6">
                {[
                    { title: 'البيانات الشخصية', fields: [
                        ['رقم الهوية', tenant.national_id], ['الجوال', tenant.phone],
                        ['البريد', tenant.email || '—'], ['العنوان', tenant.address],
                        ['جهة الطوارئ', tenant.emergency_contact || '—'], ['هاتف الطوارئ', tenant.emergency_phone || '—'],
                    ]},
                    { title: 'بيانات السكن', fields: [
                        ['العقار', tenant.property], ['الوحدة', tenant.unit],
                        ['قيمة الإيجار', `${tenant.rent_amount.toLocaleString('ar-SA')} ر.س / شهر`],
                        ['جهة العمل', tenant.workplace || '—'], ['هاتف العمل', tenant.work_phone || '—'],
                    ]},
                    { title: 'بيانات العقد', fields: [
                        ['بداية العقد', new Date(tenant.start_date).toLocaleDateString('ar-SA')],
                        ['نهاية العقد', new Date(tenant.end_date).toLocaleDateString('ar-SA')],
                        ['الحالة', ''], ['التصنيف', ''],
                    ]},
                ].map((section, si) => (
                    <div key={si}>
                        <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4">{section.title}</p>
                        <div className="grid grid-cols-2 gap-3">
                            {section.fields.map(([k, v], fi) => (
                                <div key={fi} className="bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl p-4">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{k}</p>
                                    {k === 'الحالة' ? <StatusBadge status={tenant.status} /> :
                                     k === 'التصنيف' ? <ClassBadge cls={tenant.classification} /> :
                                     <p className="text-sm font-black text-[#001F3F] dark:text-white">{v}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                {tenant.contract_file && (
                    <div className="flex items-center gap-4 p-5 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-900/20">
                        <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center text-lg">📄</div>
                        <div className="flex-1">
                            <p className="font-black text-sm text-emerald-700 dark:text-emerald-400">{tenant.contract_file}</p>
                            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">ملف العقد المرفق</p>
                        </div>
                        <button className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black hover:bg-emerald-600 transition-all">عرض</button>
                    </div>
                )}
                {tenant.notes && (
                    <div className="bg-amber-50/50 dark:bg-amber-900/5 rounded-2xl p-5 border border-amber-100 dark:border-amber-900/20">
                        <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2">ملاحظات</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-bold">{tenant.notes}</p>
                    </div>
                )}
            </div>
        </div>
    </div>
);

// ─── Main Tenants Page ────────────────────────────────────────────────────────
const TenantsPage = () => {
    const [tenants, setTenants] = useState<Tenant[]>(MOCK_TENANTS);
    const [showAdd, setShowAdd] = useState(false);
    const [viewTenant, setViewTenant] = useState<Tenant | null>(null);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const filtered = tenants.filter(t => {
        const matchSearch = t.full_name.includes(search) || t.national_id.includes(search) || t.phone.includes(search) || t.unit.includes(search);
        const matchStatus = filterStatus === 'all' || t.status === filterStatus;
        return matchSearch && matchStatus;
    });

    const handleSave = (t: Tenant) => {
        setTenants(prev => [t, ...prev]);
        setShowAdd(false);
    };

    return (
        <div className="p-6 space-y-6 font-['Tajawal'] max-w-[1600px] mx-auto" dir="rtl">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2 border-gray-50 dark:border-gray-800/50">
                <div>
                    <h1 className="text-4xl font-black text-[#001F3F] dark:text-white tracking-tighter">سجل المستأجرين</h1>
                    <p className="text-gray-400 font-bold mt-1">{tenants.length} مستأجر مسجل · {tenants.filter(t => t.status === 'active').length} نشط</p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-3 bg-[#001F3F] text-[#D4AF37] px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-[0_15px_40px_rgba(0,31,63,0.3)] hover:bg-black transition-all active:scale-95"
                >
                    <span className="text-xl">+</span> إضافة مستأجر جديد
                </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'إجمالي المستأجرين', value: tenants.length, color: 'text-[#001F3F] dark:text-white' },
                    { label: 'نشطون', value: tenants.filter(t => t.status === 'active').length, color: 'text-emerald-500' },
                    { label: 'مخاطر عالية', value: tenants.filter(t => t.classification === 'high').length, color: 'text-red-500' },
                    { label: 'إجراء قانوني', value: tenants.filter(t => t.status === 'legal_hold').length, color: 'text-orange-500' },
                ].map((s, i) => (
                    <div key={i} className="bg-white dark:bg-[#0e1726] p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{s.label}</p>
                        <h3 className={`text-4xl font-black tracking-tighter ${s.color}`}>{s.value}</h3>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-64 relative">
                    <input
                        className="w-full bg-white dark:bg-[#0e1726] border-2 border-gray-100 dark:border-gray-800 focus:border-[#D4AF37] rounded-2xl px-5 py-4 pr-12 text-sm font-bold text-[#001F3F] dark:text-white outline-none transition-all"
                        placeholder="بحث بالاسم أو الهوية أو الجوال..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <span className="absolute top-1/2 -translate-y-1/2 right-4 text-gray-300">🔍</span>
                </div>
                <select
                    className="bg-white dark:bg-[#0e1726] border-2 border-gray-100 dark:border-gray-800 focus:border-[#D4AF37] rounded-2xl px-5 py-4 text-sm font-black text-[#001F3F] dark:text-white outline-none transition-all cursor-pointer"
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                >
                    <option value="all">جميع الحالات</option>
                    <option value="active">نشط</option>
                    <option value="inactive">غير نشط</option>
                    <option value="legal_hold">إجراء قانوني</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-[#0e1726] rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50 dark:bg-gray-800/30">
                            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                {['المستأجر', 'رقم الهوية', 'الجوال', 'العقار / الوحدة', 'مكان العمل', 'الإيجار', 'التصنيف', 'الحالة', 'إجراءات'].map((h, i) => (
                                    <th key={i} className="px-6 py-4 text-right whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="px-6 py-16 text-center text-gray-400 font-bold">لا توجد نتائج مطابقة</td>
                                </tr>
                            ) : filtered.map((t, i) => (
                                <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-[#001F3F] rounded-2xl flex items-center justify-center text-[#D4AF37] font-black text-sm">
                                                {t.full_name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-black text-sm text-[#001F3F] dark:text-white">{t.full_name}</p>
                                                <p className="text-[10px] text-gray-400 font-bold">{t.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-600 dark:text-gray-400">{t.national_id}</td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-600 dark:text-gray-400 font-mono">{t.phone}</td>
                                    <td className="px-6 py-5">
                                        <p className="text-sm font-black text-[#001F3F] dark:text-white">{t.property}</p>
                                        <p className="text-[10px] text-[#D4AF37] font-black">{t.unit}</p>
                                    </td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-500 dark:text-gray-400">{t.workplace || '—'}</td>
                                    <td className="px-6 py-5 font-black text-sm text-[#001F3F] dark:text-white whitespace-nowrap">{t.rent_amount.toLocaleString('ar-SA')} ر.س</td>
                                    <td className="px-6 py-5"><ClassBadge cls={t.classification} /></td>
                                    <td className="px-6 py-5"><StatusBadge status={t.status} /></td>
                                    <td className="px-6 py-5">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setViewTenant(t)}
                                                className="px-4 py-2 bg-[#001F3F]/5 dark:bg-white/5 text-[#001F3F] dark:text-white rounded-xl text-[10px] font-black hover:bg-[#D4AF37] hover:text-[#001F3F] transition-all"
                                            >عرض</button>
                                            <button className="px-4 py-2 bg-red-50 text-red-400 rounded-xl text-[10px] font-black hover:bg-red-500 hover:text-white transition-all">حذف</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showAdd && <AddTenantModal onClose={() => setShowAdd(false)} onSave={handleSave} />}
            {viewTenant && <TenantDetailModal tenant={viewTenant} onClose={() => setViewTenant(null)} />}
        </div>
    );
};

export default TenantsPage;
