/**
 * App - Componente raíz de la aplicación UniShort QR
 * Feature F01: Creación de Enlace Corto y Código QR
 */

import { CreateLinkForm } from './components/CreateLinkForm'

function App() {
  return (
    <div className="app">
      <CreateLinkForm />
    </div>
  )
}

export default App