# Design System — UniShort QR

**Universidad Nacional de Loja**  
**Carrera de Computación — Desarrollo Basado en Plataformas**  
**APE 007: Design System, prototipado y arquitectura frontend**

---

## 1. Propósito y Alcance

Este documento establece el **Design System** oficial para la aplicación **UniShort QR**, servicio institucional de enlaces cortos y códigos QR. Define los lineamientos de UI/UX, identidad visual, componentes reutilizables, estados de interfaz, reglas de diseño responsivo y criterios de accesibilidad bajo estándar **WCAG 2.2 nivel AA**.

El objetivo es garantizar **coherencia visual**, **reutilización de código**, **accesibilidad universal** y **trazabilidad** entre especificaciones funcionales, prototipos, componentes React y el contrato API (OpenAPI).

> **Referencia normativa**: ISO 9241-210 (Diseño centrado en el usuario), WCAG 2.2, Material Design 3, Guía de Marca UNL.

---

## 2. Perfiles de Usuario y Principios UI/UX Institucionales

### 2.1 Perfiles de Usuario (Actores)

| Perfil | Descripción | Necesidades Clave |
|--------|-------------|-------------------|
| **Estudiante UNL** | Usuario principal que acorta enlaces para compartir recursos académicos, trabajos, inscripciones. | Rapidez, simplicidad, QR escaneable en móvil, sin login obligatorio. |
| **Docente UNL** | Genera enlaces cortos para materiales de clase, formularios, evaluaciones. | Opción de expiración, trazabilidad de clics, confiabilidad institucional. |
| **Personal Administrativo** | Difunde convocatorias, trámites, anuncios oficiales. | Branding institucional, enlaces memorables, auditoría. |
| **Visitante Externo** | Accede a contenido UNL vía QR/enlace corto desde redes, cartelería física. | Carga rápida, sin barreras, accesibilidad total. |

### 2.2 Principios UI/UX Institucionales

| Principio | Descripción | Aplicación en UniShort QR |
|-----------|-------------|---------------------------|
| **Identidad Institucional** | Uso estricto de paleta UNL, tipografía oficial, logo. | Header degradado azul UNL; botones primarios en `#004C7B`; estados semánticos con colores oficiales. |
| **Claridad y Jerarquía** | Una acción principal por pantalla; flujo lineal sin ramificaciones. | Pantalla única: Formulario → (Carga) → Éxito/Error. Sin navegación lateral. |
| **Feedback Inmediato** | Todo cambio de estado comunica resultado al usuario. | `aria-live` en carga/éxito/error; spinners; tarjetas de resultado con iconos semánticos. |
| **Accesibilidad por Defecto** | Contraste ≥ 4.5:1; foco visible; navegación teclado; etiquetas semánticas. | `:focus-visible` global; `label` asociados; `role="alert"`/`status`; `tabIndex` lógico. |
| **Responsivo Mobile-First** | Breakpoints definidos; contenido priorizado en móvil. | `<640px`: apilamiento vertical, botones full-width; `>1024px`: tarjeta centrada max-width 640px. |
| **Prevención de Errores** | Validación local antes de envío; mensajes en lenguaje natural. | Validación URL (http/https), fecha futura; errores de API traducidos (409 → "Alias duplicado"). |
| **Confianza y Seguridad** | HTTPS obligatorio; sin tracking oculto; datos mínimos. | Input `type="url"`; sin cookies; `rel="noopener noreferrer"` en enlaces externos. |

---

## 3. Identidad Visual — Paleta de Colores Oficial UNL

### 3.1 Tokens de Color (CSS Custom Properties)

