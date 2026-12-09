import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import Badge from '../../components/common/Badge.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import MedicineCell from '../../components/medicines/MedicineCell.jsx';
import MedicineDetails from '../../components/medicines/MedicineDetails.jsx';
import { useData } from '../../context/DataContext.jsx';
import { batchStatus, daysUntil } from '../../utils/inventory.js';
import { formatDate } from '../../utils/format.js';

export default function Stock() {
  const { batches, medicineById, summaries, settings } = useData();
  const [tab, setTab] = useState('all');
  const [view, setView] = useState(null);
  const rows = batches.filter((b) => b.quantity > 0 && medicineById[b.medicineId])
    .map((b) => ({ ...b, medicine: medicineById[b.medicineId].name, status: batchStatus(b, settings.expiringSoonDays) }));
  const shown = tab === 'all' ? rows : rows.filter((r) => r.status === tab);
  const expired = rows.filter((r) => r.status === 'expired').length;
  const shortages = summaries.filter((m) => m.stockStatus !== 'in');

  const columns = [
    { key: 'medicine', header: 'Medicine', render: (b) => <MedicineCell medicine={medicineById[b.medicineId]} /> },
    { key: 'batchNo', header: 'Batch' },
    { key: 'rack', header: 'Rack' },
    { key: 'expiryDate', header: 'Expiry', render: (b) => <div>{formatDate(b.expiryDate)}<small className={`block ${b.status === 'expired' ? 'text-danger' : ''}`}>{b.status === 'expired' ? 'Do not sell' : `${daysUntil(b.expiryDate)} days left`}</small></div> },
    { key: 'quantity', header: 'Units', align: 'right' },
    { key: 'status', header: 'Status', render: (b) => <Badge status={b.status} /> },
    { key: 'actions', header: '', render: (b) => <RowActions name={b.medicine} onView={() => setView(b.medicineId)} /> },
  ];

  return (
    <>
      <PageHeader title="Stock & Expiry Check" subtitle="Batch-wise availability, earliest expiry first" />
      {expired > 0 && <p className="alert alert-danger">{expired} expired batch(es) are on the shelf. They are blocked from billing; set them aside and inform the owner.</p>}
      {shortages.length > 0 && (
        <p className="alert alert-warning">Low or out of stock: {shortages.map((m, i) => <span key={m.id}>{i > 0 && ', '}<button className="link" onClick={() => setView(m.id)}>{m.name} ({m.stock})</button></span>)}</p>
      )}
      <Tabs active={tab} onChange={setTab} tabs={[['all', 'All'], ['available', 'Available'], ['expiring', 'Expiring soon'], ['expired', 'Expired']].map(([value, label]) => ({ value, label, count: value === 'all' ? rows.length : rows.filter((r) => r.status === value).length }))} />
      <DataTable key={tab} rows={shown} columns={columns} initialSort={{ key: 'expiryDate', dir: 'asc' }} searchKeys={['medicine', 'batchNo', 'rack']} searchPlaceholder="Search medicine, batch or rack" />
      {view && <MedicineDetails medicineId={view} onClose={() => setView(null)} />}
    </>
  );
}
