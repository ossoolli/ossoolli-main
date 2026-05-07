import PerfectScrollbar from 'react-perfect-scrollbar';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useLocation } from 'react-router-dom';
import { toggleSidebar } from '../../store/themeConfigSlice';
import AnimateHeight from 'react-animate-height';
import { IRootState } from '../../store';
import { useState, useEffect } from 'react';
import IconCaretsDown from '../Icon/IconCaretsDown';
import IconCaretDown from '../Icon/IconCaretDown';
import IconMenuDashboard from '../Icon/Menu/IconMenuDashboard';
import IconMinus from '../Icon/IconMinus';
import IconMenuChat from '../Icon/Menu/IconMenuChat';
import IconMenuMailbox from '../Icon/Menu/IconMenuMailbox';
import IconMenuTodo from '../Icon/Menu/IconMenuTodo';
import IconMenuNotes from '../Icon/Menu/IconMenuNotes';
import IconMenuScrumboard from '../Icon/Menu/IconMenuScrumboard';
import IconMenuContacts from '../Icon/Menu/IconMenuContacts';
import IconMenuInvoice from '../Icon/Menu/IconMenuInvoice';
import IconMenuCalendar from '../Icon/Menu/IconMenuCalendar';
import IconMenuComponents from '../Icon/Menu/IconMenuComponents';
import IconMenuElements from '../Icon/Menu/IconMenuElements';
import IconMenuCharts from '../Icon/Menu/IconMenuCharts';
import IconMenuWidgets from '../Icon/Menu/IconMenuWidgets';
import IconMenuFontIcons from '../Icon/Menu/IconMenuFontIcons';
import IconMenuDragAndDrop from '../Icon/Menu/IconMenuDragAndDrop';
import IconMenuTables from '../Icon/Menu/IconMenuTables';
import IconMenuDatatables from '../Icon/Menu/IconMenuDatatables';
import IconMenuForms from '../Icon/Menu/IconMenuForms';
import IconMenuUsers from '../Icon/Menu/IconMenuUsers';
import IconMenuPages from '../Icon/Menu/IconMenuPages';
import IconMenuAuthentication from '../Icon/Menu/IconMenuAuthentication';
import IconMenuDocumentation from '../Icon/Menu/IconMenuDocumentation';

