import { useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import FormModal from '../../components/common/FormModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { useCurrentUser } from '../../hooks/useCurrentUser.js';
import { formatDate, toDateKey } from '../../utils/format.js';

const removes = ['Damaged', 'Expired disposal', 'Return to supplier', 'Count shortage'];
const types = [...removes, 'Count surplus'];

export default function Adjustments() {
  const { adjustments, batches, medicineById, add } = useData();
  const toast = useToast();
  const audit = useAudit();
  const user = useCurrentUser();
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState(null);
  const batchById = Object.fromEntries(batches.map((b) => [b.id, b]));
  const label = (b) => (b ? `${medicineById[b.medicineId]?.name} · ${b.batchNo}` : 'Removed batch');

  const fields = [
    { name: 'batchId', label: 'Batch', type: 'select', required: true, wide: true, options: batches.map((b) => ({ value: b.id, label: `${label(b)} (${b.quantity} units)` })) },
    { name: 'type', label: 'Adjustment type', type: 'select', required: true, options: types },
    { name: 'quantity', label: 'Units', type: 'number', min: 1, integer: true, required: true,
      validate: (v, all) => removes.includes(all.type) && Number(v) > (batchById[all.batchId]?.quantity ?? 0) && 'Cannot remove more than the batch holds.' },
    { name: 'reason', label: 'Reason', type: 'textarea', required: true, wide: true },
  ];
  const apply = () => {
    const batch = batchById[pending.batchId];
    const change = removes.includes(pending.type) ? -pending.quantity : pending.quantity;
    add('adjustments', { date: toDateKey(), batchId: batch.id, type: pending.type, change, reason: pending.reason, by: user.name });
    audit('Adjusted stock', 'Inventory', `${batch.batchNo}: ${change > 0 ? '+' : ''}${change} (${pending.type})`);
    toast.success('Stock adjusted.');
  };

  const columns = [
    { key: 'date', header: 'Date', render: (a) => formatDate(a.date) },
    { key: 'batch', header: 'Medicine · batch', value: (a) => label(batchById[a.batchId]) },
    { key: 'type', header: 'Type' },
    { key: 'change', header: 'Change', align: 'right', render: (a) => <b className={a.change < 0 ? 'text-danger' : 'text-success'}>{a.change > 0 ? `+${a.change}` : a.change}</b> },
    { key: 'reason', header: 'Reason', sortable: false },
    { key: 'by', header: 'By' },
  ];

  return (
    <>
      <PageHeader title="Stock Adjustment" subtitle="Record damage, returns, disposal and count differences">
        <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus size={16} /> New adjustment</button>
      </PageHeader>
      <DataTable rows={adjustments} columns={columns} initialSort={{ key: 'date', dir: 'desc' }} searchKeys={[(a) => label(batchById[a.batchId]), 'reason', 'by']}
        searchPlaceholder="Search batch, reason or person" filters={[{ key: 'type', label: 'Type', options: [...types, 'Count correction'] }]} />
      {creating && <FormModal title="New stock adjustment" submitLabel="Review" fields={fields} onSubmit={setPending} onClose={() => setCreating(false)} />}
      {pending && <ConfirmDialog title="Apply adjustment?" confirmLabel="Apply" danger={removes.includes(pending.type)} onConfirm={apply} onClose={() => setPending(null)}
        message={`${removes.includes(pending.type) ? 'Remove' : 'Add'} ${pending.quantity} unit(s): ${label(batchById[pending.batchId])}.`} />}
    </>
  );
}
