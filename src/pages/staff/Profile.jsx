import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Pencil, KeyRound } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Field from '../../components/common/Field.jsx';
import Badge from '../../components/common/Badge.jsx';
import FormModal from '../../components/common/FormModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { useCurrentUser } from '../../hooks/useCurrentUser.js';
import { formatDate } from '../../utils/format.js';

const profileFields = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'phone', label: 'Mobile', type: 'tel', required: true },
  { name: 'address', label: 'Address' },
];
const empty = { current: '', next: '', confirm: '' };

export default function Profile() {
  const { updateProfile, changePassword } = useData();
  const { signOut } = useAuth();
  const user = useCurrentUser();
  const toast = useToast();
  const audit = useAudit();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const [pw, setPw] = useState(empty);
  const [errors, setErrors] = useState({});

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    const found = {};
    if (!pw.current) found.current = 'Enter your current password.';
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pw.next)) found.next = 'Use at least 8 characters with a letter and a number.';
    else if (pw.next === pw.current) found.next = 'Choose a different password.';
    if (pw.confirm !== pw.next) found.confirm = 'Passwords do not match.';
    setErrors(found);
    if (Object.keys(found).length) return;
    const result = await changePassword(pw.current, pw.next);
    if (!result) return;
    setPw(empty);
    toast.success('Password changed. Please sign in again.');
    navigate('/login', { replace: true });
  };
  const set = (key) => (v) => setPw((s) => ({ ...s, [key]: v }));
  const facts = [['Full name', user.name], ['Email', user.email], ['Mobile', user.phone], ['Address', user.address || '—'], ['Designation', user.designation], ['Shift', user.shift], ['Joined', formatDate(user.joinedOn)]];

  return (
    <>
      <PageHeader title="Profile & Account">
        <button className="btn btn-danger-outline" onClick={() => setDialog('logout')}><LogOut size={16} /> Log out</button>
      </PageHeader>
      <div className="grid grid-2">
        <Card title="Personal information" actions={<button className="btn btn-sm" onClick={() => setDialog('edit')}><Pencil size={14} /> Edit profile</button>}>
          <p>Role: <Badge status={user.role} /> <span className="muted small">Set by the owner; you cannot change it.</span></p>
          <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </Card>
        <Card title="Change password" subtitle="All active sessions end after a password change">
          <form onSubmit={submitPasswordChange} noValidate>
            <Field label="Current password" type="password" value={pw.current} onChange={set('current')} error={errors.current} autoComplete="off" />
            <Field label="New password" type="password" value={pw.next} onChange={set('next')} error={errors.next} autoComplete="new-password" />
            <Field label="Confirm new password" type="password" value={pw.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
            <button className="btn btn-primary"><KeyRound size={16} /> Update password</button>
          </form>
        </Card>
      </div>
      {dialog === 'edit' && <FormModal title="Edit profile" fields={profileFields} initial={user} onClose={() => setDialog(null)}
        onSubmit={async (v) => {
          const result = await updateProfile(user.id, v);
          if (!result) return null;
          audit('Updated profile', 'Profile', v.name);
          toast.success('Profile updated.');
          return result;
        }} />}
      {dialog === 'logout' && <ConfirmDialog title="Log out?" confirmLabel="Log out" message="You will return to the sign-in screen." onClose={() => setDialog(null)} onConfirm={() => { signOut(); navigate('/login'); }} />}
    </>
  );
}
