import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Plus, Minus, Trash2, Eye, CheckCircle2, Banknote, CreditCard, Smartphone, Printer } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { EmptyState } from '../../components/common/States.jsx';
import MedicineImage from '../../components/medicines/MedicineImage.jsx';
import Invoice from '../../components/sales/Invoice.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { useCurrentUser } from '../../hooks/useCurrentUser.js';
import { useCart } from '../../hooks/useCart.js';
import { isExpired } from '../../utils/inventory.js';
import { formatDate, formatMoney } from '../../utils/format.js';

const methods = [['Cash', Banknote], ['UPI', Smartphone], ['Card', CreditCard]];

export default function Billing() {
  const { summaries, batches, medicineById, sales, settings, add } = useData();
  const user = useCurrentUser();
  const toast = useToast();
  const audit = useAudit();
  const location = useLocation();
  const navigate = useNavigate();
  const { items, addItem, setQty, removeItem, clear, total, valid } = useCart(batches, medicineById);
  const [query, setQuery] = useState('');
  const [customer, setCustomer] = useState('');
  const [method, setMethod] = useState('Cash');
  const [rxChecked, setRxChecked] = useState(false);
  const [warning, setWarning] = useState('');
  const [modal, setModal] = useState(null);

  const tryAdd = (id) => {
    const error = addItem(id);
    setWarning(error ? `${medicineById[id].name}: ${error}` : '');
    if (error) toast.error(error);
  };

  // "Add to bill" from Medicine Search arrives through router state.
  const handled = useRef(false);
  useEffect(() => {
    if (location.state?.add && !handled.current) {
      handled.current = true;
      tryAdd(location.state.add);
      navigate('.', { replace: true, state: null });
    }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const q = query.trim().toLowerCase();
  const results = summaries.filter((m) => !q || [m.name, m.brand, m.genericName, m.code].some((v) => v.toLowerCase().includes(q)) ||
    batches.some((b) => b.medicineId === m.id && b.batchNo.toLowerCase() === q)).slice(0, 12);

  // Enter on an exact batch number behaves like a barcode scan.
  const onScan = (e) => {
    e.preventDefault();
    const batch = batches.find((b) => b.batchNo.toLowerCase() === q);
    if (batch && isExpired(batch)) {
      const message = `Batch ${batch.batchNo} expired on ${formatDate(batch.expiryDate)} and cannot be sold.`;
      setWarning(message);
      return toast.error(message);
    }
    const target = batch?.medicineId ?? (results.length === 1 ? results[0].id : null);
    if (!target) return toast.info('Select a medicine from the list.');
    tryAdd(target);
    setQuery('');
  };

  const needsRx = items.some((i) => i.medicine?.prescriptionRequired);
  const draft = () => ({
    invoiceNo: `INV-${Math.max(10000, ...sales.map((s) => Number(s.invoiceNo.slice(4)))) + 1}`,
    date: new Date().toISOString(),
    customer: customer.trim() || 'Walk-in customer',
    paymentMethod: method,
    staffId: user.id,
    staffName: user.name,
    gstRate: settings.gstRate,
    items: items.flatMap((i) => i.lines.map((l) => ({ ...l, medicineId: i.medicineId, name: i.medicine.name }))),
    total,
  });

  const checkout = async () => {
    if (!valid) return toast.error(items.length ? 'Fix the highlighted items before checkout.' : 'The cart is empty.');
    if (needsRx && !rxChecked) return toast.error('Confirm that the prescription has been checked.');
    const sale = await add('sales', { ...draft(), prescriptionChecked: rxChecked });
    if (!sale) return;
    audit('Created invoice', 'Sales', sale.invoiceNo);
    toast.success(`${sale.invoiceNo} saved.`);
    clear(); setCustomer(''); setRxChecked(false); setWarning('');
    setModal({ type: 'done', sale });
  };

  return (
    <>
      <PageHeader title="Sales & Billing" subtitle="Stock is allocated first-expiry, first-out">
        <button className="btn" disabled={!items.length} onClick={() => setModal({ type: 'clear' })}>Clear cart</button>
      </PageHeader>
      <div className="pos">
        <section>
          <form className="card toolbar" onSubmit={onScan}>
            <label className="search"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search medicine, or type a batch number and press Enter" aria-label="Search medicine or batch" /></label>
          </form>
          {warning && <p className="alert alert-danger" role="alert">{warning}</p>}
          {results.length === 0 ? <div className="card"><EmptyState title="No medicine found" /></div> : (
            <div className="pos-grid">
              {results.map((m) => (
                <button key={m.id} className={`pos-item ${m.stock === 0 ? 'unavailable' : ''}`} onClick={() => tryAdd(m.id)}>
                  <MedicineImage medicine={m} size={36} />
                  <span><b>{m.name}</b><small>{m.genericName}</small>
                    <small className={m.stock === 0 ? 'text-danger' : ''}>{m.stock > 0 ? `${m.stock} available · exp ${formatDate(m.nextExpiry)}` : m.expiredQty ? 'Expired — cannot sell' : 'Out of stock'}</small></span>
                  <strong>{formatMoney(m.price)}</strong>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="card cart" aria-label="Current bill">
          <header className="card-head"><h2>Current bill</h2><span className="muted">{items.length} item(s)</span></header>
          {items.length === 0 ? <EmptyState title="Cart is empty" text="Select a medicine to start a bill." /> : (
            <ul className="cart-list">
              {items.map((i) => (
                <li key={i.medicineId}>
                  <div className="cart-row">
                    <b>{i.medicine.name}{i.medicine.prescriptionRequired && <span className="rx">Rx</span>}</b>
                    <button className="icon-btn danger" aria-label={`Remove ${i.medicine.name}`} onClick={() => removeItem(i.medicineId)}><Trash2 size={15} /></button>
                  </div>
                  <div className="cart-row">
                    <div className="stepper">
                      <button aria-label={`Decrease ${i.medicine.name}`} disabled={Number(i.qty) <= 1} onClick={() => setQty(i.medicineId, Number(i.qty) - 1)}><Minus size={14} /></button>
                      <input type="number" min="1" value={i.qty} aria-label={`Quantity of ${i.medicine.name}`} aria-invalid={!i.ok} onChange={(e) => setQty(i.medicineId, e.target.value)} />
                      <button aria-label={`Increase ${i.medicine.name}`} onClick={() => { const err = addItem(i.medicineId); if (err) toast.error(err); }}><Plus size={14} /></button>
                    </div>
                    <strong>{i.ok ? formatMoney(i.subtotal) : '—'}</strong>
                  </div>
                  {i.ok ? i.lines.map((l) => <small key={l.batchId}>{l.batchNo} · exp {formatDate(l.expiryDate)} · {l.quantity} × {formatMoney(l.unitPrice)}</small>)
                    : <small className="field-error" role="alert">{i.error}</small>}
                </li>
              ))}
            </ul>
          )}
          <div className="checkout">
            <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Customer name (optional)" aria-label="Customer name" maxLength={60} />
            <div className="pay" role="group" aria-label="Payment method">
              {methods.map(([m, Icon]) => <button key={m} aria-pressed={method === m} className={method === m ? 'active' : ''} onClick={() => setMethod(m)}><Icon size={16} />{m}</button>)}
            </div>
            {needsRx && <label className="check"><input type="checkbox" checked={rxChecked} onChange={(e) => setRxChecked(e.target.checked)} /> Prescription checked for Rx items</label>}
            <div className="cart-total"><span>Total (incl. GST)</span><strong>{formatMoney(total)}</strong></div>
            <div className="cart-actions">
              <button className="btn" disabled={!valid} onClick={() => setModal({ type: 'preview', sale: draft() })}><Eye size={16} /> Preview</button>
              <button className="btn btn-primary" disabled={!valid} onClick={checkout}><CheckCircle2 size={16} /> Complete sale</button>
            </div>
            <small className="muted">Payment is recorded; no money is processed by this app.</small>
          </div>
        </section>
      </div>

      {modal?.type === 'preview' && <Modal title="Invoice preview" size="lg" onClose={() => setModal(null)} footer={<button className="btn" onClick={() => setModal(null)}>Back to bill</button>}><Invoice sale={modal.sale} settings={settings} draft /></Modal>}
      {modal?.type === 'done' && <Modal title="Sale completed" size="lg" onClose={() => setModal(null)}
        footer={<><button className="btn" onClick={() => setModal(null)}>New sale</button><button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print invoice</button></>}><Invoice sale={modal.sale} settings={settings} /></Modal>}
      {modal?.type === 'clear' && <ConfirmDialog title="Clear this bill?" confirmLabel="Clear cart" message="All items will be removed from the cart." onClose={() => setModal(null)} onConfirm={() => { clear(); setWarning(''); toast.info('Cart cleared.'); }} />}
    </>
  );
}