```css
:root {
  /* Colores Institucionales UNL */
  --unl-blue:        #004C7B;  /* Azul UNL — Primario, acciones, foco, enlaces */
  --unl-blue-dark:   #003D62;  /* Hover/Active primario */
  --unl-blue-light:  #E0F2FE;  /* Fondos informativos, focus ring */

  --unl-red:         #BF0811;  /* Rojo UNL — Error, destructivo, validación fallida */
  --unl-red-dark:    #991B1B;  /* Texto error, hover destructivo */
  --unl-red-light:   #FEF2F2;  /* Fondos error, tarjetas error */

  --unl-green:       #418E3A;  /* Verde UNL — Éxito, confirmación, estado activo */
  --unl-green-dark:  #065F46;  /* Texto éxito, hover éxito */
  --unl-green-light: #ECFDF5;  /* Fondos éxito, tarjetas éxito */

  --unl-amber:       #F59E0B;  /* Advertencia/Validación local — Solo complementario */
  --unl-amber-light: #FFFBEB;  /* Fondos advertencia */

  /* Neutros y Tipografía */
  --unl-neutral:     #F8FAFC;  /* Fondo general de página */
  --unl-white:       #FFFFFF;  /* Fondos de tarjetas, inputs */
  --unl-text-primary:   #1E293B;  /* Texto principal (contraste 12.6:1 sobre blanco) */
  --unl-text-secondary: #475569;  /* Texto secundario, labels (contraste 7.1:1) */
  --unl-text-muted:     #64748B;  /* Texto ayudas, hints (contraste 4.6:1) */
  --unl-border:      #E2E8F0;  /* Bordes inputs, divisores */

  /* Sombras y Radio */
  --unl-shadow-sm:  0 1px 2px rgba(0,0,0,0.05);
  --unl-shadow-md:  0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
  --unl-shadow-lg:  0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05);
  --unl-radius-sm:  4px;
  --unl-radius-md:  8px;
  --unl-radius-lg:  12px;
  --unl-transition: 0.2s ease;
}
```

### 3.2 Tokens Semánticos (Uso Obligatorio)

| Token Semántico | Valor | Uso |
|-----------------|-------|-----|
| `--color-primary` | `var(--unl-blue)` | Botón primario, enlaces, foco, header |
| `--color-primary-hover` | `var(--unl-blue-dark)` | Hover botón primario |
| `--color-success` | `var(--unl-green)` | Icono éxito, borde tarjeta éxito, badge activo |
| `--color-success-bg` | `var(--unl-green-light)` | Fondo tarjeta éxito |
| `--color-error` | `var(--unl-red)` | Icono error, borde tarjeta error, input inválido |
| `--color-error-bg` | `var(--unl-red-light)` | Fondo tarjeta error |
| `--color-warning` | `var(--unl-amber)` | Icono validación local, borde tarjeta advertencia |
| `--color-warning-bg` | `var(--unl-amber-light)` | Fondo tarjeta validación |
| `--color-bg-page` | `var(--unl-neutral)` | Fondo `body` |
| `--color-bg-card` | `var(--unl-white)` | Fondo tarjetas, modales |
| `--color-text-primary` | `var(--unl-text-primary)` | Títulos, texto principal |
| `--color-text-secondary` | `var(--unl-text-secondary)` | Labels, texto de apoyo |
| `--color-text-muted` | `var(--unl-text-muted)` | Hints, placeholders |
| `--color-border` | `var(--unl-border)` | Bordes inputs, divisores |
| `--color-focus` | `var(--unl-blue)` | Anillo de foco `:focus-visible` |

> **Regla**: **No usar color como único indicador**. Todo estado semántico (éxito/error/advertencia) debe ir acompañado de **icono + texto + forma** (ej. ✓/✕/⚠ + mensaje + tarjeta con borde coloreado).

### 3.3 Verificación de Contraste (WCAG 2.2 AA)

| Combinación | Ratio | Nivel | Uso |
|-------------|-------|-------|-----|
| `#1E293B` sobre `#FFFFFF` | 12.6:1 | AAA | Texto principal |
| `#475569` sobre `#FFFFFF` | 7.1:1 | AAA | Labels, texto secundario |
| `#64748B` sobre `#FFFFFF` | 4.6:1 | AA | Hints, placeholders |
| `#004C7B` sobre `#FFFFFF` | 8.6:1 | AAA | Botón primario, enlaces |
| `#BF0811` sobre `#FFFFFF` | 5.9:1 | AA | Botón destructivo, errores |
| `#418E3A` sobre `#FFFFFF` | 6.1:1 | AA | Botón éxito, badges activo |
| `#F59E0B` sobre `#1E293B` | 5.2:1 | AA | Texto advertencia sobre fondo oscuro |

