import { useId, useState } from 'react';
import Modal from './Modal.jsx';
import Field from './Field.jsx';
import { validate } from '../../utils/validators.js';

/** Schema-driven create/edit dialog with client-side validation. */
export default function FormModal({ title, fields, initial = {}, submitLabel = 'Save', onSubmit, onClose, children }) {
  const formId = useId();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? f.default ?? ''])));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const found = validate(fields, values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const clean = Object.fromEntries(fields.map((f) => {
      const v = values[f.name];
      return [f.name, f.type === 'number' ? Number(v) : typeof v === 'string' ? v.trim() : v];
    }));
    setBusy(true);
    try {
      const result = await onSubmit(clean);
      if (result !== null) onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}
      footer={<>
        <button type="button" className="btn" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="submit" form={formId} className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
      </>}>
      <form id={formId} className="form-grid" onSubmit={submit} noValidate>
        {fields.map(({ name, default: _d, validate: _v, integer: _i, ...f }) => (
          <Field key={name} name={name} {...f} value={values[name]} error={errors[name]}
            onChange={(v) => setValues((s) => ({ ...s, [name]: v }))} />
        ))}
        {children}
      </form>
    </Modal>
  );
}
