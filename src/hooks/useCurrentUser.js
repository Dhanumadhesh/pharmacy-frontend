import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';

export function useCurrentUser() {
  const { account, userId } = useAuth();
  const employee = useData().employees.find((e) => e.id === userId);
  if (employee) return employee;
  return account ? {
    ...account,
    designation: account.designation || (account.role === 'ADMIN' ? 'Pharmacy Owner' : 'Pharmacist'),
    shift: account.shift || 'Full day',
    joinedOn: account.createdAt?.slice(0, 10) ?? '',
  } : null;
}