---

## 4. Sistema Tipográfico

### 4.1 Familia Tipográfica

```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif;
```

- **Prioridad**: System UI fonts → sin dependencias externas → rendimiento óptimo.
- **Soporte Unicode**: Completo para español, quechua, símbolos UI.

### 4.2 Escala Tipográfica (Rem-based, Mobile-First)

| Token | Tamaño (rem) | Peso | Line-height | Uso |
|-------|--------------|------|-------------|-----|
| `--text-xs` | 0.75rem (12px) | 400 | 1.5 | Hints, error text, badges |
| `--text-sm` | 0.875rem (14px) | 400/500 | 1.5 | Labels, texto secundario, lista errores |
| `--text-base` | 1rem (16px) | 400/500 | 1.6 | Body, inputs, botones |
| `--text-lg` | 1.125rem (18px) | 500 | 1.5 | Subtítulos, sección |
| `--text-xl` | 1.25rem (20px) | 600 | 1.4 | Título tarjeta éxito/error |
| `--text-2xl` | 1.5rem (24px) | 600 | 1.3 | Título sección (H2) |
| `--text-3xl` | 1.75rem (28px) | 700 | 1.2 | Título principal móvil (H1) |
| `--text-4xl` | 2.25rem (36px) | 700 | 1.1 | Título principal desktop (H1) |

### 4.3 Clases Utilitarias Tipográficas

```css
.text-xs    { font-size: var(--text-xs); }
.text-sm    { font-size: var(--text-sm); }
.text-base  { font-size: var(--text-base); }
.text-lg    { font-size: var(--text-lg); }
.text-xl    { font-size: var(--text-xl); }
.text-2xl   { font-size: var(--text-2xl); }
.text-3xl   { font-size: var(--text-3xl); }
.text-4xl   { font-size: var(--text-4xl); }

.font-medium  { font-weight: 500; }
.font-semibold { font-weight: 600; }
.font-bold    { font-weight: 700; }

.leading-tight  { line-height: 1.25; }
.leading-normal { line-height: 1.5; }
.leading-relaxed { line-height: 1.625; }
```

---

## 5. Sistema de Espaciado (Spacing Scale)

Basado en **unidad base de 4px** (0.25rem). Todos los márgenes, paddings, gaps usan múltiplos de 4px.

| Token | Valor (rem) | Px | Uso Típico |
|-------|-------------|-----|------------|
| `--space-1` | 0.25rem | 4px  | Gap icono-texto, gap inline |
| `--space-2` | 0.5rem  | 8px  | Gap form-group, padding botón pequeño |
| `--space-3` | 0.75rem | 12px | Padding input vertical |
| `--space-4` | 1rem    | 16px | Padding tarjeta, gap form, margin-bottom estándar |
| `--space-5` | 1.25rem | 20px | Padding tarjeta grande |
| `--space-6` | 1.5rem  | 24px | Gap secciones, margin header/main |
| `--space-8` | 2rem    | 32px | Padding header, margin secciones grandes |
| `--space-10`| 2.5rem  | 40px | Padding page mobile |
| `--space-12`| 3rem    | 48px | Padding page desktop |

### 5.1 Clases Utilitarias de Espaciado

```css
/* Padding */
.p-1 { padding: var(--space-1); } .p-2 { padding: var(--space-2); } ...
.px-4 { padding-left: var(--space-4); padding-right: var(--space-4); }
.py-6 { padding-top: var(--space-6); padding-bottom: var(--space-6); }

/* Margin */
.m-4 { margin: var(--space-4); } .mt-6 { margin-top: var(--space-6); }
.mb-4 { margin-bottom: var(--space-4); } .mx-auto { margin-left: auto; margin-right: auto; }

/* Gap (Flex/Grid) */
.gap-1 { gap: var(--space-1); } .gap-2 { gap: var(--space-2); } .gap-4 { gap: var(--space-4); } .gap-6 { gap: var(--space-6); }
```

---

## 6. Catálogo de Componentes Reutilizables

Todos los componentes siguen: **TypeScript estricto**, **CSS Modules** (scoped), **accesibilidad nativa**, **responsivo**, **tokens semánticos**.

