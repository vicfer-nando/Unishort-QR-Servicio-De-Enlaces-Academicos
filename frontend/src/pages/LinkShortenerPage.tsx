/**
 * LinkShortenerPage - Página principal Feature F01
 * Orquesta el flujo completo: Formulario → Carga → Éxito/Error
 * Usa useLinkShortener hook para lógica, componentes comunes para UI
 */

import { LinkForm } from '../components/forms/LinkForm';
import { ResultCard } from '../components/common/ResultCard';
import { Spinner } from '../components/common/Spinner';
import { Card } from '../components/common/Card';
import { useLinkShortener } from '../hooks/useLinkShortener';
import styles from './LinkShortenerPage.module.css';

export const LinkShortenerPage: React.FC = () => {
  const {
    uiState,
    formData,
    errors,
    result,
    errorResponse,
    qrBlobUrl,
    handleChange,
    handleSubmit,
    handleReset,
    handleCopy,
    isSubmitDisabled,
  } = useLinkShortener();

  return (
    <div className={styles.page}>
      {/* Header Institucional */}
      <header className={styles.header} role="banner">
        <div className={styles.headerContent}>
          <h1 className={styles.mainTitle}>UniShort QR</h1>
          <p className={styles.subtitle}>Servicio institucional de enlaces cortos y códigos QR</p>
        </div>
      </header>

      {/* Main Content */}
      <main className={styles.main} role="main">
        <div className={styles.container}>
          <Card variant="default" padding="lg" aria-labelledby="form-title">
            <h2 id="form-title" className={styles.sectionTitle}>
              Crear enlace corto y código QR
            </h2>

            {/* Estados de UI que reemplazan el formulario */}
            {uiState === 'loading' && (
              <div className={styles.loadingState} role="status" aria-live="polite" aria-atomic="true">
                <Spinner size="lg" ariaLabel="Generando enlace y código QR" />
                <p>Generando enlace y código QR...</p>
              </div>
            )}

            {uiState === 'success' && result && qrBlobUrl && (
              <ResultCard
                shortUrl={result.short_url}
                originalUrl={result.original_url}
                shortCode={result.short_code}
                qrBlobUrl={qrBlobUrl}
                expiresAt={result.expires_at}
                clickCount={result.click_count}
                isActive={result.is_active}
                status={result.status}
                onCopy={handleCopy}
                onNewLink={handleReset}
                ariaLabel={`Resultado exitoso: enlace corto ${result.short_url} creado`}
              />
            )}

            {uiState === 'error' && errorResponse && (
              <div className={styles.errorState} role="alert" aria-live="assertive" aria-atomic="true">
                {/* El LinkForm ya renderiza el AlertBanner de error */}
              </div>
            )}

            {/* Formulario (siempre visible excepto en loading) */}
            {uiState !== 'loading' && (
              <LinkForm
                uiState={uiState}
                formData={formData}
                errors={errors}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onReset={handleReset}
                apiError={errorResponse
                  ? {
                      message: errorResponse.message,
                      errors: errorResponse.errors,
                    }
                  : null}
                isSubmitDisabled={isSubmitDisabled}
              />
            )}
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className={styles.footer} role="contentinfo">
        <p>Universidad Nacional de Loja — Desarrollo Basado en Plataformas</p>
      </footer>
    </div>
  );
};

export default LinkShortenerPage;