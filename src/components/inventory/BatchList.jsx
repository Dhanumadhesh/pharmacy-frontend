import Badge from '../common/Badge.jsx';
import { EmptyState } from '../common/States.jsx';
import { batchStatus, daysUntil, sellableBatches } from '../../utils/inventory.js';
import { formatDate, formatMoney } from '../../utils/format.js';

/** Batches of one medicine in FEFO order, with the next batch to sell marked. */
export default function BatchList({ medicineId, batches, soonDays, showCost }) {
  const own = batches.filter((b) => b.medicineId === medicineId).sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  if (!own.length) return <EmptyState title="No batches" text="No stock has been received for this medicine." />;
  const first = sellableBatches(batches, medicineId)[0]?.id;
  return (
    <ul className="batch-list">
      {own.map((b) => {
        const status = batchStatus(b, soonDays);
        const days = daysUntil(b.expiryDate);
        return (
          <li key={b.id} className={`batch batch-${status}`}>
            <div>
              <b>{b.batchNo}</b>{b.id === first && <span className="fefo">Sell first</span>}
              <small>Rack {b.rack} · {formatMoney(b.sellingPrice)}/unit{showCost && ` · cost ${formatMoney(b.purchasePrice)}`}</small>
            </div>
            <div><b>{formatDate(b.expiryDate)}</b><small>{days <= 0 ? 'Do not sell' : `${days} days left`}</small></div>
            <div><b>{b.quantity}</b><small>units</small></div>
            <Badge status={status} />
          </li>
        );
      })}
    </ul>
  );
}
