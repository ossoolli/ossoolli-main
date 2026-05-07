import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const Invoices = () => {
    const { t } = useTranslation();
    const [invoices] = useState([
        { id: 1, invoiceNo: '#INV-001', client: 'Ahmed Mansour', amount: '$12,000', status: 'Paid', date: '2024-05-01' },
        { id: 2, invoiceNo: '#INV-002', client: 'Sara Salim', amount: '$8,500', status: 'Pending', date: '2024-05-02' },
        { id: 3, invoiceNo: '#INV-003', client: 'Ossoolli Holding', amount: '$45,000', status: 'Draft', date: '2024-05-03' },
    ]);

    return (
        <div className="panel">
            <div className="flex items-center justify-between mb-5">
                <h5 className="font-semibold text-lg dark:text-white-light">{t('invoice')}</h5>
                <button className="btn btn-primary bg-[#001F3F] border-[#001F3F] text-[#D4AF37]">{t('add')}</button>
            </div>
            <div className="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>{t('invoice')}</th>
                            <th>{t('client')}</th>
                            <th>{t('revenue')}</th>
                            <th>{t('status')}</th>
                            <th>{t('created_at')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((invoice) => (
                            <tr key={invoice.id}>
                                <td className="font-bold text-primary">{invoice.invoiceNo}</td>
                                <td>{invoice.client}</td>
                                <td>{invoice.amount}</td>
                                <td>
                                    <span className={`badge ${invoice.status === 'Paid' ? 'badge-outline-success' : invoice.status === 'Pending' ? 'badge-outline-danger' : 'badge-outline-info'}`}>
                                        {invoice.status}
                                    </span>
                                </td>
                                <td>{invoice.date}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Invoices;
