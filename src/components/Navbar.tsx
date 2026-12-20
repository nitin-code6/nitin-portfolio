'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import ResumeModal from './ResumeModal';
import styles from './Navbar.module.css';

const LINKS = [
  { name: 'Work', id: 'projects' },
  { name: 'Experience', id: 'experience' },
  { name: 'System Design', id: 'system-design' },
  { name: 'Skills', id: 'skills' },
  { name: 'About', id: 'about' },
  { name: 'Contact', id: 'contact' }
];

function switchTheme() {
  const root = document.documentElement;
  const dark = root.dataset.theme !== 'dark';
  if (dark) root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  try {
    localStorage.theme = dark ? 'dark' : 'light';
  } catch {
    // Private windows can refuse storage; the theme still applies to this visit
  }
}

export default function Navbar() {
  const [active, setActive] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // The section crossing the middle of the screen is the current one
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    for (const section of document.querySelectorAll('main > section[id]')) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const openResume = () => {
    setMenuOpen(false);
    setResumeOpen(true);
  };

  return (
    <>
      <a href="#main-content" className={styles.skipLink}>Skip to main content</a>

      <header className={styles.header}>
        <div className={styles.bar}>
          <Link href="/" className={styles.logo} aria-label="NK, Nitin Kumar home">NK</Link>

          <nav className={styles.links} aria-label="Primary Navigation">
            {LINKS.map((link) => (
              <Link
                key={link.id}
                href={`#${link.id}`}
                className={styles.link}
                aria-current={active === link.id ? 'location' : undefined}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <button type="button" onClick={switchTheme} className={styles.theme} aria-label="Switch between light and dark">
            <Moon size={19} className={styles.moon} />
            <Sun size={19} className={styles.sun} />
          </button>

          <button
            type="button"
            onClick={openResume}
            className={styles.resume}
            aria-haspopup="dialog"
            aria-label="Resume, choose a version"
          >
            <Download size={16} /> Resume
          </button>

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className={styles.menu} aria-label="Mobile Navigation">
          {LINKS.map((link) => (
            <Link
              key={link.id}
              href={`#${link.id}`}
              className={styles.menuLink}
              data-section={link.id}
              onClick={() => setMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
        </nav>
      )}

      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  );
}