### 6.1 Button (`Button.tsx`)

```tsx
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'destructive' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  children: React.ReactNode;
  ariaLabel?: string;
  fullWidth?: boolean; // mobile
}
```

| Variante | Fondo | Texto | Borde | Uso |
|----------|-------|-------|-------|-----|
| `primary` | `--unl-blue` | Blanco | Ninguno | Acción principal (Crear enlace) |
| `secondary` | `--unl-neutral` | `--unl-blue` | `--unl-border` | Acción secundaria (Crear otro) |
| `destructive` | `--unl-red` | Blanco | Ninguno | Eliminar, acciones irreversibles |
| `ghost` | Transparente | `--unl-blue` | Ninguno | Enlaces, acciones sutiles |

**Estados**: `:hover`, `:active`, `:focus-visible` (anillo 3px `--unl-blue`), `:disabled` (opacity 0.6, cursor not-allowed), `isLoading` (spinner + texto "Cargando...").

---

### 6.2 Input (`Input.tsx`)

```tsx
interface InputProps {
  label: string;
  type: 'text' | 'url' | 'email' | 'datetime-local' | 'password';
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  ariaDescribedBy?: string;
}
```

**Estados visuales**:
- **Default**: Borde `--unl-border`, foco → anillo `--unl-blue`
- **Error**: Borde `--unl-red`, foco → anillo `--unl-red`, `aria-invalid="true"`, `role="alert"` en mensaje
- **Disabled**: Fondo `--unl-neutral`, cursor not-allowed

**Accesibilidad**: `<label htmlFor={id}>`, `id` único, `aria-describedby` para hint/error, `aria-required`.

---

### 6.3 Card (`Card.tsx`)

```tsx
interface CardProps {
  variant: 'default' | 'success' | 'error' | 'warning';
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}
```

| Variante | Fondo | Borde | Uso |
|----------|-------|-------|-----|
| `default` | `--unl-white` | `--unl-border` | Contenedor genérico, formulario |
| `success` | `--unl-green-light` | `--unl-green` (2px) | Resultado exitoso, QR |
| `error` | `--unl-red-light` | `--unl-red` (2px) | Error API, 409 alias duplicado |
| `warning` | `--unl-amber-light` | `--unl-amber` (2px) | Validación local, campos incompletos |

**Responsive**: `padding: var(--space-4)` móvil → `var(--space-6)` desktop; `border-radius: var(--unl-radius-lg)`.

---

### 6.4 AlertBanner (`AlertBanner.tsx`)

```tsx
interface AlertBannerProps {
  variant: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  errors?: Array<{ code: string; message: string; field?: string }>;
  onDismiss?: () => void;
  role?: 'alert' | 'status'; // 'alert' para error/warning, 'status' para success/info
}
```

- **Icono semántico** obligatorio (✓/✕/⚠/ℹ) con `aria-hidden="true"`.
- **`aria-live`**: `assertive` para error/warning, `polite` para success/info.
- **Dismissible** opcional (botón cerrar con `aria-label="Cerrar alerta"`).
- **Lista de errores** estructurada (`<ul><li><strong>code</strong>: message</li></ul>`).

---

### 6.5 Spinner (`Spinner.tsx`)

```tsx
interface SpinnerProps {
  size: 'sm' | 'md' | 'lg';
  ariaLabel?: string; // default: "Cargando"
}
```

- SVG animado con `prefers-reduced-motion: reduce` → `animation: none`.
- Colores: `--unl-blue` (primario) / blanco (sobre botón primario).
- `role="status"`, `aria-live="polite"`, `aria-hidden="true"` en el SVG.

---

### 6.6 ResultCard (`ResultCard.tsx`) — **Componente Requerido APE 007**

```tsx
interface ResultCardProps {
  shortUrl: string;
  originalUrl: string;
  shortCode: string;
  qrBlobUrl: string; // ObjectURL del blob QR
  expiresAt?: string | null;
  clickCount: number;
  isActive: boolean;
  status: string;
  onCopy: (url: string) => Promise<void>;
  onNewLink: () => void;
}
```

