import { lazy } from 'react';
const Dashboard    = lazy(() => import('@/pages/Dashboard'));
const Index        = lazy(() => import('@/pages/Index'));
const LegalRegistry = lazy(() => import('@/pages/Legal/Registry'));
const Properties   = lazy(() => import('@/pages/Properties/Index'));
const Invoices     = lazy(() => import('@/pages/Finance/Invoices'));
const AuditReports = lazy(() => import('@/pages/Audit/Reports'));
const Login        = lazy(() => import('@/pages/Authentication/Login'));
const Register     = lazy(() => import('@/pages/Authentication/Register'));
const Profile      = lazy(() => import('@/pages/Users/Profile'));
const TenantsPage  = lazy(() => import('@/pages/Tenants/Index'));
const OwnersPage   = lazy(() => import('@/pages/Owners/Index'));

// Owner Portal
const PortalApprovals = lazy(() => import('@/pages/Portal/Approvals'));
const PortalLedger    = lazy(() => import('@/pages/Portal/Ledger'));
const PortalDMS       = lazy(() => import('@/pages/Portal/DMS'));

// Employee Operations
const SmartLease      = lazy(() => import('@/pages/Operations/SmartLease'));

// Legal
const LegalOps        = lazy(() => import('@/pages/Legal/LegalOps'));

const routes = [
    // Dashboard
    { path: '/',                  element: <Dashboard />,     layout: 'default' },

    // Institutional Portal (Owner)
    { path: '/portal/approvals',  element: <PortalApprovals/>,layout: 'default' },
    { path: '/portal/ledger',     element: <PortalLedger/>,   layout: 'default' },
    { path: '/portal/dms',        element: <PortalDMS/>,      layout: 'default' },

    // Employee Operations
    { path: '/operations/smart-lease', element: <SmartLease/>,layout: 'default' },

    // Tenants & Owners (new)
    { path: '/tenants',           element: <TenantsPage />,   layout: 'default' },
    { path: '/owners',            element: <OwnersPage />,    layout: 'default' },

    // Properties & Units
    { path: '/properties',        element: <Properties />,    layout: 'default' },
    { path: '/units',             element: <Properties />,    layout: 'default' },

    // Legal
    { path: '/legal/registry',    element: <LegalRegistry />, layout: 'default' },
    { path: '/legal/contracts',   element: <LegalRegistry />, layout: 'default' },
    { path: '/legal/ops',         element: <LegalOps />,      layout: 'default' },

    // Finance
    { path: '/finance/invoices',  element: <Invoices />,      layout: 'default' },

    // Audit
    { path: '/audit/reports',     element: <AuditReports />,  layout: 'default' },

    // Auth
    { path: '/auth/login',        element: <Login />,         layout: 'blank' },
    { path: '/auth/register',     element: <Register />,      layout: 'blank' },

    // User Profile
    { path: '/users/profile',     element: <Profile />,       layout: 'default' },

    // Misc
    { path: '/starter',           element: <Index />,         layout: 'default' },
];

export { routes };

