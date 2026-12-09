import { useState } from 'react';
import { Plus, Check, Minus, Power } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import FormModal from '../../components/common/FormModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import { permissions } from '../../data/permissions.js';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { formatDate } from '../../utils/format.js';

export default function Employees() {
  const { employees, add, update } = useData();
  const { userId } = useAuth();
  const toast = useToast();
  const audit = useAudit();
  const [dialog, setDialog] = useState(null);
  const isCurrentAccount = (e) => e.id === userId;

  const fields = (current) => [
    { name: 'name', label: 'Full name', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true,
      validate: (v) => employees.some((e) => e.id !== current?.id && e.email.toLowerCase() === v.toLowerCase()) && 'Email already in use.' },
    { name: 'phone', label: 'Mobile', type: 'tel', required: true },
    { name: 'designation', label: 'Designation', required: true },
    { name: 'role', label: 'Access role', type: 'select', required: true, default: 'STAFF', disabled: current && isCurrentAccount(current), options: [{ value: 'STAFF', label: 'Staff' }, { value: 'ADMIN', label: 'Admin' }] },
    { name: 'shift', label: 'Shift', type: 'select', required: true, options: ['Morning', 'Evening', 'Night', 'Full day'] },
    ...(!current ? [{ name: 'password', label: 'Temporary password', type: 'password', required: true, hint: 'At least 8 characters, with a letter and a number' }] : []),
  ];
  const save = async (v) => {
    const result = dialog.item
      ? await update('employees', dialog.item.id, v)
      : await add('employees', { ...v, address: '' });
    if (!result) return null;
    audit(dialog.item ? 'Edited employee' : 'Added employee', 'Employees', v.name);
    toast.success(`${v.name} saved.`);
    return result;
  };
  const toggle = (e) => {
    const status = e.status === 'Active' ? 'Inactive' : 'Active';
    update('employees', e.id, { status });
    audit(status === 'Active' ? 'Activated employee' : 'Deactivated employee', 'Employees', e.name);
    toast.success(`${e.name} is now ${status.toLowerCase()}.`);
  };

  const columns = [
    { key: 'name', header: 'Employee', render: (e) => <div><b>{e.name}</b><small className="block">{e.email}</small></div> },
    { key: 'designation', header: 'Designation' },
    { key: 'role', header: 'Role', render: (e) => <Badge status={e.role} /> },
    { key: 'shift', header: 'Shift' },
    { key: 'joinedOn', header: 'Joined', render: (e) => formatDate(e.joinedOn) },
    { key: 'status', header: 'Status', render: (e) => <Badge status={e.status} /> },
    { key: 'actions', header: '', render: (e) => (
      <RowActions name={e.name} onEdit={() => setDialog({ type: 'form', item: e })}>
        <button className="icon-btn" aria-label={`${e.status === 'Active' ? 'Deactivate' : 'Activate'} ${e.name}`} title={e.status === 'Active' ? 'Deactivate' : 'Activate'}
          disabled={isCurrentAccount(e)} onClick={() => (e.status === 'Active' ? setDialog({ type: 'off', item: e }) : toggle(e))}><Power size={16} /></button>
      </RowActions>
    ) },
  ];

  return (
    <>
      <PageHeader title="Employees & Access" subtitle="Team members and what each role can do">
        <button className="btn btn-primary" onClick={() => setDialog({ type: 'form' })}><Plus size={16} /> Add employee</button>
      </PageHeader>
      <DataTable rows={employees} columns={columns} searchKeys={['name', 'email', 'designation']} searchPlaceholder="Search employee"
        filters={[{ key: 'role', label: 'Role', options: [{ value: 'ADMIN', label: 'Admin' }, { value: 'STAFF', label: 'Staff' }] }, { key: 'status', label: 'Status', options: ['Active', 'Inactive'] }]} />
      <Card title="Role permissions" subtitle="Access is enforced by the backend." flush>
        <div className="table-wrap"><table className="matrix">
          <thead><tr><th>Capability</th><th>Admin</th><th>Staff</th></tr></thead>
          <tbody>{permissions.map(([name, a, s]) => (
            <tr key={name}><td>{name}</td>{[a, s].map((v, i) => <td key={i}>{v ? <Check size={16} className="text-success" aria-label="Allowed" /> : <Minus size={16} className="faint" aria-label="Not allowed" />}</td>)}</tr>
          ))}</tbody>
        </table></div>
      </Card>
      {dialog?.type === 'form' && <FormModal title={dialog.item ? 'Edit employee' : 'Add employee'} fields={fields(dialog.item)} initial={dialog.item} onSubmit={save} onClose={() => setDialog(null)} />}
      {dialog?.type === 'off' && <ConfirmDialog title="Deactivate employee?" confirmLabel="Deactivate" message={`${dialog.item.name} will be marked inactive.`} onConfirm={() => toggle(dialog.item)} onClose={() => setDialog(null)} />}
    </>
  );
}
