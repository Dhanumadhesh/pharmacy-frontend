import { Link } from 'react-router-dom';

export default function StatCard({ label, value, hint, icon: Icon, tone = 'teal', to, children, wide }) {
  const body = (
    <>
      <div className="stat-top"><span>{label}</span><span className={`stat-icon tone-${tone}`}><Icon size={17} /></span></div>
      {value !== undefined && <strong className="stat-value">{value}</strong>}
      {children}
      {hint && <small>{hint}</small>}
    </>
  );
  const cls = `stat ${wide ? 'stat-wide' : ''}`;
  return to ? <Link to={to} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}
