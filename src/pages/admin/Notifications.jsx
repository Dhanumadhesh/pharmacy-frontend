import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck, AlertTriangle, CalendarClock, TrendingDown } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import { EmptyState } from '../../components/common/States.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';

const meta = {
  Expired: [AlertTriangle, '/admin/expiry'],
  Expiring: [CalendarClock, '/admin/expiry'],
  'Low stock': [TrendingDown, '/admin/purchases'],
  'Pending approval': [CalendarClock, '/admin/purchases'],
};

export default function Notifications() {
  const { notifications, readNotifications, markRead, markAllRead } = useData();
  const toast = useToast();
  const [type, setType] = useState('All');
  const list = notifications.filter((n) => type === 'All' || n.type === type);
  const unread = notifications.filter((n) => !readNotifications.includes(n.id));
  return (
    <>
      <PageHeader title="Alert Centre" subtitle={`${unread.length} unread of ${notifications.length} alerts`}>
        <button className="btn" disabled={!unread.length} onClick={() => { markAllRead(); toast.success('All alerts marked as read.'); }}><CheckCheck size={16} /> Mark all read</button>
      </PageHeader>
      <Tabs active={type} onChange={setType} tabs={['All', ...Object.keys(meta)].map((t) => ({ value: t, label: t, count: notifications.filter((n) => t === 'All' || n.type === t).length }))} />
      <div className="card">
        {list.length === 0 ? <EmptyState title="No alerts" text="Everything in this category is under control." /> : (
          <ul className="alerts">{list.map((n) => {
            const [Icon, to] = meta[n.type] ?? [AlertTriangle, '/admin/notifications'];
            const read = readNotifications.includes(n.id);
            return (
              <li key={n.id} className={read ? 'read' : ''}>
                <span className={`stat-icon tone-${n.tone === 'danger' ? 'red' : 'amber'}`}><Icon size={17} /></span>
                <div><b>{n.title}</b><small>{n.text}</small></div>
                <Link className="btn btn-sm" to={to}>Review</Link>
                <button className="btn btn-sm" disabled={read} onClick={() => markRead([n.id])}>{read ? 'Read' : 'Mark read'}</button>
              </li>
            );
          })}</ul>
        )}
      </div>
      <p className="muted small">Alerts are calculated from live inventory by the backend. Email and SMS delivery are not configured.</p>
    </>
  );
}
