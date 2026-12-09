import { Plus, CalendarClock, Boxes, ScanBarcode } from 'lucide-react';

// Left brand panel shared by the Login and Register screens.
export default function AuthSide() {
  return (
    <section className="login-side">
      <div className="brand"><span className="logo"><Plus size={18} strokeWidth={3.5} /></span><b>MediTrack</b></div>
      <div>
        <h1>Know what's on every shelf, and when it expires.</h1>
        <ul>
          <li><CalendarClock size={18} /> Expiry risk at 30, 60 and 90 days</li>
          <li><Boxes size={18} /> Batch-wise inventory</li>
          <li><ScanBarcode size={18} /> First-expiry-first-out billing</li>
        </ul>
      </div>
      <small>Medicine Expiry &amp; Pharmacy Stock Management System</small>
    </section>
  );
}
