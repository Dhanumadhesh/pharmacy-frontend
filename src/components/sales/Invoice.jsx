import { formatDate, formatDateTime, formatMoney } from '../../utils/format.js';

/** Prices include GST; the tax portion is shown for information. */
export default function Invoice({ sale, settings, draft }) {
  const rate = sale.gstRate ?? settings.gstRate;
  const tax = sale.total - sale.total / (1 + rate / 100);
  return (
    <div className="invoice print-area">
      <div className="invoice-head">
        <div><h3>{settings.pharmacyName}</h3><p>{settings.address}</p><p>Ph {settings.phone} · GSTIN {settings.gstin}</p><p>Drug licence {settings.licenseNo}</p></div>
        <div className="right"><b>{draft ? 'PREVIEW — not a bill' : sale.invoiceNo}</b><p>{formatDateTime(sale.date)}</p></div>
      </div>
      <p><b>Customer:</b> {sale.customer} &nbsp; <b>Payment:</b> {sale.paymentMethod} &nbsp; <b>Served by:</b> {sale.staffName}</p>
      <table>
        <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th className="right">Qty</th><th className="right">Rate</th><th className="right">Amount</th></tr></thead>
        <tbody>
          {sale.items.map((l) => (
            <tr key={l.batchId + l.name}>
              <td>{l.name}</td><td>{l.batchNo}</td><td>{formatDate(l.expiryDate)}</td>
              <td className="right">{l.quantity}</td><td className="right">{formatMoney(l.unitPrice)}</td><td className="right">{formatMoney(l.quantity * l.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="totals">
        <div><span>Taxable value</span><span>{formatMoney(sale.total - tax)}</span></div>
        <div><span>GST included ({rate}%)</span><span>{formatMoney(tax)}</span></div>
        <div className="grand"><span>Total</span><span>{formatMoney(sale.total)}</span></div>
      </div>
      <p className="invoice-foot">{settings.invoiceFooter}</p>
    </div>
  );
}
