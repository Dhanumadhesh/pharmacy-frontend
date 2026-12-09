import { useData } from '../context/DataContext.jsx';
import { useCurrentUser } from './useCurrentUser.js';

export function useAudit() {
  const { log } = useData();
  const user = useCurrentUser();
  return (action, module, details) => log(user.name, action, module, details);
}
