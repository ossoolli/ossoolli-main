import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const Properties = () => {
    const { t } = useTranslation();
    const [properties] = useState([
        { id: 1, name: 'Burj Khalifa Suite', location: 'Dubai, UAE', units: 5, occupancy: '100%', status: 'active' },
        { id: 2, name: 'Ossoolli Palm Villa', location: 'Abu Dhabi, UAE', units: 1, occupancy: '0%', status: 'maintenance' },
        { id: 3, name: 'Downtown Luxury Apt', location: 'Riyadh, KSA', units: 12, occupancy: '85%', status: 'active' },
    ]);

    return (
        <div className="panel">
            <div className="flex items-center justify-between mb-5">
                <h5 className="font-semibold text-lg dark:text-white-light">{t('total_properties')}</h5>
                <button className="btn btn-primary bg-[#001F3F] border-[#001F3F] text-[#D4AF37]">{t('add')}</button>
            </div>
            <div className="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>{t('property_id')}</th>
                            <th>{t('name')}</th>
                            <th>{t('location')}</th>
                            <th>{t('active_units')}</th>
                            <th>{t('occupancy_rate')}</th>
                            <th>{t('status')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {properties.map((property) => (
                            <tr key={property.id}>
                                <td>PRP-00{property.id}</td>
                                <td className="font-bold">{property.name}</td>
                                <td>{property.location}</td>
                                <td>{property.units}</td>
                                <td>{property.occupancy}</td>
                                <td>
                                    <span className={`badge ${property.status === 'active' ? 'badge-outline-success' : 'badge-outline-warning'}`}>
                                        {property.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Properties;
