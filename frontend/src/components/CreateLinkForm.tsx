/**
 * CreateLinkForm - Feature F01: Creación de Enlace Corto y Código QR
 * Componente principal para consumir POST /api/v1/links
 * Gestiona 6 estados de UI: Inicial, Carga, Éxito, Error, Validación local, Vacío
 */

import { useState, useCallback, type FormEvent, type ChangeEvent } from 'react'
import { createLink, getQrCode } from '../services/linkService'
import type { CreateLinkRequest, LinkData, ApiResponse, ErrorEnvelope } from '../types/link'
import styles from './CreateLinkForm.module.css'

/** Estados posibles de la interfaz */
type UIState =
  | 'idle'       // Estado inicial / formulario listo
  | 'loading'    // Estado de carga (isLoading = true)
  | 'success'    // Estado de éxito - muestra resultado
  | 'error'      // Estado de error HTTP 400, 409, 422, etc.
  | 'validation' // Estado de validación local (URL vacía o inválida)

interface FormData {
  url: string
  expires_at: string
}

interface FormErrors {
  url?: string
  expires_at?: string
}

interface CreateLinkFormState {
  uiState: UIState
  formData: FormData
  errors: FormErrors
  result: LinkData | null
  errorResponse: ErrorEnvelope | null
  qrBlobUrl: string | null
}

const initialState: CreateLinkFormState = {
  uiState: 'idle',
  formData: { url: '', expires_at: '' },
  errors: {},
  result: null,
  errorResponse: null,
  qrBlobUrl: null,
}

