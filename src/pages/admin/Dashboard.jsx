import { Link } from 'react-router-dom';
import { Pill, Boxes, Layers, TrendingDown, Ban, CalendarClock, ReceiptText } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import { EmptyState } from '../../components/common/States.jsx';
import BarsChart from '../../components/dashboard/Charts.jsx';
import MedicineCell from '../../components/medicines/MedicineCell.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useCurrentUser } from '../../hooks/useCurrentUser.js';
import { expiringWithin, isExpired, daysUntil } from '../../utils/inventory.js';
import { dailyTotals, expiryBuckets, todaySummary, sum } from '../../utils/analytics.js';
import { formatDate, formatDateTime, formatMoney, formatMoneyShort, formatNumber } from '../../utils/format.js';

export default function Dashboard() {
  const { medicines, summaries, batches, sales, purchases, auditLogs, medicineById } = useData();
  const user = useCurrentUser();
  const today = todaySummary(sales, purchases);
  const active = batches.filter((b) => b.quantity > 0 && !isExpired(b));
  const low = summaries.filter((m) => m.stockStatus !== 'in').sort((a, b) => a.stock - b.stock);
  const expired = summaries.filter((m) => m.expiredQty > 0);
  const buckets = expiryBuckets(batches);
  const risky = active.filter((b) => daysUntil(b.expiryDate) <= 90).sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(' ')[0]}`} subtitle={`Business overview for ${formatDate(new Date())}`}>
        <Link className="btn" to="/admin/reports">View reports</Link>
        <Link className="btn btn-primary" to="/admin/purchases">New purchase</Link>
      </PageHeader>

      <div className="stats">
        <StatCard label="Registered medicines" value={medicines.length} icon={Pill} to="/admin/medicines" hint="In catalogue" />
        <StatCard label="Available stock" value={formatNumber(sum(summaries, (m) => m.stock))} icon={Boxes} to="/admin/inventory" hint="Sellable units" />
        <StatCard label="Active batches" value={active.length} icon={Layers} to="/admin/inventory" hint="In stock, not expired" />
        <StatCard label="Low-stock medicines" value={low.length} icon={TrendingDown} tone="amber" to="/admin/notifications" hint="At or below reorder level" />
        <StatCard label="Expired medicines" value={expired.length} icon={Ban} tone="red" to="/admin/expiry" hint="With expired stock on shelf" />
        <StatCard label="Medicines expiring soon" icon={CalendarClock} tone="amber" to="/admin/expiry">
          <div className="windows">{[30, 60, 90].map((d) => <div key={d}><strong>{expiringWithin(batches, d)}</strong><small>{d} days</small></div>)}</div>
        </StatCard>
        <StatCard label="Today's sales & purchases" icon={ReceiptText} to="/admin/sales" wide>
          <div className="windows">
            <div><strong>{formatMoneyShort(today.salesAmount)}</strong><small>{today.salesCount} sales</small></div>
            <div><strong>{formatMoneyShort(today.purchaseAmount)}</strong><small>{today.purchaseCount} purchase orders</small></div>
          </div>
        </StatCard>
      </div>

      <div className="grid grid-2-1">
        <Card title="Sales and purchases" subtitle="Last 14 days" to="/admin/reports" linkLabel="Reports">
          <BarsChart money label="Daily sales and purchase value for 14 days" data={dailyTotals(sales, purchases)}
            series={[{ key: 'sales', name: 'Sales', color: '#0f766e' }, { key: 'purchases', name: 'Purchases', color: '#d97706' }]} />
        </Card>
        <Card title="Expiry overview" subtitle="Stock at cost value" to="/admin/expiry" linkLabel="Analyse">
          <ul className="meter-list">
            {buckets.map((b, i) => (
              <li key={b.name}>
                <div><span>{b.name}</span><b>{formatMoneyShort(b.value)}</b></div>
                <div className="meter"><span className={`m${i}`} style={{ width: `${(b.value / Math.max(1, ...buckets.map((x) => x.value))) * 100}%` }} /></div>
                <small>{b.batches} batches · {b.units} units</small>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid grid-3">
        <Card title="Low stock" to="/admin/purchases" linkLabel="Reorder">
          {low.length === 0 ? <EmptyState title="Stock levels are healthy" /> : (
            <ul className="list">{low.slice(0, 5).map((m) => (
              <li key={m.id}><MedicineCell medicine={m} sub={`${m.stock} left · reorder at ${m.reorderLevel}`} /><Badge status={m.stockStatus} /></li>
            ))}</ul>
          )}
        </Card>
        <Card title="Next to expire" to="/admin/expiry">
          {risky.length === 0 ? <EmptyState title="No expiry risk in 90 days" /> : (
            <ul className="list">{risky.slice(0, 5).map((b) => (
              <li key={b.id}><MedicineCell medicine={medicineById[b.medicineId]} sub={`${b.batchNo} · ${formatDate(b.expiryDate)}`} />
                <Badge tone={daysUntil(b.expiryDate) <= 30 ? 'danger' : 'warning'}>{daysUntil(b.expiryDate)}d</Badge></li>
            ))}</ul>
          )}
        </Card>
        <Card title="Recent activity" to="/admin/audit">
          <ul className="timeline">{auditLogs.slice(0, 6).map((l) => (
            <li key={l.id}><b>{l.action}</b><span>{l.user} · {l.module === 'Sales' ? `${l.details}` : l.details}</span><small>{formatDateTime(l.date)}</small></li>
          ))}</ul>
        </Card>
      </div>
      <p className="muted small">Today's sales total: {formatMoney(today.salesAmount)}. Figures are based on live backend records.</p>
    </>
  );
}
