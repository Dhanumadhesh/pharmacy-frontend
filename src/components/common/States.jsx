import { AlertTriangle, Inbox } from 'lucide-react';

export const LoadingState = ({ label = 'Loading…' }) => (
  <div className="state" role="status"><span className="spinner" /><p>{label}</p></div>
);
export const ErrorState = ({ message, onRetry }) => (
  <div className="state" role="alert">
    <AlertTriangle size={32} className="text-danger" />
    <h3>Something went wrong</h3><p>{message}</p>
    {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
  </div>
);
export const EmptyState = ({ title = 'Nothing here yet', text, action }) => (
  <div className="state"><Inbox size={28} /><h3>{title}</h3>{text && <p>{text}</p>}{action}</div>
);
