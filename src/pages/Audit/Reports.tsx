import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const AuditReports = () => {
    const { t } = useTranslation();
    const [reports] = useState([
        { id: 1, title: 'Annual Structural Review', property: 'Burj Khalifa Suite', auditor: 'Technical Team A', score: '98/100', date: '2024-03-15' },
        { id: 2, title: 'Fire Safety Compliance', property: 'Downtown Luxury Apt', auditor: 'Civil Defense', score: 'Passed', date: '2024-04-10' },
        { id: 3, title: 'Electrical Load Audit', property: 'Ossoolli Palm Villa', auditor: 'Ossoolli Audit Dept', score: 'Needs Action', date: '2024-04-25' },
    ]);

    return (
        <div className="panel">
            <div className="flex items-center justify-between mb-5">
                <h5 className="font-semibold text-lg dark:text-white-light">{t('audit_reports')}</h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reports.map((report) => (
                    <div key={report.id} className="border border-gray-100 dark:border-gray-800 p-5 rounded-2xl bg-white dark:bg-[#0e1726]">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded uppercase tracking-tighter">REPORT #{report.id}</span>
                            <span className="text-xs text-gray-400">{report.date}</span>
                        </div>
                        <h4 className="font-black text-[#001F3F] dark:text-white text-lg mb-2">{report.title}</h4>
                        <p className="text-sm text-gray-500 mb-4">{report.property}</p>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-800">
                            <div className="text-xs">
                                <p className="text-gray-400 mb-1">Auditor</p>
                                <p className="font-bold">{report.auditor}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-gray-400 text-xs mb-1">Status</p>
                                <p className={`font-black ${report.score === 'Needs Action' ? 'text-red-500' : 'text-emerald-500'}`}>{report.score}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AuditReports;
