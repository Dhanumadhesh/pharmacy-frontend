import { Download } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { downloadCsv } from '../../utils/csv.js';
import { formatDateTime } from '../../utils/format.js';

const columns = [
  { key: 'date', header: 'Time', render: (l) => formatDateTime(l.date) },
  { key: 'user', header: 'User' },
  { key: 'action', header: 'Action' },
  { key: 'module', header: 'Module' },
  { key: 'details', header: 'Details', sortable: false },
];

export default function AuditLogs() {
  const { auditLogs } = useData();
  const toast = useToast();
  return (
    <>
      <PageHeader title="Audit Logs" subtitle="Who did what, and when">
        <button className="btn" onClick={() => { downloadCsv('audit-log.csv', columns, auditLogs); toast.success('CSV downloaded.'); }}><Download size={16} /> Export CSV</button>
      </PageHeader>
      <p className="alert alert-info">These audit records are stored by the backend and cannot be edited from this screen.</p>
      <DataTable rows={auditLogs} columns={columns} initialSort={{ key: 'date', dir: 'desc' }} searchKeys={['user', 'action', 'details']} searchPlaceholder="Search user, action or details"
        filters={[{ key: 'module', label: 'Module', options: [...new Set(auditLogs.map((l) => l.module))].sort() }, { key: 'user', label: 'User', options: [...new Set(auditLogs.map((l) => l.user))].sort() }]} />
    </>
  );
}
