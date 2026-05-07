import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

const Profile = () => {
    const { user, role } = useAuth();
    const { t } = useTranslation();
    const [extraShield, setExtraShield] = useState(true);

    const accessLogs = [
        { id: 1, event: 'دخول ناجح (Vite/Windows)', time: 'قبل 5 دقائق', ip: '192.168.1.105', status: 'Secure' },
        { id: 2, event: 'تحديث سجل العمليات', time: 'قبل ساعة', ip: '192.168.1.105', status: 'Authorized' },
        { id: 3, event: 'محاولة دخول فاشلة', time: 'أمس الساعة 10:00 م', ip: '45.12.88.9', status: 'Blocked' },
    ];

    return (
        <div className="p-6 md:p-10 font-['Tajawal'] min-h-screen bg-gradient-to-br from-[#0e1726] via-[#001F3F] to-[#060818] text-white" dir="rtl">
            <div className="mb-10 flex flex-col md:flex-row justify-between md:items-end gap-6">
                <div>
                    <h1 className="text-4xl font-black mb-2 text-white italic tracking-tight">ملف المستخدم السيادي</h1>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">User Security & Identity Control</p>
                </div>
                <div className="flex gap-4">
                    <button className="bg-[#D4AF37] text-[#001F3F] px-8 py-3 rounded-2xl font-black shadow-xl hover:scale-105 transition-all text-sm uppercase">تحديث البيانات</button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Card */}
                <div className="lg:col-span-1 space-y-8">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden text-center group">
                        <div className="absolute top-0 right-0 p-4 opacity-20 text-6xl">🔒</div>
                        <div className="relative z-10">
                            <div className="w-32 h-32 bg-gradient-to-tr from-[#D4AF37] to-amber-200 rounded-full mx-auto mb-6 p-1 shadow-[0_0_40px_rgba(212,175,55,0.3)]">
                                <img src="/assets/images/user-profile.jpeg" className="w-full h-full rounded-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt="Profile" />
                            </div>
                            <h2 className="text-2xl font-black text-white mb-1 uppercase">{user?.user_metadata?.full_name || 'مدير المنصة'}</h2>
                            <p className="text-[#D4AF37] font-black text-xs uppercase tracking-[0.3em] mb-6">{role || 'ADMINISTRATOR'}</p>
                            
                            <div className="space-y-4 text-right">
                                <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                    <p className="text-[10px] text-gray-500 font-black uppercase">البريد الإلكتروني للعمل</p>
                                    <p className="text-sm font-bold truncate">{user?.email || 'admin@ossoolli.com'}</p>
                                </div>
                                <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                    <p className="text-[10px] text-gray-500 font-black uppercase">رقم الموظف السري</p>
                                    <p className="text-sm font-mono tracking-widest">OSS-7729-X</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Extra Security Shield */}
                    <div className="bg-white/5 backdrop-blur-xl border border-[#D4AF37]/20 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-black text-[#D4AF37]">الدرع الأمني النشط</h3>
                            <div onClick={() => setExtraShield(!extraShield)} className={`w-14 h-8 rounded-full p-1 cursor-pointer transition-all ${extraShield ? 'bg-[#D4AF37]' : 'bg-gray-700'}`}>
                                <div className={`w-6 h-6 bg-white rounded-full transition-transform ${extraShield ? 'translate-x-0' : 'translate-x-6'}`}></div>
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 font-bold leading-relaxed mb-4">
                            تم تفعيل طبقة الحماية ISO-27001. يتم الآن تشفير جميع الحركات المالية وبصمات الدخول في الوقت الفعلي.
                        </p>
                        <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                            النظام محمي بالكامل
                        </div>
                    </div>
                </div>

                {/* Audit & Logs */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
                        <div className="p-8 border-b border-white/10 bg-white/5 flex justify-between items-center">
                            <h3 className="text-xl font-black text-white flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-[#D4AF37] rounded-full"></span>
                                سجل الوصول الأمني (Access Matrix)
                            </h3>
                            <span className="bg-blue-500/10 text-blue-400 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/20">3 جلسات نشطة</span>
                        </div>
                        <div className="table-responsive">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-black/20 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                        <th className="p-6">الحدث الأمني</th>
                                        <th className="p-6">الوقت والبيان</th>
                                        <th className="p-6">عنوان الـ IP</th>
                                        <th className="p-6">الحالة السيادية</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {accessLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-white/5 transition-all group">
                                            <td className="p-6">
                                                <div className="flex items-center gap-3 font-bold text-gray-300">
                                                    {log.id === 3 ? '⚠️' : '✅'}
                                                    {log.event}
                                                </div>
                                            </td>
                                            <td className="p-6 text-sm text-gray-400 font-bold">{log.time}</td>
                                            <td className="p-6 font-mono text-xs text-gray-500">{log.ip}</td>
                                            <td className="p-6">
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg ${
                                                    log.status === 'Blocked' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                                                    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                }`}>
                                                    {log.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-6 bg-white/5 text-center">
                            <button className="text-[#D4AF37] text-xs font-black uppercase tracking-widest hover:underline hover:scale-105 transition-all">عرض كافة النشاطات الأمنية الأسبوعية</button>
                        </div>
                    </div>

                    {/* API & Dev Security */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="bg-gradient-to-br from-white/10 to-transparent p-8 rounded-[2.5rem] border border-white/10 group hover:border-[#D4AF37]/30 transition-all cursor-pointer">
                             <h4 className="text-[#D4AF37] font-black text-xs uppercase mb-2 tracking-[0.2em]">مفاتيح الوصول (API Keys)</h4>
                             <p className="text-2xl font-black text-white mb-4 italic">7 Active Tokens</p>
                             <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                 <div className="w-3/4 h-full bg-[#D4AF37]"></div>
                             </div>
                         </div>
                         <div className="bg-gradient-to-br from-white/10 to-transparent p-8 rounded-[2.5rem] border border-white/10 group hover:border-emerald-500/30 transition-all cursor-pointer">
                             <h4 className="text-emerald-400 font-black text-xs uppercase mb-2 tracking-[0.2em]">تشفير البيانات (V3 Engine)</h4>
                             <p className="text-2xl font-black text-white mb-4 italic">AES-256 Enabled</p>
                             <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                 <div className="w-full h-full bg-emerald-500"></div>
                             </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