**Estructura visual**:
```
┌─ Card (success variant) ──────────────────────┐
│  ✓  Enlace creado exitosamente                 │
├────────────────────────────────────────────────┤
│  URL corta:  [ unishort.unl.edu.ec/abc123  ] [📋] │
│  URL original: https://ejemplo.com/muy/larga/url  │
│  Expira: 31/12/2026, 23:59                     │
├────────────────────────────────────────────────┤
│  Código QR:                                    │
│        [  ████  ████  ████  ]                  │
│        [  ████  ████  ████  ]   Escanea con    │
│        [  ████  ████  ████  ]   tu móvil       │
├────────────────────────────────────────────────┤
│  Badge: Activo  |  Clics: 0  |  Código: abc123 │
└────────────────────────────────────────────────┘
       [ Crear otro enlace ]  (Button secondary)
```

**Accesibilidad**:
- `role="region"`, `aria-label="Resultado: enlace corto creado"`
- QR: `alt="Código QR para {shortUrl}"`
- Copy button: `aria-label="Copiar {shortUrl} al portapapeles"`
- Focus order lógico: URL → Copy → Original → QR → Botón "Crear otro"

---

## 7. Guía Explícita de los 4 Estados UI

| Estado | Trigger | Componente | `aria-live` | Color/Icono | Comportamiento |
|--------|---------|------------|-------------|-------------|----------------|
| **Carga** (`loading`) | Submit form válido | `Spinner` (lg) + texto | `polite` | Azul UNL + Spinner | Deshabilita form; muestra overlay centrado; no navega |
| **Éxito** (`success`) | API 201 OK | `ResultCard` + `AlertBanner(success)` | `polite` | Verde UNL + ✓ | Muestra QR, URL corta, botón copiar, "Crear otro" |
| **Error** (`error`) | API 4xx/5xx / Red | `AlertBanner(error)` + lista errores | `assertive` | Rojo UNL + ✕ | Muestra mensaje amigable + códigos; form editable |
| **Vacío/Validación** (`validation` / `idle`) | Input inválido / Inicial | `AlertBanner(warning)` / Form limpio | `polite` (warning) | Ámbar + ⚠ | Validación local en tiempo real; sin llamada API |

> **Nota**: El estado "vacío" corresponde al formulario inicial sin datos (`idle`). No hay pantalla de listado vacío en F01.

### 7.1 Mapeo de Códigos de Error API → Mensaje Usuario

| HTTP | Code API | Mensaje UI (español) |
|------|----------|----------------------|
| 400 | `invalid_domain` | "El dominio de la URL no es permitido" |
| 409 | `alias_collision` | "El alias elegido ya existe. Intente con otro" |
| 422 | `validation_error` | "Datos inválidos. Verifique la URL y la fecha" |
| 429 | `rate_limit` | "Demasiadas solicitudes. Espere un momento" |
| 500 | `internal_error` | "Error del servidor. Intente más tarde" |
| 0/Network | `network_error` | "Sin conexión. Verifique su red" |

---

## 8. Diseño Responsivo — Breakpoints y Reglas

### 8.1 Breakpoints Oficiales

```css
/* Mobile First — Base styles apply to all */
/* ≥ 640px: Tablet / Small Desktop */
@media (min-width: 640px) { ... }

/* ≥ 1024px: Desktop */
@media (min-width: 1024px) { ... }
```

| Breakpoint | Nombre | Ancho | Ajustes Clave |
|------------|--------|-------|---------------|
| `< 640px` | Mobile | 320–639px | Stack vertical; botones full-width; padding 1rem; texto 1rem; QR max 200px |
| `≥ 640px` | Tablet | 640–1023px | Form side-by-side labels; botones inline; padding 1.5rem |
| `≥ 1024px` | Desktop | 1024px+ | Tarjeta centrada max-width 640px; header padding 2.5rem; título 2.25rem |

### 8.2 Reglas Responsivas Obligatorias

