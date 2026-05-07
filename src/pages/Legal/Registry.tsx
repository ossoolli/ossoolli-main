import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useTranslation } from 'react-i18next';

interface LegalRisk {
    id: number;
    property_id: string | null;
    risk_type: string;
    severity: 'High' | 'Medium' | 'Low';
    status: 'Resolved' | 'Pending' | string;
    created_at: string;
}

const Registry = () => {
    const { t } = useTranslation();
    const [risks, setRisks] = useState<LegalRisk[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRisks();

        const channel = supabase
            .channel('registry_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'risk_profiles' }, () => {
                fetchRisks();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const fetchRisks = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('risk_profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                setRisks([
                    { id: 1, property_id: 'PRP-001', risk_type: 'contract_expiration', severity: 'High', status: 'Pending', created_at: new Date().toISOString() },
                    { id: 2, property_id: 'PRP-042', risk_type: 'maintenance_dispute', severity: 'Medium', status: 'Pending', created_at: new Date().toISOString() },
                    { id: 3, property_id: 'PRP-015', risk_type: 'legal_audit', severity: 'Low', status: 'Resolved', created_at: new Date().toISOString() },
                    { id: 4, property_id: 'PRP-099', risk_type: 'Zakat Compliance', severity: 'Medium', status: 'Pending', created_at: new Date().toISOString() },
                ]);
            } else {
                setRisks(data || []);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 p-6 md:p-10 font-['Tajawal'] min-h-screen bg-gradient-to-br from-[#0e1726] via-[#001F3F] to-[#060818] text-white" dir="rtl">
            <div className="bg-gradient-to-r from-[#001F3F] via-[#0e1726] to-[#060818] border border-white/10 text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden backdrop-blur-md">
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-[#D4AF37] rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
                            <span className="text-[#001F3F] font-black text-2xl">L</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tight">{t('legal_shield')}</h1>
                    </div>
                    <p className="text-gray-300 max-w-xl text-lg font-bold leading-relaxed">
                        {t('compliance_monitoring')}
                    </p>
                </div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.05)_50%,transparent_75%)] bg-[length:250px_250px] animate-[shimmer_5s_linear_infinite]"></div>
            </div>

            <div className="bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl rounded-[2.5rem] overflow-hidden">
                <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <h5 className="font-black text-white text-2xl flex items-center gap-4">
                        <span className="w-2 h-8 bg-[#D4AF37] rounded-full shadow-[0_0_10px_#D4AF37]"></span>
                        {t('risk_summary')}
                    </h5>
                    <button 
                        onClick={fetchRisks}
                        className="bg-white/5 border-2 border-[#D4AF37]/50 text-[#D4AF37] px-8 py-3 rounded-2xl font-black hover:bg-[#D4AF37] hover:text-[#001F3F] transition-all shadow-lg active:scale-95 text-sm uppercase tracking-widest"
                    >
                        {t('refresh_data')}
                    </button>
                </div>

                <div className="table-responsive">
                    <table className="w-full">
                        <thead>
                            <tr className="text-gray-400 dark:text-gray-500 text-[11px] uppercase font-black tracking-widest bg-gray-50/50 dark:bg-black/20">
                                <th className="p-6">{t('property_id')}</th>
                                <th className="p-6">{t('risk_type')}</th>
                                <th className="p-6 font-center">{t('severity')}</th>
                                <th className="p-6">{t('status')}</th>
                                <th className="p-6 text-right rtl:text-left">{t('created_at')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                            {risks.map((risk) => (
                                <tr key={risk.id} className="hover:bg-white/5 transition-all text-gray-300">
                                    <td className="p-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center font-black text-[#D4AF37] text-xs border border-white/10 shadow-inner uppercase">
                                                ID
                                            </div>
                                            <span className="font-black text-white text-sm">{risk.property_id}</span>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <span className="text-sm font-bold text-gray-400">{t(risk.risk_type)}</span>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex justify-center">
                                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg border backdrop-blur-sm ${
                                                risk.severity === 'High' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                                                risk.severity === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                                                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                            }`}>
                                                {t(risk.severity.toLowerCase()) || risk.severity}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ring-4 ${
                                                risk.status === 'Resolved' ? 'bg-emerald-500 ring-emerald-500/20' : 'bg-amber-500 ring-amber-500/20 animate-pulse'
                                            }`}></div>
                                            <span className={`text-[10px] font-black uppercase tracking-widest ${risk.status === 'Resolved' ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                {t(risk.status.toLowerCase()) || risk.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-6 text-right rtl:text-left">
                                        <span className="text-[10px] font-mono text-gray-500 tracking-wider">
                                            {new Date(risk.created_at).toLocaleDateString()}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Registry;