export const CreateLinkForm: React.FC = () => {
  const [state, setState] = useState<CreateLinkFormState>(initialState)

  /** Valida la URL localmente (debe iniciar con http:// o https://) */
  const validateUrl = useCallback((url: string): string | undefined => {
    if (!url.trim()) {
      return 'La URL de destino es obligatoria'
    }
    if (!/^https?:\/\//i.test(url.trim())) {
      return 'La URL debe iniciar con http:// o https://'
    }
    return undefined
  }, [])

  /** Valida la fecha de expiración si se proporciona */
  const validateExpiresAt = useCallback((dateStr: string): string | undefined => {
    if (!dateStr.trim()) return undefined
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) {
      return 'Formato de fecha inválido (use ISO 8601)'
    }
    if (date <= new Date()) {
      return 'La fecha de expiración debe ser futura'
    }
    return undefined
  }, [])

  /** Ejecuta validaciones locales y actualiza estado */
  const runLocalValidation = useCallback(
    (data: FormData): FormErrors => {
      const errors: FormErrors = {}
      errors.url = validateUrl(data.url)
      errors.expires_at = validateExpiresAt(data.expires_at)
      return errors
    },
    [validateUrl, validateExpiresAt]
  )

  /** Maneja cambios en los inputs del formulario */
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target
      setState((prev) => {
        const newFormData = { ...prev.formData, [name]: value }
        const newErrors = runLocalValidation(newFormData)
        // Determinar nuevo estado UI basado en validación
        let newUiState: UIState = 'idle'
        if (!newFormData.url.trim()) {
          newUiState = 'validation'
        } else if (newErrors.url || newErrors.expires_at) {
          newUiState = 'validation'
        }
        // No cambiar el estado si ya estamos en success o error (esperando acción del usuario)
        const shouldKeepState = prev.uiState === 'success' || prev.uiState === 'error'
        return {
          ...prev,
          formData: newFormData,
          errors: newErrors,
          uiState: shouldKeepState ? prev.uiState : newUiState,
        }
      })
    },
    [runLocalValidation]
  )

  /** Maneja el envío del formulario */
  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()

      // Validación final antes de enviar
      const validationErrors = runLocalValidation(state.formData)
      if (validationErrors.url || validationErrors.expires_at) {
        setState((prev) => ({
          ...prev,
          errors: validationErrors,
          uiState: 'validation',
        }))
        return
      }

      // Estado de carga
      setState((prev) => ({
        ...prev,
        uiState: 'loading',
        errors: {},
        errorResponse: null,
      }))

      // Preparar payload para la API
      const payload: CreateLinkRequest = {
        url: state.formData.url.trim(),
        ...(state.formData.expires_at.trim() ? { expires_at: state.formData.expires_at.trim() } : {}),
      }

      try {
        const response: ApiResponse = await createLink(payload)

        if (response.success && response.data) {
          // Éxito: obtener QR code
          let qrBlobUrl: string | null = null
          try {
            const qrBlob = await getQrCode(response.data.short_code)
            qrBlobUrl = URL.createObjectURL(qrBlob)
          } catch (qrError) {
            console.warn('No se pudo cargar el QR:', qrError)
          }

          setState((prev) => ({
            ...prev,
            uiState: 'success',
            result: response.data,
            qrBlobUrl,
            formData: { url: '', expires_at: '' }, // Limpiar formulario
          }))
        } else {
          // Error de la API (400, 409, 422, etc.)
          setState((prev) => ({
            ...prev,
            uiState: 'error',
            errorResponse: response as ErrorEnvelope,
          }))
        }
      } catch (error) {
        // Error de red o inesperado
        setState((prev) => ({
          ...prev,
          uiState: 'error',
          errorResponse: {
            success: false,
            message: 'Error inesperado',
            data: null,
            errors: [{ code: 'network_error', message: 'No se pudo conectar con la API' }],
            meta: { request_id: '', api_version: '1.0.0', language: 'es' },
          },
        }))
      }
    },
    [state.formData, runLocalValidation]
  )

  /** Reinicia el formulario al estado inicial */
  const handleReset = useCallback(() => {
    if (state.qrBlobUrl) {
      URL.revokeObjectURL(state.qrBlobUrl)
    }
    setState(initialState)
  }, [state.qrBlobUrl])

  /** Copia la URL corta al portapapeles */
  const handleCopy = useCallback(async (shortUrl: string) => {
    try {
      await navigator.clipboard.writeText(shortUrl)
      alert('¡URL copiada al portapapeles!')
    } catch {
      // Fallback para navegadores antiguos
      const input = document.createElement('input')
      input.value = shortUrl
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      alert('¡URL copiada al portapapeles!')
    }
  }, [])

  /** Determina si el botón de envío debe estar deshabilitado */
  const isSubmitDisabled = state.uiState === 'loading' || state.errors.url !== undefined || !state.formData.url.trim()

  // Renderizado condicional basado en estado UI
  const renderForm = () => (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.formGroup}>
        <label htmlFor="url" className={styles.label}>
          URL de destino <span className={styles.required}>*</span>
        </label>
        <input
          type="url"
          id="url"
          name="url"
          className={`${styles.input} ${state.errors.url ? styles.inputError : ''}`}
          value={state.formData.url}
          onChange={handleChange}
          placeholder="https://ejemplo.com/pagina-larga"
          disabled={state.uiState === 'loading'}
          aria-invalid={state.errors.url ? 'true' : 'false'}
          aria-describedby={state.errors.url ? 'url-error' : undefined}
        />
        {state.errors.url && (
          <span id="url-error" className={styles.errorText} role="alert">
            {state.errors.url}
          </span>
        )}
        <p className={styles.hint}>Debe iniciar con http:// o https://</p>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="expires_at" className={styles.label}>
          Fecha de expiración (opcional)
        </label>
        <input
          type="datetime-local"
          id="expires_at"
          name="expires_at"
          className={`${styles.input} ${state.errors.expires_at ? styles.inputError : ''}`}
          value={state.formData.expires_at}
          onChange={handleChange}
          disabled={state.uiState === 'loading'}
          aria-invalid={state.errors.expires_at ? 'true' : 'false'}
          aria-describedby={state.errors.expires_at ? 'expires-error' : undefined}
        />
        {state.errors.expires_at && (
          <span id="expires-error" className={styles.errorText} role="alert">
            {state.errors.expires_at}
          </span>
        )}
        <p className={styles.hint}>Formato ISO 8601 (ej. 2026-12-31T23:59)</p>
      </div>

      <div className={styles.buttonGroup}>
        <button
          type="submit"
          className={`${styles.button} ${styles.buttonPrimary} ${state.uiState === 'loading' ? styles.buttonLoading : ''}`}
          disabled={isSubmitDisabled}
        >
          {state.uiState === 'loading' ? (
            <>
              <span className={styles.spinner} aria-hidden="true"></span>
              Generando enlace y QR...
            </>
          ) : 'Crear enlace corto y QR'}
        </button>
        {(state.uiState === 'success' || state.uiState === 'error') && (
          <button
            type="button"
            className={`${styles.button} ${styles.buttonSecondary}`}
            onClick={handleReset}
          >
            Crear otro
          </button>
        )}
      </div>
    </form>
  )

  const renderLoading = () => (
    <div className={styles.loadingState} role="status" aria-live="polite">
      <div className={styles.spinnerLarge} aria-hidden="true"></div>
      <p>Generando enlace y código QR...</p>
    </div>
  )

  const renderSuccess = () => {
    if (!state.result || !state.qrBlobUrl) return null
    return (
      <div className={styles.successCard} role="region" aria-label="Resultado exitoso">
        <div className={styles.successIcon} aria-hidden="true">✓</div>
        <h3 className={styles.successTitle}>Enlace creado exitosamente</h3>

        <div className={styles.resultItem}>
          <label className={styles.resultLabel}>URL corta:</label>
          <div className={styles.urlRow}>
            <a
              href={state.result.short_url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.shortUrl}
            >
              {state.result.short_url}
            </a>
            <button
              type="button"
              className={styles.copyButton}
              onClick={() => handleCopy(state.result!.short_url)}
              aria-label="Copiar URL corta al portapapeles"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
        </div>

        <div className={styles.resultItem}>
          <label className={styles.resultLabel}>URL original:</label>
          <span className={styles.originalUrl}>{state.result.original_url}</span>
        </div>

        {state.result.expires_at && (
          <div className={styles.resultItem}>
            <label className={styles.resultLabel}>Expira:</label>
            <span className={styles.expiresAt}>{new Date(state.result.expires_at).toLocaleString('es-EC')}</span>
          </div>
        )}

        <div className={styles.qrContainer}>
          <label className={styles.resultLabel}>Código QR:</label>
          <img
            src={state.qrBlobUrl}
            alt={`Código QR para ${state.result.short_url}`}
            className={styles.qrImage}
          />
          <p className={styles.qrHint}>Escanea con tu dispositivo móvil</p>
        </div>
      </div>
    )
  }

  const renderError = () => {
    if (!state.errorResponse) return null
    return (
      <div className={styles.errorCard} role="alert" aria-live="assertive">
        <div className={styles.errorIcon} aria-hidden="true">✕</div>
        <h3 className={styles.errorTitle}>Error al crear el enlace</h3>
        <p className={styles.errorMessage}>{state.errorResponse.message}</p>

        {state.errorResponse.errors.length > 0 && (
          <ul className={styles.errorList}>
            {state.errorResponse.errors.map((err, idx) => (
              <li key={idx} className={styles.errorItem}>
                <strong>{err.code}</strong>: {err.message}
                {err.field && <span className={styles.errorField}> (campo: {err.field})</span>}
              </li>
            ))}
          </ul>
        )}

        <div className={styles.errorCodes}>
          <p className={styles.errorCodesTitle}>Códigos de error comunes:</p>
          <ul>
            <li><strong>400</strong>: URL de dominio inválida</li>
            <li><strong>409</strong>: Colisión de código (alias duplicado)</li>
            <li><strong>422</strong>: Error de validación (cuerpo inválido)</li>
            <li><strong>429</strong>: Límite de creación superado</li>
          </ul>
        </div>
      </div>
    )
  }

  const renderValidationState = () => (
    <div className={styles.validationCard} role="alert">
      <div className={styles.validationIcon} aria-hidden="true">⚠</div>
      <h3 className={styles.validationTitle}>Validación local</h3>
      <p className={styles.validationMessage}>
        {state.errors.url
          ? state.errors.url
          : state.errors.expires_at
          ? state.errors.expires_at
          : 'Complete los campos requeridos correctamente'}
      </p>
      <p className={styles.validationHint}>
        La URL debe iniciar con <code>http://</code> o <code>https://</code>
      </p>
    </div>
  )

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.mainTitle}>UniShort QR</h1>
        <p className={styles.subtitle}>Servicio institucional de enlaces cortos y códigos QR</p>
      </header>

      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="form-title">
          <h2 id="form-title" className={styles.sectionTitle}>
            Crear enlace corto y código QR
          </h2>

          {/* Mostrar estado actual encima del formulario */}
          {state.uiState === 'loading' && renderLoading()}
          {state.uiState === 'success' && renderSuccess()}
          {state.uiState === 'error' && renderError()}
          {state.uiState === 'validation' && renderValidationState()}

          {/* Formulario siempre visible (excepto en loading) */}
          {state.uiState !== 'loading' && renderForm()}
        </section>
      </main>

      <footer className={styles.footer}>
        <p>Universidad Nacional de Loja — Desarrollo Basado en Plataformas</p>
      </footer>
    </div>
  )
}

export default CreateLinkForm