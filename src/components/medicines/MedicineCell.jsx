import MedicineImage from './MedicineImage.jsx';

export default function MedicineCell({ medicine, sub }) {
  if (!medicine) return <span>Removed medicine</span>;
  return (
    <div className="med-cell">
      <MedicineImage medicine={medicine} size={36} />
      <div><b>{medicine.name}</b><small>{sub ?? `${medicine.genericName} · ${medicine.strength}`}</small></div>
    </div>
  );
}
