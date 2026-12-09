import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText, IndianRupee, Pill, TrendingDown, CalendarClock, ScanBarcode, Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import { EmptyState } from '../../components/common/States.jsx';
import MedicineCell from '../../components/medicines/MedicineCell.jsx';
import InvoiceModal from '../../components/sales/InvoiceModal.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useCurrentUser } from '../../hooks/useCurrentUser.js';
import { daysUntil, isExpired } from '../../utils/inventory.js';
import { sum } from '../../utils/analytics.js';
import { formatDate, formatDateTime, formatMoney, toDateKey } from '../../utils/format.js';

export default function StaffDashboard() {
  const { sales, summaries, batches, medicineById } = useData();
  const user = useCurrentUser();
  const [open, setOpen] = useState(null);
  const mine = sales.filter((s) => s.staffId === user.id).sort((a, b) => b.date.localeCompare(a.date));
  const today = mine.filter((s) => toDateKey(s.date) === toDateKey());
  const low = summaries.filter((m) => m.stockStatus !== 'in').sort((a, b) => a.stock - b.stock);
  const soon = batches.filter((b) => b.quantity > 0 && !isExpired(b) && daysUntil(b.expiryDate) <= 30).sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} subtitle={`${user.shift} shift · ${formatDate(new Date())}`}>
        <Link className="btn" to="/staff/medicines"><Search size={16} /> Search medicine</Link>
        <Link className="btn btn-primary" to="/staff/billing"><ScanBarcode size={16} /> New sale</Link>
      </PageHeader>
      <div className="stats stats-5">
        <StatCard label="My sales today" value={today.length} icon={ReceiptText} to="/staff/history" />
        <StatCard label="My sales amount" value={formatMoney(sum(today, (s) => s.total))} icon={IndianRupee} to="/staff/history" />
        <StatCard label="Available for sale" value={summaries.filter((m) => m.stock > 0).length} icon={Pill} to="/staff/medicines" hint="Medicines with valid stock" />
        <StatCard label="Low-stock alerts" value={low.length} icon={TrendingDown} tone="amber" to="/staff/stock" />
        <StatCard label="Expiring in 30 days" value={soon.length} icon={CalendarClock} tone="amber" to="/staff/stock" hint="Batches" />
      </div>
      <div className="grid grid-2">
        <Card title="Low stock" to="/staff/stock">
          {low.length ? <ul className="list">{low.slice(0, 5).map((m) => <li key={m.id}><MedicineCell medicine={m} sub={`${m.stock} units left`} /><Badge status={m.stockStatus} /></li>)}</ul> : <EmptyState title="No low-stock alerts" />}
        </Card>
        <Card title="Expiring soon" subtitle="Dispense these first" to="/staff/stock">
          {soon.length ? <ul className="list">{soon.slice(0, 5).map((b) => <li key={b.id}><MedicineCell medicine={medicineById[b.medicineId]} sub={`${b.batchNo} · ${b.quantity} units`} /><Badge tone="warning">{daysUntil(b.expiryDate)} days</Badge></li>)}</ul> : <EmptyState title="Nothing expiring within 30 days" />}
        </Card>
      </div>
      <Card title="My recent transactions" to="/staff/history" flush>
        {mine.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>Invoice</th><th>Time</th><th>Customer</th><th>Payment</th><th className="right">Total</th></tr></thead>
            <tbody>{mine.slice(0, 6).map((s) => (
              <tr key={s.id}>
                <td data-label="Invoice"><button className="link" onClick={() => setOpen(s)}>{s.invoiceNo}</button></td>
                <td data-label="Time">{formatDateTime(s.date)}</td><td data-label="Customer">{s.customer}</td><td data-label="Payment">{s.paymentMethod}</td>
                <td data-label="Total" className="right">{formatMoney(s.total)}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <EmptyState title="No sales yet" />}
      </Card>
      {open && <InvoiceModal sale={open} onClose={() => setOpen(null)} />}
    </>
  );
}
