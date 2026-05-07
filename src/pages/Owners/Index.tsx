import React, { useState, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Unit {
    unit_number: string;
    type: 'apartment' | 'villa' | 'studio' | 'office' | 'shop';
    floor: number;
    monthly_rent: number;
    status: 'vacant' | 'occupied' | 'maintenance';
}

interface Owner {
    id: string;
    full_name: string;
    national_id: string;
    phone: string;
    email: string;
    bank_account: string;
    bank_name: string;
    property_name: string;
    property_type: 'residential' | 'commercial' | 'mixed';
    city: string;
    district: string;
    address: string;
    deed_number: string;
    total_units: number;
    units: Unit[];
    commission_rate: number;
    contract_file: string | null;
    deed_file: string | null;
    notes: string;
    status: 'active' | 'inactive';
    created_at: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_OWNERS: Owner[] = [
    {
        id: 'OWN-001', full_name: 'عبدالرحمن الحربي', national_id: '1023456789',
        phone: '0501234567', email: 'ab.harbi@email.com', bank_account: 'SA1234567890123456789012',
        bank_name: 'بنك الراجحي', property_name: 'أبراج الشموخ A', property_type: 'residential',
        city: 'الرياض', district: 'حي العليا', address: 'شارع الأمير محمد بن عبدالعزيز، رقم 45',
        deed_number: 'DEED-2024-0091', total_units: 12,
        units: [
            { unit_number: 'A-101', type: 'apartment', floor: 1, monthly_rent: 6500, status: 'occupied' },
            { unit_number: 'A-201', type: 'apartment', floor: 2, monthly_rent: 7000, status: 'occupied' },
            { unit_number: 'PH-402', type: 'apartment', floor: 4, monthly_rent: 8500, status: 'occupied' },
            { unit_number: 'B-105', type: 'studio', floor: 1, monthly_rent: 4200, status: 'vacant' },
        ],
        commission_rate: 8, contract_file: 'عقد_الحربي.pdf', deed_file: 'صك_الشموخ.pdf',
        notes: 'مالك أصيل، تحويل إيجار كل أول شهر', status: 'active', created_at: '2024-01-15',
    },
    {
        id: 'OWN-002', full_name: 'نورة القحطاني', national_id: '2056789012',
        phone: '0557654321', email: 'noura@email.com', bank_account: 'SA9876543210987654321098',
        bank_name: 'البنك الأهلي', property_name: 'رويال ريزيدنس', property_type: 'mixed',
        city: 'جدة', district: 'حي الزهراء', address: 'شارع التحلية، برج الياسمين',
        deed_number: 'DEED-2023-0048', total_units: 6,
        units: [
            { unit_number: 'G-001', type: 'shop', floor: 0, monthly_rent: 12000, status: 'occupied' },
            { unit_number: '101', type: 'apartment', floor: 1, monthly_rent: 5500, status: 'vacant' },
        ],
        commission_rate: 10, contract_file: null, deed_file: null,
        notes: '', status: 'active', created_at: '2024-03-01',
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

const UNIT_TYPES: Record<string, string> = { apartment: 'شقة', villa: 'فيلا', studio: 'استوديو', office: 'مكتب', shop: 'محل تجاري' };
const UNIT_STATUS: Record<string, string> = { vacant: 'شاغرة', occupied: 'مؤجرة', maintenance: 'صيانة' };
const UNIT_STATUS_COLOR: Record<string, string> = { vacant: 'bg-amber-50 text-amber-600', occupied: 'bg-emerald-50 text-emerald-600', maintenance: 'bg-red-50 text-red-500' };

// ─── Add Owner Modal ──────────────────────────────────────────────────────────
const AddOwnerModal = ({ onClose, onSave }: { onClose: () => void; onSave: (o: Owner) => void }) => {
    const contractRef = useRef<HTMLInputElement>(null);
    const deedRef = useRef<HTMLInputElement>(null);
    const [contractFileName, setContractFileName] = useState<string | null>(null);
    const [deedFileName, setDeedFileName] = useState<string | null>(null);
    const [step, setStep] = useState(1);
    const [units, setUnits] = useState<Unit[]>([]);
    const [newUnit, setNewUnit] = useState<Unit>({ unit_number: '', type: 'apartment', floor: 0, monthly_rent: 0, status: 'vacant' });

    const [form, setForm] = useState({
        full_name: '', national_id: '', phone: '', email: '',
        bank_account: '', bank_name: '',
        property_name: '', property_type: 'residential', city: '', district: '', address: '',
        deed_number: '', commission_rate: '8', notes: '', status: 'active',
    });
    const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

    const addUnit = () => {
        if (!newUnit.unit_number) return;
        setUnits(u => [...u, { ...newUnit }]);
        setNewUnit({ unit_number: '', type: 'apartment', floor: 0, monthly_rent: 0, status: 'vacant' });
    };
    const removeUnit = (i: number) => setUnits(u => u.filter((_, idx) => idx !== i));

    const handleSave = () => {
        const owner: Owner = {
            id: `OWN-${Date.now().toString(36).toUpperCase()}`,
            ...form,
            property_type: form.property_type as Owner['property_type'],
            status: form.status as Owner['status'],
            commission_rate: parseFloat(form.commission_rate) || 8,
            total_units: units.length,
            units,
            contract_file: contractFileName,
            deed_file: deedFileName,
            created_at: new Date().toISOString().split('T')[0],
        };
        onSave(owner);
    };

    const steps = ['بيانات المالك', 'الحساب البنكي', 'بيانات العقار', 'الوحدات', 'المستندات'];

    const FileUploadBtn = ({ label, fileName, onFileChange, fileRef }: { label: string; fileName: string | null; onFileChange: (f: string) => void; fileRef: React.RefObject<HTMLInputElement> }) => (
        <div
            onClick={() => fileRef.current?.click()}
            className={`w-full border-2 border-dashed rounded-2xl p-6 flex items-center gap-4 cursor-pointer transition-all ${fileName ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-[#D4AF37] bg-gray-50/50 dark:bg-gray-800/20'}`}
        >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${fileName ? 'bg-emerald-100 dark:bg-emerald-900/20' : 'bg-gray-100 dark:bg-gray-700'}`}>
                {fileName ? '✅' : '📎'}
            </div>
            <div>
                <p className={`text-sm font-black ${fileName ? 'text-emerald-600' : 'text-gray-500'}`}>{fileName || label}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">{fileName ? 'اضغط للتغيير' : 'PDF · JPG · PNG · حتى 10 MB'}</p>
            </div>
            <input
                ref={fileRef}
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={e => { const f = e.target.files?.[0]; if (f) onFileChange(f.name); }}
            />
        </div>
    );

    return (
        <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
            <div className="bg-white dark:bg-[#0d1b2a] rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100 dark:border-gray-800">

                {/* Header */}
                <div className="bg-[#001F3F] p-8 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tighter">إضافة مالك عقار</h2>
                        <p className="text-[#D4AF37]/60 text-[10px] font-black uppercase tracking-widest mt-1">نظام أصولي · سجل الملاك</p>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-2xl bg-white/10 text-white hover:bg-red-500/30 transition-all font-black text-lg flex items-center justify-center">✕</button>
                </div>

                {/* Steps */}
                <div className="px-8 pt-6 shrink-0">
                    <div className="flex items-center gap-1.5">
                        {steps.map((s, i) => (
                            <React.Fragment key={i}>
                                <button onClick={() => setStep(i + 1)} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${step === i + 1 ? 'bg-[#001F3F] text-[#D4AF37]' : step > i + 1 ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 dark:bg-gray-800 text-gray-400'}`}>
                                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] ${step === i + 1 ? 'bg-[#D4AF37] text-[#001F3F]' : step > i + 1 ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>{step > i + 1 ? '✓' : i + 1}</span>
                                    <span className="hidden sm:inline">{s}</span>
                                </button>
                                {i < steps.length - 1 && <div className={`flex-1 h-0.5 rounded ${step > i + 1 ? 'bg-emerald-300' : 'bg-gray-100 dark:bg-gray-800'}`} />}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-8 space-y-5">

                    {/* Step 1: Owner Personal Data */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="الاسم الكامل" required>
                                <input className={inputCls} placeholder="الاسم الثلاثي كاملاً" value={form.full_name} onChange={e => set('full_name', e.target.value)} />
                            </FormField>
                            <FormField label="رقم الهوية الوطنية" required>
                                <input className={inputCls} placeholder="10 أرقام" maxLength={10} value={form.national_id} onChange={e => set('national_id', e.target.value)} />
                            </FormField>
                            <FormField label="رقم الجوال" required>
                                <input className={inputCls} placeholder="05XXXXXXXX" value={form.phone} onChange={e => set('phone', e.target.value)} />
                            </FormField>
                            <FormField label="البريد الإلكتروني">
                                <input className={inputCls} type="email" placeholder="owner@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
                            </FormField>
                            <FormField label="نسبة عمولة أصولي (%)">
                                <input className={inputCls} type="number" min={0} max={100} placeholder="8" value={form.commission_rate} onChange={e => set('commission_rate', e.target.value)} />
                            </FormField>
                            <FormField label="الحالة">
                                <select className={selectCls} value={form.status} onChange={e => set('status', e.target.value)}>
                                    <option value="active">نشط</option>
                                    <option value="inactive">غير نشط</option>
                                </select>
                            </FormField>
                        </div>
                    )}

                    {/* Step 2: Banking */}
                    {step === 2 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="اسم البنك" required>
                                <select className={selectCls} value={form.bank_name} onChange={e => set('bank_name', e.target.value)}>
                                    <option value="">— اختر البنك —</option>
                                    <option>بنك الراجحي</option>
                                    <option>البنك الأهلي السعودي</option>
                                    <option>بنك الرياض</option>
                                    <option>البنك العربي الوطني</option>
                                    <option>بنك البلاد</option>
                                    <option>بنك الإنماء</option>
                                    <option>بنك الجزيرة</option>
                                    <option>بنك سامبا</option>
                                    <option>بنك ساب</option>
                                </select>
                            </FormField>
                            <FormField label="رقم الحساب / IBAN" required>
                                <input className={inputCls} placeholder="SA XXXX XXXX XXXX XXXX XXXX" value={form.bank_account} onChange={e => set('bank_account', e.target.value)} />
                            </FormField>
                            <div className="sm:col-span-2 bg-[#001F3F]/5 dark:bg-white/5 rounded-2xl p-5 border border-dashed border-[#001F3F]/10">
                                <p className="text-[10px] font-black text-[#001F3F] dark:text-gray-400 uppercase tracking-widest mb-1">تنبيه</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">سيُستخدَم هذا الحساب البنكي لتحويل صافي الإيجار بعد خصم عمولة أصولي تلقائياً في كل دورة تحصيل.</p>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Property Data */}
                    {step === 3 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField label="اسم العقار" required>
                                <input className={inputCls} placeholder="مثال: برج الشموخ A" value={form.property_name} onChange={e => set('property_name', e.target.value)} />
                            </FormField>
                            <FormField label="نوع العقار" required>
                                <select className={selectCls} value={form.property_type} onChange={e => set('property_type', e.target.value)}>
                                    <option value="residential">سكني</option>
                                    <option value="commercial">تجاري</option>
                                    <option value="mixed">مختلط</option>
                                </select>
                            </FormField>
                            <FormField label="المدينة" required>
                                <select className={selectCls} value={form.city} onChange={e => set('city', e.target.value)}>
                                    <option value="">— اختر المدينة —</option>
                                    <option>الرياض</option>
                                    <option>جدة</option>
                                    <option>الدمام</option>
                                    <option>مكة المكرمة</option>
                                    <option>المدينة المنورة</option>
                                    <option>الخبر</option>
                                    <option>تبوك</option>
                                    <option>أبها</option>
                                </select>
                            </FormField>
                            <FormField label="الحي">
                                <input className={inputCls} placeholder="مثال: حي العليا" value={form.district} onChange={e => set('district', e.target.value)} />
                            </FormField>
                            <FormField label="العنوان التفصيلي" required col={2}>
                                <input className={inputCls} placeholder="الشارع، رقم المبنى، الرمز البريدي" value={form.address} onChange={e => set('address', e.target.value)} />
                            </FormField>
                            <FormField label="رقم الصك العقاري">
                                <input className={inputCls} placeholder="DEED-YYYY-XXXX" value={form.deed_number} onChange={e => set('deed_number', e.target.value)} />
                            </FormField>
                        </div>
                    )}

                    {/* Step 4: Units */}
                    {step === 4 && (
                        <div className="space-y-6">
                            {/* Add Unit Form */}
                            <div className="bg-gray-50/50 dark:bg-gray-800/20 rounded-3xl p-6 border border-gray-100 dark:border-gray-700">
                                <p className="text-[10px] font-black text-[#001F3F] dark:text-gray-400 uppercase tracking-widest mb-4">إضافة وحدة</p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                                    <FormField label="رقم الوحدة" required>
                                        <input className={inputCls} placeholder="A-101" value={newUnit.unit_number} onChange={e => setNewUnit(u => ({ ...u, unit_number: e.target.value }))} />
                                    </FormField>
                                    <FormField label="النوع">
                                        <select className={selectCls} value={newUnit.type} onChange={e => setNewUnit(u => ({ ...u, type: e.target.value as Unit['type'] }))}>
                                            {Object.entries(UNIT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                        </select>
                                    </FormField>
                                    <FormField label="الطابق">
                                        <input className={inputCls} type="number" min={0} placeholder="0" value={newUnit.floor || ''} onChange={e => setNewUnit(u => ({ ...u, floor: parseInt(e.target.value) || 0 }))} />
                                    </FormField>
                                    <FormField label="الإيجار الشهري (ر.س)">
                                        <input className={inputCls} type="number" min={0} placeholder="0" value={newUnit.monthly_rent || ''} onChange={e => setNewUnit(u => ({ ...u, monthly_rent: parseFloat(e.target.value) || 0 }))} />
                                    </FormField>
                                    <FormField label="الحالة">
                                        <select className={selectCls} value={newUnit.status} onChange={e => setNewUnit(u => ({ ...u, status: e.target.value as Unit['status'] }))}>
                                            <option value="vacant">شاغرة</option>
                                            <option value="occupied">مؤجرة</option>
                                            <option value="maintenance">صيانة</option>
                                        </select>
                                    </FormField>
                                    <div className="flex items-end">
                                        <button
                                            onClick={addUnit}
                                            className="w-full bg-[#001F3F] text-[#D4AF37] py-4 rounded-2xl font-black text-sm hover:bg-black transition-all shadow-md"
                                        >
                                            + إضافة
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Units List */}
                            {units.length === 0 ? (
                                <div className="text-center py-10 text-gray-400 font-bold">
                                    <p className="text-4xl mb-3">🏢</p>
                                    <p>لم تُضَف وحدات بعد</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{units.length} وحدة مضافة</p>
                                    {units.map((u, i) => (
                                        <div key={i} className="flex items-center justify-between p-5 bg-white dark:bg-[#1a2335] rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-[#001F3F] rounded-xl flex items-center justify-center text-[#D4AF37] font-black text-xs">
                                                    {i + 1}
                                                </div>
                                                <div>
                                                    <p className="font-black text-sm text-[#001F3F] dark:text-white">{u.unit_number} — {UNIT_TYPES[u.type]}</p>
                                                    <p className="text-[10px] font-black text-gray-400 mt-0.5">طابق {u.floor} · {u.monthly_rent.toLocaleString('ar-SA')} ر.س / شهر</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`px-3 py-1 rounded-xl text-[10px] font-black ${UNIT_STATUS_COLOR[u.status]}`}>{UNIT_STATUS[u.status]}</span>
                                                <button onClick={() => removeUnit(i)} className="w-8 h-8 rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all font-black text-xs">✕</button>
                                            </div>
                                        </div>
                                    ))}
                                    {/* Total */}
                                    <div className="flex items-center justify-between p-4 bg-[#001F3F]/5 dark:bg-white/5 rounded-2xl border border-dashed border-[#001F3F]/10">
                                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">إجمالي الإيجار الشهري</span>
                                        <span className="font-black text-lg text-[#001F3F] dark:text-[#D4AF37]">{units.reduce((s, u) => s + u.monthly_rent, 0).toLocaleString('ar-SA')} ر.س</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 5: Documents & Notes */}
                    {step === 5 && (
                        <div className="space-y-6">
                            <div>
                                <p className="text-[10px] font-black text-[#001F3F] dark:text-gray-400 uppercase tracking-widest mb-3">عقد الإدارة</p>
                                <FileUploadBtn
                                    label="رفع عقد الإدارة مع أصولي"
                                    fileName={contractFileName}
                                    onFileChange={setContractFileName}
                                    fileRef={contractRef as React.RefObject<HTMLInputElement>}
                                />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-[#001F3F] dark:text-gray-400 uppercase tracking-widest mb-3">صك العقار</p>
                                <FileUploadBtn
                                    label="رفع صورة الصك العقاري"
                                    fileName={deedFileName}
                                    onFileChange={setDeedFileName}
                                    fileRef={deedRef as React.RefObject<HTMLInputElement>}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ملاحظات داخلية</label>
                                <textarea className={`${inputCls} min-h-[120px] resize-none`} placeholder="أضف أي ملاحظات خاصة بالمالك..." value={form.notes} onChange={e => set('notes', e.target.value)} />
                            </div>
                            {/* Summary */}
                            <div className="bg-[#001F3F]/5 dark:bg-white/5 rounded-3xl p-6 border border-dashed border-[#001F3F]/10 space-y-2">
                                <p className="text-[10px] font-black text-[#001F3F] dark:text-gray-400 uppercase tracking-widest mb-3">ملخص</p>
                                {[
                                    { k: 'المالك', v: form.full_name || '—' },
                                    { k: 'العقار', v: form.property_name || '—' },
                                    { k: 'الموقع', v: form.city && form.district ? `${form.city} · ${form.district}` : form.city || '—' },
                                    { k: 'عدد الوحدات', v: `${units.length} وحدة` },
                                    { k: 'إجمالي الإيجار الشهري', v: `${units.reduce((s, u) => s + u.monthly_rent, 0).toLocaleString('ar-SA')} ر.س` },
                                    { k: 'البنك', v: form.bank_name || '—' },
                                    { k: 'نسبة العمولة', v: `${form.commission_rate}%` },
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
                    <button onClick={() => step > 1 ? setStep(s => s - 1) : onClose()} className="px-8 py-4 bg-gray-50 dark:bg-gray-800 text-gray-500 rounded-2xl font-black text-sm hover:bg-gray-100 transition-all">
                        {step > 1 ? 'السابق' : 'إلغاء'}
                    </button>
                    <div className="text-[10px] font-black text-gray-300 dark:text-gray-600 uppercase tracking-widest">خطوة {step} من {steps.length}</div>
                    {step < steps.length ? (
                        <button onClick={() => setStep(s => s + 1)} className="px-8 py-4 bg-[#001F3F] text-[#D4AF37] rounded-2xl font-black text-sm hover:bg-black transition-all shadow-[0_10px_30px_rgba(0,31,63,0.3)]">
                            التالي ←
                        </button>
                    ) : (
                        <button onClick={handleSave} className="px-10 py-4 bg-[#D4AF37] text-[#001F3F] rounded-2xl font-black text-sm hover:bg-[#B8962E] transition-all shadow-[0_10px_30px_rgba(212,175,55,0.4)] active:scale-95">
                            ✓ حفظ المالك
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// ─── Owner Detail Modal ───────────────────────────────────────────────────────
const OwnerDetailModal = ({ owner, onClose }: { owner: Owner; onClose: () => void }) => (
    <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white dark:bg-[#0d1b2a] rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-800">
            <div className="bg-[#001F3F] p-8 flex items-center justify-between rounded-t-[2.5rem]">
                <div>
                    <h2 className="text-2xl font-black text-white">{owner.full_name}</h2>
                    <p className="text-[#D4AF37]/60 text-[10px] font-black uppercase tracking-widest mt-1">{owner.id} · {owner.property_name} · {owner.city}</p>
                </div>
                <button onClick={onClose} className="w-10 h-10 rounded-2xl bg-white/10 text-white hover:bg-red-500/30 transition-all font-black text-lg flex items-center justify-center">✕</button>
            </div>
            <div className="p-8 space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'إجمالي الوحدات', value: owner.total_units },
                        { label: 'مؤجرة', value: owner.units.filter(u => u.status === 'occupied').length, color: 'text-emerald-500' },
                        { label: 'نسبة العمولة', value: `${owner.commission_rate}%`, color: 'text-[#D4AF37]' },
                    ].map((s, i) => (
                        <div key={i} className="bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl p-4 text-center">
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{s.label}</p>
                            <p className={`text-2xl font-black mt-1 ${s.color || 'text-[#001F3F] dark:text-white'}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Owner Info */}
                <div>
                    <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4">بيانات المالك</p>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            ['الهاتف', owner.phone], ['البريد', owner.email || '—'],
                            ['البنك', owner.bank_name], ['الحساب', owner.bank_account ? `****${owner.bank_account.slice(-4)}` : '—'],
                        ].map(([k, v], i) => (
                            <div key={i} className="bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl p-4">
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{k}</p>
                                <p className="text-sm font-black text-[#001F3F] dark:text-white">{v}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Property */}
                <div>
                    <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4">بيانات العقار</p>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            ['العقار', owner.property_name], ['المدينة', `${owner.city} · ${owner.district}`],
                            ['العنوان', owner.address], ['رقم الصك', owner.deed_number || '—'],
                        ].map(([k, v], i) => (
                            <div key={i} className={`bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl p-4 ${i >= 2 ? 'col-span-2' : ''}`}>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{k}</p>
                                <p className="text-sm font-black text-[#001F3F] dark:text-white">{v}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Units */}
                {owner.units.length > 0 && (
                    <div>
                        <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4">الوحدات ({owner.units.length})</p>
                        <div className="space-y-2">
                            {owner.units.map((u, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl">
                                    <div>
                                        <p className="font-black text-sm text-[#001F3F] dark:text-white">{u.unit_number} — {UNIT_TYPES[u.type]}</p>
                                        <p className="text-[10px] text-gray-400 font-bold">طابق {u.floor} · {u.monthly_rent.toLocaleString('ar-SA')} ر.س</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-xl text-[10px] font-black ${UNIT_STATUS_COLOR[u.status]}`}>{UNIT_STATUS[u.status]}</span>
                                </div>
                            ))}
                            <div className="flex justify-between items-center p-3 bg-[#001F3F]/5 dark:bg-white/5 rounded-xl">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">الإجمالي الشهري</span>
                                <span className="font-black text-[#D4AF37]">{owner.units.reduce((s, u) => s + u.monthly_rent, 0).toLocaleString('ar-SA')} ر.س</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Files */}
                <div className="space-y-3">
                    {owner.contract_file && (
                        <div className="flex items-center gap-4 p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100">
                            <span className="text-xl">📄</span>
                            <div className="flex-1">
                                <p className="font-black text-sm text-emerald-700">{owner.contract_file}</p>
                                <p className="text-[10px] text-emerald-400 font-bold">عقد الإدارة</p>
                            </div>
                            <button className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black">عرض</button>
                        </div>
                    )}
                    {owner.deed_file && (
                        <div className="flex items-center gap-4 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100">
                            <span className="text-xl">🏛️</span>
                            <div className="flex-1">
                                <p className="font-black text-sm text-blue-700">{owner.deed_file}</p>
                                <p className="text-[10px] text-blue-400 font-bold">صك العقار</p>
                            </div>
                            <button className="px-4 py-2 bg-blue-500 text-white rounded-xl text-[10px] font-black">عرض</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
);

// ─── Main Owners Page ─────────────────────────────────────────────────────────
const OwnersPage = () => {
    const [owners, setOwners] = useState<Owner[]>(MOCK_OWNERS);
    const [showAdd, setShowAdd] = useState(false);
    const [viewOwner, setViewOwner] = useState<Owner | null>(null);
    const [search, setSearch] = useState('');

    const filtered = owners.filter(o =>
        o.full_name.includes(search) || o.national_id.includes(search) ||
        o.phone.includes(search) || o.property_name.includes(search)
    );

    const handleSave = (o: Owner) => {
        setOwners(prev => [o, ...prev]);
        setShowAdd(false);
    };

    const totalRevenue = owners.flatMap(o => o.units).reduce((s, u) => s + u.monthly_rent, 0);

    return (
        <div className="p-6 space-y-6 font-['Tajawal'] max-w-[1600px] mx-auto" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2 border-gray-50 dark:border-gray-800/50">
                <div>
                    <h1 className="text-4xl font-black text-[#001F3F] dark:text-white tracking-tighter">سجل الملاك</h1>
                    <p className="text-gray-400 font-bold mt-1">{owners.length} مالك مسجل · {owners.reduce((s, o) => s + o.total_units, 0)} وحدة عقارية</p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-3 bg-[#001F3F] text-[#D4AF37] px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-[0_15px_40px_rgba(0,31,63,0.3)] hover:bg-black transition-all active:scale-95"
                >
                    <span className="text-xl">+</span> إضافة مالك جديد
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'إجمالي الملاك', value: owners.length, color: 'text-[#001F3F] dark:text-white' },
                    { label: 'إجمالي الوحدات', value: owners.reduce((s, o) => s + o.total_units, 0), color: 'text-[#001F3F] dark:text-white' },
                    { label: 'وحدات مؤجرة', value: owners.flatMap(o => o.units).filter(u => u.status === 'occupied').length, color: 'text-emerald-500' },
                    { label: 'إجمالي الإيجار الشهري', value: `${totalRevenue.toLocaleString('ar-SA')} ر.س`, color: 'text-[#D4AF37]' },
                ].map((s, i) => (
                    <div key={i} className="bg-white dark:bg-[#0e1726] p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{s.label}</p>
                        <h3 className={`text-3xl font-black tracking-tighter ${s.color}`}>{s.value}</h3>
                    </div>
                ))}
            </div>

            {/* Search */}
            <div className="relative max-w-lg">
                <input
                    className="w-full bg-white dark:bg-[#0e1726] border-2 border-gray-100 dark:border-gray-800 focus:border-[#D4AF37] rounded-2xl px-5 py-4 pr-12 text-sm font-bold text-[#001F3F] dark:text-white outline-none transition-all"
                    placeholder="بحث بالاسم أو الهوية أو الجوال أو اسم العقار..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <span className="absolute top-1/2 -translate-y-1/2 right-4 text-gray-300">🔍</span>
            </div>

            {/* Owners Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((o, i) => {
                    const occupied = o.units.filter(u => u.status === 'occupied').length;
                    const occupancyPct = o.total_units ? Math.round((occupied / o.total_units) * 100) : 0;
                    const monthlyTotal = o.units.reduce((s, u) => s + u.monthly_rent, 0);
                    return (
                        <div key={i} className="bg-white dark:bg-[#0e1726] rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all group cursor-pointer overflow-hidden"
                            onClick={() => setViewOwner(o)}>
                            {/* Card Header */}
                            <div className="bg-[#001F3F] p-6 text-white">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 bg-[#D4AF37] rounded-2xl flex items-center justify-center font-black text-[#001F3F] text-lg">
                                        {o.full_name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-black text-base leading-tight">{o.full_name}</p>
                                        <p className="text-[10px] text-[#D4AF37]/70 font-bold uppercase tracking-widest">{o.id}</p>
                                    </div>
                                </div>
                                <p className="text-white/60 text-xs font-bold">{o.property_name} · {o.city}</p>
                            </div>
                            {/* Card Body */}
                            <div className="p-6 space-y-4">
                                <div className="grid grid-cols-3 gap-3 text-center">
                                    {[
                                        { label: 'الوحدات', value: o.total_units },
                                        { label: 'مؤجرة', value: occupied },
                                        { label: 'نسبة الإشغال', value: `${occupancyPct}%` },
                                    ].map((stat, si) => (
                                        <div key={si} className="bg-gray-50/50 dark:bg-gray-800/20 rounded-xl p-3">
                                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                            <p className="font-black text-base text-[#001F3F] dark:text-white mt-1">{stat.value}</p>
                                        </div>
                                    ))}
                                </div>
                                {/* Occupancy Bar */}
                                <div className="space-y-1.5">
                                    <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full">
                                        <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8962E] h-full rounded-full transition-all" style={{ width: `${occupancyPct}%` }} />
                                    </div>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t border-gray-50 dark:border-gray-800">
                                    <div>
                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">الإيجار الشهري</p>
                                        <p className="font-black text-base text-[#D4AF37]">{monthlyTotal.toLocaleString('ar-SA')} ر.س</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {o.contract_file && <span title="عقد الإدارة" className="w-7 h-7 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">📄</span>}
                                        {o.deed_file && <span title="الصك" className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center text-sm">🏛️</span>}
                                        <span className={`px-3 py-1 rounded-xl text-[10px] font-black ${o.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                                            {o.status === 'active' ? 'نشط' : 'غير نشط'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {showAdd && <AddOwnerModal onClose={() => setShowAdd(false)} onSave={handleSave} />}
            {viewOwner && <OwnerDetailModal owner={viewOwner} onClose={() => setViewOwner(null)} />}
        </div>
    );
};

export default OwnersPage;
