import { Eye, Pencil, Trash2 } from 'lucide-react';

export default function RowActions({ name, onView, onEdit, onDelete, children }) {
  return (
    <div className="row-actions">
      {children}
      {onView && <button className="icon-btn" aria-label={`View ${name}`} title="View" onClick={onView}><Eye size={16} /></button>}
      {onEdit && <button className="icon-btn" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil size={16} /></button>}
      {onDelete && <button className="icon-btn danger" aria-label={`Delete ${name}`} title="Delete" onClick={onDelete}><Trash2 size={16} /></button>}
    </div>
  );
}