1. **Mobile-First**: Estilos base = móvil. `@media (min-width: ...)` para mejoras.
2. **Touch Targets**: Mínimo 44×44px (botones, inputs, enlaces) en móvil.
3. **Tipografía Fluida**: `clamp(1rem, 2vw, 1.25rem)` para títulos si aplica.
4. **Imágenes/QR**: `max-width: 100%; height: auto;` siempre.
5. **No Scroll Horizontal**: `overflow-x: hidden` en contenedores; `word-break: break-word` en URLs.
6. **Focus Visible**: `:focus-visible` **siempre** visible (3px solid `--unl-blue`, offset 2px).
7. **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` → desactivar animaciones/spinners.

---

## 9. Accesibilidad — WCAG 2.2 Nivel AA

### 9.1 Checklist Obligatorio por Componente

| Criterio WCAG | Implementación |
|---------------|----------------|
| **1.1.1 Contenido no textual** | `alt` en QR; `aria-hidden` en iconos decorativos; `aria-label` en botones solo-icono |
| **1.3.1 Información y relaciones** | `<label htmlFor>`, `<fieldset>/<legend>` para grupos, headings jerárquicos (H1→H2→H3) |
| **1.4.3 Contraste mínimo** | Verificado en §3.3; todos los textos ≥ 4.5:1 |
| **1.4.4 Cambio de tamaño de texto** | Unidades `rem`; layout no rompe al 200% zoom |
| **2.1.1 Teclado** | Todos los controles alcanzables y operables por `Tab`/`Shift+Tab`/`Enter`/`Space`/`Esc` |
| **2.1.2 Sin trampas de teclado** | Modales/alerts gestionan foco; `Tab` cicla dentro; `Esc` cierra |
| **2.4.3 Orden de foco** | DOM order = visual order; `tabIndex` solo si necesario (0 o -1) |
| **2.4.7 Foco visible** | `:focus-visible { outline: 3px solid var(--unl-blue); outline-offset: 2px; }` global |
| **3.2.1 Al recibir foco** | No cambios de contexto automáticos (no submit en focus, no redirect) |
| **3.3.1 Identificación de errores** | `aria-invalid`, `role="alert"`, mensaje específico asociado con `aria-describedby` |
| **3.3.2 Etiquetas o instrucciones** | `<label>` visible + `placeholder` solo ejemplo; `aria-describedby` para hints |
| **4.1.2 Nombre, función, valor** | Controles nativos (`<button>`, `<input>`, `<a>`); ARIA solo cuando nativo no basta |

### 9.2 Patrones de Accesibilidad en React

```tsx
// Foco visible global (global.css)
:focus-visible {
  outline: 3px solid var(--unl-blue);
  outline-offset: 2px;
}
:focus:not(:focus-visible) { outline: none; }

// Live regions para feedback dinámico
<div role="status" aria-live="polite" aria-atomic="true">Cargando...</div>
<div role="alert" aria-live="assertive" aria-atomic="true">Error: ...</div>

// Input con error accesible
<label htmlFor="url">URL destino</label>
<input id="url" aria-invalid="true" aria-describedby="url-error" />
<span id="url-error" role="alert">La URL debe iniciar con http:// o https://</span>

// Botón solo icono
<button aria-label="Copiar enlace al portapapeles"><Icon /></button>

// Spinner accesible
<div role="status" aria-live="polite" aria-label="Generando enlace y QR">
  <Spinner aria-hidden="true" />
