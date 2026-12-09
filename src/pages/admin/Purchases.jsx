import { useState } from 'react';
import { Plus, Ban, Check } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import FormModal from '../../components/common/FormModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Badge from '../../components/common/Badge.jsx';
import MedicineCell from '../../components/medicines/MedicineCell.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { formatDate, formatMoney, toDateKey } from '../../utils/format.js';

export default function Purchases() {
  const { purchases, suppliers, medicines, supplierById, medicineById, add, update, receivePurchase } = useData();
  const toast = useToast();
  const audit = useAudit();
  const [creating, setCreating] = useState(false);
  const [cancel, setCancel] = useState(null);

  const fields = [
    { name: 'supplierId', label: 'Supplier', type: 'select', required: true, options: suppliers.filter((s) => s.status === 'Active').map((s) => ({ value: s.id, label: s.name })) },
    { name: 'medicineId', label: 'Medicine', type: 'select', required: true, options: medicines.map((m) => ({ value: m.id, label: m.name })) },
    { name: 'batchNo', label: 'Batch number', required: true },
    { name: 'mfgDate', label: 'Manufacture date', type: 'date', required: true },
    { name: 'expiryDate', label: 'Expiry date', type: 'date', required: true },
    { name: 'quantity', label: 'Quantity', type: 'number', min: 1, integer: true, required: true },
    { name: 'unitCost', label: 'Unit cost (₹)', type: 'number', min: 0.01, step: '0.01', required: true },
    { name: 'sellingPrice', label: 'Selling price (₹)', type: 'number', min: 0.01, step: '0.01', required: true },
    { name: 'rack', label: 'Rack location', required: true },
  ];
  const create = async (v) => {
    const orderNo = `PO-${Date.now().toString().slice(-6)}`;
    const result = await add('purchases', { ...v, orderNo, date: toDateKey() });
    if (!result) return null;
    audit('Raised purchase order', 'Purchases', orderNo);
    toast.success(`${orderNo} created.`);
    return result;
  };
  const receive = async (purchase) => {
    const result = await receivePurchase(purchase.id);
    if (!result) return;
    audit('Received purchase order', 'Purchases', purchase.orderNo);
    toast.success(`${purchase.orderNo} received and stock updated.`);
  };
  const cancelPurchase = async () => {
    const result = await update('purchases', cancel.id, { status: 'Cancelled' });
    if (!result) return null;
    audit('Cancelled purchase order', 'Purchases', cancel.orderNo);
    toast.success(`${cancel.orderNo} cancelled.`);
    setCancel(null);
    return result;
  };

  const columns = [
    { key: 'orderNo', header: 'Order' },
    { key: 'date', header: 'Date', render: (p) => formatDate(p.date) },
    { key: 'supplier', header: 'Supplier', value: (p) => supplierById[p.supplierId]?.name ?? '—' },
    { key: 'medicine', header: 'Medicine', value: (p) => medicineById[p.medicineId]?.name ?? '', render: (p) => <MedicineCell medicine={medicineById[p.medicineId]} /> },
    { key: 'quantity', header: 'Qty', align: 'right' },
    { key: 'total', header: 'Total', align: 'right', render: (p) => formatMoney(p.total) },
    { key: 'status', header: 'Status', render: (p) => <Badge status={p.status} /> },
    { key: 'actions', header: '', render: (p) => p.status === 'Ordered' && <><button className="btn btn-sm" onClick={() => receive(p)}><Check size={14} /> Receive</button> <button className="btn btn-sm btn-danger-outline" onClick={() => setCancel(p)}><Ban size={14} /> Cancel</button></> },
  ];

  return (
    <>
      <PageHeader title="Purchases & Procurement" subtitle="Purchase orders raised with suppliers">
        <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} /> New purchase order</button>
      </PageHeader>
      <p className="alert alert-info">Receiving an order validates the batch information and adds its units to inventory.</p>
      <DataTable rows={purchases} columns={columns} initialSort={{ key: 'orderNo', dir: 'desc' }}
        searchKeys={['orderNo', (p) => supplierById[p.supplierId]?.name, (p) => medicineById[p.medicineId]?.name]} searchPlaceholder="Search order, supplier or medicine"
        filters={[{ key: 'status', label: 'Status', options: ['Ordered', 'Received', 'Cancelled'] }]} />
      {creating && <FormModal title="New purchase order" submitLabel="Create order" fields={fields} onSubmit={create} onClose={() => setCreating(false)} />}
      {cancel && <ConfirmDialog title="Cancel order?" confirmLabel="Cancel order" message={`${cancel.orderNo} will be marked as cancelled.`} onClose={() => setCancel(null)}
        onConfirm={cancelPurchase} />}
    </>
  );
}
