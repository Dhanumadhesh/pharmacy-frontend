export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs" role="group">
      {tabs.map((t) => (
        <button key={t.value} aria-pressed={active === t.value} className={active === t.value ? 'active' : ''} onClick={() => onChange(t.value)}>
          {t.label}{t.count !== undefined && <span>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
