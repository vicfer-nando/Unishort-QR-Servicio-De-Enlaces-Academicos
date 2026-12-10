/**
 * ResultCard - Tarjeta de resultado con enlace corto, QR y acciones
 * Componente reutilizable core del Design System UNL - APE 007
 * Accesible: aria-live, focus management, semantic HTML, keyboard navigation
 */

import { useCallback, useRef, useEffect } from 'react';
import styles from './ResultCard.module.css';

export interface ResultCardProps {
  /** URL corta generada (ej. https://unishort.unl.edu.ec/abc123) */
  shortUrl: string;
  /** URL original de destino */
  originalUrl: string;
  /** Código corto (ej. abc123) */
  shortCode: string;
  /** ObjectURL del blob QR para mostrar la imagen */
  qrBlobUrl: string;
  /** Fecha de expiración ISO 8601, null o undefined */
  expiresAt: string | null | undefined;
  /** Número de clics */
  clickCount: number;
  /** Si el enlace está activo */
  isActive: boolean;
  /** Texto de estado (ej. "active", "expired") */
  status: string;
  /** Callback al copiar la URL corta */
  onCopy: (url: string) => Promise<void>;
  /** Callback para crear nuevo enlace (reset) */
  onNewLink: () => void;
  /** Etiqueta aria para la región */
  ariaLabel?: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  shortUrl,
  originalUrl,
  shortCode,
  qrBlobUrl,
  expiresAt,
  clickCount,
  isActive,
  status,
  onCopy,
  onNewLink,
  ariaLabel = 'Resultado: enlace corto creado exitosamente',
}) => {
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  // Anunciar copiado a lectores de pantalla
  useEffect(() => {
    if (copied) {
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = 'URL copiada al portapapeles';
      document.body.appendChild(announcement);
      setTimeout(() => document.body.removeChild(announcement), 1000);
      setCopied(false);
    }
  }, [copied]);

  const handleCopy = useCallback(async () => {
    try {
      await onCopy(shortUrl);
      setCopied(true);
      // Focus management: mantener foco en botón copiar
      copyButtonRef.current?.focus();
    } catch (error) {
      console.error('Error al copiar:', error);
    }
  }, [onCopy, shortUrl]);

  const formatDate = (isoString: string | null | undefined): string => {
    if (!isoString) return 'Sin expiración';
    try {
      return new Date(isoString).toLocaleString('es-EC', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const getStatusBadge = () => {
    if (!isActive) {
      return (
        <span className={`${styles.badge} ${styles.badgeInactive}`}>
          Inactivo
        </span>
      );
    }
    if (expiresAt && new Date(expiresAt) < new Date()) {
      return (
        <span className={`${styles.badge} ${styles.badgeExpired}`}>
          Expirado
        </span>
      );
    }
    return (
      <span className={`${styles.badge} ${styles.badgeActive}`}>
        {status || 'Activo'}
      </span>
    );
  };

  return (
    <article
      className={styles.card}
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
    >
      {/* Header de éxito */}
      <header className={styles.header}>
        <div className={styles.iconWrapper} aria-hidden="true">
          <span className={styles.iconSuccess}>✓</span>
        </div>
        <h2 className={styles.title}>Enlace creado exitosamente</h2>
      </header>

      <div className={styles.content}>
        {/* URL Corta - Acción principal */}
        <section className={styles.section}>
          <label className={styles.label} htmlFor="short-url">URL corta</label>
          <div className={styles.urlRow}>
            <a
              id="short-url"
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.shortUrl}
              tabIndex={0}
            >
              {shortUrl}
            </a>
            <button
              ref={copyButtonRef}
              type="button"
              className={`${styles.copyButton} ${copied ? styles.copied : ''}`}
              onClick={handleCopy}
              aria-label={`Copiar ${shortUrl} al portapapeles${copied ? ' (copiado)' : ''}`}
              aria-pressed={copied}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              {copied && <span className={styles.copiedText}>¡Copiado!</span>}
            </button>
          </div>
        </section>

        {/* URL Original */}
        <section className={styles.section}>
          <label className={styles.label}>URL original</label>
          <div className={styles.originalUrl}>{originalUrl}</div>
        </section>

        {/* Expiración */}
        {expiresAt && (
          <section className={styles.section}>
            <label className={styles.label}>Expira</label>
            <div className={styles.expiresAt}>{formatDate(expiresAt)}</div>
          </section>
        )}

        {/* Código QR */}
        <section className={styles.qrSection} aria-labelledby="qr-title">
          <h3 id="qr-title" className={styles.label}>Código QR</h3>
          <div className={styles.qrWrapper}>
            <img
              src={qrBlobUrl}
              alt={`Código QR para ${shortUrl}`}
              className={styles.qrImage}
              loading="lazy"
            />
          </div>
          <p className={styles.qrHint}>Escanea con tu dispositivo móvil</p>
        </section>

        {/* Badges de estado */}
        <footer className={styles.badges}>
          {getStatusBadge()}
          <span className={`${styles.badge} ${styles.badgeInfo}`}>
            Clics: {clickCount}
          </span>
          <span className={`${styles.badge} ${styles.badgeInfo}`}>
            Código: {shortCode}
          </span>
        </footer>
      </div>

      {/* Acción secundaria: Crear otro */}
      <footer className={styles.actions}>
        <button
          type="button"
          className={styles.buttonSecondary}
          onClick={onNewLink}
          autoFocus
        >
          Crear otro enlace
        </button>
      </footer>
    </article>
  );
};

// Import useState para el hook interno
import { useState } from 'react';

export default ResultCard;