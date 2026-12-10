/**
 * useLinkShortener - Hook personalizado para la lógica de F01
 * Separa la lógica de estado de la UI del componente de presentación
 * Maneja: validación local, llamadas API, estados de UI, limpieza de recursos
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { createLink, getQrCode } from '../services/linkService';
import type { CreateLinkRequest, LinkData, ErrorEnvelope, ApiResponse } from '../types/link';

/** Estados posibles de la interfaz */
export type UIState = 'idle' | 'loading' | 'success' | 'error' | 'validation';

interface FormData {
  url: string;
  expires_at: string;
}

interface FormErrors {
  url?: string;
  expires_at?: string;
}

interface UseLinkShortenerReturn {
  // Estado
  uiState: UIState;
  formData: FormData;
  errors: FormErrors;
  result: LinkData | null;
  errorResponse: ErrorEnvelope | null;
  qrBlobUrl: string | null;

  // Acciones
  handleChange: (field: 'url' | 'expires_at', value: string) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  handleReset: () => void;
  handleCopy: (shortUrl: string) => Promise<void>;

  // Utilidades
  isSubmitDisabled: boolean;
}

const initialFormData: FormData = { url: '', expires_at: '' };
const initialErrors: FormErrors = {};

export function useLinkShortener(): UseLinkShortenerReturn {
  const [uiState, setUiState] = useState<UIState>('idle');
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<FormErrors>(initialErrors);
  const [result, setResult] = useState<LinkData | null>(null);
  const [errorResponse, setErrorResponse] = useState<ErrorEnvelope | null>(null);
  const [qrBlobUrl, setQrBlobUrl] = useState<string | null>(null);

  const qrBlobUrlRef = useRef<string | null>(null);

  // Limpiar ObjectURL al desmontar
  useEffect(() => {
    qrBlobUrlRef.current = qrBlobUrl;
    return () => {
      if (qrBlobUrlRef.current) {
        URL.revokeObjectURL(qrBlobUrlRef.current);
      }
    };
  }, [qrBlobUrl]);

  /** Valida URL localmente */
  const validateUrl = useCallback((url: string): string | undefined => {
    if (!url.trim()) {
      return 'La URL de destino es obligatoria';
    }
    if (!/^https?:\/\//i.test(url.trim())) {
      return 'La URL debe iniciar con http:// o https://';
    }
    return undefined;
  }, []);

  /** Valida fecha de expiración si se proporciona */
  const validateExpiresAt = useCallback((dateStr: string): string | undefined => {
    if (!dateStr.trim()) return undefined;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return 'Formato de fecha inválido (use ISO 8601)';
    }
    if (date <= new Date()) {
      return 'La fecha de expiración debe ser futura';
    }
    return undefined;
  }, []);

  /** Ejecuta validaciones locales */
  const runLocalValidation = useCallback(
    (data: FormData): FormErrors => {
      const newErrors: FormErrors = {};
      newErrors.url = validateUrl(data.url);
      newErrors.expires_at = validateExpiresAt(data.expires_at);
      return newErrors;
    },
    [validateUrl, validateExpiresAt]
  );

  /** Maneja cambios en inputs */
  const handleChange = useCallback(
    (field: 'url' | 'expires_at', value: string) => {
      setFormData((prev) => {
        const newFormData = { ...prev, [field]: value };
        const newErrors = runLocalValidation(newFormData);

        // Determinar nuevo estado UI basado en validación
        let newUiState: UIState = 'idle';
        if (!newFormData.url.trim()) {
          newUiState = 'validation';
        } else if (newErrors.url || newErrors.expires_at) {
          newUiState = 'validation';
        }

        // No cambiar el estado si ya estamos en success o error
        const shouldKeepState = uiState === 'success' || uiState === 'error';

        setErrors(newErrors);
        setUiState((current) => (shouldKeepState ? current : newUiState));

        return newFormData;
      });
    },
    [runLocalValidation, uiState]
  );

  /** Maneja envío del formulario */
  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      // Validación final
      const validationErrors = runLocalValidation(formData);
      if (validationErrors.url || validationErrors.expires_at) {
        setErrors(validationErrors);
        setUiState('validation');
        return;
      }

      // Estado de carga
      setUiState('loading');
      setErrors({});
      setErrorResponse(null);

      // Preparar payload
      const payload: CreateLinkRequest = {
        url: formData.url.trim(),
        ...(formData.expires_at.trim() ? { expires_at: formData.expires_at.trim() } : {}),
      };

      try {
        const response: ApiResponse = await createLink(payload);

        if (response.success && response.data) {
          // Éxito: obtener QR code
          let qrBlobUrlNew: string | null = null;
          try {
            const qrBlob = await getQrCode(response.data.short_code);
            qrBlobUrlNew = URL.createObjectURL(qrBlob);
          } catch (qrError) {
            console.warn('No se pudo cargar el QR:', qrError);
          }

          setQrBlobUrl(qrBlobUrlNew);
          setResult(response.data);
          setUiState('success');
          setFormData(initialFormData); // Limpiar formulario
        } else {
          // Error de la API
          setErrorResponse(response as ErrorEnvelope);
          setUiState('error');
        }
      } catch (error) {
        // Error de red o inesperado
        const networkError: ErrorEnvelope = {
          success: false,
          message: 'Error de conexión con el servidor',
          data: null,
          errors: [{ code: 'network_error', message: 'No se pudo conectar con la API' }],
          meta: {
            request_id: '',
            api_version: '1.0.0',
            language: 'es',
          },
        };
        setErrorResponse(networkError);
        setUiState('error');
      }
    },
    [formData, runLocalValidation]
  );

  /** Reinicia el formulario */
  const handleReset = useCallback(() => {
    if (qrBlobUrl) {
      URL.revokeObjectURL(qrBlobUrl);
      setQrBlobUrl(null);
    }
    setResult(null);
    setErrorResponse(null);
    setFormData(initialFormData);
    setErrors(initialErrors);
    setUiState('idle');
  }, [qrBlobUrl]);

  /** Copia URL al portapapeles */
  const handleCopy = useCallback(async (shortUrl: string) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
    } catch {
      // Fallback para navegadores antiguos
      const input = document.createElement('input');
      input.value = shortUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
  }, []);

  /** Determina si el botón submit debe estar deshabilitado */
  const isSubmitDisabled = uiState === 'loading' || errors.url !== undefined || !formData.url.trim();

  return {
    // Estado
    uiState,
    formData,
    errors,
    result,
    errorResponse,
    qrBlobUrl,

    // Acciones
    handleChange,
    handleSubmit,
    handleReset,
    handleCopy,

    // Utilidades
    isSubmitDisabled,
  };
}

export default useLinkShortener;