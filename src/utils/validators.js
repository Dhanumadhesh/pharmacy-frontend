export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v) => /^[6-9]\d{9}$/.test(String(v).replace(/[\s-]/g, ''));

/** Validates values against a field schema; returns { fieldName: message }. */
export function validate(fields, values) {
  const errors = {};
  for (const f of fields) {
    const raw = values[f.name];
    const v = typeof raw === 'string' ? raw.trim() : raw;
    if (v === '' || v === undefined || v === null) {
      if (f.required) errors[f.name] = `${f.label} is required.`;
      continue;
    }
    if (f.type === 'number') {
      const n = Number(v);
      if (!Number.isFinite(n)) errors[f.name] = 'Enter a number.';
      else if (n < (f.min ?? 0)) errors[f.name] = `Must be at least ${f.min ?? 0}.`;
      else if (f.integer && !Number.isInteger(n)) errors[f.name] = 'Enter a whole number.';
    }
    if (f.type === 'email' && !isEmail(v)) errors[f.name] = 'Enter a valid email address.';
    if (f.type === 'tel' && !isPhone(v)) errors[f.name] = 'Enter a 10-digit mobile number.';
    if (!errors[f.name] && f.validate) {
      const msg = f.validate(v, values);
      if (msg) errors[f.name] = msg;
    }
  }
  return errors;
}