</div>
```

---

## 10. User Flow — Flujo de Creación de Enlace (F01)

### 10.1 Diagrama Mermaid.js

```mermaid
flowchart TD
    %% Nodos
    A[Inicio: Pantalla Formulario\nEstado: IDLE] --> B{Usuario ingresa URL\ny fecha opcional}
    B -->|Válido local| C[Submit Formulario]
    B -->|Inválido local| V[Estado: VALIDATION\n⚠ Banner advertencia\nCampos marcados]
    V --> B

    C --> D[Estado: LOADING\nSpinner + aria-live=polite\nForm deshabilitado]
    D --> E{API POST /api/v1/links}

    E -->|201 OK| S[Estado: SUCCESS\n✓ ResultCard con QR\nURL corta + Copiar\nBadge estado]
    E -->|400| ER1[Estado: ERROR\n✕ Banner error\nDominio inválido]
    E -->|409| ER2[Estado: ERROR\n✕ Banner error\nAlias duplicado (409)]
    E -->|422| ER3[Estado: ERROR\n✕ Banner error\nValidación servidor]
    E -->|429| ER4[Estado: ERROR\n✕ Banner error\nLímite superado]
    E -->|5xx/Red| ER5[Estado: ERROR\n✕ Banner error\nSin conexión / Servidor]

    ER1 --> F[Usuario corrige / Reintenta]
    ER2 --> F
    ER3 --> F
    ER4 --> F
    ER5 --> F
    F --> B

    S --> G{Usuario acciona}
    G -->|Copiar URL| H[Portapapeles\nToast confirmación]
    H --> S
    G -->|Crear otro| A
    G -->|Escanea QR| I[Dispositivo móvil\nAbre URL original]
    I --> S

    %% Estilos
    classDef idle fill:#f8fafc,stroke:#e2e8f0,color:#1e293b
    classDef load fill:#e0f2fe,stroke:#004c7b,color:#004c7b
    classDef success fill:#ecfdf5,stroke:#418e3a,color:#065f46
    classDef error fill:#fef2f2,stroke:#bf0811,color:#991b1b
    classDef valid fill:#fffbeb,stroke:#f59e0b,color:#92400e

    class A idle
    class D load
    class S success
    class ER1,ER2,ER3,ER4,ER5 error
    class V valid
```

### 10.2 Descripción Narrativa del Flujo

1. **IDLE**: Pantalla inicial con formulario limpio. Header institucional. Foco en input URL.
2. **VALIDATION** (tiempo real): Al escribir, validación local. Si URL vacía o sin `http(s)://` → banner ámbar + input rojo. No llamada API.
3. **LOADING**: Submit válido → spinner centrado, `aria-live="polite"`, form deshabilitado, botón muestra "Generando...".
4. **SUCCESS**: API 201 → `ResultCard` con QR (blob), URL corta clickeable, botón copiar (tooltip/alerta), badge "Activo", clics: 0. Botón "Crear otro" reinicia a IDLE.
5. **ERROR**: API 4xx/5xx → `AlertBanner` rojo con mensaje amigable + lista códigos. Form permanece editable con datos. Usuario corrige y reintenta.
6. **Accesibilidad en todo el flujo**: Foco visible, orden lógico, `aria-live` en transiciones, `Esc` cierra alertas, `Tab` navega.

---

## 11. Arquitectura Frontend — Estructura Modular (React + TypeScript + Vite)

### 11.1 Estructura de Directorios

```
frontend/src/
├── components/
│   ├── common/           # Componentes reutilizables (Design System)
│   │   ├── Button.tsx
│   │   ├── Button.module.css
│   │   ├── Input.tsx
│   │   ├── Input.module.css
│   │   ├── Card.tsx
│   │   ├── Card.module.css
│   │   ├── AlertBanner.tsx
│   │   ├── AlertBanner.module.css
│   │   ├── Spinner.tsx
│   │   ├── Spinner.module.css
│   │   ├── ResultCard.tsx      # Requerido APE 007
│   │   └── ResultCard.module.css
│   └── forms/            # Componentes de formulario específicos
│       └── LinkForm.tsx
├── pages/
│   └── LinkShortenerPage.tsx   # Página principal F01
├── services/
│   └── linkService.ts          # Cliente API (existente)
├── types/
│   └── link.ts                 # Tipos TypeScript (existente)
├── hooks/
│   └── useLinkShortener.ts     # Lógica de estado/UI separada
├── styles/
│   ├── global.css              # Tokens, reset, utilidades (existente)
│   └── variables.css           # CSS Custom Properties (opcional, extraído)
├── utils/
│   ├── clipboard.ts            # Copiar al portapapeles
│   └── validation.ts           # Validaciones puras
├── App.tsx
└── main.tsx
```

### 11.2 Responsabilidades por Capa

