import { LayoutDashboard, Pill, Boxes, CalendarClock, Truck, ShoppingBag, ReceiptText, SlidersHorizontal, Users, BarChart3, Bell, History, Settings, Search, ScanBarcode, PackageSearch, UserRound } from 'lucide-react';

export const navigation = {
  ADMIN: [
    { group: 'Overview', items: [['/admin', 'Dashboard', LayoutDashboard]] },
    { group: 'Inventory', items: [['/admin/medicines', 'Medicine Catalogue', Pill], ['/admin/inventory', 'Batch Inventory', Boxes], ['/admin/expiry', 'Expiry & Risk', CalendarClock], ['/admin/adjustments', 'Stock Adjustment', SlidersHorizontal]] },
    { group: 'Trade', items: [['/admin/suppliers', 'Suppliers', Truck], ['/admin/purchases', 'Purchases', ShoppingBag], ['/admin/sales', 'Sales', ReceiptText]] },
    { group: 'Administration', items: [['/admin/employees', 'Employees & Access', Users], ['/admin/reports', 'Reports & Analytics', BarChart3], ['/admin/notifications', 'Alert Centre', Bell], ['/admin/audit', 'Audit Logs', History], ['/admin/settings', 'Pharmacy Settings', Settings]] },
  ],
  STAFF: [
    { group: 'Counter', items: [['/staff', 'Dashboard', LayoutDashboard], ['/staff/medicines', 'Medicine Search', Search], ['/staff/billing', 'Sales & Billing', ScanBarcode], ['/staff/stock', 'Stock & Expiry', PackageSearch], ['/staff/history', 'Sales History', ReceiptText], ['/staff/profile', 'Profile & Account', UserRound]] },
  ],
};
