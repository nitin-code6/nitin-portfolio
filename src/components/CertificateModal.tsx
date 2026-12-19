'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { ExternalLink, X } from 'lucide-react';
import styles from './CertificateModal.module.css';

export interface Certificate {
  image: string;
  pdf: string;
  width: number;
  height: number;
}

interface CertificateModalProps {
  title: string;
  issuer: string;
  certificate: Certificate;
  onClose: () => void;
}

export default function CertificateModal({ title, issuer, certificate, onClose }: CertificateModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // The native dialog handles focus trapping, Escape, and stacking above the navbar
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`paper ${styles.dialog}`}
      aria-labelledby="certificate-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.content}>
        <div className={styles.header}>
          <div>
            <h3 id="certificate-title" className={styles.title}>{title}</h3>
            <p className={styles.issuer}>{issuer}</p>
          </div>
          <button type="button" onClick={onClose} className={styles.closeBtn} aria-label="Close certificate">
            <X size={18} />
          </button>
        </div>

        <Image
          src={certificate.image}
          alt={`${title} certificate awarded to Nitin Kumar`}
          width={certificate.width}
          height={certificate.height}
          sizes="(max-width: 960px) 92vw, 900px"
          className={styles.image}
        />

        <a href={certificate.pdf} target="_blank" rel="noopener noreferrer" className={styles.pdfLink}>
          Open original PDF <ExternalLink size={14} />
        </a>
      </div>
    </dialog>
  );
}