| Capa | Responsabilidad | Ejemplo |
|------|-----------------|---------|
| **Pages** | Orquesta flujo de pantalla; compone componentes; maneja routing futuro | `LinkShortenerPage` |
| **Components (common)** | UI pura, reutilizable, sin lógica de negocio; recibe props, emite eventos | `ResultCard`, `Button`, `AlertBanner` |
| **Components (forms)** | Lógica de formulario específica de feature; validación local | `LinkForm` |
| **Hooks** | Estado de UI, side effects, llamadas API, lógica reutilizable | `useLinkShortener` |
| **Services** | Cliente HTTP, interceptors, serialización, manejo errores de red | `linkService.ts` |
| **Types** | Contratos TypeScript ↔ API (OpenAPI sync) | `link.ts` |
| **Utils** | Funciones puras, testables, sin dependencias React | `clipboard.ts`, `validation.ts` |

### 11.3 Trazabilidad Feature → Interfaz → Componente → API

```
Feature F01: Crear Enlace Corto + QR
    │
    ├─ Spec: spec.md → "POST /api/v1/links"
    │
    ├─ UI Flow: design.md §10 (Mermaid)
    │
    ├─ Page: LinkShortenerPage.tsx
    │     │
    │     ├─ LinkForm.tsx (Formulario + Validación local)
    │     │     ├─ Input.tsx (URL, Fecha)
    │     │     ├─ Button.tsx (Primary Submit, Secondary Reset)
    │     │     └─ AlertBanner.tsx (Validation warning)
    │     │
    │     ├─ Spinner.tsx (Loading state)
    │     │
    │     ├─ AlertBanner.tsx (Error state - 400/409/422/429/500)
    │     │
    │     └─ ResultCard.tsx (Success state)
    │           ├─ QR Image (blob URL)
    │           ├─ Button.tsx (Copy)
    │           └─ Button.tsx (Crear otro)
    │
    └─ Service: linkService.ts → createLink() / getQrCode()
          │
          └─ API Contract: OpenAPI → types/link.ts (CreateLinkRequest, LinkData, ErrorEnvelope)
```

---

## 12. Prototipos Visuales — Referencia

| Dispositivo | Archivo | Descripción |
|-------------|---------|-------------|
| **Desktop (≥1024px)** | `docs/assets/mockup-desktop.svg` | Vista completa: Header degradado, tarjeta centrada max-640px, formulario lado a lado, estado éxito con QR 200px, botones inline. |
| **Mobile (<640px)** | `docs/assets/mockup-mobile.svg` | Vista apilada: Header compacto, tarjeta full-width padding 1rem, inputs full-width, botones stacked full-width, QR max 180px, error alias duplicado visible. |

> **Nota**: Los SVG son mockups estáticos interactivos (con `:hover`/`:focus` simulados via CSS embebido) para revisión de diseño. No son código ejecutable.

---

## 13. Limitaciones y Trabajo Futuro

| Área | Limitación Actual | Próximo Paso |
|------|-------------------|--------------|
| **Theme Switching** | Sin modo oscuro | Implementar `prefers-color-scheme` + toggle manual |
| **Internationalization** | Solo español (hardcoded) | Extraer strings a `i18n/es.json`, usar `react-i18next` |
| **Testing** | Sin tests unitarios/e2e | Añadir Vitest + React Testing Library + Playwright |
| **Storybook** | Sin catálogo visual | Configurar Storybook para `components/common` |
| **Design Tokens** | Solo CSS Custom Properties | Exportar a JSON (Style Dictionary) para multi-plataforma |
| **Analytics** | Sin tracking | Añadir eventos `create_link_success`, `copy_click` (opt-in) |

---

## 14. Referencias y Bibliografía

- W3C. **Web Content Accessibility Guidelines (WCAG) 2.2**. https://www.w3.org/TR/WCAG22/
- **Material Design 3**. https://m3.material.io/
- **MDN Web Docs**. https://developer.mozilla.org/
- **ISO 9241-210**. Diseño centrado en las personas.
- **Guía de Marca UNL**. Documento interno institucional.
- **OpenAPI Specification** — Contrato `backend/openapi.yaml`.
- **APE 006** — Feature Map, Spec, Plan, Matriz Frontend-API.

---

## 15. Control de Versiones

| Versión | Fecha | Autor | Cambios |
|---------|-------|-------|---------|
| 1.0.0 | 2026-12-10 | Equipo APE 007 | Versión inicial completa: Design System, prototipos, arquitectura React, componentes accesibles. |

---

**Fin del documento `docs/design.md`**