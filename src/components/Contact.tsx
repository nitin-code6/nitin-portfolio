'use client';
import { useState, FormEvent, ChangeEvent } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import Words from './Words';
import styles from './Contact.module.css';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message.');
      }

      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: unknown) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong. Please reach out directly via email.');
    }
  };

  return (
    <section id="contact" className="section" aria-label="Contact">
      <div className={`container ${styles.grid}`}>
        <div>
          <div className={`sectionHead words ${styles.head}`}>
            <h2><Words text={"Get in touch"} /></h2>
            <p><Words from={3} text={"I'm looking for final-year and full-time roles in backend, system design, and applied AI. Tell me what your team is building."} /></p>
          </div>
          <a href="mailto:nitbit710@gmail.com" className={styles.email}>nitbit710@gmail.com</a>
          <p className={styles.note}>NIT Calicut, Kerala, India. I usually reply within a day.</p>
          <div className={styles.socials}>
            <a href="https://github.com/nitin-code6" target="_blank" rel="noopener noreferrer"><FaGithub size={18} /> GitHub</a>
            <a href="https://www.linkedin.com/in/nitbit07/" target="_blank" rel="noopener noreferrer"><FaLinkedin size={18} /> LinkedIn</a>
            <a href="https://x.com/Nitin_5432" target="_blank" rel="noopener noreferrer"><FaXTwitter size={18} /> X</a>
          </div>
        </div>

          <form onSubmit={handleSubmit} className={`${styles.form} cascade`}>
            <div className={styles.inputRow}>
              <div className={styles.inputGroup}>
                <label htmlFor="name" className={styles.label}>Your name</label>
                <input
                  id="name"
                  name="name"
                  autoComplete="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Jane Doe"
                  className={styles.input}
                />
              </div>
              <div className={styles.inputGroup}>
                <label htmlFor="email" className={styles.label}>Your email</label>
                <input
                  id="email"
                  name="email"
                  autoComplete="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="jane@company.com"
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="subject" className={styles.label}>Subject</label>
              <input
                id="subject"
                name="subject"
                type="text"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="A role on our team"
                className={styles.input}
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="message" className={styles.label}>Message</label>
              <textarea
                id="message"
                name="message"
                rows={4}
                required
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about your team or project..."
                className={styles.textarea}
              />
            </div>

            {status === 'success' && (
              <div className={styles.success} role="status">
                <CheckCircle2 size={18} />
                <span>Your message is on its way. I usually reply within a day.</span>
              </div>
            )}

            {status === 'error' && (
              <div className={styles.error} role="alert">
                <AlertCircle size={18} />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className={styles.submitRow}>
              <button 
                type="submit" 
                disabled={status === 'loading'}
                className={`btn btn-primary ${styles.submit}`}
              >
                {status === 'loading' ? 'Sending…' : (
                  <>
                    <Send size={15} /> Send message
                  </>
                )}
              </button>
            </div>
          </form>
      </div>
    </section>
  );
}
