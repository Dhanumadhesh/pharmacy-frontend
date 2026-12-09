import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Badge from '../../components/common/Badge.jsx';
import { EmptyState } from '../../components/common/States.jsx';
import MedicineImage from '../../components/medicines/MedicineImage.jsx';
import MedicineDetails from '../../components/medicines/MedicineDetails.jsx';
import { categories } from '../../data/medicines.js';
import { useData } from '../../context/DataContext.jsx';
import { formatMoney } from '../../utils/format.js';

const sorts = {
  name: ['Name A–Z', (a, b) => a.name.localeCompare(b.name)],
  stockHigh: ['Most stock', (a, b) => b.stock - a.stock],
  stockLow: ['Least stock', (a, b) => a.stock - b.stock],
  price: ['Price: low to high', (a, b) => a.price - b.price],
  expiry: ['Earliest expiry', (a, b) => (a.nextExpiry ?? '9999').localeCompare(b.nextExpiry ?? '9999')],
};
const PAGE = 12;

export default function MedicineSearch() {
  const { summaries } = useData();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [sort, setSort] = useState('name');
  const [count, setCount] = useState(PAGE);
  const [view, setView] = useState(null);
  const q = query.trim().toLowerCase();
  const list = summaries.filter((m) =>
    (!q || [m.name, m.brand, m.genericName, m.code].some((v) => v.toLowerCase().includes(q))) &&
    (!category || m.category === category) && (!availability || m.stockStatus === availability)).sort(sorts[sort][1]);
  const reset = (set) => (e) => { set(e.target.value); setCount(PAGE); };

  return (
    <>
      <PageHeader title="Medicine Search" subtitle={`${list.length} of ${summaries.length} medicines`} />
      <div className="card toolbar">
        <label className="search"><Search size={16} /><input value={query} onChange={reset(setQuery)} placeholder="Name, brand, generic name or code" aria-label="Search medicines" /></label>
        <select aria-label="Category" value={category} onChange={reset(setCategory)}><option value="">Category: All</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Availability" value={availability} onChange={reset(setAvailability)}><option value="">Availability: All</option><option value="in">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
        <select aria-label="Sort by" value={sort} onChange={reset(setSort)}>{Object.entries(sorts).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select>
      </div>
      {list.length === 0 ? <div className="card"><EmptyState title="No medicines found" text="Check the spelling or clear the filters." /></div> : (
        <div className="med-grid">
          {list.slice(0, count).map((m) => (
            <button key={m.id} className="med-card" onClick={() => setView(m.id)}>
              <MedicineImage medicine={m} size={52} />
              <b>{m.name}</b>
              <small>{m.genericName} · {m.strength}</small>
              <small>{m.category} · {m.code}</small>
              <div><Badge status={m.stockStatus} /><span>{m.stock} units · {formatMoney(m.price)}</span></div>
            </button>
          ))}
        </div>
      )}
      {count < list.length && <button className="btn center" onClick={() => setCount(count + PAGE)}>Show more ({list.length - count})</button>}
      {view && <MedicineDetails medicineId={view} onClose={() => setView(null)} footer={<Link className="btn btn-primary" to="/staff/billing" state={{ add: view }}>Add to bill</Link>} />}
    </>
  );
}
