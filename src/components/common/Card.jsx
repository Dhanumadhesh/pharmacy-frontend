import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Card({ title, subtitle, to, linkLabel = 'View all', actions, children, className = '', flush }) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <header className="card-head">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          {actions}
          {to && <Link className="link" to={to}>{linkLabel} <ArrowRight size={14} /></Link>}
        </header>
      )}
      <div className={flush ? '' : 'card-body'}>{children}</div>
    </section>
  );
}
