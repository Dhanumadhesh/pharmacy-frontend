import { useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import FormModal from '../../components/common/FormModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import Badge from '../../components/common/Badge.jsx';
import MedicineCell from '../../components/medicines/MedicineCell.jsx';
import { useData, newId } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { batchStatus } from '../../utils/inventory.js';
import { formatDate, formatMoney, toDateKey } from '../../utils/format.js';

export default function Inventory() {
  const { batches, medicines, suppliers, medicineById, supplierById, settings, add, update, remove } = useData();
  const toast = useToast();
  const audit = useAudit();
  const [dialog, setDialog] = useState(null);
  const rows = batches.map((b) => ({ ...b, medicine: medicineById[b.medicineId]?.name ?? '', status: batchStatus(b, settings.expiringSoonDays) }));

  // Quantity is set only when a batch is created; later changes go through Stock Adjustment.
  const fields = (current) => [
    { name: 'medicineId', label: 'Medicine', type: 'select', required: true, disabled: !!current, options: medicines.map((m) => ({ value: m.id, label: m.name })) },
    { name: 'batchNo', label: 'Batch number', required: true,
      validate: (v, all) => batches.some((b) => b.id !== current?.id && b.medicineId === all.medicineId && b.batchNo.toLowerCase() === v.toLowerCase()) && 'This batch number already exists for the medicine.' },
    { name: 'supplierId', label: 'Supplier', type: 'select', required: true, options: suppliers.map((s) => ({ value: s.id, label: s.name })) },
    { name: 'mfgDate', label: 'Manufacture date', type: 'date', required: true, validate: (v) => v > toDateKey() && 'Cannot be in the future.' },
    { name: 'expiryDate', label: 'Expiry date', type: 'date', required: true,
      validate: (v, all) => (v <= all.mfgDate ? 'Must be after the manufacture date.' : !current && v <= toDateKey() && 'Expired stock cannot be added.') },
    ...(current ? [] : [{ name: 'quantity', label: 'Quantity (units)', type: 'number', min: 1, integer: true, required: true }]),
    { name: 'purchasePrice', label: 'Purchase price (₹)', type: 'number', min: 0.01, step: '0.01', required: true },
    { name: 'sellingPrice', label: 'Selling price (₹)', type: 'number', min: 0.01, step: '0.01', required: true,
      validate: (v, all) => Number(v) > (medicineById[all.medicineId]?.mrp ?? Infinity) && 'Cannot exceed the MRP.' },
    { name: 'rack', label: 'Rack location', required: true },
  ];

  const save = async (values) => {
    const result = dialog.item
      ? await update('batches', dialog.item.id, values)
      : await add('batches', { ...values, id: newId('bat') });
    if (!result) return null;
    audit(dialog.item ? 'Edited batch' : 'Added batch', 'Inventory', values.batchNo);
    toast.success(`Batch ${values.batchNo} saved.`);
    return result;
  };

  const columns = [
    { key: 'medicine', header: 'Medicine', render: (b) => <MedicineCell medicine={medicineById[b.medicineId]} sub={`Batch ${b.batchNo}`} /> },
    { key: 'supplier', header: 'Supplier', value: (b) => supplierById[b.supplierId]?.name ?? '—' },
    { key: 'expiryDate', header: 'Expiry', render: (b) => formatDate(b.expiryDate) },
    { key: 'quantity', header: 'Qty', align: 'right' },
    { key: 'sellingPrice', header: 'Price', align: 'right', render: (b) => formatMoney(b.sellingPrice) },
    { key: 'rack', header: 'Rack' },
    { key: 'status', header: 'Status', render: (b) => <Badge status={b.status} /> },
    { key: 'actions', header: '', render: (b) => <RowActions name={b.batchNo} onEdit={() => setDialog({ type: 'form', item: b })}
      onDelete={() => (b.quantity > 0 ? toast.error('Only empty batches can be deleted. Use Stock Adjustment first.') : setDialog({ type: 'delete', item: b }))} /> },
  ];

  return (
    <>
      <PageHeader title="Batch Inventory" subtitle="Every batch with its own expiry, price and location">
        <button className="btn btn-primary" onClick={() => setDialog({ type: 'form' })}><Plus size={16} /> Add batch</button>
      </PageHeader>
      <DataTable rows={rows} columns={columns} initialSort={{ key: 'expiryDate', dir: 'asc' }} searchKeys={['medicine', 'batchNo', 'rack']} searchPlaceholder="Search medicine, batch or rack"
        filters={[{ key: 'status', label: 'Status', options: [{ value: 'available', label: 'Available' }, { value: 'expiring', label: 'Expiring soon' }, { value: 'expired', label: 'Expired' }, { value: 'depleted', label: 'Depleted' }] },
          { key: 'supplierId', label: 'Supplier', options: suppliers.map((s) => ({ value: s.id, label: s.name })) }]} />
      {dialog?.type === 'form' && <FormModal title={dialog.item ? 'Edit batch' : 'Add batch'} fields={fields(dialog.item)} initial={dialog.item} onSubmit={save} onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && <ConfirmDialog title="Deactivate batch?" confirmLabel="Deactivate" message={`Empty batch ${dialog.item.batchNo} will be deactivated and kept in the inventory history.`} onClose={() => setDialog(null)}
        onConfirm={async () => {
          const result = await remove('batches', dialog.item.id);
          if (!result) return null;
          audit('Deactivated batch', 'Inventory', dialog.item.batchNo);
          toast.success('Batch deactivated.');
          return result;
        }} />}
    </>
  );
}
