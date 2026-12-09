import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useData } from '../../context/DataContext.jsx';
import Field from '../../components/common/Field.jsx';
import AuthSide from './AuthSide.jsx';
import { isEmail } from '../../utils/validators.js';

export default function Login() {
  const { role, login } = useAuth();
  const { log } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const registeredEmail = useLocation().state?.registeredEmail;
  const [email, setEmail] = useState(registeredEmail ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  if (role) return <Navigate to={role === 'ADMIN' ? '/admin' : '/staff'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!isEmail(email)) found.email = 'Enter a valid email address.';
    if (!password) found.password = 'Enter your password.';
    setErrors(found);
    setFailure('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const user = await login(email, password);
      log(user.name, 'Signed in', 'Auth', `${user.role === 'ADMIN' ? 'Admin' : 'Staff'} account`);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`);
      navigate(user.role === 'ADMIN' ? '/admin' : '/staff');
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
          <h2>Sign in</h2>
          <p className="muted">Use the email and password you registered with.</p>
          {registeredEmail && !failure && <p className="alert alert-info">Account created. Sign in to continue.</p>}
          {failure && <p className="alert alert-danger" role="alert">{failure}</p>}
          <Field label="Email" type="email" value={email} onChange={setEmail} error={errors.email} autoComplete="username" />
          <Field label="Password" type="password" value={password} onChange={setPassword} error={errors.password} autoComplete="current-password" />
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="auth-switch">New to MediTrack? <Link className="link" to="/register">Create an account</Link></p>
          <hr className="auth-divider" />
          <p className="alert alert-info">Sign-in is verified by the pharmacy backend. Use an account configured by your administrator.</p>
        </form>
      </section>
    </div>
  );
}
