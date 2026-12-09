import { useState } from 'react';
import DataTable from '../common/DataTable.jsx';
import RowActions from '../common/RowActions.jsx';
import InvoiceModal from './InvoiceModal.jsx';
import { formatDateTime, formatMoney, toDateKey } from '../../utils/format.js';

const medicineText = (s) => [...new Set(s.items.map((i) => i.name))].join(', ');

export default function SalesHistoryTable({ sales, showStaff }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [open, setOpen] = useState(null);
  const invalid = from && to && from > to;
  const rows = sales.filter((s) => {
    const day = toDateKey(s.date);
    return !invalid && (!from || day >= from) && (!to || day <= to);
  });
  const columns = [
    { key: 'invoiceNo', header: 'Invoice', render: (s) => <button className="link" onClick={() => setOpen(s)}>{s.invoiceNo}</button> },
    { key: 'date', header: 'Date & time', render: (s) => formatDateTime(s.date) },
    { key: 'medicines', header: 'Medicines', value: medicineText, render: (s) => <span className="clamp" title={medicineText(s)}>{medicineText(s)}</span> },
    ...(showStaff ? [{ key: 'staffName', header: 'Sold by' }] : []),
    { key: 'paymentMethod', header: 'Payment' },
    { key: 'total', header: 'Total', align: 'right', render: (s) => formatMoney(s.total) },
    { key: 'actions', header: '', render: (s) => <RowActions name={s.invoiceNo} onView={() => setOpen(s)} /> },
  ];
  return (
    <>
      {invalid && <p className="alert alert-danger" role="alert">The “From” date must be on or before the “To” date.</p>}
      <DataTable rows={rows} columns={columns} initialSort={{ key: 'date', dir: 'desc' }}
        searchKeys={['invoiceNo', 'customer', medicineText]} searchPlaceholder="Search invoice, customer or medicine"
        filters={[{ key: 'paymentMethod', label: 'Payment', options: ['Cash', 'UPI', 'Card'] }]}
        toolbar={<>
          <label className="date-filter">From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="date-filter">To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          {(from || to) && <button className="btn btn-sm" onClick={() => { setFrom(''); setTo(''); }}>Clear dates</button>}
        </>} />
      {open && <InvoiceModal sale={open} onClose={() => setOpen(null)} />}
    </>
  );
}
