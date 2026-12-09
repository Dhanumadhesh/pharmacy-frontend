import { Printer } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Invoice from './Invoice.jsx';
import { useData } from '../../context/DataContext.jsx';

export default function InvoiceModal({ sale, onClose }) {
  const { settings } = useData();
  return (
    <Modal title={`Invoice ${sale.invoiceNo}`} size="lg" onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Close</button><button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print invoice</button></>}>
      <Invoice sale={sale} settings={settings} />
    </Modal>
  );
}
