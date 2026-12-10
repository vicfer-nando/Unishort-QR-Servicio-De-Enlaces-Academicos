/**
 * Card - Contenedor tarjeta reutilizable del Design System UNL
 * Variantes: default, success, error, warning
 */

import type { ReactNode } from 'react';
import styles from './Card.module.css';

export type CardVariant = 'default' | 'success' | 'error' | 'warning';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps {
  /** Variante visual de la tarjeta */
  variant?: CardVariant;
  /** Contenido de la tarjeta */
  children: ReactNode;
  /** Padding interno */
  padding?: CardPadding;
  /** Clases CSS adicionales */
  className?: string;
  /** Rol ARIA (para landmark regions) */
  role?: 'region' | 'article' | 'section' | 'none';
  /** Etiqueta accesible para region/article */
  ariaLabel?: string;
  /** ID para aria-labelledby */
  ariaLabelledBy?: string;
}

const variantClasses: Record<CardVariant, string> = {
  default: styles.default,
  success: styles.success,
  error: styles.error,
  warning: styles.warning,
};

const paddingClasses: Record<CardPadding, string> = {
  none: styles.paddingNone,
  sm: styles.paddingSm,
  md: styles.paddingMd,
  lg: styles.paddingLg,
};

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  children,
  padding = 'md',
  className = '',
  role = 'region',
  ariaLabel,
  ariaLabelledBy,
}) => {
  return (
    <div
      className={`${styles.card} ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
      role={role}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      {children}
    </div>
  );
};

export default Card;