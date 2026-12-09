import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Field from '../../components/common/Field.jsx';
import AuthSide from './AuthSide.jsx';
import { validate } from '../../utils/validators.js';

const initial = { name: '', email: '', password: '', confirm: '', role: 'STAFF' };

export default function Register() {
  const { role: signedInRole, register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  if (signedInRole) return <Navigate to={signedInRole === 'ADMIN' ? '/admin' : '/staff'} replace />;

  const fields = [
    { name: 'name', label: 'Full name', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
  ];
  const set = (key) => (v) => setValues((s) => ({ ...s, [key]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(fields, values);
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(values.password)) found.password = 'Use at least 8 characters with a letter and a number.';
    if (values.confirm !== values.password) found.confirm = 'Passwords do not match.';
    setErrors(found);
    setFailure('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const user = await register(values);
      navigate('/login', { state: { registeredEmail: user.email } });
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <AuthSide />
      <section className="login-main">
        <form onSubmit={submit} noValidate>
          <h2>Create your account</h2>
          <p className="muted">Create a staff account for your pharmacy.</p>
          {failure && <p className="alert alert-danger" role="alert">{failure}</p>}
          <Field label="Full name" value={values.name} onChange={set('name')} error={errors.name} autoComplete="name" />
          <Field label="Email" type="email" value={values.email} onChange={set('email')} error={errors.email} autoComplete="username" />
          <Field label="Password" type="password" value={values.password} onChange={set('password')} error={errors.password} hint="At least 8 characters, with a letter and a number" autoComplete="new-password" />
          <Field label="Confirm password" type="password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
                    <Field label="Account type" type="select" value={values.role} onChange={set('role')}
            options={[{ value: 'STAFF', label: 'Staff' }, { value: 'ADMIN', label: 'Admin' }]} />
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
          <p className="auth-switch">Already have an account? <Link className="link" to="/login">Sign in</Link></p>
        </form>
      </section>
    </div>
  );
}
