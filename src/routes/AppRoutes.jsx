import { lazy } from 'react';
import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AppLayout from '../layouts/AppLayout.jsx';
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';

const AdminDashboard = lazy(() => import('../pages/admin/Dashboard.jsx'));
const Medicines = lazy(() => import('../pages/admin/Medicines.jsx'));
const Inventory = lazy(() => import('../pages/admin/Inventory.jsx'));
const Expiry = lazy(() => import('../pages/admin/Expiry.jsx'));
const Suppliers = lazy(() => import('../pages/admin/Suppliers.jsx'));
const Purchases = lazy(() => import('../pages/admin/Purchases.jsx'));
const Sales = lazy(() => import('../pages/admin/Sales.jsx'));
const Adjustments = lazy(() => import('../pages/admin/Adjustments.jsx'));
const Employees = lazy(() => import('../pages/admin/Employees.jsx'));
const Reports = lazy(() => import('../pages/admin/Reports.jsx'));
const Notifications = lazy(() => import('../pages/admin/Notifications.jsx'));
const AuditLogs = lazy(() => import('../pages/admin/AuditLogs.jsx'));
const Settings = lazy(() => import('../pages/admin/Settings.jsx'));
const StaffDashboard = lazy(() => import('../pages/staff/Dashboard.jsx'));
const MedicineSearch = lazy(() => import('../pages/staff/MedicineSearch.jsx'));
const Billing = lazy(() => import('../pages/staff/Billing.jsx'));
const Stock = lazy(() => import('../pages/staff/Stock.jsx'));
const History = lazy(() => import('../pages/staff/History.jsx'));
const Profile = lazy(() => import('../pages/staff/Profile.jsx'));

const home = (role) => (role === 'ADMIN' ? '/admin' : role === 'STAFF' ? '/staff' : '/login');

// UI-level guard only. Real permission checks belong in the backend.
function Guard({ allow }) {
  const { role } = useAuth();
  return role === allow ? <AppLayout /> : <Navigate to={home(role)} replace />;
}

const admin = { medicines: Medicines, inventory: Inventory, expiry: Expiry, suppliers: Suppliers, purchases: Purchases, sales: Sales, adjustments: Adjustments, employees: Employees, reports: Reports, notifications: Notifications, audit: AuditLogs, settings: Settings };
const staff = { medicines: MedicineSearch, billing: Billing, stock: Stock, history: History, profile: Profile };

export default function AppRoutes() {
  const { role } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={home(role)} replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin" element={<Guard allow="ADMIN" />}>
        <Route index element={<AdminDashboard />} />
        {Object.entries(admin).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
      </Route>
      <Route path="/staff" element={<Guard allow="STAFF" />}>
        <Route index element={<StaffDashboard />} />
        {Object.entries(staff).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
      </Route>
      <Route path="*" element={<div className="state"><h3>Page not found</h3><Link className="btn" to={home(role)}>Go back</Link></div>} />
    </Routes>
  );
}