const Sidebar = () => {
    const [currentMenu, setCurrentMenu] = useState<string>('');
    const [errorSubMenu, setErrorSubMenu] = useState(false);
    const themeConfig = useSelector((state: IRootState) => state.themeConfig);
    const semidark = useSelector((state: IRootState) => state.themeConfig.semidark);
    const location = useLocation();
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const userRole = localStorage.getItem('userRole') || 'owner';

    const toggleMenu = (value: string) => {
        setCurrentMenu((oldValue) => {
            return oldValue === value ? '' : value;
        });
    };

    useEffect(() => {
        const selector = document.querySelector('.sidebar ul a[href="' + window.location.pathname + '"]');
        if (selector) {
            selector.classList.add('active');
            const ul: any = selector.closest('ul.sub-menu');
            if (ul) {
                let ele: any = ul.closest('li.menu').querySelectorAll('.nav-link') || [];
                if (ele.length) {
                    ele = ele[0];
                    setTimeout(() => {
                        ele.click();
                    });
                }
            }
        }
    }, []);

    useEffect(() => {
        if (window.innerWidth < 1024 && themeConfig.sidebar) {
            dispatch(toggleSidebar());
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location]);

    return (
        <div className={semidark ? 'dark' : ''}>
            <nav
                className={`sidebar fixed min-h-screen h-full top-0 bottom-0 w-[260px] shadow-[5px_0_25px_0_rgba(94,92,154,0.1)] z-50 transition-all duration-300 ${semidark ? 'text-white-dark' : ''}`}
            >
                <div className="bg-white dark:bg-[#060818] h-full border-r border-gray-100 dark:border-gray-800">
                    <div className="flex justify-between items-center px-4 py-5 mb-4">
                        <NavLink to="/" className="main-logo flex items-center shrink-0 group">
                            <div className="w-10 h-10 bg-[#001F3F] dark:bg-[#D4AF37]/10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                                <span className="text-[#D4AF37] font-black text-xl">O</span>
                            </div>
                            <span className="text-2xl ltr:ml-3 rtl:mr-3 font-black align-middle lg:inline dark:text-white-light tracking-tight text-[#001F3F]">
                                {t('ossoolli').toUpperCase()}
                            </span>
                        </NavLink>

                        <button
                            type="button"
                            className="collapse-icon w-8 h-8 rounded-full flex items-center hover:bg-gray-500/10 dark:hover:bg-dark-light/10 dark:text-white-light transition duration-300 rtl:rotate-180"
                            onClick={() => dispatch(toggleSidebar())}
                        >
                            <IconCaretsDown className="m-auto rotate-90" />
                        </button>
                    </div>
                    <PerfectScrollbar className="h-[calc(100vh-100px)] relative">
                        <ul className="relative font-bold space-y-1 px-4">
                            <li className="menu nav-item">
                                <NavLink to="/" className="nav-link group w-full">
                                    <div className="flex items-center">
                                        <IconMenuDashboard className="group-hover:!text-[#D4AF37] shrink-0" />
                                        <span className="ltr:pl-3 rtl:pr-3 text-[#001F3F] dark:text-[#506690] dark:group-hover:text-white-dark">{t('dashboard')}</span>
                                    </div>
                                </NavLink>
                            </li>

                            {/* Property Management - Visible to Owners and Employees */}
                            {(userRole === 'owner' || userRole === 'employee') && (
                                <>
                                    <h2 className="py-4 px-3 flex items-center uppercase text-[10px] tracking-widest font-black text-gray-400 dark:text-gray-600">
                                        <span>{t('property_management')}</span>
                                    </h2>

                                    <li className="nav-item">
                                        <ul>
                                            <li className="nav-item">
                                                <NavLink to="/properties" className="group">
                                                    <div className="flex items-center">
                                                        <div className="w-4 h-4 rounded bg-blue-500/10 flex items-center justify-center mr-3 rtl:ml-3">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                                        </div>
                                                        <span className="text-sm text-gray-600 dark:text-gray-400 dark:group-hover:text-white-dark">{t('total_properties')}</span>
                                                    </div>
                                                </NavLink>
                                            </li>
                                            <li className="nav-item">
                                                <NavLink to="/units" className="group">
                                                    <div className="flex items-center">
                                                        <div className="w-4 h-4 rounded bg-purple-500/10 flex items-center justify-center mr-3 rtl:ml-3">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                                                        </div>
                                                        <span className="text-sm text-gray-600 dark:text-gray-400 dark:group-hover:text-white-dark">{t('active_units')}</span>
                                                    </div>
                                                </NavLink>
                                            </li>
                                            {userRole === 'owner' && (
                                                <li className="nav-item">
                                                    <NavLink to="/owners" className="group">
                                                        <div className="flex items-center">
                                                            <div className="w-4 h-4 rounded bg-amber-500/10 flex items-center justify-center mr-3 rtl:ml-3">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                                            </div>
                                                            <span className="text-sm text-gray-600 dark:text-gray-400 dark:group-hover:text-white-dark">{t('owners')}</span>
                                                        </div>
                                                    </NavLink>
                                                </li>
                                            )}
                                            <li className="nav-item">
                                                <NavLink to="/tenants" className="group">
                                                    <div className="flex items-center">
                                                        <div className="w-4 h-4 rounded bg-emerald-500/10 flex items-center justify-center mr-3 rtl:ml-3">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                        </div>
                                                        <span className="text-sm text-gray-600 dark:text-gray-400 dark:group-hover:text-white-dark">{t('tenants')}</span>
                                                    </div>
                                                </NavLink>
                                            </li>
                                        </ul>
                                    </li>
                                </>
                            )}

                            {/* Legal Shield - Owners and Employees Only */}
                            {(userRole === 'owner' || userRole === 'employee') && (
                                <>
                                    <h2 className="py-4 px-3 flex items-center uppercase text-[10px] tracking-widest font-black text-gray-400 dark:text-gray-600">
                                        <span>{t('legal_shield')}</span>
                                    </h2>

                                    <li className="menu nav-item">
                                        <button type="button" className={`${currentMenu === 'legal' ? 'active' : ''} nav-link group w-full`} onClick={() => toggleMenu('legal')}>
                                            <div className="flex items-center">
                                                <IconMenuAuthentication className="group-hover:!text-[#D4AF37] shrink-0" />
                                                <span className="ltr:pl-3 rtl:pr-3 text-black dark:text-[#506690] dark:group-hover:text-white-dark">{t('risk_summary')}</span>
                                            </div>
                                            <div className={currentMenu !== 'legal' ? 'rtl:rotate-90 -rotate-90' : ''}>
                                                <IconCaretDown />
                                            </div>
                                        </button>
                                        <AnimateHeight duration={300} height={currentMenu === 'legal' ? 'auto' : 0}>
                                            <ul className="sub-menu text-gray-500">
                                                <li>
                                                    <NavLink to="/legal/registry">{t('legal_risks')}</NavLink>
                                                </li>
                                                <li>
                                                    <NavLink to="/legal/contracts">{t('contracts')}</NavLink>
                                                </li>
                                                <li>
                                                    <NavLink to="/legal/ops">مركز القضايا (Legal Ops)</NavLink>
                                                </li>
                                            </ul>
                                        </AnimateHeight>
                                    </li>
                                </>
                            )}

                            {/* Technical Audit - Employees only (and Owners) */}
                            {(userRole === 'owner' || userRole === 'employee') && (
                                <li className="menu nav-item">
                                    <button type="button" className={`${currentMenu === 'audit' ? 'active' : ''} nav-link group w-full`} onClick={() => toggleMenu('audit')}>
                                        <div className="flex items-center">
                                            <IconMenuDocumentation className="group-hover:!text-[#D4AF37] shrink-0" />
                                            <span className="ltr:pl-3 rtl:pr-3 text-black dark:text-[#506690] dark:group-hover:text-white-dark">{t('technical_audit')}</span>
                                        </div>
                                        <div className={currentMenu !== 'audit' ? 'rtl:rotate-90 -rotate-90' : ''}>
                                            <IconCaretDown />
                                        </div>
                                    </button>
                                    <AnimateHeight duration={300} height={currentMenu === 'audit' ? 'auto' : 0}>
                                        <ul className="sub-menu text-gray-500">
                                            <li>
                                                <NavLink to="/audit/reports">{t('audit_reports')}</NavLink>
                                            </li>
                                        </ul>
                                    </AnimateHeight>
                                </li>
                            )}

                            {/* Portal - Institutional Control */}
                            {(userRole === 'owner' || userRole === 'employee') && (
                                <>
                                    <h2 className="py-4 px-3 flex items-center uppercase text-[10px] tracking-widest font-black text-[#D4AF37] dark:text-[#D4AF37]">
                                        <span>البوابة المؤسسية</span>
                                    </h2>

                                    <li className="menu nav-item">
                                        <button type="button" className={`${currentMenu === 'portal' ? 'active' : ''} nav-link group w-full`} onClick={() => toggleMenu('portal')}>
                                            <div className="flex items-center">
                                                <IconMenuCharts className="group-hover:!text-[#D4AF37] shrink-0" />
                                                <span className="ltr:pl-3 rtl:pr-3 text-black dark:text-[#506690] dark:group-hover:text-white-dark">التحكم والارتباطات</span>
                                            </div>
                                            <div className={currentMenu !== 'portal' ? 'rtl:rotate-90 -rotate-90' : ''}>
                                                <IconCaretDown />
                                            </div>
                                        </button>
                                        <AnimateHeight duration={300} height={currentMenu === 'portal' ? 'auto' : 0}>
                                            <ul className="sub-menu text-gray-500">
                                                <li>
                                                    <NavLink to="/portal/ledger">السجل المالي (Ledger)</NavLink>
                                                </li>
                                                <li>
                                                    <NavLink to="/portal/dms">مركز الوثائق (DMS)</NavLink>
                                                </li>
                                                <li>
                                                    <NavLink to="/portal/approvals">مركز الاعتمادات</NavLink>
                                                </li>
                                            </ul>
                                        </AnimateHeight>
                                    </li>
                                </>
                            )}

                            {/* Finance - All Roles (Visible to Tenants as "My Bills") */}
                            <h2 className="py-4 px-3 flex items-center uppercase text-[10px] tracking-widest font-black text-gray-400 dark:text-gray-600">
                                <span>{t('finance')}</span>
                            </h2>

                            <li className="menu nav-item">
                                <NavLink to="/finance/invoices" className="nav-link group">
                                    <div className="flex items-center">
                                        <IconMenuInvoice className="group-hover:!text-[#D4AF37] shrink-0" />
                                        <span className="ltr:pl-3 rtl:pr-3 text-black dark:text-[#506690] dark:group-hover:text-white-dark">
                                            {userRole === 'tenant' ? 'فواتيري' : t('invoice')}
                                        </span>
                                    </div>
                                </NavLink>
                            </li>

                            <h2 className="py-4 px-3 flex items-center uppercase text-[10px] tracking-widest font-black text-gray-400 dark:text-gray-600 border-t border-gray-50 dark:border-gray-800 mt-4">
                                <span>{t('account_settings')}</span>
                            </h2>

                            <li className="menu nav-item">
                                <NavLink to="/users/profile" className="nav-link group">
                                    <div className="flex items-center">
                                        <IconMenuUsers className="group-hover:!text-[#D4AF37] shrink-0" />
                                        <span className="ltr:pl-3 rtl:pr-3 text-black dark:text-[#506690] dark:group-hover:text-white-dark">{t('profile')}</span>
                                    </div>
                                </NavLink>
                            </li>
                        </ul>
                    </PerfectScrollbar>
                </div>
            </nav>
        </div>
    );
};

export default Sidebar;
