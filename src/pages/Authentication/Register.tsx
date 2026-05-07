import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../../lib/supabaseClient';

const Register = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('owner');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: role,
                }
            }
        });

        if (error) {
            alert(error.message);
        } else {
            alert('تم إنشاء الحساب بنجاح! يرجى تفعيل البريد الإلكتروني.');
            navigate('/auth/login');
        }
        setLoading(false);
    };

    return (
        <div className="flex min-h-screen font-['Tajawal'] rtl bg-[#060818]">
            {/* Left Side: Branding */}
            <div className="hidden lg:flex w-1/2 bg-[#001F3F] relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#D4AF37] via-transparent to-transparent"></div>
                <div className="relative z-10 max-w-lg text-center">
                    <div className="mb-8 inline-flex items-center justify-center w-24 h-24 bg-[#D4AF37]/10 rounded-3xl border border-[#D4AF37]/20 backdrop-blur-xl">
                        <span className="text-[#D4AF37] text-5xl font-black">O</span>
                    </div>
                    <h2 className="text-5xl font-black text-white mb-4">انضم إلى أصولي</h2>
                    <p className="text-[#D4AF37] font-bold text-xl tracking-widest uppercase">Ossoolli Enterprise OS</p>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white dark:bg-[#060818]">
                <div className="max-w-md w-full">
                    <div className="mb-10 text-right">
                        <h1 className="text-4xl font-black text-[#001F3F] dark:text-white mb-2">إنشاء حساب جديد</h1>
                        <p className="text-gray-400 font-bold">ابدأ رحلتك في الإدارة المؤسسية المتطورة</p>
                    </div>

                    <form className="space-y-6" onSubmit={handleRegister}>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-gray-500 block text-right">الاسم الكامل</label>
                            <input 
                                type="text"
                                required
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-[#0e1726] border-2 border-transparent focus:border-[#D4AF37] rounded-2xl px-6 py-4 outline-none transition-all font-bold"
                                placeholder="أدخل اسمك الكامل"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-gray-500 block text-right">البريد الإلكتروني</label>
                            <input 
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-[#0e1726] border-2 border-transparent focus:border-[#D4AF37] rounded-2xl px-6 py-4 outline-none transition-all font-bold text-left"
                                placeholder="name@company.com"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-gray-500 block text-right">كلمة المرور</label>
                            <input 
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-[#0e1726] border-2 border-transparent focus:border-[#D4AF37] rounded-2xl px-6 py-4 outline-none transition-all font-bold text-left"
                                placeholder="••••••••"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-3 p-1 bg-gray-50 dark:bg-[#0e1726] rounded-2xl">
                            {['owner', 'employee', 'tenant'].map((r) => (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() => setRole(r)}
                                    className={`py-3 rounded-xl text-xs font-black uppercase transition-all ${role === r ? 'bg-white dark:bg-gray-800 text-[#001F3F] shadow-lg' : 'text-gray-400'}`}
                                >
                                    {r === 'owner' ? 'مالك' : r === 'employee' ? 'موظف' : 'مستأجر'}
                                </button>
                            ))}
                        </div>

                        <div className="p-4 bg-blue-500/5 rounded-2xl border border-blue-500/10 flex items-start gap-3">
                            <span className="text-xl">🛡️</span>
                            <p className="text-[10px] text-gray-400 font-bold leading-relaxed">
                                يتم تشفير جميع البيانات وفق معايير AES-256 المتوافقة مع متطلبات الهيئة السعودية للبيانات والذكاء الاصطناعي (SDAIA).
                            </p>
                        </div>

                        <button 
                            disabled={loading}
                            className="w-full py-5 bg-[#001F3F] hover:bg-black text-[#D4AF37] rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 disabled:opacity-50"
                        >
                            {loading ? 'جاري المعالجة...' : 'تأكيد التسجيل السيادي'}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-xs font-bold text-gray-400">
                        لديك حساب بالفعل؟ <Link to="/auth/login" className="text-[#D4AF37] font-black hover:underline">سجل دخولك هنا</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
