/**
 * LinkForm - Formulario de creación de enlace corto (Feature F01)
 * Maneja validación local, estados de UI, y delega envío al hook padre
 * Accesible: labels semánticos, aria-invalid, aria-describedby, focus management
 */

import { useCallback, type FormEvent, type ChangeEvent } from 'react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { AlertBanner } from '../common/AlertBanner';
import styles from './LinkForm.module.css';

export interface LinkFormProps {
  /** Estado actual de UI */
  uiState: 'idle' | 'loading' | 'success' | 'error' | 'validation';
  /** Datos del formulario */
  formData: { url: string; expires_at: string };
  /** Errores de validación local */
  errors: { url?: string; expires_at?: string };
  /** Callback al cambiar campos */
  onChange: (field: 'url' | 'expires_at', value: string) => void;
  /** Callback al enviar formulario */
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  /** Callback al resetear formulario */
  onReset: () => void;
  /** Respuesta de error de la API (para mostrar en banner error) */
  apiError?: { message: string; errors: Array<{ code: string; message: string; field?: string | null }> } | null;
  /** Indica si el botón submit debe estar deshabilitado */
  isSubmitDisabled: boolean;
}

export const LinkForm: React.FC<LinkFormProps> = ({
  uiState,
  formData,
  errors,
  onChange,
  onSubmit,
  onReset,
  apiError,
  isSubmitDisabled,
}) => {
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      onChange(name as 'url' | 'expires_at', value);
    },
    [onChange]
  );

  // Mostrar banner de validación local
  const showValidationBanner = uiState === 'validation' && (errors.url || errors.expires_at);

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {/* Banner de validación local (warning) */}
      {showValidationBanner && (
        <AlertBanner
          variant="warning"
          title="Validación local"
          message={errors.url ? errors.url : errors.expires_at || 'Complete los campos requeridos correctamente'}
          role="alert"
        />
      )}

      {/* Banner de error de API (error) */}
      {uiState === 'error' && apiError && (
        <AlertBanner
          variant="error"
          title="Error al crear el enlace"
          message={apiError.message}
          errors={apiError.errors}
          role="alert"
        />
      )}

      <div className={styles.formGroup}>
        <Input
          label="URL de destino"
          type="url"
          name="url"
          id="url"
          value={formData.url}
          onChange={handleChange}
          placeholder="https://ejemplo.com/pagina-larga"
          error={errors.url}
          hint="Debe iniciar con http:// o https://"
          required
          disabled={uiState === 'loading'}
          autoComplete="url"
          autoFocus={uiState === 'idle'}
        />
      </div>

      <div className={styles.formGroup}>
        <Input
          label="Fecha de expiración (opcional)"
          type="datetime-local"
          name="expires_at"
          id="expires_at"
          value={formData.expires_at}
          onChange={handleChange}
          error={errors.expires_at}
          hint="Formato ISO 8601 (ej. 2026-12-31T23:59)"
          disabled={uiState === 'loading'}
          autoComplete="off"
        />
      </div>

      <div className={styles.buttonGroup}>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth={window.innerWidth < 640}
          isLoading={uiState === 'loading'}
          disabled={isSubmitDisabled}
          aria-busy={uiState === 'loading'}
        >
          {uiState === 'loading' ? 'Generando enlace y QR...' : 'Crear enlace corto y QR'}
        </Button>

        {(uiState === 'success' || uiState === 'error') && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth={window.innerWidth < 640}
            onClick={onReset}
          >
            Crear otro
          </Button>
        )}
      </div>
    </form>
  );
};

export default LinkForm;