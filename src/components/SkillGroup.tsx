'use client';
import { useState, type MouseEvent, type ReactNode } from 'react';

interface Use {
  skill: string;
  projects: { title: string; url: string }[];
}

// Press a key and the note beside it says which projects it went into. The keys themselves are drawn on
// the server and only report what they are, so none of the logos have to be downloaded as code.
export default function SkillGroup({ name, note, className, keysClass, children }: {
  name: string;
  note: string;
  className: string;
  keysClass: string;
  children: ReactNode;
}) {
  const [use, setUse] = useState<Use | null>(null);

  const onClick = (e: MouseEvent<HTMLElement>) => {
    const key = (e.target as HTMLElement).closest<HTMLElement>('[data-use]');
    if (!key) return;
    const next = JSON.parse(key.dataset.use!) as Use;
    for (const other of e.currentTarget.querySelectorAll('[data-use]')) other.setAttribute('aria-pressed', String(other === key && next.skill !== use?.skill));
    setUse(next.skill === use?.skill ? null : next);
  };

  return (
    <div className={className}>
      <dt>
        <h3>{name}</h3>
        <p aria-live="polite" key={use?.skill ?? 'note'}>
          {use ? (
            <>
              <strong>{use.skill}</strong> went into{' '}
              {use.projects.map((p, i) => (
                <span key={p.title}>
                  {i > 0 && (i === use.projects.length - 1 ? ' and ' : ', ')}
                  <a href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a>
                </span>
              ))}
              .
            </>
          ) : (
            note
          )}
        </p>
      </dt>
      <dd className={keysClass} onClick={onClick}>{children}</dd>
    </div>
  );
}
