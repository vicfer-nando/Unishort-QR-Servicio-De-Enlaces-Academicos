/**
 * Utilidades de validación puras - UniShort QR
 * Funciones testables, sin dependencias React, sin side effects
 */

/** Resultado de validación */
export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Valida que una string sea una URL válida con http/https
 * @param url String a validar
 * @returns ValidationResult
 */
export function validateUrl(url: string): ValidationResult {
  if (!url || !url.trim()) {
    return { isValid: false, error: 'La URL de destino es obligatoria' };
  }

  const trimmed = url.trim();

  // Debe iniciar con http:// o https://
  if (!/^https?:\/\//i.test(trimmed)) {
    return { isValid: false, error: 'La URL debe iniciar con http:// o https://' };
  }

  // Validación básica de estructura URL
  try {
    const parsed = new URL(trimmed);
    if (!parsed.hostname || parsed.hostname.length < 1) {
      return { isValid: false, error: 'Dominio inválido' };
    }
    // Protocolo debe ser http o https
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { isValid: false, error: 'Solo se permiten protocolos HTTP y HTTPS' };
    }
  } catch {
    return { isValid: false, error: 'Formato de URL inválido' };
  }

  return { isValid: true };
}

/**
 * Valida fecha de expiración opcional en formato ISO 8601
 * @param dateStr String de fecha (puede ser vacío)
 * @returns ValidationResult
 */
export function validateExpiresAt(dateStr: string): ValidationResult {
  if (!dateStr || !dateStr.trim()) {
    return { isValid: true }; // Opcional
  }

  const trimmed = dateStr.trim();
  const date = new Date(trimmed);

  // Verificar que sea una fecha válida
  if (isNaN(date.getTime())) {
    return { isValid: false, error: 'Formato de fecha inválido (use ISO 8601)' };
  }

  // Verificar que sea futura
  if (date <= new Date()) {
    return { isValid: false, error: 'La fecha de expiración debe ser futura' };
  }

  return { isValid: true };
}

/**
 * Valida un código corto (short_code) - solo alfanumérico, guiones, guiones bajos
 * @param code Código a validar
 * @returns ValidationResult
 */
export function validateShortCode(code: string): ValidationResult {
  if (!code || !code.trim()) {
    return { isValid: false, error: 'El código corto es obligatorio' };
  }

  const trimmed = code.trim();

  // Longitud típica: 4-20 caracteres
  if (trimmed.length < 3 || trimmed.length > 20) {
    return { isValid: false, error: 'El código debe tener entre 3 y 20 caracteres' };
  }

  // Solo alfanumérico, guión, guión bajo
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return { isValid: false, error: 'Solo se permiten letras, números, guiones y guiones bajos' };
  }

  return { isValid: true };
}

/**
 * Valida el formulario completo de creación de enlace
 * @param data Datos del formulario
 * @returns Objeto con errores por campo
 */
export interface FormValidationErrors {
  url?: string;
  expires_at?: string;
}

export function validateCreateLinkForm(data: { url: string; expires_at: string }): FormValidationErrors {
  const errors: FormValidationErrors = {};

  const urlResult = validateUrl(data.url);
  if (!urlResult.isValid) {
    errors.url = urlResult.error;
  }

  const expiresResult = validateExpiresAt(data.expires_at);
  if (!expiresResult.isValid) {
    errors.expires_at = expiresResult.error;
  }

  return errors;
}

/**
 * Verifica si un objeto de errores tiene algún error
 * @param errors Objeto de errores
 * @returns true si hay al menos un error
 */
export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some((error) => error !== undefined && error !== '');
}