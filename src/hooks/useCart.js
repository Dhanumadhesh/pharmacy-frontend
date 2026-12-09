import { useState } from 'react';
import { allocateFEFO, lineTotal } from '../utils/inventory.js';

/** Cart holds medicine + quantity; batches are always allocated by FEFO from live stock. */
export function useCart(batches, medicineById) {
  const [cart, setCart] = useState([]);
  const items = cart.map((c) => {
    const result = allocateFEFO(batches, c.medicineId, Number(c.qty));
    return { ...c, medicine: medicineById[c.medicineId], ...result, subtotal: lineTotal(result.lines) };
  });

  /** Returns an error message, or null when the item was added. */
  const addItem = (medicineId, amount = 1) => {
    const next = (Number(cart.find((c) => c.medicineId === medicineId)?.qty) || 0) + amount;
    const check = allocateFEFO(batches, medicineId, next);
    if (!check.ok) return check.error;
    setCart((list) => list.some((c) => c.medicineId === medicineId)
      ? list.map((c) => (c.medicineId === medicineId ? { ...c, qty: next } : c))
      : [...list, { medicineId, qty: next }]);
    return null;
  };
  // Typed quantities are kept as entered so the error stays visible and blocks checkout.
  const setQty = (medicineId, qty) => setCart((list) => list.map((c) => (c.medicineId === medicineId ? { ...c, qty } : c)));
  const removeItem = (medicineId) => setCart((list) => list.filter((c) => c.medicineId !== medicineId));
  const clear = () => setCart([]);

  return {
    items, addItem, setQty, removeItem, clear,
    total: Math.round(items.reduce((s, i) => s + i.subtotal, 0) * 100) / 100,
    valid: items.length > 0 && items.every((i) => i.ok),
  };
}
