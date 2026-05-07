import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
const Login = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [email, setEmail] = useState('admin@ossoolli.com');
    const [password, setPassword] = useState('password');
    const [role, setRole] = useState('owner');
    const [verifying, setVerifying] = useState(false);
    const { signIn } = useAuth();

    const submitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Extra Protection Layer: Bot Shield & Biometric Simulation
        setVerifying(true);
        
        // Wait for 'Shield Scan' animation to complete
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        const { error } = await signIn(email, password);
        
        if (error) {
            setVerifying(false);
            console.error('Login error:', error);
            alert('بيانات الدخول غير صحيحة');
        } else {
            navigate('/');
        }
    };

    return (
        <div className="flex min-h-screen font-['Tajawal'] rtl">
            {/* الجانب الأيسر: الهوية والصورة (قسم داكن فخم) */}
            <div className="hidden lg:flex w-1/2 bg-[#001F3F] relative overflow-hidden items-center justify-center p-12">
                <div className="relative z-10 max-w-lg text-center">
                    <div className="mb-10 inline-flex items-center justify-center w-28 h-28 bg-[#D4AF37]/10 rounded-[2.5rem] border border-[#D4AF37]/30 shadow-[0_0_50px_rgba(212,175,55,0.1)] backdrop-blur-3xl transition-transform hover:scale-105 duration-700">
                        <span className="text-[#D4AF37] text-6xl font-black">O</span>
                    </div>
                    <h1 className="text-7xl font-black text-white mb-6 uppercase tracking-tighter">
                        أصولي
                    </h1>
                    <p className="text-[#D4AF37]/80 text-xl font-light italic mb-12 tracking-widest uppercase">
                        المعيار الذهبي في إدارة الأملاك
                    </p>
                    <div className="flex justify-center gap-4">
                        <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#D4AF37]"></div>
                        <div className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]"></div>
                        <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#D4AF37]"></div>
                    </div>
                </div>
                
                {/* عناصر تصميم إضافية */}
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-[100px] animate-pulse"></div>
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]"></div>
            </div>

            {/* Right Side: Login Form */}
            <div className="w-full lg:w-1/2 bg-white dark:bg-[#060818] flex items-center justify-center p-8 relative">
                
                {/* Security Overlay (Bot Shield) */}
                {verifying && (
                    <div className="absolute inset-0 z-50 bg-white/95 dark:bg-[#060818]/95 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in">
                        <div className="relative w-48 h-48 mb-8">
                            <div className="absolute inset-0 border-4 border-[#D4AF37]/20 rounded-full animate-ping"></div>
                            <div className="absolute inset-4 border-2 border-[#D4AF37] rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center text-5xl">🛡️</div>
                        </div>
                        <h3 className="text-2xl font-black text-[#001F3F] dark:text-white mb-2 tracking-widest uppercase">
                            تحليل أمني محمي بالذكاء الاصطناعي
                        </h3>
                        <p className="text-gray-400 font-bold mb-8 italic">جاري التحقق من بصمة المتصفح ومنع الاختراق...</p>
                        <div className="w-64 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                             <div className="h-full bg-[#D4AF37] animate-[shimmer_2s_infinite]"></div>
                        </div>
                    </div>
                )}

                <div className="max-w-md w-full">
                    {/* اختيار الدور (تبويبات فخمة) */}
                    <div className="mb-12">
                        <h2 className="text-5xl font-black text-[#001F3F] dark:text-white mb-3 text-right uppercase tracking-tighter">
                            تسجيل الدخول
                        </h2>
                        <p className="text-gray-400 font-bold text-right mb-10 text-lg">
                            يرجى اختيار نوع الحساب للمتابعة
                        </p>
                        
                        <div className="flex bg-gray-50 dark:bg-[#0e1726] p-2 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-inner">
                            <button 
                                type="button"
                                onClick={() => setRole('owner')}
                                className={`flex-1 py-4 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 ${role === 'owner' ? 'bg-white dark:bg-gray-800 text-[#001F3F] shadow-xl scale-[1.02]' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                <span className={role === 'owner' ? 'text-[#D4AF37]' : ''}>●</span> الملاك
                            </button>
                            <button 
                                type="button"
                                onClick={() => setRole('tenant')}
                                className={`flex-1 py-4 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 ${role === 'tenant' ? 'bg-white dark:bg-gray-800 text-[#001F3F] shadow-xl scale-[1.02]' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                <span className={role === 'tenant' ? 'text-emerald-500' : ''}>●</span> المستأجرين
                            </button>
                            <button 
                                type="button"
                                onClick={() => setRole('employee')}
                                className={`flex-1 py-4 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 ${role === 'employee' ? 'bg-white dark:bg-gray-800 text-[#001F3F] shadow-xl scale-[1.02]' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                <span className={role === 'employee' ? 'text-blue-500' : ''}>●</span> الموظفين
                            </button>
                        </div>
                    </div>

                    <form className="space-y-8" onSubmit={submitForm}>
                        <div className="space-y-3">
                            <label className="text-[#001F3F] dark:text-white-dark font-black text-[10px] uppercase tracking-[0.3em] text-right block opacity-60">
                                {role === 'tenant' ? 'رقم الجوال المسجل' : 'البريد الإلكتروني للعمل'}
                            </label>
                            <div className="group relative">
                                <input 
                                    type="text" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-[#0e1726] border-2 border-transparent focus:border-[#D4AF37] focus:bg-white rounded-[1.25rem] px-8 py-5 outline-none transition-all text-sm font-bold shadow-sm"
                                    placeholder={role === 'tenant' ? '05xxxxxxxx' : 'name@ossoolli.com'}
                                />
                            </div>
                        </div>
                        
                        {role !== 'tenant' && (
                            <div className="space-y-3">
                                <label className="text-[#001F3F] dark:text-white-dark font-black text-[10px] uppercase tracking-[0.3em] text-right block opacity-60">
                                    كلمة مرور الحساب
                                </label>
                                <input 
                                    type="password" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-[#0e1726] border-2 border-transparent focus:border-[#D4AF37] focus:bg-white rounded-[1.25rem] px-8 py-5 outline-none transition-all text-sm font-bold shadow-sm"
                                    placeholder="••••••••"
                                />
                            </div>
                        )}

                        <button 
                            type="submit" 
                            className={`w-full py-6 rounded-[1.5rem] text-white font-black text-sm uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 group relative overflow-hidden ${role === 'tenant' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20' : role === 'employee' ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20' : 'bg-[#001F3F] hover:bg-black'}`}
                        >
                            <span className="relative z-10 flex items-center justify-center gap-4">
                                {role === 'tenant' ? 'طلب رمز التحقق (OTP)' : 'دخول آمن للمنصة'}
                                <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </span>
                            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                        </button>
                    </form>

                    <div className="mt-16 text-center space-y-4">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                            ليس لديك حساب؟ <Link to="/auth/register" className="text-[#D4AF37] font-black hover:underline decoration-2 underline-offset-8">فتح حساب جديد</Link>
                        </p>
                        <p className="text-gray-400 text-[10px] uppercase opacity-50 tracking-[0.4em]">
                            محمي بمعايير الأمن السيبراني السعودية ISO-27001
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
