// Placeholder artwork per dosage form until Cloudinary images exist.
import { Pill, Syringe, Droplet, FlaskConical, Wind, Package, Tablets, Pipette } from 'lucide-react';

const icons = { Tablet: Tablets, Capsule: Pill, Syrup: FlaskConical, Inhaler: Wind, Sachet: Package, Ointment: Pipette, Drops: Droplet, Injection: Syringe };
const hues = { Analgesic: 12, Antibiotic: 265, Antidiabetic: 205, Cardiac: 345, Gastro: 35, Antiallergic: 175, Respiratory: 220, Supplement: 90, Dermatology: 310, Ophthalmic: 190, Hormone: 240 };

export default function MedicineImage({ medicine, size = 40 }) {
  if (medicine.image) return <img className="med-img" src={medicine.image} alt="" width={size} height={size} />;
  const Icon = icons[medicine.form] ?? Pill;
  const h = hues[medicine.category] ?? 170;
  return (
    <span className="med-img" aria-hidden="true" style={{ width: size, height: size, background: `hsl(${h} 55% 94%)`, color: `hsl(${h} 45% 36%)` }}>
      <Icon size={size * 0.5} />
    </span>
  );
}
