const map = {
  available: ['success', 'Available'], expiring: ['warning', 'Expiring soon'], expired: ['danger', 'Expired'], depleted: ['neutral', 'Depleted'],
  in: ['success', 'In stock'], low: ['warning', 'Low stock'], out: ['danger', 'Out of stock'],
  Active: ['success'], Inactive: ['neutral'], Received: ['success'], Ordered: ['info'], Cancelled: ['neutral'], ADMIN: ['info', 'Admin'], STAFF: ['neutral', 'Staff'],
};
export default function Badge({ status, tone, children }) {
  const [t, label] = map[status] ?? ['neutral', status];
  return <span className={`badge badge-${tone ?? t}`}>{children ?? label ?? status}</span>;
}
