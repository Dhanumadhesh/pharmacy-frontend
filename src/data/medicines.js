// Brand names are invented for demonstration.
// [brand, generic, strength, category, form, manufacturer, mrp, reorderLevel, rx]
const rows = [
  ['Calmol 500', 'Paracetamol', '500 mg', 'Analgesic', 'Tablet', 'Aravali Labs', 2.1, 100, false],
  ['Ibunova 400', 'Ibuprofen', '400 mg', 'Analgesic', 'Tablet', 'Aravali Labs', 3.4, 80, false],
  ['Amoxira 500', 'Amoxicillin', '500 mg', 'Antibiotic', 'Capsule', 'Nilgiri Biotech', 9.8, 60, true],
  ['Azivant 500', 'Azithromycin', '500 mg', 'Antibiotic', 'Tablet', 'Nilgiri Biotech', 24, 40, true],
  ['Cefadine 200', 'Cefixime', '200 mg', 'Antibiotic', 'Tablet', 'Kaveri Pharma', 12.5, 50, true],
  ['Glucomet 500', 'Metformin', '500 mg', 'Antidiabetic', 'Tablet', 'Sahyadri Remedies', 2.6, 150, true],
  ['Glimsure 2', 'Glimepiride', '2 mg', 'Antidiabetic', 'Tablet', 'Sahyadri Remedies', 6.2, 60, true],
  ['Amlocor 5', 'Amlodipine', '5 mg', 'Cardiac', 'Tablet', 'Kaveri Pharma', 3.1, 90, true],
  ['Telmiva 40', 'Telmisartan', '40 mg', 'Cardiac', 'Tablet', 'Kaveri Pharma', 7.4, 90, true],
  ['Atorlip 10', 'Atorvastatin', '10 mg', 'Cardiac', 'Tablet', 'Aravali Labs', 8.9, 70, true],
  ['Pantocid-D', 'Pantoprazole + Domperidone', '40/30 mg', 'Gastro', 'Capsule', 'Himadri Healthcare', 11.2, 80, true],
  ['Omezol 20', 'Omeprazole', '20 mg', 'Gastro', 'Capsule', 'Himadri Healthcare', 4.7, 60, false],
  ['Rehydra ORS', 'Oral Rehydration Salts', '21 g', 'Gastro', 'Sachet', 'Himadri Healthcare', 22, 50, false],
  ['Cetriz 10', 'Cetirizine', '10 mg', 'Antiallergic', 'Tablet', 'Aravali Labs', 2.0, 80, false],
  ['Montair-LC', 'Montelukast + Levocetirizine', '10/5 mg', 'Antiallergic', 'Tablet', 'Nilgiri Biotech', 14.5, 50, true],
  ['Coflex Syrup', 'Dextromethorphan', '100 ml', 'Respiratory', 'Syrup', 'Sahyadri Remedies', 96, 20, false],
  ['Salbair Inhaler', 'Salbutamol', '100 mcg', 'Respiratory', 'Inhaler', 'Nilgiri Biotech', 165, 15, true],
  ['Vitacee 500', 'Ascorbic Acid', '500 mg', 'Supplement', 'Tablet', 'Himadri Healthcare', 1.8, 100, false],
  ['D3 Sunbo 60K', 'Cholecalciferol', '60000 IU', 'Supplement', 'Capsule', 'Sahyadri Remedies', 32, 30, false],
  ['Ferrovit XT', 'Ferrous Ascorbate + Folic Acid', '100 mg', 'Supplement', 'Tablet', 'Kaveri Pharma', 10.5, 40, false],
  ['Mupiderm Ointment', 'Mupirocin', '5 g', 'Dermatology', 'Ointment', 'Aravali Labs', 118, 15, true],
  ['Clotrizen Cream', 'Clotrimazole', '15 g', 'Dermatology', 'Ointment', 'Himadri Healthcare', 72, 20, false],
  ['Lubrisoft Drops', 'Carboxymethylcellulose', '10 ml', 'Ophthalmic', 'Drops', 'Nilgiri Biotech', 135, 12, false],
  ['Thyrocare 50', 'Levothyroxine', '50 mcg', 'Hormone', 'Tablet', 'Sahyadri Remedies', 1.9, 120, true],
];

export const medicines = rows.map(([name, genericName, strength, category, form, manufacturer, mrp, reorderLevel, rx], i) => ({
  id: `med-${i + 1}`,
  code: `MED-${1001 + i}`,
  name,
  brand: name.replace(/[\s-](\d.*|D|LC|XT)$/, '').split(' ')[0],
  genericName,
  strength,
  category,
  form,
  manufacturer,
  mrp,
  reorderLevel,
  prescriptionRequired: rx,
  image: null,
}));

export const categories = [...new Set(medicines.map((m) => m.category))].sort();
export const forms = [...new Set(medicines.map((m) => m.form))].sort();
