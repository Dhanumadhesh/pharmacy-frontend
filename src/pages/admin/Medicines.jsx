import { useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import FormModal from '../../components/common/FormModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import Badge from '../../components/common/Badge.jsx';
import MedicineCell from '../../components/medicines/MedicineCell.jsx';
import MedicineDetails from '../../components/medicines/MedicineDetails.jsx';
import { categories, forms } from '../../data/medicines.js';
import { useData, newId } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { formatMoney } from '../../utils/format.js';

export default function Medicines() {
  const { summaries, medicines, batches, add, update, remove } = useData();
  const toast = useToast();
  const audit = useAudit();
  const [dialog, setDialog] = useState(null);

  const fields = (current) => [
    { name: 'name', label: 'Medicine name', required: true,
      validate: (v) => medicines.some((m) => m.id !== current?.id && m.name.toLowerCase() === v.toLowerCase()) && 'A medicine with this name already exists.' },
    { name: 'genericName', label: 'Generic name', required: true },
    { name: 'brand', label: 'Brand', required: true },
    { name: 'strength', label: 'Strength / pack', required: true },
    { name: 'category', label: 'Category', type: 'select', options: categories, required: true },
    { name: 'form', label: 'Dosage form', type: 'select', options: forms, required: true },
    { name: 'manufacturer', label: 'Manufacturer', required: true },
    { name: 'mrp', label: 'MRP per unit (₹)', type: 'number', min: 0.01, step: '0.01', required: true },
    { name: 'reorderLevel', label: 'Reorder level', type: 'number', integer: true, required: true },
    { name: 'prescriptionRequired', label: 'Prescription', type: 'select', options: ['Required', 'Not required'], required: true },
  ];

  const save = async (values) => {
    const record = { ...values, prescriptionRequired: values.prescriptionRequired === 'Required' };
    let result;
    if (dialog.item) result = await update('medicines', dialog.item.id, record);
    else {
      const next = Math.max(1000, ...medicines.map((m) => Number(m.code?.match(/\d+$/)?.[0] ?? 1000))) + 1;
      result = await add('medicines', { ...record, id: newId('med'), code: `MED-${next}`, image: null });
    }
    if (!result) return null;
    audit(dialog.item ? 'Edited medicine' : 'Added medicine', 'Catalogue', record.name);
    toast.success(`${record.name} ${dialog.item ? 'updated' : 'added'}.`);
    return result;
  };

  const askDelete = (m) => {
    if (batches.some((b) => b.medicineId === m.id && b.quantity > 0)) return toast.error(`${m.name} still has stock. Clear its batches before deleting.`);
    setDialog({ type: 'delete', item: m });
  };

  const columns = [
    { key: 'name', header: 'Medicine', render: (m) => <MedicineCell medicine={m} /> },
    { key: 'code', header: 'Code' },
    { key: 'category', header: 'Category' },
    { key: 'mrp', header: 'MRP', align: 'right', render: (m) => formatMoney(m.mrp) },
    { key: 'stock', header: 'Stock', align: 'right' },
    { key: 'stockStatus', header: 'Status', render: (m) => <Badge status={m.stockStatus} /> },
    { key: 'actions', header: '', render: (m) => <RowActions name={m.name} onView={() => setDialog({ type: 'view', item: m })} onEdit={() => setDialog({ type: 'form', item: m })} onDelete={() => askDelete(m)} /> },
  ];

  return (
    <>
      <PageHeader title="Medicine Catalogue" subtitle={`${medicines.length} registered medicines`}>
        <button className="btn btn-primary" onClick={() => setDialog({ type: 'form' })}><Plus size={16} /> Add medicine</button>
      </PageHeader>
      <DataTable rows={summaries} columns={columns} searchKeys={['name', 'genericName', 'brand', 'code']} searchPlaceholder="Search name, generic, brand or code"
        filters={[{ key: 'category', label: 'Category', options: categories }, { key: 'form', label: 'Form', options: forms },
          { key: 'stockStatus', label: 'Stock', options: [{ value: 'in', label: 'In stock' }, { value: 'low', label: 'Low stock' }, { value: 'out', label: 'Out of stock' }] }]} />
      {dialog?.type === 'form' && (
        <FormModal title={dialog.item ? 'Edit medicine' : 'Add medicine'} fields={fields(dialog.item)} onSubmit={save} onClose={() => setDialog(null)}
          initial={dialog.item ? { ...dialog.item, prescriptionRequired: dialog.item.prescriptionRequired ? 'Required' : 'Not required' } : {}}>
          <p className="alert alert-info field-wide">Medicine images are not supported by the current API.</p>
        </FormModal>
      )}
      {dialog?.type === 'view' && <MedicineDetails medicineId={dialog.item.id} showCost onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && (
        <ConfirmDialog title="Deactivate medicine?" confirmLabel="Deactivate" onClose={() => setDialog(null)}
          message={`${dialog.item.name} will be deactivated and kept in the catalogue history.`}
          onConfirm={async () => {
            const result = await remove('medicines', dialog.item.id);
            if (!result) return null;
            audit('Deactivated medicine', 'Catalogue', dialog.item.name);
            toast.success('Medicine deactivated.');
            return result;
          }} />
      )}
    </>
  );
}
