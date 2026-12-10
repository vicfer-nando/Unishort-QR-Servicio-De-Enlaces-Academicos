/**
 * Utilidades de portapapeles - UniShort QR
 * Funciones puras, testables, sin dependencias React
 */

/**
 * Copia texto al portapapeles con fallback para navegadores antiguos
 * @param text Texto a copiar
 * @returns Promise que se resuelve cuando se copia exitosamente
 */
export async function copyToClipboard(text: string): Promise<void> {
  try {
    // API moderna
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Fallback para navegadores sin clipboard API o sin permisos
    return fallbackCopy(text);
  }
}

/**
 * Fallback usando execCommand (deprecated pero compatible)
 * @param text Texto a copiar
 */
function fallbackCopy(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const input = document.createElement('input');
      input.value = text;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      input.style.pointerEvents = 'none';
      document.body.appendChild(input);
      input.select();
      input.setSelectionRange(0, text.length);

      const successful = document.execCommand('copy');
      document.body.removeChild(input);

      if (successful) {
        resolve();
      } else {
        reject(new Error('execCommand copy failed'));
      }
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Verifica si la API de portapapeles está disponible
 * @returns true si navigator.clipboard está disponible
 */
export function isClipboardApiAvailable(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard !== 'undefined' &&
    typeof navigator.clipboard.writeText === 'function'
  );
}

/**
 * Lee texto del portapapeles (requiere permiso)
 * @returns Promise con el texto del portapapeles
 */
export async function readFromClipboard(): Promise<string> {
  if (!isClipboardApiAvailable()) {
    throw new Error('Clipboard API not available');
  }
  return navigator.clipboard.readText();
}