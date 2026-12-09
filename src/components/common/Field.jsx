import { useId } from 'react';

export default function Field({ label, error, hint, type = 'text', options, required, wide, onChange, value, ...rest }) {
  const id = useId();
  const props = {
    id, value: value ?? '', onChange: (e) => onChange(e.target.value),
    'aria-invalid': !!error, 'aria-describedby': error ? `${id}-e` : undefined, ...rest,
  };
  return (
    <div className={`field ${wide ? 'field-wide' : ''}`}>
      <label htmlFor={id}>{label}{required && <span className="req"> *</span>}</label>
      {type === 'select' ? (
        <select {...props}>
          <option value="">Select…</option>
          {options.map((o) => (typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
        </select>
      ) : type === 'textarea' ? <textarea rows={3} {...props} /> : <input type={type} {...props} />}
      {error ? <small id={`${id}-e`} className="field-error">{error}</small> : hint && <small>{hint}</small>}
    </div>
  );
}
