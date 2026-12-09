import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pharmacyService } from '../services/pharmacyService.js';
import { summariseMedicines } from '../utils/inventory.js';
import { LoadingState, ErrorState } from '../components/common/States.jsx';
import { useAuth } from './AuthContext.jsx';
import { useToast } from '../components/common/Toast.jsx';

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);
export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const emptyData = {
  medicines: [], batches: [], sales: [], suppliers: [], purchases: [], employees: [],
  adjustments: [], auditLogs: [], notifications: [], readNotifications: [],
  settings: { pharmacyName: '', expiringSoonDays: 90, gstRate: 0 },
};

export function DataProvider({ children }) {
  const { role, userId, updateAccount, clearSession } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!userId || !role) {
      setData(null);
      setError(null);
      return;
    }
    setError(null);
    try {
      setData(await pharmacyService.fetchAll(role));
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [role, userId]);

  useEffect(() => { load(); }, [load]);

  const mutate = useCallback(async (operation) => {
    try {
      const result = await operation();
      await load();
      return result;
    } catch (mutationError) {
      toast.error(mutationError.message);
      return null;
    }
  }, [load, toast]);

  const actions = useMemo(() => ({
    add: (key, item) => mutate(() => pharmacyService.add(key, item)),
    update: (key, id, patch) => mutate(() => pharmacyService.update(key, id, patch)),
    remove: (key, id) => mutate(() => pharmacyService.remove(key, id)),
    saveSettings: (settings) => mutate(() => pharmacyService.saveSettings(settings)),
    markRead: (ids) => mutate(() => pharmacyService.markRead(ids)),
    markAllRead: () => mutate(() => pharmacyService.markAllRead()),
    receivePurchase: (id) => mutate(() => pharmacyService.receivePurchase(id)),
    updateProfile: async (id, patch) => {
      const updated = await mutate(() => pharmacyService.updateProfile(id, patch));
      if (updated) updateAccount(updated);
      return updated;
    },
    changePassword: async (currentPassword, newPassword) => {
      try {
        const result = await pharmacyService.changePassword(currentPassword, newPassword);
        clearSession();
        return result;
      } catch (mutationError) {
        toast.error(mutationError.message);
        return null;
      }
    },
    log: () => {},
  }), [clearSession, mutate, toast, updateAccount]);

  const value = useMemo(() => {
    if (!data) return null;
    const summaries = summariseMedicines(data.medicines, data.batches, data.settings.expiringSoonDays);
    const byId = (list) => Object.fromEntries(list.map((item) => [item.id, item]));
    return {
      ...data,
      ...actions,
      summaries,
      medicineById: byId(data.medicines),
      supplierById: byId(data.suppliers),
    };
  }, [data, actions]);

  if (!userId) return <DataContext.Provider value={{ ...emptyData, ...actions }}>{children}</DataContext.Provider>;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!value) return <LoadingState label="Loading pharmacy data…" />;
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
