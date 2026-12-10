/**
 * App - Componente raíz de la aplicación UniShort QR
 * Feature F01: Creación de Enlace Corto y Código QR
 * Arquitectura modular: Pages → Components → Hooks → Services → Types
 */

import { LinkShortenerPage } from './pages/LinkShortenerPage';

function App() {
  return (
    <div className="app">
      <LinkShortenerPage />
    </div>
  );
}

export default App;