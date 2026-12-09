import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Field from '../../components/common/Field.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../components/common/Toast.jsx';
import { useAudit } from '../../hooks/useAudit.js';
import { validate } from '../../utils/validators.js';

const sections = [
  ['Pharmacy profile', 'Printed on every invoice', [
    { name: 'pharmacyName', label: 'Pharmacy name', required: true }, { name: 'licenseNo', label: 'Drug licence number', required: true },
    { name: 'gstin', label: 'GSTIN', required: true, validate: (v) => v.length !== 15 && 'GSTIN has 15 characters.' }, { name: 'phone', label: 'Mobile', type: 'tel', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'address', label: 'Address', required: true },
  ]],
  ['Billing & alerts', 'Defaults used across the app', [
    { name: 'gstRate', label: 'GST rate included in prices (%)', type: 'number', required: true, validate: (v) => Number(v) > 28 && 'Must be 28 or less.' },
    { name: 'expiringSoonDays', label: '“Expiring soon” window (days)', type: 'number', min: 30, integer: true, required: true, validate: (v) => Number(v) > 365 && 'Must be 365 or less.' },
    { name: 'invoiceFooter', label: 'Invoice footer', type: 'textarea', wide: true },
  ]],
];
const allFields = sections.flatMap((s) => s[2]);

export default function Settings() {
  const { settings, saveSettings } = useData();
  const toast = useToast();
  const audit = useAudit();
  const [values, setValues] = useState(settings);
  const [errors, setErrors] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const found = validate(allFields, values);
    setErrors(found);
    if (Object.keys(found).length) return toast.error('Please correct the highlighted fields.');
    saveSettings({ ...values, gstRate: Number(values.gstRate), expiringSoonDays: Number(values.expiringSoonDays) });
    audit('Updated settings', 'Settings', 'Pharmacy settings');
    toast.success('Settings applied for this session.');
  };
  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title="Pharmacy Settings" subtitle="Changes are saved to the pharmacy backend">
        <button type="button" className="btn" onClick={() => { setValues(settings); setErrors({}); }}>Reset</button>
        <button className="btn btn-primary">Save changes</button>
      </PageHeader>
      {sections.map(([title, subtitle, fields]) => (
        <Card key={title} title={title} subtitle={subtitle}>
          <div className="form-grid">{fields.map(({ validate: _v, integer: _i, name, ...f }) => (
            <Field key={name} name={name} {...f} value={values[name]} error={errors[name]} onChange={(v) => setValues((s) => ({ ...s, [name]: v }))} />
          ))}</div>
        </Card>
      ))}
    </form>
  );
}
