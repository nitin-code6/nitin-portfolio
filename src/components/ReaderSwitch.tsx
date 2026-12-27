'use client';
import { useSyncExternalStore } from 'react';
import styles from './ReaderSwitch.module.css';

const READERS = [
  { id: 'everyone', label: 'Everyone' },
  { id: 'engineers', label: 'Engineers' }
] as const;

const read = () => document.documentElement.dataset.reader ?? 'everyone';

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-reader'] });
  return () => observer.disconnect();
}

function choose(id: string) {
  document.documentElement.dataset.reader = id;
  try {
    localStorage.reader = id;
  } catch {
    // Private windows can refuse storage; the choice still holds for this visit
  }
}

// Both versions of the words are always in the page. This picks which one is shown (.for-everyone and
// .for-engineers in globals.css), so every switch on the page moves together.
export default function ReaderSwitch() {
  const reader = useSyncExternalStore(subscribe, read, () => 'everyone');
  return (
    <div className={styles.switch} role="group" aria-label="Who should this be explained to?">
      <span className={styles.label}>Explain it for</span>
      {READERS.map((r) => (
        <button key={r.id} type="button" className={styles.option} aria-pressed={reader === r.id} onClick={() => choose(r.id)}>
          {r.label}
        </button>
      ))}
    </div>
  );
}
