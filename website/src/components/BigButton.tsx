import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface Props {
  to: string;
  icon: ReactNode;
  label: string;
  sub?: string;
  tone?: 'blue' | 'amber' | 'green' | 'dark';
}

/** One huge, thumb-friendly home button — same look as the mobile app. */
export default function BigButton({ to, icon, label, sub, tone = 'blue' }: Props) {
  return (
    <Link to={to} className={`big-button ${tone}`}>
      <span className="icon-tile" aria-hidden="true">{icon}</span>
      <span className="body">
        <span className="label">{label}</span>
        {sub ? <span className="sub">{sub}</span> : null}
      </span>
      <span className="chev" aria-hidden="true">›</span>
    </Link>
  );
}
