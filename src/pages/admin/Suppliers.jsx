import { useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import FormModal from '../../components/common/FormModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import Badge from '../../components/common/Badge.jsx';
import { useData, newId } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';

const fields = [
  { name: 'name', label: 'Supplier name', required: true },
  { name: 'contact', label: 'Contact person', required: true },
  { name: 'phone', label: 'Mobile', type: 'tel', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'city', label: 'City', required: true },
  { name: 'gstin', label: 'GSTIN', required: true, validate: (v) => v.length !== 15 && 'GSTIN has 15 characters.' },
  { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active', required: true },
];

export default function Suppliers() {
  const { suppliers, purchases, add, update, remove } = useData();
  const toast = useToast();
  const audit = useAudit();
  const [dialog, setDialog] = useState(null);

  const save = async (v) => {
    const result = dialog.item
      ? await update('suppliers', dialog.item.id, v)
      : await add('suppliers', { ...v, id: newId('sup') });
    if (!result) return null;
    audit(dialog.item ? 'Edited supplier' : 'Added supplier', 'Suppliers', v.name);
    toast.success(`${v.name} saved.`);
    return result;
  };
  const askDelete = (s) => {
    setDialog({ type: 'delete', item: s });
  };

  const columns = [
    { key: 'name', header: 'Supplier', render: (s) => <div><b>{s.name}</b><small className="block">{s.gstin}</small></div> },
    { key: 'contact', header: 'Contact', render: (s) => <div>{s.contact}<small className="block">{s.phone}</small></div> },
    { key: 'email', header: 'Email' },
    { key: 'city', header: 'City' },
    { key: 'orders', header: 'Orders', align: 'right', value: (s) => purchases.filter((p) => p.supplierId === s.id).length },
    { key: 'status', header: 'Status', render: (s) => <Badge status={s.status} /> },
    { key: 'actions', header: '', render: (s) => <RowActions name={s.name} onEdit={() => setDialog({ type: 'form', item: s })} onDelete={() => askDelete(s)} /> },
  ];

  return (
    <>
      <PageHeader title="Suppliers" subtitle="Distributors and wholesalers you buy from">
        <button className="btn btn-primary" onClick={() => setDialog({ type: 'form' })}><Plus size={16} /> Add supplier</button>
      </PageHeader>
      <DataTable rows={suppliers} columns={columns} searchKeys={['name', 'contact', 'city']} searchPlaceholder="Search supplier, contact or city"
        filters={[{ key: 'status', label: 'Status', options: ['Active', 'Inactive'] }]} />
      {dialog?.type === 'form' && <FormModal title={dialog.item ? 'Edit supplier' : 'Add supplier'} fields={fields} initial={dialog.item} onSubmit={save} onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && <ConfirmDialog title="Deactivate supplier?" confirmLabel="Deactivate" message={`${dialog.item.name} will be deactivated and kept with its purchase history.`} onClose={() => setDialog(null)}
        onConfirm={async () => {
          const result = await remove('suppliers', dialog.item.id);
          if (!result) return null;
          audit('Deactivated supplier', 'Suppliers', dialog.item.name);
          toast.success('Supplier deactivated.');
          return result;
        }} />}
    </>
  );
}
