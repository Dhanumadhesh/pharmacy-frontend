import Modal from '../common/Modal.jsx';
import MedicineImage from './MedicineImage.jsx';
import BatchList from '../inventory/BatchList.jsx';
import Badge from '../common/Badge.jsx';
import { useData } from '../../context/DataContext.jsx';

export default function MedicineDetails({ medicineId, onClose, showCost, footer }) {
  const { summaries, batches, settings } = useData();
  const m = summaries.find((x) => x.id === medicineId);
  if (!m) return null;
  const facts = [['Code', m.code], ['Generic name', m.genericName], ['Brand', m.brand], ['Category', m.category], ['Form', `${m.form}, ${m.strength}`],
    ['Manufacturer', m.manufacturer], ['Reorder level', m.reorderLevel], ['Prescription', m.prescriptionRequired ? 'Required' : 'Not required']];
  return (
    <Modal title="Medicine details" size="lg" onClose={onClose} footer={footer}>
      <div className="detail-head">
        <MedicineImage medicine={m} size={72} />
        <div><h3>{m.name}</h3><p>{m.stock} sellable units{m.expiredQty > 0 && ` · ${m.expiredQty} expired units blocked`}</p><Badge status={m.stockStatus} /></div>
      </div>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <h4>Batch-wise stock (FEFO order)</h4>
      <BatchList medicineId={m.id} batches={batches} soonDays={settings.expiringSoonDays} showCost={showCost} />
    </Modal>
  );
}
