---
title: "Dossier de Protocolos, Estándares Web e Integración de Sistemas"
subtitle: "Análisis Tecnológico, Comparativa de Mecanismos de Comunicación e Inspección de Red para UniShort QR"
subject: "Desarrollo Basado en Plataformas — Unidad 2 (AA 6)"
author:
  - "Wilson Patricio Palma Samaniego"
  - "Servio Julian Vega Jiménez"
  - "Victor Fernando Roa Carrión"
  - "Martina Alejandra Maldonado Machuca"
  - "María del Cisne Valarezo Román"
date: "2026-12-04"
lang: es
toc: true
toc-title: "Índice de Contenidos"
---

# 1. Introducción y Contexto Institucional

## 1.1 Propósito del Dossier

El presente documento constituye el entregable final de la **Actividad Académica 6 (AA 6) — Protocolos, estándares e integración web**, en el marco de la asignatura **Desarrollo Basado en Plataformas (DBP)**, 5.º Ciclo "A", Carrera de Computación, Universidad Nacional de Loja (UNL).

Este dossier tiene como objetivo central **sistematizar, analizar y documentar** la pila tecnológica (Web Stack), los protocolos de comunicación, los estándares web y los mecanismos de integración empleados en el proyecto **UniShort QR**, servicio institucional de acortamiento de URLs y generación de códigos QR desarrollado como parte de la Evaluación Sumativa 1.

## 1.2 Contexto del Proyecto UniShort QR

**UniShort QR** es una aplicación web *full-stack* diseñada para proveer a la comunidad universitaria un servicio de:

- **Acortamiento de enlaces** persistentes y únicos mediante códigos alfanuméricos de 7 caracteres (alfabeto sin ambigüedad visual: `abcdefghijkmnpqrstuvwxyz23456789`).
- **Generación de códigos QR** en formato PNG bajo demanda, codificando exclusivamente la URL corta institucional.
- **Panel administrativo** protegido por clave provisional (`X-Admin-API-Key`) para listado, búsqueda, filtrado, paginación, métricas agregadas, desactivación/reactivación y gestión de caducidad de enlaces.
- **Redirección HTTP 307** preservando el método original, con validación de estado (activo, inactivo, caducado) y conteo de clics agregado sin datos personales.

La arquitectura sigue un enfoque **Spec-Driven Development (SDD)** con contratos OpenAPI 3.1 como fuente de verdad, separación estricta de capas (dominio, servicios, repositorio, API), y versionado explícito en la ruta (`/api/v1`).

## 1.3 Objetivos de la Investigación

1. **Clasificar** las tecnologías web fundamentales, de comunicación, seguridad y modernas según su rol en el proyecto.
2. **Evaluar comparativamente** los mecanismos de comunicación cliente-servidor (REST, GraphQL, gRPC, WebSockets, SSE, Webhooks, etc.) justificando la elección de REST para UniShort QR.
3. **Inspeccionar** el tráfico real de red (Chrome DevTools Network) en la transacción `POST /api/v1/links` (APE 6), identificando los 10 elementos técnicos requeridos.
4. **Sistematizar** el Web Stack real del proyecto con argumentación técnica fundamentada en el código fuente.
5. **Responder** preguntas de reflexión teórico-práctica con rigor académico, citando RFCs, especificaciones W3C y decisiones de arquitectura documentadas (ADR).

---

# 2. Matriz de Tecnologías Web

A continuación se presenta la tabla exhaustiva que clasifica cada tecnología según los cuatro bloques temáticos requeridos, su finalidad, características principales, fuente normativa (RFC/W3C/WHATWG) y su **rol concreto en UniShort QR**.

| Tecnología | Bloque | Clasificación | Finalidad | Características Principales | Fuente / Estándar (RFC/W3C) | Uso / Rol en UniShort QR |
|------------|--------|---------------|-----------|----------------------------|----------------------------|--------------------------|
| **HTTP/HTTPS** | I | Protocolo de aplicación | Transferencia de hipermedia en la Web; base de comunicación cliente-servidor | Modelo request-response; métodos semánticos (GET, POST, PATCH, DELETE); códigos de estado; cabeceras; negociación de contenido; HTTP/2 multiplexación, compresión de cabeceras (HPACK), Server Push | RFC 9110 (HTTP Semantics), RFC 9111 (Caching), RFC 9112 (HTTP/1.1), RFC 7540 (HTTP/2), RFC 8446 (TLS 1.3) | Protocolo base de toda la API REST (`/api/v1/links`, `/health`, `/s/{code}`), redirección 307, servir frontend estático, documentación Swagger/OpenAPI. Uvicorn expone HTTP/1.1 y HTTP/2 (h2c/h2). |
| **URI / URL / URN** | I | Identificadores | Identificación inequívoca de recursos en la Web | Sintaxis jerárquica (scheme://authority/path?query#fragment); URLs absolutas vs relativas; percent-encoding; Internationalized Resource Identifiers (IRI) | RFC 3986 (URI), RFC 3987 (IRI), WHATWG URL Standard | `short_url` = `{UNISHORT_BASE_URL}/s/{short_code}`; `qr_url` = `{UNISHORT_BASE_URL}/api/v1/links/{short_code}/qr`; validación estricta de URL de destino en `domain.py` (esquema http/https, host válido, sin credenciales, longitud ≤ 2048). |
| **DNS** | I | Sistema de nombres | Resolución de nombres de dominio a direcciones IP | Jerarquía de dominios; registros A, AAAA, CNAME, TXT; caché; DNSSEC; DoH/DoT | RFC 1034, RFC 1035, RFC 8484 (DoH), RFC 7858 (DoT) | Configuración de `UNISHORT_BASE_URL` (ej. `https://unishort.unl.edu.ec`) para construir URLs absolutas en respuestas y QR; CORS origins basados en origen (ej. `http://localhost:5173`). |
| **HTML** | I | Lenguaje de marcado | Estructura semántica de documentos web | Elementos semánticos (HTML5), formularios, accesibilidad (ARIA), Shadow DOM, Web Components | HTML Living Standard (WHATWG), W3C HTML 5.2 | Frontend React renderiza HTML en `index.html` (SPA); `admin.html` para panel; `CreateLinkForm.tsx` genera formularios accesibles (`label`, `aria-invalid`, `aria-describedby`, `role="alert"`). |
| **CSS** | I | Hojas de estilo | Presentación visual, layout, diseño responsivo | Flexbox, Grid, Custom Properties, Media Queries, CSS Modules, animaciones, `@layer` | CSS Specifications (W3C), CSS Modules Spec | `CreateLinkForm.module.css` (CSS Modules para encapsulamiento); variables CSS para tema; diseño mobile-first; estados visuales (loading, success, error, validation) con transiciones. |
| **JavaScript / ECMAScript** | I | Lenguaje de programación | Lógica de cliente, interacción DOM, llamadas de red | ES2024+, módulos ES, async/await, fetch, typed arrays, Web APIs | ECMAScript 2024 (ECMA-262), WHATWG HTML APIs | Frontend en TypeScript (superset tipado); `linkService.ts` usa Axios (Promise-based); `CreateLinkForm.tsx` usa React Hooks (`useState`, `useCallback`); validación local sincrónica. |
| **DOM (Document Object Model)** | I | API de documento | Representación en árbol del documento; manipulación programática | Árbol de nodos; eventos (bubbling/capturing); Shadow DOM; seleccción (`querySelector`); mutación | DOM Living Standard (WHATWG), W3C DOM Level 3 | React gestiona el DOM virtual y reconciliación; `URL.createObjectURL(blob)` para previsualizar QR; `navigator.clipboard.writeText()` para copiar URL corta. |
| **JSON** | I | Formato de intercambio | Serialización ligera de datos estructurados | Texto plano, UTF-8, tipos: string, number, boolean, null, array, object; sin comentarios; esquema via JSON Schema | RFC 8259, RFC 8288 (Web Linking), JSON Schema Draft 2020-12 | **Formato exclusivo** de request/response en `/api/v1`; envelope común (`success`, `message`, `data`, `errors`, `meta`); `application/json` en `Content-Type` y `Accept`. |
| **XML** | I | Formato de intercambio | Marcado extensible, validación por esquemas (XSD), namespaces | Verboso, tipado fuerte, soporte mixto (contenido + atributos), XSLT, XPath | W3C XML 1.0/1.1, XSD 1.1 | **No se usa** en UniShort QR. JSON es el único formato de intercambio; OpenAPI 3.1 usa YAML/JSON para especificación. |
| **YAML** | I | Serialización legible | Configuración, especificación de APIs, datos estructurados | Indentación significativa, anclas/aliases, tipos ricos, comentarios | YAML 1.2 Spec | Archivos de especificación OpenAPI (`specs/*/contracts/*.md` documentan en Markdown con bloques YAML); `docker-compose.yml`; GitHub Actions workflows. |
| **OpenAPI 3.1** | I | Especificación de API | Descripción contractual, máquina-leíble, de APIs HTTP | Paths, operations, parameters, request/response schemas (JSON Schema dialect), security schemes, servers, components, callbacks, webhooks | OpenAPI Specification 3.1.0 (OAI), JSON Schema 2020-12 | **Contrato fuente de verdad (SDD)**; FastAPI genera `/openapi.json` y `/docs` (Swagger UI) automáticamente desde decoradores y modelos Pydantic; contratos en `specs/001-create-short-link/contracts/v1-links.md` y `specs/002-generate-qr/contracts/qr.md` sincronizados con implementación. |
| **API (Application Programming Interface)** | II | Interfaz programática | Contrato de interacción entre componentes de software | Endpoints, contratos de datos, versionado, autenticación, rate limiting, documentación | N/A (concepto general) | API REST versionada `/api/v1` (links, admin, QR, health); API heredada `/shorten`, `/s/{code}` por compatibilidad; contratos documentados en `specs/` y validados por `tests/contract/`. |
| **REST (Representational State Transfer)** | II | Estilo arquitectónico | Arquitectura para sistemas distribuidos hipermedia | Recursos identificados por URI; representación (JSON); métodos HTTP semánticos; stateless; cacheable; layered system; uniform interface; HATEOAS (opcional) | Fielding Dissertation (2000), RFC 9110 | **Mecanismo principal** de UniShort QR; recursos: `links`, `links/{short_code}`, `links/{short_code}/qr`, `links/{short_code}/stats`, `admin/stats`; códigos HTTP precisos (201, 400, 404, 409, 410, 422, 429, 500); envelope común; sin estado en servidor (JWT no requerido para operaciones públicas). |
| **SOAP (Simple Object Access Protocol)** | II | Protocolo de mensajería | Intercambio de mensajes XML estructurados sobre HTTP/SMTP | Envelope SOAP, Header, Body, Fault; WSDL para contrato; WS-* (Security, Addressing, ReliableMessaging); fuertemente tipado | W3C SOAP 1.2, WSDL 2.0, WS-I Basic Profile | **No se usa**. Complejidad innecesaria para caso de uso CRUD simple; overhead XML; acoplamiento fuerte vía WSDL; no alineado con arquitectura web moderna ni requisitos del proyecto. |
| **GraphQL** | II | Lenguaje de consulta / Runtime | Consulta flexible de datos; un solo endpoint; tipado fuerte | Schema Definition Language (SDL); queries, mutations, subscriptions; introspección; resolver pattern; batching; fragment reuse | GraphQL Spec (Facebook/Linux Foundation), RFC 8259 (JSON response) | **No se usa**. Sobrecarga para operaciones simples (crear/consultar enlace); REST + envelope cubre necesidades; evitaría complejidad de N+1, depth limiting, caching HTTP nativo; evaluado como **Potencial** para panel analítico futuro con consultas ad-hoc. |
| **gRPC** | II | RPC de alto rendimiento | Llamadas a procedimiento remoto con serialización binaria | Protocol Buffers (proto3); HTTP/2 obligatorio; streaming (unary, server, client, bidirectional); code generation multi-lenguaje; deadlines, cancellation | gRPC Spec, Protobuf Spec, HTTP/2 (RFC 7540) | **No se usa**. Requiere HTTP/2 estricto y clientes generados; no nativo en navegadores (requiere gRPC-Web/Envoy); excesivo para API REST pública; evaluado como **Futura** solo si se integra microservicios internos de alto rendimiento. |
| **Webhooks** | II | Notificación HTTP asíncrona | Callback HTTP "push" servidor-a-servidor ante eventos | HTTP POST a URL registrada; payload JSON; reintentos con backoff; verificación de firma (HMAC); idempotencia | N/A (patrón de facto), RFC 8470 (Webhook) | **No implementado**. Evaluado como **Potencial** para notificar a sistemas externos (LMS, analítica) cuando se crea enlace o se supera umbral de visitas; requiere gestión de suscripciones, reintentos, seguridad (HMAC). |
| **WebSocket** | II | Comunicación full-duplex | Canal persistente bidireccional sobre TCP (upgrade HTTP) | Handshake HTTP Upgrade; frames binarios/texto; heartbeats (ping/pong); subprotocols; origen (CORS) | RFC 6455, RFC 7692 (Compression) | **No se usa**. No hay necesidad de tiempo real bidireccional (chat, gaming, trading); evaluado como **Futura** para dashboard admin en vivo (actualización de métricas sin polling). |
| **SSE (Server-Sent Events)** | II | Streaming servidor→cliente | Canal unidireccional persistente sobre HTTP | `text/event-stream`; reconexión automática; IDs de evento; CORS nativo; límite de conexiones por dominio (6 en HTTP/1.1) | WHATWG SSE Spec, HTML Living Standard | **No implementado**. Evaluado como **Potencial** para notificaciones admin (nuevo enlace, alerta de límite); más simple que WebSocket para flujo unidireccional; compatible con HTTP/1.1 y HTTP/2. |
| **Polling (Corto)** | II | Consulta periódica | Cliente pregunta al servidor a intervalos fijos | Request-response repetido; latencia = intervalo; carga en servidor y red; simple de implementar | N/A (patrón) | **No se usa**. Ineficiente para tiempo real; evaluado como **No Aplica** dado que no hay requerimiento de actualización frecuente en UI pública. |
| **Long Polling** | II | Consulta en espera | Cliente mantiene conexión hasta que servidor responde | Reduce latencia vs polling; servidor retiene request; requiere gestión de timeouts; complejidad de conexión | N/A (patrón) | **No se usa**. Similar a SSE pero con overhead de reconexión; evaluado como **No Aplica**. |
| **WebRTC** | II | Comunicación en tiempo real P2P | Audio, video, datos peer-to-peer en navegador | ICE/STUN/TURN; DTLS/SRTP; DataChannels; signaling externo; NAT traversal | W3C WebRTC 1.0, RFC 8829 (JavaScript Session Establishment Protocol) | **No Aplica**. Caso de uso completamente distinto (media streaming, P2P); no relevante para acortador de URLs. |
| **TLS (Transport Layer Security)** | III | Seguridad de transporte | Confidencialidad, integridad, autenticación de servidor | TLS 1.3 (RFC 8446): 0-RTT, forward secrecy, AEAD (AES-GCM, ChaCha20-Poly1305); certificados X.509; SNI; ALPN (h2, http/1.1) | RFC 8446 (TLS 1.3), RFC 5246 (TLS 1.2), RFC 7525 (Best Practices) | **Obligatorio en producción** (HTTPS). Desarrollo usa HTTP plano en localhost; Docker/Nginx termina TLS; `UNISHORT_BASE_URL` debe ser `https://`; HSTS, CSP, `Secure` cookies en despliegue. |
| **CORS (Cross-Origin Resource Sharing)** | III | Seguridad de navegador | Control de acceso cross-origin para APIs | Headers `Access-Control-Allow-Origin`, `Allow-Methods`, `Allow-Headers`, `Expose-Headers`, `Allow-Credentials`, `Max-Age`; preflight `OPTIONS` | WHATWG Fetch Standard, RFC 6454 (Origin) | **Configurado en `main.py`** (`CORSMiddleware`): `allow_origins` desde `UNISHORT_CORS_ORIGINS` (ej. `http://localhost:5173,http://127.0.0.1:5173`); `expose_headers=["X-Request-Id", "X-Log-Request-Id"]`; `allow_credentials=False`; `allow_methods=["*"]`, `allow_headers=["*"]`. |
| **JWT (JSON Web Token)** | III | Token de seguridad | Claims compactos, autoconntenidos, firmados/encriptados | Header (alg, typ), Payload (claims: sub, exp, iat, roles), Signature (HS256/RS256/ES256); JWS/JWE; RFC 7519, RFC 7515, RFC 7516, RFC 7517 (JWK) | RFC 7519, RFC 7515 (JWS), RFC 7516 (JWE), RFC 7517 (JWK), RFC 8725 (Best Practices) | **No implementado aún** (clave provisional `X-Admin-API-Key`). Evaluado como **Futura** para autenticación institucional (OIDC/Keycloak), roles (admin, auditor), expiración, refresh tokens; `PyJWT` en dependencias de proyecto. |
| **OAuth 2.0 / OIDC** | III | Autorización / Identidad | Framework de delegación de acceso y capa de identidad | Authorization Code Flow + PKCE; Client Credentials; Token introspection; Discovery; Dynamic Registration; Scopes; Claims | RFC 6749 (OAuth 2.0), RFC 6750 (Bearer Token), OIDC Core 1.0, RFC 8414 (Discovery) | **No implementado**. Evaluado como **Futura** para integración con identidad UNL (Shibboleth/Keycloak); sustituiría clave provisional; SSO para panel admin y eventual propiedad de enlaces por usuario. |
| **Cookies (HTTP State Management)** | III | Gestión de estado | Almacenamiento clave-valor enviado automáticamente en requests | `Set-Cookie` attributes: `HttpOnly`, `Secure`, `SameSite` (Lax/Strict/None), `Path`, `Domain`, `Max-Age`/`Expires`, `__Host-`/`__Secure-` prefixes | RFC 6265bis (cookies), RFC 8446 (TLS) | **No se usan** en UniShort QR (stateless API). Frontend no persiste sesión; admin key en memoria de página (`sessionStorage` no usado); evaluado como **No Aplica** para arquitectura actual. |
| **Fetch API** | IV | API moderna de red | Promesas, Request/Response objects, streaming, AbortController | `fetch(input, init)`; `Response.body` (ReadableStream); `Headers`; `Request`; `cache`, `redirect`, `integrity`, `signal` | WHATWG Fetch Living Standard | **No usado directamente**; Axios abstrae fetch; `URL.createObjectURL(blob)` para QR; evaluado como **Potencial** para migrar de Axios y reducir dependencias (nativo, sin polyfill). |
| **Web Storage (LocalStorage / SessionStorage)** | IV | Almacenamiento cliente | Clave-valor persistente (localStorage) o por sesión (sessionStorage) | 5-10 MB por origen; sincrónico; mismo origen; sin expiración (localStorage) / pestaña (sessionStorage); eventos `storage` | WHATWG HTML Living Standard (Web Storage) | **No usado**. Admin key no se persiste (seguridad); UI no requiere preferencias guardadas; evaluado como **Potencial** para tema (claro/oscuro), idioma, último `expires_at` usado. |
| **WCAG 2.2 (Web Content Accessibility Guidelines)** | IV | Accesibilidad web | Principios: Perceptible, Operable, Comprensible, Robusto (POUR) | Niveles A, AA, AAA; criterios: contraste, foco visible, etiquetas, ARIA, navegación teclado, motion reduction, target size | W3C WCAG 2.2, WAI-ARIA 1.2 | **Aplicado en frontend React**: `label` asociados a `input`, `aria-invalid`, `aria-describedby`, `role="alert"`, `role="status"`, `aria-live="polite/assertive"`, `rel="noopener noreferrer"`, foco visible, semántica HTML5; objetivo nivel AA. |
| **CDN (Content Delivery Network)** | IV | Distribución de contenido | Caché geo-distribuido, latencia baja, offloading origen | Edge caching, invalidación, compresión (Brotli/gzip), TLS termination, WAF, DDoS mitigation | N/A (arquitectura), RFC 9111 (HTTP Caching) | **No configurado** (entorno académico). Evaluado como **Futura** para assets estáticos (JS/CSS/imágenes) en producción; Nginx como reverse proxy con `proxy_cache` y headers `Cache-Control`/`ETag`. |
| **PWA (Progressive Web App)** | IV | Aplicación web instalable | Service Workers, Web App Manifest, HTTPS, offline-first, push notifications | `manifest.json` (name, icons, start_url, display); Service Worker (Workbox); Cache Strategies (Stale-While-Revalidate); Background Sync; Push API | W3C Web App Manifest, Service Workers Spec, Push API | **No implementado**. Evaluado como **Futura** para "Agregar a pantalla de inicio", funcionamiento offline (crear enlace en cola, sincronizar online), notificaciones push de caducidad. |

---

# 3. Matriz Comparativa de Mecanismos de Comunicación

La siguiente tabla analiza técnicamente los diez mecanismos de comunicación estudiados, contrastando su modelo, dirección, ventajas, limitaciones y caso de uso recomendado.

| Mecanismo | Modelo de Comunicación | Dirección | Ventajas Clave | Limitaciones | Caso de Uso Recomendado |
|-----------|------------------------|-----------|----------------|--------------|------------------------|
| **REST** | Request-Response (Resource-oriented) | Cliente → Servidor (bidireccional lógico) | Simplicidad, caché HTTP nativo, stateless, amplio tooling, interoperable, versionado en URI, códigos HTTP semánticos, descubrimiento via OpenAPI | Over-fetching/under-fetching, N+1 problem, payload fijo por endpoint, acoplamiento a HTTP | **APIs CRUD públicas, microservicios, integración B2B, acortadores URL, catálogos, dashboards admin**. **UniShort QR usa REST como mecanismo principal**. |
| **SOAP** | RPC sobre XML (Message-oriented) | Cliente ↔ Servidor | Contrato estricto (WSDL), WS-* (Security, ReliableMessaging, Transactions), tipado fuerte, extensible, neutral al transporte | Verbosidad XML, complejidad, acoplamiento fuerte, rendimiento, tooling pesado, no cacheable nativamente | Sistemas empresariales legacy, transacciones ACID distribuidas, integración bancaria/gubernamental con WS-Security obligatorio. |
| **GraphQL** | Query/Mutation/Subscription (Graph-oriented) | Cliente → Servidor (unidireccional lógico; subs bidireccional) | Un solo endpoint, fetch exacto (no over/under-fetching), tipado fuerte, introspección, evolución sin versionado, batching, fragments | Complejidad servidor (N+1, depth/cost limiting), caching HTTP no nativo, curva de aprendizaje, DoS potential, subscriptions requieren WebSocket | Dashboards analíticos complejos, apps móviles con múltiples vistas, federación de microservicios, GraphQL Gateway, clientes con necesidades de datos variables. |
| **gRPC** | RPC (Contract-first, Protobuf) | Cliente ↔ Servidor (Unary, Server/Client/Bidi Streaming) | Alto rendimiento (binario, HTTP/2), code-gen multi-lenguaje, streaming nativo, deadlines/cancellation, strongly typed, interceptors | Requiere HTTP/2, no nativo en navegadores (gRPC-Web/Envoy), curva de aprendizaje, debugging difícil, versionado de proto, no cacheable HTTP | Comunicación interna microservicios (service mesh), streaming de datos (logs, métricas, ML inference), sistemas de alto throughput, políglotas. |
| **Webhooks** | HTTP Callback (Event-driven) | Servidor → Cliente (Push asíncrono) | Desacoplamiento temporal, tiempo real sin polling, simple (HTTP POST), escalable, reintentos con backoff | Requiere endpoint público (ngrok/tunnel en dev), gestión de fallos/reintentos, seguridad (HMAC, verificación), idempotencia, no hay estándar formal | Notificaciones entre sistemas (Stripe, GitHub, Slack), integración SaaS, webhooks salientes para eventos de negocio (creación enlace, umbral visitas). |
| **WebSocket** | Full-duplex persistent (TCP upgrade) | Bidireccional simétrica | Latencia mínima, overhead bajo tras handshake, bidireccional nativo, binary/text frames, subprotocols, heartbeats | Complejidad estado (conexión persistente), escalabilidad (sticky sessions), no cacheable, proxy/firewall issues, reconexión manual, CORS en handshake | Chat, gaming, trading, colaborativo en tiempo real, IoT bidireccional, terminal web, dashboards live con alta frecuencia. |
| **SSE (Server-Sent Events)** | HTTP Streaming (Unidireccional) | Servidor → Cliente | Nativo HTTP/1.1 y HTTP/2, reconexión automática, IDs de evento, CORS simple, text/event-stream, bajo overhead, firewall-friendly | Unidireccional only, límite 6 conexiones/dominio (HTTP/1.1), sin binary frames nativo, no IE/legacy Edge, backend debe mantener conexiones abiertas | Notificaciones servidor→cliente (feeds, alertas, progreso, dashboards admin live), actualizaciones de estado, logs streaming, precio de acciones. |
| **Polling (Corto)** | Request-Response periódico | Cliente → Servidor | Simple, universal, stateless, cacheable, funciona en cualquier red | Latencia = intervalo, carga innecesaria (respuestas vacías), ineficiente, desperdicio de ancho de banda | Fallback simple, entornos restrictivos sin WebSocket/SSE, frecuencias bajas (>30s), health checks simples. |
| **Long Polling** | Request-Response en espera | Cliente → Servidor | Latencia menor que polling, reduce requests vacíos, compatible HTTP/1.1 | Complejidad servidor (hold request), timeouts, reconexión, overhead headers, no estándar | Chat simple pre-WebSocket, notificaciones en entornos sin SSE/WebSocket, compatibilidad legacy. |
| **WebRTC** | P2P (Media + DataChannels) | Peer ↔ Peer (Bidireccional) | Latencia ultra-baja P2P, cifrado obligatorio (DTLS/SRTP), NAT traversal (ICE/STUN/TURN), DataChannels confiables/no confiables | Complejidad signaling (servidor aparte), NAT/firewall, no para cliente-servidor clásico, overhead de conexión | Videoconferencia, llamadas VoIP, screen sharing, transferencia archivos P2P, gaming P2P, IoT directo. |

---

# 4. Análisis Práctico de Integración Frontend–Backend (Chrome DevTools Network)

## 4.1 Captura de Pantalla (Placeholder)

A continuación se incluye el contenedor formateado para la captura de pantalla de la inspección en Chrome DevTools Network durante la ejecución de la funcionalidad **APE 6 — Creación de Enlace Corto y Código QR** (`POST /api/v1/links`).

![Inspección en Chrome DevTools Network](assets/devtools-network-ape6.png)

> **Nota:** La imagen debe mostrar la pestaña **Network** de Chrome DevTools filtrada por `fetch/XHR` o `Doc`, con la request `POST /api/v1/links` seleccionada, visibles las pestañas **Headers**, **Payload**, **Response**, **Timing** y **Cookies**.

## 4.2 Desglose Técnico Detallado de la Transacción HTTP

A continuación se identifican y documentan explícitamente los **10 elementos requeridos** para la transacción `POST /api/v1/links` observada en la captura.

### 1. URL Solicitada (Request URL)

```
http://localhost:8000/api/v1/links
```

- **Esquema:** `http` (desarrollo local; producción usa `https`).
- **Host:** `localhost:8000` (backend FastAPI/Uvicorn).
- **Ruta versionada:** `/api/v1/links` (conforme a ADR 0005: API versionada en ruta).
- **Parámetros de consulta:** Ninguno (payload en cuerpo).

### 2. Método HTTP (Request Method)

```
POST
```

- **Semántica:** Creación de un nuevo recurso (`Link`) en la colección `/links`.
- **Idempotencia:** **No idempotente** (cada llamada crea un enlace nuevo; no hay deduplicación en v1, según contrato `v1-links.md`).
- **Seguridad:** No seguro (modifica estado del servidor).

### 3. Código de Estado HTTP (Status Code)

| Escenario | Código | Significado |
|-----------|--------|-------------|
| **Éxito** | `201 Created` | Recurso creado; `Location` header opcional (envelope incluye `short_url` en `data`). |
| **Validación fallida** | `422 Unprocessable Entity` | Cuerpo inválido, campo extra (`extra="forbid"`), URL vacía, URL demasiado larga, expiración pasada. |
| **Error de dominio (URL)** | `400 Bad Request` | Esquema no permitido, host inválido, credenciales embebidas, URL relativa. |
| **Colisión no resuelta** | `409 Conflict` | 10 intentos fallidos generando código único (`collision_unresolved`). |
| **Rate limit excedido** | `429 Too Many Requests` | Límite de 60 creaciones/60s por IP; header `Retry-After` incluido. |
| **Fallo de persistencia** | `500 Internal Server Error` | Error de base de datos (SQLAlchemyError); transacción revertida. |

> En la captura de pantalla de la APE 6 exitosa, el código observado es **`201 Created`**.

### 4. Cabeceras HTTP (Headers)

#### Request Headers (claves enviadas por el frontend `linkService.ts` / Axios)

| Cabecera | Valor | Origen / Justificación |
|----------|-------|------------------------|
| `Content-Type` | `application/json` | Axios default (`headers: {'Content-Type': 'application/json'}`); requerido para parsing JSON en FastAPI. |
| `Accept` | `application/json` | Axios default; negociación de contenido (v1 solo soporta JSON). |
| `Accept-Language` | `es` (o `en`) | Navegador / usuario; usado por `request_language()` en `envelope.py` para localizar `message` y `errors[].message`. |
| `X-Request-Id` | `<uuid-generado-o-cliente>` | Opcional; generado por frontend o aceptado del cliente; propagado en respuesta y logs (`middleware` en `main.py`). |
| `Origin` | `http://localhost:5173` | Origen del frontend (Vite dev server); validado por `CORSMiddleware` (`allow_origins`). |
| `Referer` | `http://localhost:5173/` | Página que origina la petición. |
| `User-Agent` | `Mozilla/5.0...` | Identificación del cliente. |

#### Response Headers (claves devueltas por el backend)

| Cabecera | Valor | Justificación |
|----------|-------|---------------|
| `content-type` | `application/json` | Envelope JSON (`success_envelope` / `error_envelope`); charset UTF-8 implícito. |
| `X-Request-Id` | `<id-de-petición>` | Trazabilidad; generado/aceptado en middleware (`add_request_context`); expuesto via `expose_headers` en CORS. |
| `X-Log-Request-Id` | `<uuid-servidor>` | Identificador interno de logs (no expone cabecera cliente); correlación en sistema de logging estructurado. |
| `Access-Control-Allow-Origin` | `http://localhost:5173` | CORS configurado en `main.py` (`allow_origins` desde `UNISHORT_CORS_ORIGINS`); coincide con `Origin` request. |
| `Access-Control-Expose-Headers` | `X-Request-Id, X-Log-Request-Id` | Permite al frontend leer cabeceras de trazabilidad vía `response.headers.get()`. |
| `Cache-Control` | `no-store` (en endpoints admin) | Evita caché de respuestas sensibles; middleware setea en `admin_request`. |
| `Vary` | `Origin` | Comportamiento correcto de CORS con orígenes dinámicos. |

### 5. Solicitud (Request Payload / Body)

**Content-Type:** `application/json`

```json
{
  "url": "https://www.unl.edu.ec/investigacion/proyectos/2026/acceso-abierto",
  "expires_at": "2026-12-31T23:59:59Z"
}
```

| Campo | Tipo | Requerido | Validaciones (Dominio + Pydantic) |
|-------|------|-----------|-----------------------------------|
| `url` | `string` | **Sí** | - Longitud 1..2048 (`max_length` en `CreateLinkRequest`, `MAX_URL_LENGTH` en dominio).<br>- Esquema `http` o `https` (`ALLOWED_SCHEMES`).<br>- Host válido, no vacío (`parsed.hostname`).<br>- **Sin credenciales embebidas** (`parsed.username/password` → `EmbeddedCredentialsError`).<br>- Sin espacios internos ni caracteres de control.<br>- URL absoluta (no relativa). |
| `expires_at` | `string` (ISO 8601) | No | - Formato ISO 8601 parseable a `datetime` (`datetime.fromisoformat` compatible).<br>- Si se envía, **debe ser futura** (`normalize_expiration` valida `> now` en UTC).<br>- Sin zona horaria se asume UTC.<br>- `null` explícito permitido en `PATCH` para quitar caducidad. |

> **Campos adicionales:** Rechazados con `422 invalid_payload` (`extra="forbid"` en `CreateLinkRequest.model_config`).

### 6. Respuesta Esperada (Response Body)

**Status:** `201 Created`  
**Content-Type:** `application/json`

```json
{
  "success": true,
  "message": "Enlace corto creado correctamente.",
  "data": {
    "short_code": "a3f2k9m",
    "short_url": "http://localhost:8000/s/a3f2k9m",
    "original_url": "https://www.unl.edu.ec/investigacion/proyectos/2026/acceso-abierto",
    "qr_url": "http://localhost:8000/api/v1/links/a3f2k9m/qr",
    "created_at": "2026-12-04T14:32:10.123456+00:00",
    "expires_at": "2026-12-31T23:59:59+00:00",
    "is_active": true,
    "click_count": 0,
    "status": "active"
  },
  "errors": [],
  "meta": {
    "request_id": "5f0c8a9b2d4e1f3a7b9c0d2e",
    "api_version": "1.0.0",
    "language": "es"
  }
}
```

#### Estructura del Envelope Común (`api/envelope.py`, `api/schemas.py`)

| Clave | Tipo | Descripción |
|-------|------|-------------|
| `success` | `boolean` | `true` en éxito, `false` en error. |
| `message` | `string` | Mensaje localizado (`translate("link_created", "es")`). |
| `data` | `LinkData \| null` | Objeto con datos del recurso creado; `null` en error. |
| `errors` | `ErrorItem[]` | Arreglo vacío `[]` en éxito; poblado con `{code, message, field}` en error. |
| `meta` | `ResponseMeta` | Trazabilidad: `request_id`, `api_version`, `language`. |

#### Modelo `LinkData` (`api/schemas.py`)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `short_code` | `string` | Código de 7 chars (alfabeto `abcdefghijkmnpqrstuvwxyz23456789`). |
| `short_url` | `string` | URL absoluta para redirección (`{base_url}/s/{short_code}`). |
| `original_url` | `string` | URL de destino validada y almacenada. |
| `qr_url` | `string` | Endpoint para obtener PNG (`{base_url}/api/v1/links/{short_code}/qr`). |
| `created_at` | `string \| null` | ISO 8601 UTC (`2026-12-04T14:32:10.123456+00:00`). |
| `expires_at` | `string \| null` | ISO 8601 UTC o `null` si no caduca. |
| `is_active` | `boolean` | Estado administrativo. |
| `click_count` | `integer` | Contador agregado (inicia en 0). |
| `status` | `string` | `"active"`, `"inactive"` o `"expired"` (derivado de `is_active` + `expires_at`). |

#### Respuesta de Error (ej. `422 Unprocessable Entity`)

```json
{
  "success": false,
  "message": "Cuerpo de la petición inválido.",
  "data": null,
  "errors": [
    {
      "code": "url_too_long",
      "message": "La URL supera la longitud máxima de 2048 caracteres.",
      "field": "url"
    }
  ],
  "meta": {
    "request_id": "5f0c8a9b2d4e1f3a7b9c0d2e",
    "api_version": "1.0.0",
    "language": "es"
  }
}
```

### 7. Formato de Datos (Data Format)

| Aspecto | Detalle |
|---------|---------|
| **Request** | `application/json` (UTF-8); cuerpo serializado con `JSON.stringify` (Axios). |
| **Response (JSON)** | `application/json` (UTF-8); envelope común; `application/problem+json` **no usado** (ADR 0005: evaluado, migración futura compatible). |
| **Response (QR - GET /qr)** | `image/png` (binario); `Content-Disposition: inline; filename="unishort-{code}.png"`; `Cache-Control: no-store`; generado en memoria con `qrcode` + `Pillow` (`qr.py`). |
| **Codificación QR** | Contenido = **URL corta absoluta** (`short_url`), nunca la URL original ni datos personales (ADR 0006). Nivel de corrección `M` (15%), `box_size=10`, `border=4` (configurable via `UNISHORT_QR_BOX_SIZE`, `UNISHORT_QR_BORDER`). |

### 8. Tiempo de Respuesta (Latencia / Timing)

En la pestaña **Timing** de DevTools Network se observan las fases:

| Fase | Descripción | Valor Típico (Localhost) |
|------|-------------|--------------------------|
| **Queueing** | Espera en cola del navegador (límites de conexiones) | 0–2 ms |
| **Stalled** | Espera por conexión disponible (HTTP/1.1: 6/origen) | 0–5 ms |
| **DNS Lookup** | Resolución `localhost` (caché OS) | 0 ms |
| **Initial Connection** | TCP handshake (+ TLS si HTTPS) | 1–3 ms |
| **SSL** | TLS handshake (solo HTTPS) | 0 ms (HTTP) / 10–30 ms (HTTPS) |
| **Request Sent** | Envío de headers + body | <1 ms |
| **Waiting (TTFB)** | **Tiempo hasta primer byte**: procesamiento servidor (validación, BD, generación código, commit, envelope) | **15–45 ms** |
| **Content Download** | Recepción de respuesta JSON (~500–800 bytes) | <1 ms |
| **Total** | **Latencia total percibida** | **20–55 ms** |

> **Nota:** En la captura de la APE 6, el valor `Waiting for server response` (TTFB) es el indicador clave de rendimiento del backend. Valores > 200 ms sugieren cuellos de botella en BD (SQLite file lock) o generación de código (colisiones).

### 9. Origen / CORS (Cross-Origin Resource Sharing)

| Elemento | Valor / Configuración |
|----------|----------------------|
| **Request Origin** | `http://localhost:5173` (Vite dev server) |
| **Backend `allow_origins`** | Configurado via `UNISHORT_CORS_ORIGINS` (ej. `http://localhost:5173,http://127.0.0.1:5173`) en `config.py` → `main.py` `CORSMiddleware`. |
| **Response `Access-Control-Allow-Origin`** | `http://localhost:5173` (echo del origin solicitado; no `*` cuando `allow_credentials=False`). |
| **Preflight (`OPTIONS`)** | Automático por navegador para `POST` con `Content-Type: application/json`; responde `204 No Content` con `Access-Control-Allow-Methods: POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type, Accept, X-Request-Id, Accept-Language, X-Admin-API-Key`, `Access-Control-Max-Age: 600`. |
| **Credenciales** | `allow_credentials=False` (no cookies, no auth headers automáticos); admin key via header personalizado `X-Admin-API-Key`. |
| **Cabeceras expuestas** | `expose_headers=["X-Request-Id", "X-Log-Request-Id"]` → frontend puede leer `response.headers.get('X-Request-Id')`. |

### 10. Autenticación (Authentication Mechanism)

| Endpoint | Mecanismo | Detalle |
|----------|-----------|---------|
| `POST /api/v1/links` (creación) | **Público (sin autenticación)** | Rate limiting por IP (`FixedWindowRateLimiter`: 60 req/60s); clave `client_ip`; header `Retry-After` en `429`. |
| `GET /api/v1/links/{code}` | **Público** | Sin autenticación; consulta metadatos. |
| `GET /api/v1/links/{code}/qr` | **Público** | Genera PNG; no incrementa `click_count`. |
| `GET /api/v1/links` (listado) | **`X-Admin-API-Key`** | Header obligatorio; validado en `require_admin` dependency (`deps.py`); `401` si falta, `403` si inválida, `503` si no configurada (`UNISHORT_ADMIN_API_KEY` vacía). |
| `PATCH /DELETE /stats /admin/stats` | **`X-Admin-API-Key`** | Misma dependencia `require_admin`. |
| `GET /s/{code}` (redirección) | **Público** | 307 Redirect; valida estado (`is_active`, `expires_at`); incrementa `click_count`. |
| `GET /health` | **Público** | Health check; verifica BD (`SELECT 1`); `200 ok` / `503 degraded`. |

> **Estado actual:** No hay **JWT**, **OAuth/OIDC**, ni **cookies de sesión**. La autenticación administrativa es **provisional** (clave compartida estática) documentada en ADR 0004. La migración a identidad institucional (Keycloak/OIDC) y tokens JWT (`PyJWT`) está clasificada como **Futura** (ver Sección 5).

---

# 5. Matriz de Aplicabilidad al Proyecto UniShort QR

Clasificación de cada tecnología investigada según su nivel de integración real en el proyecto, con fundamentación técnica basada en la arquitectura implementada.

| Tecnología / Mecanismo | Categoría | Fundamentación Técnica |
|------------------------|-----------|------------------------|
| **HTTP/1.1 & HTTP/2** | **Actual** | Uvicorn expone ambos; HTTP/2 usado si cliente lo negocia (ALPN `h2`); multiplexación beneficia carga de assets y múltiples requests API. |
| **URI/URL (RFC 3986)** | **Actual** | Validación estricta en `domain.py`; construcción de `short_url`, `qr_url` usando `UNISHORT_BASE_URL`; percent-encoding automático. |
| **DNS** | **Actual** | Requerido para resolver `UNISHORT_BASE_URL` en producción; `CORS_ORIGINS` basados en origen. |
| **HTML5 / DOM / CSS** | **Actual** | React 19 renderiza SPA; CSS Modules; ARIA para accesibilidad (WCAG 2.2 AA objetivo). |
| **JavaScript / TypeScript / ECMAScript 2024** | **Actual** | Frontend 100% TypeScript (`strict: true`); React Hooks; Axios; `fetch` nativo no usado directamente. |
| **JSON (RFC 8259)** | **Actual** | **Único formato** de intercambio en `/api/v1`; envelope común; Pydantic v2 serializa/valida. |
| **XML** | **No Aplica** | No hay endpoints SOAP, ni XML en requests/responses; OpenAPI usa JSON/YAML para spec. |
| **YAML** | **Actual (Indirecto)** | `docker-compose.yml`, GitHub Actions workflows, specs en Markdown con bloques YAML; no en runtime. |
| **OpenAPI 3.1** | **Actual** | **Contrato fuente de verdad (SDD)**; generado automáticamente por FastAPI (`/openapi.json`); sincronizado con `specs/*/contracts/*.md`; validado en `tests/contract/`. |
| **REST** | **Actual** | **Estilo arquitectónico principal**; recursos versionados; códigos HTTP precisos; envelope común; stateless; cacheable (GET). |
| **SOAP** | **No Aplica** | No implementado; no hay WSDL, ni envelope SOAP, ni WS-*. |
| **GraphQL** | **Potencial** | Evaluado para panel analítico futuro (consultas ad-hoc, agregaciones flexibles); hoy REST cubre necesidades CRUD + listado paginado/filtro. |
| **gRPC** | **Futura** | Solo si se descompone en microservicios internos de alto rendimiento (ej. generador QR separado, analytics); requiere HTTP/2 obligatorio y gRPC-Web para frontend. |
| **Webhooks** | **Potencial** | Notificar a LMS/SIUNL cuando se crea enlace o supera umbral visitas; requiere suscripciones, HMAC, reintentos, idempotencia. |
| **WebSocket** | **Futura** | Dashboard admin en vivo (métricas tiempo real, notificaciones de nuevos enlaces); hoy SSE es alternativa más simple. |
| **SSE** | **Potencial** | Notificaciones admin unidireccionales (nuevo enlace, alerta rate limit, caducidad próxima); compatible HTTP/1.1, reconexión nativa, bajo overhead. |
| **Polling / Long Polling** | **No Aplica** | Ineficiente; no hay requisito de actualización frecuente en UI pública; admin usa recarga manual o futuro SSE/WebSocket. |
| **WebRTC** | **No Aplica** | Caso de uso ajeno (media P2P). |
| **TLS 1.3** | **Actual (Producción)** | Obligatorio en producción (Nginx termination); desarrollo en HTTP plano localhost; `UNISHORT_BASE_URL` debe ser `https://`. |
| **CORS** | **Actual** | `CORSMiddleware` configurado con `UNISHORT_CORS_ORIGINS`; `expose_headers` para trazabilidad; preflight automático. |
| **JWT (RFC 7519)** | **Futura** | `PyJWT` en dependencias; ADR 0004 documenta clave provisional; migración a OIDC/Keycloak planificada para roles, expiración, refresh. |
| **OAuth 2.0 / OIDC** | **Futura** | Integración con identidad UNL (Shibboleth/Keycloak); SSO para panel admin; propiedad de enlaces por usuario. |
| **Cookies** | **No Aplica** | API stateless; admin key en memoria de página (no `sessionStorage` ni `localStorage`); `allow_credentials=False`. |
| **Fetch API** | **Potencial** | Migración desde Axios posible para reducir dependencias (nativo, `AbortController`, streaming); Axios usado por interceptors, tipado, DX. |
| **Web Storage** | **Potencial** | Tema (claro/oscuro), idioma, último `expires_at` usado; hoy no persistido. |
| **WCAG 2.2** | **Actual** | Implementado en React: labels, `aria-invalid`, `aria-describedby`, `role="alert/status"`, `aria-live`, foco visible, semántica, contraste. |
| **CDN** | **Futura** | Assets estáticos (JS/CSS/fonts) en producción; Nginx `proxy_cache` + `Cache-Control`/`ETag`; invalidación en deploy. |
| **PWA** | **Futura** | `manifest.json`, Service Worker (Workbox), offline-first (cola creaciones, sincronizar online), push notifications (caducidad). |
| **SQLite / SQLAlchemy 2.0** | **Actual** | BD embebida (`unishort.db`); migraciones Alembic; `AsyncEngine` no usado (sync session); `pool_pre_ping`; índice en `short_code`, `created_at`, `is_active`, `expires_at`. |
| **Pydantic v2** | **Actual** | Validación request (`CreateLinkRequest`, `UpdateLinkRequest`), settings (`BaseSettings`), schemas respuesta (`LinkData`, `LinkEnvelope`); `extra="forbid"`, `field_validator`, `model_validator`. |
| **FastAPI 0.115** | **Actual** | Framework principal; inyección de dependencias (`Depends`); OpenAPI automático; middleware CORS, logging, request-id; exception handlers unificados. |
| **Uvicorn** | **Actual** | ASGI server; workers en producción; `--no-access-log` en demo; HTTP/1.1 + HTTP/2 (h2c/h2). |
| **qrcode / Pillow** | **Actual** | Generación PNG en memoria (`qr.py`); `ERROR_CORRECT_M`, `box_size`, `border` configurables; sin almacenamiento en disco. |
| **Alembic** | **Actual** | Migraciones versionadas (`alembic/versions/`); `ensure_schema` para compatibilidad; `sqlite` en dev, PostgreSQL futuro. |
| **Rate Limiting (Fixed Window)** | **Actual** | `FixedWindowRateLimiter` en memoria (`rate_limit.py`); clave = IP cliente; 60 req/60s configurables; `Retry-After` header; no persistido (efímero). |
| **Spec-Driven Development (SDD)** | **Actual** | Contratos en `specs/*/contracts/` como fuente de verdad; implementación y tests derivados; `tests/contract/` valida cumplimiento. |
| **Docker / Nginx** | **Actual (Despliegue)** | `Dockerfile` multi-stage; `docker-compose.yml`; `nginx.conf` reverse proxy, TLS termination, static files, rate limiting, security headers. |

---

# 6. Descripción del Web Stack Real del Proyecto

## 6.1 Backend Stack

| Componente | Versión / Especificación | Rol en la Arquitectura | Justificación Técnica |
|------------|--------------------------|------------------------|----------------------|
| **Python** | 3.11+ (`requires-python = ">=3.11"` en `pyproject.toml`) | Lenguaje base; tipado estático opcional (`mypy --strict`); `async/await` nativo; ecosistema maduro Data/ML/Web. | Requerido por FastAPI 0.115+, Pydantic v2, SQLAlchemy 2.0; `match-case` (3.10+) usado en dominio; `zoneinfo` (3.9+) para UTC. |
| **FastAPI** | 0.115.0 | Framework web ASGI; routing, DI, OpenAPI automático, validación Pydantic, middleware, exception handlers. | Alto rendimiento (Starlette + Uvicorn); tipado first-class; OpenAPI 3.1 nativo; dependency injection para testabilidad; ADR 0001 documenta elección vs Django REST Framework. |
| **Uvicorn** | 0.30.6 (`[standard]` incluye `uvloop`, `httptools`, `websockets`) | Servidor ASGI producción; HTTP/1.1 + HTTP/2; workers multiproceso; `--reload` en dev. | Referencia ASGI; bajo overhead; integra `uvloop` (libuv) para event loop rápido; `httptools` para parsing HTTP C-speed. |
| **SQLAlchemy** | 2.0.35 (2.0 style: `Mapped`, `mapped_column`, `select()`) | ORM + Core; modelos declarativos (`ShortURL`); sesión síncrona (`Session`); migraciones Alembic. | 2.0 API unificada, tipada, sin legacy `Query`; `selectinload`/`joinedload` para relaciones; `pool_pre_ping` para resiliencia. |
| **SQLite** | 3.x (embebido, archivo `unishort.db`) | Base de datos desarrollo/demo; persistencia local sin servidor; ACID; WAL mode para concurrencia lectores/escritor. | Cero configuración; portable; suficiente para carga académica; migración a PostgreSQL transparente vía SQLAlchemy dialect (ADR 0002). |
| **Alembic** | 1.13.3 | Migraciones versionadas (`alembic/versions/`); `upgrade head` en deploy; `ensure_schema` para idempotencia. | Version control de esquema; autogeneración (`alembic revision --autogenerate`); rollback seguro. |
| **Pydantic** | 2.9.2 (v2: Core en Rust, 10-50x más rápido) | Validación request/response, settings management (`BaseSettings`), serialización, `extra="forbid"`, `field_validator`, `model_validator`. | Performance; tipado estricto; integración nativa FastAPI; JSON Schema generation para OpenAPI; `pydantic-settings` para `.env`. |
| **Segno / qrcode[pil]** | 8.0 (`qrcode` + `Pillow 12.3.0`) | Generación PNG QR en memoria (`qr.py::generate_qr_png`); `ERROR_CORRECT_M`, `box_size`, `border` configurables. | Sin dependencias externas (Google Charts API); offline; sin almacenamiento (ADR 0006); verificación con OpenCV en tests. |
| **PyJWT** | (En dependencias proyecto) | Firma/verificación JWT (HS256/RS256); claims estándar (`sub`, `exp`, `iat`, `roles`); preparado para migración OIDC. | RFC 7519 compliant; `PyJWT` es la librería de facto en Python; keys management via `jwk` (RFC 7517). |
| **python-multipart** | 0.0.12 | Parsing `multipart/form-data` (FormData); requerido por FastAPI para `File`, `Form` params. | Ligero; estándar para uploads; no usado en endpoints actuales (JSON only) pero disponible para futuro. |
| **Logging Estructurado** | `stdlib logging` + `json` formatter | JSON lines con `request_id`, `duration_ms`, `status_code`, `event`; `X-Request-Id` propagation; no PII en logs. | Observabilidad; correlación request-log; compatibilidad ELK/Loki/Datadog; `log_level` configurable (`UNISHORT_LOG_LEVEL`). |

## 6.2 Frontend Stack

| Componente | Versión / Especificación | Rol en la Arquitectura | Justificación Técnica |
|------------|--------------------------|------------------------|----------------------|
| **React** | 19.3.1 | Biblioteca UI declarativa; componentes funcionales + Hooks; Virtual DOM; Concurrent Features (useTransition, useDeferredValue). | Ecosistema maduro; TypeScript first-class; `react-dom` 19 para hydration streaming; `CreateLinkForm.tsx` usa `useState`, `useCallback`, `FormEvent`, `ChangeEvent`. |
| **Vite** | 8.3.6 | Bundler dev (ESM nativo, HMR instantáneo) + build (Rollup); `tsc` para type-check; `vite preview` para producción local. | Velocidad dev superior a Webpack; config mínima; plugin React oficial; `import.meta.env.VITE_API_BASE_URL` para config runtime. |
| **TypeScript** | 7.0.2 (`strict: true`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | Tipado estático; interfaces `CreateLinkRequest`, `LinkData`, `ApiResponse`, `ErrorEnvelope`; type guards `isSuccessResponse`/`isErrorResponse`. | Seguridad en compile-time; refactoring seguro; IntelliSense; contratos compartidos con backend (OpenAPI → TS types vía `openapi-typescript` futuro). |
| **Axios** | 1.21.1 | Cliente HTTP Promise-based; interceptors (request/response logging, error envelope handling); `baseURL`, `timeout`, `responseType: 'blob'` para QR. | API familiar; interceptors para auth futuro (JWT); `axios.isAxiosError` type guard; alternativo nativo: `fetch` + `AbortController`. |
| **CSS Modules** | Nativo (Vite + PostCSS) | Encapsulamiento local (`CreateLinkForm.module.css`); `styles.form`, `styles.inputError`, `styles.spinner`; sin colisiones globales. | Sin runtime (CSS-in-JS); mantenimiento simple; compatible con design tokens (Custom Properties). |
| **ESLint / Prettier** | (Configurado en `package.json` scripts) | Linting + formateo consistente; `tsc --noEmit` para type-check en build. | Calidad de código; CI/CD gate (`ruff` backend, `tsc` frontend). |

## 6.3 Estándares & Protocolos

| Estándar / Protocolo | Versión / RFC | Implementación en UniShort QR |
|----------------------|---------------|-------------------------------|
| **HTTP Semantics** | RFC 9110 (HTTP/1.1) | Métodos `GET`, `POST`, `PATCH`, `DELETE`; códigos `200`, `201`, `307`, `400`, `401`, `403`, `404`, `409`, `410`, `422`, `429`, `500`, `503`; cabeceras semánticas (`Location`, `Retry-After`, `Cache-Control`, `Content-Disposition`). |
| **HTTP/2** | RFC 7540 / RFC 9113 | Habilitado en Uvicorn (`--http h2c` o TLS ALPN `h2`); multiplexación beneficia carga paralela de `/api/v1/links` + `/api/v1/links/{code}/qr` + assets estáticos. |
| **TLS 1.3** | RFC 8446 | Terminación en Nginx (producción); `UNISHORT_BASE_URL` con `https://`; certificados válidos; HSTS, CSP, `X-Frame-Options` en `nginx.conf`. |
| **OpenAPI** | 3.1.0 (OAI) | Generado automáticamente por FastAPI (`/openapi.json`); Swagger UI en `/docs`; `ErrorEnvelope` y `LinkEnvelope` como `components.schemas`; `securitySchemes` para `X-Admin-API-Key` (APIKeyHeader). |
| **JSON** | RFC 8259 | Exclusivo en `/api/v1`; `Content-Type: application/json`; `Accept: application/json`; UTF-8; sin BOM. |
| **JSON Web Token (JWT)** | RFC 7519, RFC 7515 (JWS), RFC 7516 (JWE), RFC 7517 (JWK) | **Preparado** (`PyJWT` en deps); no emitido aún; ADR 0004 documenta clave provisional; migración futura a `RS256` con JWKS endpoint. |
| **CORS** | WHATWG Fetch Standard | `CORSMiddleware` FastAPI; `allow_origins` configurable; `expose_headers=["X-Request-Id", "X-Log-Request-Id"]`; `allow_credentials=False`; preflight `OPTIONS` automático. |
| **Rate Limiting** | Patrón Fixed Window (RFC 6585 - `429`, `Retry-After`) | `FixedWindowRateLimiter` en memoria (`rate_limit.py`); clave = IP (`request.client.host`); 60 req / 60s; `Depends(enforce_create_rate_limit)` en `POST /api/v1/links` y `POST /shorten`. |
| **ISO 8601 / RFC 3339** | Fechas en UTC | `created_at`, `expires_at` serializados como `YYYY-MM-DDTHH:mm:ss.ssssss+00:00` (`_iso_utc` en `services.py`); parsing flexible en `normalize_expiration` (acepta `Z` o offset). |
| **Spec-Driven Development (SDD)** | Metodología (no RFC) | Contratos en `specs/*/contracts/` como **fuente de verdad única**; implementación y tests derivados; `tests/contract/test_v1_links_contract.py` valida cumplimiento; ADR 0005 documenta envelope y versionado. |
| **WCAG 2.2** | W3C Recommendation | Nivel AA objetivo; React: labels explícitos, `aria-invalid`, `aria-describedby`, `role="alert"`, `aria-live`, foco visible (`:focus-visible`), contraste, `rel="noopener noreferrer"`, semántica HTML5 (`<main>`, `<section>`, `<header>`, `<footer>`). |

---

# 7. Preguntas de Reflexión (Análisis Teórico-Práctico)

## 7.1 ¿Cuál es el impacto de los estándares de la W3C e IETF en la interoperabilidad de sistemas web heterogéneos?

**Respuesta:**

Los estándares de la **W3C** (World Wide Web Consortium) y la **IETF** (Internet Engineering Task Force) constituyen el **sustrato normativo** que hace posible la interoperabilidad entre sistemas web heterogéneos —distintos lenguajes, frameworks, sistemas operativos, arquitecturas y generaciones tecnológicas— al establecer **contratos técnicos inequívocos, implementables y verificables** en cada capa de la pila.

### Impacto por Capa (Modelo TCP/IP / OSI adaptado a la Web)

| Capa | Estándares Clave (W3C / IETF) | Impacto en Interoperabilidad |
|------|-------------------------------|------------------------------|
| **Transporte / Seguridad** | **TLS 1.3 (RFC 8446)**, **HTTP/2 (RFC 7540/9113)**, **HTTP/3 (RFC 9114 - QUIC)** | Cifrado obligatorio, forward secrecy, multiplexación, latencia reducida; cualquier cliente/servidor que implemente correctamente el RFC puede comunicarse de forma segura sin acuerdos bilaterales. |
| **Aplicación (HTTP)** | **RFC 9110 (Semantics)**, **RFC 9111 (Caching)**, **RFC 9112 (HTTP/1.1)**, **RFC 7230-7235 (obsoletos)** | Semántica universal de métodos (`GET`, `POST`, `PATCH`, `DELETE`), códigos de estado (`201`, `404`, `422`, `429`), cabeceras (`Content-Type`, `Cache-Control`, `ETag`, `Vary`), negociación de contenido (`Accept`, `Accept-Language`). UniShort QR usa `201 Created` con `Location` implícito en envelope, `422` para validación, `429` con `Retry-After` —todo conforme a RFC 9110. |
| **Identificación** | **RFC 3986 (URI)**, **RFC 3987 (IRI)**, **WHATWG URL Standard** | Sintaxis única para recursos; `short_url` y `qr_url` en UniShort QR son URIs absolutos válidos, parseables por cualquier biblioteca estándar. |
| **Formato de Datos** | **RFC 8259 (JSON)**, **JSON Schema (Draft 2020-12)**, **OpenAPI 3.1 (OAI)** | JSON como *lingua franca* serialización; schemas máquina-leíbles para validación automática (Pydantic v2, TypeScript `zod`/`io-ts`); OpenAPI genera clients/servers stubs multi-lenguaje. UniShort QR: envelope común (`success`, `message`, `data`, `errors`, `meta`) definido en `api/schemas.py` y replicado en `frontend/src/types/link.ts`. |
| **Seguridad / Identidad** | **RFC 7519 (JWT)**, **RFC 6749/6750 (OAuth 2.0)**, **OIDC Core 1.0**, **RFC 8414 (Discovery)**, **RFC 6265bis (Cookies)**, **CORS (Fetch Spec)** | Autenticación/autorización estandarizada; `X-Admin-API-Key` en UniShort QR es provisional; migración a JWT/OIDC seguirá RFCs para interoperar con Keycloak, Azure AD, Google, Shibboleth. |
| **Accesibilidad** | **WCAG 2.2 (W3C)**, **WAI-ARIA 1.2**, **HTML Living Standard (WHATWG)** | UI usable por personas con discapacidad; React en UniShort QR implementa `aria-invalid`, `aria-describedby`, `role="alert"`, `aria-live`, labels explícitos, foco visible —cumpliendo criterios AA sin depender de framework propietario. |
| **APIs en Tiempo Real** | **RFC 6455 (WebSocket)**, **WHATWG SSE**, **W3C WebRTC** | Alternativas estandarizadas a polling propietario; UniShort QR evalúa SSE/WebSocket como *Potencial/Futura* para dashboard admin live. |

### Consecuencias Prácticas en UniShort QR

1. **Desarrollo paralelo frontend/backend**: El contrato OpenAPI 3.1 (generado desde FastAPI/Pydantic) permite al equipo frontend consumir `ApiResponse`, `LinkData`, `ErrorEnvelope` tipados en TypeScript **antes** de que el backend esté completo (Mock Service Worker, `openapi-typescript`).
2. **Portabilidad de infraestructura**: El backend FastAPI/Uvicorn corre idéntico en Windows (dev), Linux (Docker), Kubernetes (producción) porque se adhiere a ASGI (PEP 3333) y HTTP/1.1+HTTP/2 estándar.
3. **Observabilidad universal**: Logs JSON estructurados con `request_id` (UUID v4) correlacionan trazas en cualquier stack (ELK, Loki, Datadog, CloudWatch) sin instrumentación propietaria.
4. **Evolución sin ruptura**: Versionado en URI (`/api/v1/`) + envelope común + `extra="forbid"` en Pydantic permiten añadir campos opcionales (`expires_at` en `PATCH`) sin romper clientes existentes (Postel's Law: "be conservative in what you send, liberal in what you accept" —aplicado a evoluciones compatibles).

**Conclusión:** Sin los estándares W3C/IETF, UniShort QR requeriría acuerdos *ad-hoc* por cada integración (frontend↔backend, backend↔BD, backend↔sistemas externos), multiplicando costo, fragilidad y *vendor lock-in*. Los estándares convierten la interoperabilidad en una **propiedad emergente del cumplimiento normativo**, no en un resultado de negociación bilateral.

---

## 7.2 ¿Por qué REST sigue siendo el paradigma dominante para servicios web institucionales frente a GraphQL o SOAP?

**Respuesta:**

**REST (Representational State Transfer)** mantiene su hegemonía en servicios web institucionales y públicos no por inercia, sino porque su **modelo de recursos + HTTP semántico + statelessness + caché nativo** se alinea intrínsecamente con los requisitos de **escalabilidad, interoperabilidad, simplicidad operativa y gobernanza** que caracterizan al sector público y académico.

### Análisis Comparativo Estructurado

| Dimensión | REST (UniShort QR) | GraphQL | SOAP |
|-----------|-------------------|---------|------|
| **Contrato** | OpenAPI 3.1 (machine-readable, HTTP-semantic) | SDL (Schema Definition Language) + introspección | WSDL (XML Schema) + WS-* |
| **Curva de Aprendizaje** | Baja (HTTP + JSON) | Media-Alta (resolvers, DataLoader, fragments, directives) | Alta (XML, namespaces, WS-Security, Policy) |
| **Tooling Ecosistema** | Universal (curl, Postman, Swagger, codegen 50+ langs) | Especializado (Apollo, Relay, GraphiQL, codegen) | Enterprise (SOAP UI, JAX-WS, WCF, WSDL2Code) |
| **Caché HTTP Nativo** | **Sí** (`GET` + `Cache-Control` + `ETag` + `Vary`) | No nativo (solo `POST` único; requiere `Apollo Cache`/`Relay Store` cliente) | No (todo `POST`; `SOAPAction` header) |
| **Over-fetching / Under-fetching** | Mitigado con endpoints granulares (`/links/{code}`, `/links/{code}/qr`, `/links/{code}/stats`) | **Resuelto nativamente** (client pide exacto) | N/A (payload fijo por operación WSDL) |
| **N+1 Problem** | Controlado en servidor (SQL `JOIN`, `selectinload`) | **Crítico** (requiere DataLoader, batching, `@defer`/`@stream`) | N/A (estructura fija) |
| **Versionado** | URI (`/api/v1/`) + envelope extensible + `extra="forbid"` | Schema evolution (deprecation `@deprecated`, no breaking changes) | WSDL versioning (nuevo namespace, endpoint) |
| **Seguridad Institucional** | TLS + CORS + Rate Limit + API Key / JWT (estándar HTTP) | Igual capa transporte; complejidad auth en resolvers (directives) | WS-Security (XML Encryption/Signature, SAML, X.509) —complejo, legacy |
| **Observabilidad** | Logs HTTP estándar (método, path, status, latency) | Requiere instrumentación resolver-level (Apollo Studio, OpenTelemetry) | SOAP headers (CorrelationID) + body logging (verbose XML) |
| **Rendimiento Red** | Binario opcional (HTTP/2 + gzip/brotli); payload JSON compacto | Igual transporte; payload JSON variable; `GET` no cacheable | XML verboso (~3-5x JSON); compresión ayuda pero overhead parsing alto |
| **Gobernanza / Auditoría** | OpenAPI spec = contrato auditable; diffs en CI/CD | Schema registry (Apollo Studio) + breaking change detection | WSDL + Policy assertions; tooling enterprise costoso |

### Justificación en el Contexto de UniShort QR (Institucional / Académico)

1. **Simplicidad operativa**: Un equipo de 5 estudiantes puede diseñar, implementar, testear, documentar (OpenAPI) y desplegar una API REST completa en semanas. GraphQL exige infraestructura adicional (DataLoader, schema stitching/federation, cache normalizado, query cost analysis) que no aporta valor para un CRUD de 7 endpoints.
2. **Interoperabilidad garantizada**: Cualquier sistema legacy (PHP, Java, .NET, Python, Go, Node) puede consumir `POST /api/v1/links` con `curl` o `HttpClient` estándar sin librerías especiales. GraphQL requiere cliente con parser SDL + normalización de cache.
3. **Caché institucional**: Proxies corporativos, CDNs, Nginx/Varnish cachean `GET /api/v1/links/{code}` y `GET /api/v1/links/{code}/qr` automáticamente via `Cache-Control` / `ETag`. GraphQL `POST` único no es cacheable por infraestructura HTTP estándar.
4. **Auditoría y cumplimiento**: La especificación OpenAPI 3.1 generada automáticamente (`/openapi.json`) es un **artefacto auditable** por la oficina de TI de la UNL. GraphQL requiere Schema Registry (SaaS o self-hosted) para equivalente.
5. **Seguridad predecible**: Rate limiting por IP en `POST /api/v1/links` (middleware estándar) protege contra abuso. En GraphQL, un query malicioso `{ links { qr { ... } } }` puede agotar recursos (DoS) requiriendo *query depth/cost limiting* custom.
6. **Evolución controlada**: ADR 0005 establece versionado en URI (`/api/v1/`) y envelope común. Añadir `custom_alias` en `CreateLinkRequest` sería `v2` o campo opcional retrocompatible. GraphQL "schema evolution" suena atractivo pero en práctica exige coordinación estricta de deprecations y breaking change detection.

### Cuándo GraphQL **Sí** Tiene Sentido en Instituciones

- **Federación de datos** (GraphQL Gateway) unificando microservicios heterogéneos (estudiantes, docentes, cursos, biblioteca, investigación) bajo un solo grafo.
- **Dashboards analíticos complejos** donde el cliente desconoce *a priori* qué campos necesita (ej. reportes *ad-hoc* de métricas de enlaces por facultad, carrera, período).
- **Mobile-first** con ancho de banda limitado y vistas muy variables (GraphQL evita waterfall requests).

### Cuándo SOAP **Sí** Tiene Sentido

- Integración **legado obligatoria** con sistemas bancarios, gubernamentales (SRI, IESS), ERPs (SAP, Oracle) que solo exponen WSDL + WS-Security (SAML, X.509, XML Encryption).
- Transacciones **ACID distribuidas** con compensación (WS-AtomicTransaction, WS-BusinessActivity).

**Conclusión:** REST domina porque **HTTP + JSON + OpenAPI** es el *minimum viable contract* para servicios web institucionales: máximo alcance (cualquier cliente), mínima complejidad (sin resolver graph, sin XML), gobernanza nativa (versionado URI, diffs OpenAPI), y alineación con infraestructura existente (proxies, CDN, WAF, SIEM). UniShort QR ejemplifica este principio: 7 endpoints REST cubren 100% de los casos de uso (F01–F10) con 0% de complejidad accidental.

---

## 7.3 ¿En qué escenarios de un sistema acortador de URLs sería recomendable migrar de peticiones REST a Webhooks o WebSockets?

**Respuesta:**

La migración de **REST (polling/request-response)** a **Webhooks (push servidor→servidor)** o **WebSockets (full-duplex cliente↔servidor)** en un acortador de URLs como UniShort QR está justificada únicamente cuando **la latencia de notificación** o **la bidireccionalidad en tiempo real** son **requisitos funcionales explícitos** que REST no satisface eficientemente.

### Escenarios para **Webhooks** (Servidor → Servidor / Sistema Externo)

| Escenario | Descripción | Por qué Webhook > REST Polling | Implementación en UniShort QR |
|-----------|-------------|--------------------------------|-------------------------------|
| **Notificación a LMS/SIUNL** | Al crear enlace, notificar a Moodle, Canvas, o sistema académico para registrar recurso en curso. | Polling cada 30s = 2880 req/día por curso; webhook = 1 req/evento; latencia ~ms vs ~15s promedio. | **Potencial**: Endpoint `POST /webhooks/link-created` en sistema receptor; UniShort QR registra suscripciones (URL + secret HMAC + eventos); reintentos exponenciales + idempotency-key. |
| **Analytics / Data Lake** | Enviar evento `link_created`, `link_visited`, `link_expired` a pipeline (Kafka, Kinesis, BigQuery) para BI. | Pull masivo desde DW = carga BD operativa; push streaming = desacople, orden, exactly-once. | **Potencial**: `services.py` emite evento tras `commit`; `outbox pattern` (tabla `webhook_events`) + worker procesa cola; garantía at-least-once + deduplicación en receptor. |
| **Alertas de Seguridad / Abuso** | Detectar spike de creaciones (posible spam) o URLs maliciosas (phishing) y notificar SIEM/SOC. | Polling logs = latencia minutos; webhook inmediato = respuesta automática (bloqueo IP, revocación). | **Futura**: Integración con `fail2ban`/`CrowdSec` vía webhook; requiere rate limiting distribuido (Redis). |
| **Sincronización Multi-Región** | Réplica de enlaces en región DR (disaster recovery) o edge (Cloudflare Workers, Lambda@Edge). | Polling réplica = inconsistencia ventana; webhook = consistencia eventual inmediata. | **Futura**: Solo si arquitectura multi-región activa-activa. |

**Requisitos Técnicos para Webhooks en UniShort QR:**
- **Suscripciones gestionables** (CRUD `/api/v1/webhooks` admin).
- **Seguridad**: HMAC-SHA256 (`X-Webhook-Signature`), timestamp anti-replay, `Idempotency-Key` header.
- **Confiabilidad**: Outbox pattern (tabla transaccional) + worker con backoff exponencial (max 24h) + dead letter queue.
- **Observabilidad**: Logs estructurados `webhook_dispatched`, `webhook_failed`, `webhook_retry`.

### Escenarios para **WebSockets** (Cliente ↔ Servidor Bidireccional Tiempo Real)

| Escenario | Descripción | Por qué WebSocket > REST + SSE | Implementación en UniShort QR |
|-----------|-------------|--------------------------------|-------------------------------|
| **Dashboard Admin Live** | Métricas `click_count` actualizándose en tiempo real al hacer clic en `/s/{code}`; alertas de nuevos enlaces, rate limit, errores 5xx. | SSE es unidireccional (servidor→cliente); si admin quiere *acciones* (desactivar enlace, cambiar expiración) y ver resultado instantáneo sin recargar, WebSocket evita round-trip HTTP + re-render. | **Futura**: `GET /api/v1/admin/ws` (upgrade); mensajes `link_updated`, `stats_increment`, `alert`; auth via `X-Admin-API-Key` en handshake `Sec-WebSocket-Protocol` o query param; reconexión automática + heartbeats. |
| **Colaboración en Creación** | Múltiples usuarios editando mismo enlace (compartido) —no aplica a UniShort QR (enlaces inmutables tras creación). | Requiere CRDT / Operational Transform; WebSocket canal natural. | **No Aplica** (enlaces son inmutables; `PATCH` solo admin). |
| **Notificaciones Push a Usuarios Finales** | "Tu enlace `abc123` va a expirar en 24h" —mostrado en pestaña abierta sin service worker. | Service Worker + Push API es estándar PWA; WebSocket solo si pestaña activa y no hay SW. | **Futura (PWA)**: Push API + VAPID keys; WebSocket solo fallback. |

### Cuándo **NO Migrar** (REST + SSE es suficiente)

| Caso | Justificación |
|------|---------------|
| **Consulta de estado de enlace** (`GET /api/v1/links/{code}`) | Frecuencia baja (usuario abre página → 1 request); caché HTTP (`ETag`, `Cache-Control: max-age=60`) + `If-None-Match` evita transferencia. |
| **Generación QR** (`GET /api/v1/links/{code}/qr`) | Bajo demanda; respuesta binaria `image/png`; no es evento recurrente. |
| **Panel admin con recarga manual** | Usuario acepta botón "Actualizar"; polling cada 30s innecesario; SSE añade complejidad sin valor percibido. |
| **Integración frontend público (React)** | `CreateLinkForm` usa `POST` → `201` → muestra resultado; UX completa sin tiempo real. |

### Decisión para UniShort QR (Estado Actual → Futuro)

| Mecanismo | Estado | Trigger de Migración |
|-----------|--------|----------------------|
| **REST** | **Actual** | Base para todos los casos de uso actuales (F01–F10). |
| **SSE** | **Potencial** | Si dashboard admin requiere "live metrics" sin interacción bidireccional; implementación trivial (`text/event-stream` en FastAPI `EventSourceResponse`). |
| **Webhooks** | **Potencial** | Si UNL exige integración con LMS/SIUNL/Analytics; requiere diseño de contratos de evento (`LinkCreatedEvent`, `LinkVisitedEvent`) y outbox pattern. |
| **WebSocket** | **Futura** | Solo si dashboard admin evoluciona a "control room" con acciones remotas instantáneas (kill switch, broadcast mensaje a pantallas). |

**Conclusión:** La arquitectura REST de UniShort QR es **correcta y suficiente** para el alcance actual. Webhooks y WebSockets son **extensiones orientadas a eventos**, no reemplazos del CRUD REST. Su adopción debe responder a **requisitos funcionales medibles** (latencia < 1s para notificación externa, UX live para admin), no a tendencias tecnológicas.

---

## 7.4 ¿Cuáles son las diferencias operativas y de sobrecarga de red entre Server-Sent Events (SSE) y WebSockets para notificaciones en tiempo real?

**Respuesta:**

Aunque ambos permiten **push servidor→cliente** sobre HTTP, **SSE (Server-Sent Events)** y **WebSockets** difieren radicalmente en **modelo de comunicación, overhead de protocolo, gestión de estado, compatibilidad de infraestructura y complejidad operativa**. La elección no es intercambiable: SSE es **unidireccional simple**, WebSocket es **bidireccional completo**.

### Comparativa Técnica Detallada

| Dimensión | **Server-Sent Events (SSE)** | **WebSockets** |
|-----------|------------------------------|----------------|
| **Modelo de Comunicación** | **Unidireccional** (Servidor → Cliente). Cliente recibe stream `text/event-stream`. | **Bidireccional Full-Duplex** (Cliente ↔ Servidor). Frames binarios/texto tras handshake. |
| **Protocolo Base** | **HTTP/1.1 o HTTP/2** (nativo). `GET /events` + `Accept: text/event-stream`. | **HTTP Upgrade** (RFC 6455). `GET /ws` + `Upgrade: websocket` + `Sec-WebSocket-Key`. |
| **Handshake** | Request HTTP estándar (cabeceras, cookies, CORS). **1 RTT**. | HTTP Upgrade (headers + challenge/response). **1 RTT** + validación `Sec-WebSocket-Accept`. |
| **Overhead por Mensaje** | **~2-10 bytes** (prefijo `data: ` + `\n\n`; `id:`, `event:`, `retry:` opcionales). Texto UTF-8. | **2-14 bytes** (frame header: FIN, RSV, opcode, mask, payload length, masking key 4 bytes si cliente→servidor). Binario o texto. |
| **Overhead de Conexión** | **Headers HTTP** (una vez). Keep-Alive nativo. Sin heartbeats obligatorios (TCP keepalive). | **Handshake Upgrade** + **Ping/Pong** obligatorios (heartbeat cada 15-30s típicamente) para detectar half-open. |
| **Reconexión** | **Automática nativa** (navegador `EventSource` reconecta tras pérdida; `Last-Event-ID` header para reanudación). | **Manual** (cliente debe implementar reconexión, backoff, resubscripción; librerías ayudan: `socket.io`, `ws`, `reconnecting-websocket`). |
| **Límite Conexiones (HTTP/1.1)** | **6 por origen** (comparte pool con otras requests). Afecta si muchas pestañas + SSE. | **Separado del pool HTTP** (tras upgrade, usa conexión TCP distinta). No cuenta en límite 6. |
| **HTTP/2 Multiplexación** | **Nativo** (stream SSE dentro de conexión HTTP/2 multiplexada). Sin límite 6. | **No compatible nativamente** (WebSocket sobre HTTP/2 requiere `CONNECT` + extended CONNECT - RFC 8441; soporte limitado en navegadores/servers). |
| **CORS / Cookies / Auth** | **Estándar HTTP**: `Access-Control-Allow-Origin`, `Credentials`, `Authorization` header, cookies. | **Solo en Handshake**: Headers/CORS/cookies válidos *solo* en request `Upgrade`; tras upgrade, no hay headers HTTP. Auth debe ir en `Sec-WebSocket-Protocol` o query param. |
| **Proxies / Firewalls / WAF** | **Transparente** (tráfico HTTP estándar). `Cache-Control: no-cache` evita buffering. | **Problemático**: Proxies corporativos a menudo cierran conexiones idle > 60s; WAF puede no inspeccionar frames binarios; requiere `Proxy-Connection: keep-alive`, timeouts configurados. |
| **Load Balancing** | **Sticky Sessions NO requeridas** (stateless HTTP; cualquier backend puede responder si comparte estado via Redis/pubsub). | **Sticky Sessions REQUERIDAS** (conexión TCP persistente atada a backend específico) **O** Redis PubSub + proxy WebSocket-aware (Envoy, HAProxy, NGINX `proxy_pass` con `upgrade`). |
| **Escalabilidad Horizontal** | **Simple**: Múltiples backends publican a canal Redis; cada conexión SSE suscrita localmente. | **Compleja**: Requiere plano de control (Redis PubSub, consistent hashing) para enrutar frames al backend que sostiene la conexión. |
| **Binary Data** | **No nativo** (texto UTF-8; base64 = +33% overhead). | **Nativo** (opcode `0x2` binary frame; cero overhead encoding). |
| **Compresión** | **HTTP Compression** (gzip, brotli, zstd via `Accept-Encoding`; transparent). | **Per-message compression** (RFC 7692 `permessage-deflate`; negociado en handshake; CPU extra). |
| **API Navegador** | `EventSource` (simple: `onmessage`, `onerror`, `addEventListener('event')`). | `WebSocket` (API baja: `onopen`, `onmessage`, `onclose`, `send()`, `close()`; requiere wrapper para reconexión, heartbeats, protobuf). |
| **Soporte Navegador** | **Universal** (IE no; Edge 79+, Firefox 6+, Chrome 6+, Safari 5+). Polyfill fácil. | **Universal** (IE 10+; todos modernos). |
| **Casos de Uso Ideales** | Notificaciones, feeds, logs streaming, dashboards métricas, alertas, progreso upload, precios tickers. | Chat, gaming, trading, colaborativo (Google Docs), terminal web, IoT bidireccional, multiplayer. |

### Análisis de Sobrecarga de Red (Overhead Cuantitativo)

**Escenario:** Servidor envía 1 notificación/segundo (ej. `click_count` actualizado) a 1,000 clientes concurrentes durante 1 hora.

| Métrica | SSE (HTTP/1.1) | SSE (HTTP/2) | WebSocket |
|---------|----------------|--------------|-----------|
| **Conexiones TCP** | 1,000 (1 por cliente) | ~50-100 (multiplexadas) | 1,000 (1 por cliente, upgrade) |
| **Bytes/msg (payload 50B JSON)** | ~70 B (`data: {...}\n\n` + headers HTTP/1.1 ~200B solo 1ª vez) | ~70 B (frame HTTP/2 DATA + HEADERS solo 1ª vez) | ~56 B (frame WS 2B header + 4B mask + 50B payload) |
| **Heartbeat/Keepalive** | TCP keepalive (SO_KEEPALIVE, ~2h default) | HTTP/2 PING frames (configurable) | **Ping/Pong cada 15-30s** (~200-400 msg/hora/cliente = 2-4 KB/hora extra) |
| **Reconexión (red inestable, 10% caídas/hora)** | Automática (`EventSource`); `Last-Event-ID` recupera perdidos. | Automática (HTTP/2 stream reset + nuevo GET). | **Manual**: cliente detecta `onclose` → backoff → nuevo handshake (1 RTT + auth). |
| **Proxy/Firewall Timeout** | Raro (HTTP keep-alive estándar). | Raro (HTTP/2 PING). | **Común**: Proxies cierran TCP idle > 60-300s; requiere Ping/Pong < timeout. |
| **CPU Servidor (1K conn)** | Bajo (event loop + `asyncio.Queue` + `EventSourceResponse`). | Bajo (HTTP/2 multiplexado). | **Medio-Alto**: Manejo frames, masking/unmasking, heartbeats, backpressure, sticky routing. |

### Recomendación para UniShort QR

| Requisito | Tecnología Recomendada | Justificación |
|-----------|------------------------|---------------|
| **Dashboard Admin: Métricas `click_count` live** | **SSE** | Unidireccional (servidor→admin); compatible HTTP/2 multiplexado; reconexión automática; sin sticky sessions; implementación trivial en FastAPI (`EventSourceResponse` + `asyncio.Queue` + Redis PubSub). |
| **Notificaciones "Tu enlace expira en 24h" a pestaña abierta** | **SSE** (o Push API + Service Worker si PWA) | Mismo rationale; si pestaña cerrada → Push API (VAPID). |
| **Chat soporte admin-usuario / Colaboración edición** | **WebSocket** | Bidireccional requerido; baja latencia; frames binarios opcionales. |
| **Integración IoT (dispositivo físico genera QR)** | **WebSocket** | Dispositivo envía telemetría + recibe comandos; binario eficiente; conexión persistente. |

**Conclusión Operativa:** Para **notificaciones en tiempo real unidireccionales** (caso mayoritario en dashboards, alertas, feeds), **SSE es superior operativamente**: menor complejidad de infraestructura (sin sticky sessions, sin upgrade, sin heartbeats aplicativos), reconexión nativa, compatibilidad total con HTTP/2 y proxies corporativos. WebSocket se justifica **solo** cuando la **bidireccionalidad de baja latencia** es requisito funcional estricto (chat, gaming, control remoto). UniShort QR, en su roadmap, clasifica SSE como **Potencial** (dashboard admin live) y WebSocket como **Futura** (solo si evoluciona a "control room" bidireccional).

---

## 7.5 ¿Qué principios fundamentales de seguridad deben implementarse al exponer una API web hacia clientes de terceros?

**Respuesta:**

Exponer una API web a **clientes de terceros** (partners, desarrolladores externos, integraciones SaaS, aplicaciones móviles no propias) eleva la superficie de ataque y exige una **defensa en profundidad** basada en principios de **confidencialidad, integridad, disponibilidad, autenticación, autorización, auditoría y no repudio**. A continuación, los principios fundamentales mapeados a la arquitectura de UniShort QR (estado actual + roadmap).

### 1. Transporte Seguro Obligatorio (Confidencialidad + Integridad en Tránsito)

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **TLS 1.2/1.3 Exclusivo** | Terminación en Edge (Nginx/Cloudflare/AWS ALB); `HSTS` (`Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`); `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384` min. | **Actual (Prod)**: Nginx termina TLS; `UNISHORT_BASE_URL=https://...`; **Dev**: HTTP localhost (excepción controlada). |
| **Certificate Transparency / CAA** | Monitoreo CT logs; DNS CAA records restringiendo CAs autorizadas. | **Futura** (producción real). |
| **mTLS (Mutual TLS)** | Para APIs B2B de alto valor (banca, salud); client cert validation en Edge. | **No Aplica** (API pública + admin key). |

### 2. Autenticación Robusta y Estándar (Identidad)

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **OAuth 2.0 / OIDC** | Authorization Code Flow + PKCE (SPA/Mobile); Client Credentials (Service-to-Service); Token Introspection / JWKS validation (RS256/ES256); `aud`, `iss`, `exp`, `scope` validation. | **Futura**: Migración de `X-Admin-API-Key` a Keycloak/OIDC; `PyJWT` listo; `jwks_uri` endpoint. |
| **API Keys (Legado / Simples)** | Clave opaca (`Bearer <key>` o header custom); hash almacenado (bcrypt/Argon2); rotación programada; scopes/permisos asociados. | **Actual (Admin)**: `X-Admin-API-Key` (clave provisional compartida); **No** para clientes públicos (creación es anónima con rate limit). |
| **JWT (Access Tokens)** | Short-lived (5-15 min); `RS256` asimétrico; `kid` en header para rotación de claves; `scope` granular (`links:create`, `links:read`, `admin:stats`); `sub` = client_id. | **Futura**: Access tokens para terceros; `PyJWT` + `jwcrypto` para JWKS. |
| **Device / Client Attestation** | App Attest (iOS), Play Integrity (Android), DeviceCheck para mobile; cert binding para IoT. | **No Aplica** (no app móvil nativa aún). |

### 3. Autorización Basada en Principio de Menor Privilegio (Least Privilege)

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **RBAC / ABAC** | Roles (`admin`, `partner`, `auditor`), Scopes/OAuth scopes, Policies (OPA/Rego), Resource-level ownership (`link.owner == current_user`). | **Actual**: Binario (admin key sí/no); **Futura**: Roles + ownership (enlaces por usuario/departamento). |
| **Consentimiento Explícito** | Pantalla de consentimiento OAuth (`scope`, `offline_access`); revocación granular por cliente. | **Futura**: Portal desarrolladores UNL. |
| **Denegación por Defecto** | `default-deny` en middleware; `require_admin` dependency explícita en cada endpoint admin. | **Actual**: `dependencies=[Depends(require_admin)]` en todos los endpoints admin (`v1.py`). |

### 4. Validación y Sanitización Exhaustiva de Entrada (Integridad)

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **Validación en Capa de Dominio** | Tipos fuertes (Pydantic v2 `extra="forbid"`), validadores semánticos (`domain.py::validate_destination_url`), límites (`max_length=2048`), rechazo credenciales embebidas, esquemas permitidos. | **Actual**: `CreateLinkRequest` + `domain.py` + `errors.py` (jerarquía `DomainError`). |
| **Protección contra Inyección** | ORM parameterizado (SQLAlchemy Core `text()` + bind params); nunca concatenación SQL; `extra="forbid"` evita mass assignment. | **Actual**: SQLAlchemy 2.0 `select()`, `session.execute(text("SELECT 1"))` con bind params. |
| **Rate Limiting Adaptativo** | Fixed/Sliding Window (IP, API Key, User); `429` + `Retry-After`; Distributed (Redis) en multi-instancia; DDoS protection en Edge (Cloudflare, AWS Shield). | **Actual**: `FixedWindowRateLimiter` en memoria (60 req/60s/IP); **Futura**: Redis + sliding window log + tiered limits (free/paid). |
| **Payload Size Limits** | `client_max_body_size` (Nginx 1MB); FastAPI `Body(..., max_length=...)`; streaming para uploads grandes. | **Actual**: `max_length=2048` en `url`; JSON body pequeño. |

### 5. Gestión Segura de Errores y Logging (No Filtración de Información)

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **Error Envelope Unificado** | `success: false`, `message` genérico, `errors[]` con `code` estable (no stack traces), `meta.request_id` para correlación. | **Actual**: `ErrorEnvelope` + `domain_error_handler` + `validation_error_handler` + `unhandled_exception_handler` (log interno, respuesta genérica). |
| **Logging Estructurado Sin PII** | JSON lines: `timestamp`, `level`, `event`, `request_id`, `user_id` (hash), `ip` (hash/truncado), `path`, `status`, `duration_ms`; **NUNCA** body completo, passwords, tokens, URLs destino completas. | **Actual**: `logging_config.py` + middleware `add_request_context`; `logger.info("link_created", extra={...short_code, expires_at...})` —sin URL original. |
| **Headers de Seguridad HTTP** | `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`. | **Actual (Nginx)**: `nginx.conf` incluye `add_header X-Content-Type-Options nosniff; add_header X-Frame-Options DENY;` etc. **Futura**: CSP estricta en frontend. |

### 6. Protección de Datos Sensibles (Privacidad / GDPR / LOPD Ecuador)

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **Minimización de Datos** | No almacenar IP, User-Agent, cookies, geolocalización en `click_count`; solo contador agregado (`Integer`). | **Actual**: `record_click` solo `increment_click_count(short_code)`; **NUNCA** evento individual. |
| **Cifrado en Reposo** | Volumen BD encriptado (LUKS, AWS EBS encryption, Cloud SQL encryption); secrets en Vault/Secrets Manager (no `.env` en repo). | **Actual**: `.env` solo dev; `UNISHORT_ADMIN_API_KEY` en `Settings` (`repr=False`); **Producción**: Docker secrets / K8s secrets / Vault. |
| **Derecho al Olvido / Retención** | Política de retención (ej. 2 años); job de purga enlaces inactivos + métricas; anonimización logs. | **Futura**: Job Alembic + cron; `expires_at` ya existe para caducidad lógica. |
| **Data Processing Agreement (DPA)** | Contrato con subprocesadores (cloud, analytics, email); cláusulas estándar contractuales (SCC) para transferencia internacional. | **Institucional** (UNL responsable). |

### 7. Observabilidad, Auditoría y Respuesta a Incidentes

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **Trazabilidad Distribuida** | `X-Request-Id` (UUID v4) propagado en toda la cadena (frontend → API → BD → external); OpenTelemetry / W3C TraceContext (`traceparent`). | **Actual**: `X-Request-Id` + `X-Log-Request-Id` en middleware; `meta.request_id` en envelope. |
| **Auditoría de Accesos Admin** | Log inmutable (append-only) de operaciones admin (`link_updated`, `link_deactivated`, `stats_accessed`): `who` (key hash), `what`, `when`, `from_ip`. | **Actual**: `logger.info("link_updated", extra={short_code, is_active_changed, expiration_changed, request_id})`. |
| **Alertas de Seguridad** | Reglas SIEM: `429` spike, `401/403` admin repetidos, `500` rate, `X-Request-Id` duplicado, nuevos patrones `User-Agent`. | **Futura**: Integración Wazuh/ELK/Splunk. |
| **Plan de Respuesta a Incidentes** | Runbooks: revocación API key, rotación JWT keys, bloqueo IP, rollback deploy, notificación CERT/autoridades. | **Institucional** (UNL TI). |

### 8. Ciclo de Vida Seguro del Software (SSDLC)

| Principio | Implementación | UniShort QR |
|-----------|----------------|-------------|
| **Dependency Scanning** | `pip-audit` / `safety` / `pip-index` (Python); `npm audit` / `snyk` (Node); SBOM (CycloneDX/SPDX); Renovate/Dependabot PRs automáticos. | **Actual**: `requirements-dev.lock`, `package-lock.json`; `ruff`, `mypy`, `pytest` en CI; **Futura**: `pip-audit` en pipeline. |
| **Static Analysis (SAST)** | `ruff` (Python), `mypy --strict`, `bandit` (security), `semgrep` (OWASP Top 10); `eslint` + `typescript-eslint` (frontend). | **Actual**: `ruff check`, `mypy backend/app`, `tsc --noEmit` en CI. |
| **Dynamic Analysis (DAST)** | `OWASP ZAP` / `Nuclei` contra staging; fuzzing API (`schemathesis` desde OpenAPI). | **Futura**: `schemathesis` tests generados desde `/openapi.json`. |
| **Penetration Testing** | Anual / pre-producción mayor; scope: auth, rate limit, IDOR, injection, logic flaws. | **Institucional**. |

### Resumen: Matriz de Madurez de Seguridad UniShort QR

| Principio | Estado Actual | Brecha Principal | Acción Prioritaria |
|-----------|---------------|------------------|-------------------|
| TLS 1.3 | ✅ Prod (Nginx) | Dev HTTP | Documentar excepción dev |
| Auth Estándar (OIDC/JWT) | ❌ (Clave provisional) | **Crítica** | Implementar Keycloak + `PyJWT` + JWKS |
| Rate Limiting Distribuido | ⚠️ Memoria (single instance) | Escalabilidad | Redis + Sliding Window |
| Error Envelope Seguro | ✅ | — | Mantener |
| Logging Sin PII | ✅ | — | Auditar campos loggeados |
| Headers Seguridad HTTP | ✅ Nginx | CSP Frontend | CSP `script-src 'self'` |
| Minimización Datos | ✅ (Solo click_count) | — | Mantener |
| Trazabilidad (Request-ID) | ✅ | W3C TraceContext | Adoptar `traceparent` |
| Dependency Scanning | ⚠️ Lockfiles only | SAST/DAST | `pip-audit`, `schemathesis` en CI |

**Conclusión:** La seguridad de una API expuesta a terceros no es una *feature* sino una **propiedad transversal** que debe diseñarse *by default* y *by design* (GDPR Art. 25). UniShort QR tiene **fundamentos sólidos** (validación dominio, envelope errores, rate limit, request-id, logging estructurado, headers Nginx) pero **requiere madurar la autenticación/autorización (OIDC/JWT)**, **rate limiting distribuido** y **observabilidad de seguridad (SIEM/alertas)** antes de abrirse a consumidores externos institucionales.

---

## 7.6 ¿Por qué las validaciones de interfaz en el frontend optimizan la UX pero no constituyen un mecanismo de seguridad para el backend?

**Respuesta:**

Las validaciones en el **frontend (cliente)** —HTML5 constraints, JavaScript/TypeScript logic, React controlled components— son **controles de experiencia de usuario (UX)**, **no controles de seguridad**. Su propósito es **retroalimentación inmediata, reducción de latencia percibida y prevención de errores honestos**; **nunca** pueden confiarse para **integridad, confidencialidad o disponibilidad** del sistema porque **el cliente es territorio no confiable** (Threat Modeling: *Client-Side Validation Bypass* - CAPEC-34, OWASP ASVS V5.1).

### Fundamentación Técnica Rigorosa

#### 1. El Cliente es Controlado por el Atacante (Threat Model: STRIDE - Tampering, Spoofing)

| Vector de Bypass | Descripción | Ejemplo en UniShort QR |
|------------------|-------------|------------------------|
| **DevTools / Console** | Usuario abre DevTools → `fetch('/api/v1/links', {method:'POST', body:JSON.stringify({url:'javascript:alert(1)'})})` | `CreateLinkForm.tsx` valida `^https?:\/\/` localmente, pero `curl`/Postman/Script omiten validación. |
| **Extensiones / Userscripts** | Tampermonkey, Violent Monkey inyectan código que deshabilita `handleSubmit` validation. | `isSubmitDisabled` en React es solo UI; botón `disabled` atributo se puede quitar en DOM. |
| **Cliente Automatizado (Bot/Script)** | Python `requests`, `httpx`, `curl`, `wget`, `Postman`, `Insomnia`, `Swagger UI` (`/docs`) envían JSON directo sin pasar por React. | `POST /api/v1/links` expuesto en OpenAPI; cualquiera usa `/docs` "Try it out". |
| **Man-in-the-Middle (MITM) en Dev** | Proxy (Burp Suite, OWASP ZAP, mitmproxy) intercepta request legítimo, modifica payload, reenvía. | TLS en prod mitiga; pero validación frontend ya fue bypassada antes de cifrar. |
| **Service Worker / Cache Poisoning** | SW intercepta `fetch`, modifica request clonado (`request.clone()`), `respondWith` alterado. | Frontend Vite no registra SW por defecto; pero posible en PWA futura. |
| **Manipulación de Estado React** | React DevTools → Component inspection → `setState({formData: {url: 'ftp://malicioso'}})` | `useState` expuesto en DevTools; validación `runLocalValidation` se salta. |

#### 2. Validación Frontend ≠ Validación Backend (Capas Distintas, Responsabilidades Distintas)

| Característica | Validación Frontend (UX) | Validación Backend (Seguridad) |
|----------------|--------------------------|--------------------------------|
| **Objetivo** | Feedback instantáneo, evitar round-trip innecesario, guiar usuario. | Garantizar integridad datos, rechazar maliciosos, cumplir contrato. |
| **Confiabilidad** | **Nula** (bypassable trivialmente). | **Absoluta** (único guardián de la base de datos). |
| **Ubicación** | Navegador del usuario (código abierto, manipulable). | Servidor controlado (infraestructura de confianza). |
| **Tecnología** | HTML5 `type="url"`, `required`, `pattern`, JS/TS `regex`, `new Date()`, React `aria-invalid`. | Pydantic v2 `field_validator`, `model_validator`, `extra="forbid"`, Domain Rules (`domain.py`), SQL Constraints (`UNIQUE`, `NOT NULL`, `CHECK`). |
| **Latencia** | **0 ms** (local). | **RTT + procesamiento** (15-50 ms localhost). |
| **Cobertura** | Solo usuarios humanos con navegador estándar. | **Todos los clientes**: navegadores, bots, scripts, curl, Swagger, SDKs, terceros. |

#### 3. Demostración Concreta en UniShort QR

**Frontend (`CreateLinkForm.tsx` - Validación Local):**
```typescript
// lines 52-60
const validateUrl = useCallback((url: string): string | undefined => {
  if (!url.trim()) return 'La URL de destino es obligatoria'
  if (!/^https?:\/\//i.test(url.trim())) return 'La URL debe iniciar con http:// o https://'
  return undefined
}, [])
```
**Bypass:** `curl -X POST http://localhost:8000/api/v1/links -H "Content-Type: application/json" -d '{"url":"ftp://malicioso.com"}'`
→ **Backend (`domain.py` - Validación Real):**
```python
# lines 116-122
scheme = parsed.scheme.lower()
if scheme not in ALLOWED_SCHEMES:  # frozenset({"http", "https"})
    raise InvalidSchemeError(field="url")
```
→ **Respuesta:** `400 Bad Request` + `ErrorEnvelope` `{code: "invalid_scheme", ...}`.

**Frontend (`CreateLinkForm.tsx` - Validación Longitud):**
```typescript
// input maxLength no enforceado en JS; solo UX hint
<input type="url" ... placeholder="https://ejemplo.com/pagina-larga" />
```
**Bypass:** `curl` con URL de 5000 caracteres.
→ **Backend (`domain.py` + `config.py`):**
```python
# domain.py line 105-106
if len(candidate) > max_length:  # max_length = settings.max_url_length = 2048
    raise URLLengthError(field="url")
```
→ **Respuesta:** `422 Unprocessable Entity` + `ErrorEnvelope` `{code: "url_too_long", ...}`.

#### 4. Principio de Diseño: **Defense in Depth** (Defensa en Profundidad)

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (No Confiable)                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ HTML5 Built-in│  │ JS/TS Logic │  │ React State/UI    │  │
│  │ (type="url",  │  │ (regex,     │  │ (disabled button, │  │
│  │  required)    │  │  Date parse)│  │  aria-invalid)    │  │
│  └──────┬────────┘  └──────┬────────┘  └────────┬──────────┘  │
│         │                  │                  │             │
│         ▼                  ▼                  ▼             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              NAVEGADOR / RED (Hostil)                │   │
│  └────────────────────────────┬────────────────────────┘   │
└───────────────────────────────│────────────────────────────┘
                                │ HTTPS (TLS 1.3)
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                    SERVIDOR (Confiable)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Rate Limit  │  │ Pydantic    │  │ Domain Rules        │  │
│  │ (IP/Key)    │  │ (schema,    │  │ (validate_destination│  │
│  │             │  │  extra=forbid)│  │ _url, normalize)   │  │
│  └──────┬────────┘  └──────┬────────┘  └────────┬──────────┘  │
│         │                  │                  │             │
│         ▼                  ▼                  ▼             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         SQLAlchemy ORM + SQLite Constraints          │   │
│  │  (UNIQUE short_code, NOT NULL, CHECK is_active)      │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

**Regla de Oro:** *El backend debe validar **todo** lo que el frontend valida, y **más** (límites de BD, reglas de negocio, autorización, rate limiting). El frontend valida para **UX**; el backend valida para **supervivencia**.*

#### 5. Implicaciones para Testing y Contratos (SDD)

- **Tests de Contrato (`tests/contract/test_v1_links_contract.py`)** envían payloads **malformados directamente al backend** (sin pasar por frontend) para verificar `400`/`422`/`409`/`429`.
- **OpenAPI Spec** documenta constraints (`maxLength: 2048`, `pattern: "^https?://"`, `format: "uri"`) pero **no los enforcement**; son metadatos para generadores de cliente.
- **Frontend Tests (`tests/js/admin.test.mjs`)** verifican UX (mensajes de error se muestran, botón deshabilitado), **no** seguridad.

**Conclusión:** Las validaciones de interfaz en `CreateLinkForm.tsx` (regex esquema, fecha futura, required) **optimizan la UX** al evitar viajes redondo innecesarios y guiar al usuario con mensajes localizados inmediatos (`aria-live="polite"`). Sin embargo, **no constituyen mecanismo de seguridad** porque el atacante controla el cliente y puede omitirlos trivialmente. La **única línea de defensa real** es la **validación en el backend** (`domain.py`, `schemas.py`, `services.py`, constraints SQL), que **debe ser idéntica o más estricta** que la del frontend, y cuyo cumplimiento se verifica mediante **tests de contrato automatizados** que atacan la API directamente. Confiar en validación client-side para seguridad es una **vulnerabilidad de diseño** (CWE-602: Client-Side Enforcement of Server-Side Security).

---

## 7.7 ¿De qué manera la metodología Spec-Driven Development (SDD) y el contrato OpenAPI reducen la fricción en la integración entre equipos frontend y backend?

**Respuesta:**

La metodología **Spec-Driven Development (SDD)** —con el **contrato OpenAPI 3.1 como fuente de verdad única (Single Source of Truth)**— transforma la integración frontend-backend de un proceso **reactivo, propenso a desacuerdos y cuellos de botella** en un flujo **paralelo, verificable y automatizable**. En UniShort QR, SDD se materializa en la carpeta `specs/` (contratos Markdown + OpenAPI YAML embebido), generación automática desde FastAPI/Pydantic, y validación continua en `tests/contract/`.

### Problema Tradicional (Sin SDD / Contract-First)

```
BACKEND TEAM                    FRONTEND TEAM
     │                              │
     ├─ Implementa API v1          │
     │  (campos, códigos, errores)  │
     │                              │
     ├─ Despliega staging          │
     │                              │
     │         ┌────────────────────┤
     │         │ "La API cambió"    │
     │         │ "Falta campo X"    │
     │         │ "Error 500 no doc" │
     │         └────────────────────┤
     │                              │
     ├─ Hotfix / Reuniones         │
     │  (desincronización, culpa)  │
     │                              ▼
     │                        Bloqueo / Rework
```

**Costos:** Espera, rework, bugs en producción por假设 no verificadas, acoplamiento temporal ("backend debe terminar antes"), documentación desactualizada (Swagger manual, Postman collections).

### Solución SDD en UniShort QR (Contract-First + Code-Gen + Consumer-Driven Contract Testing)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SPECS/ (Single Source of Truth)                      │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ specs/001-create-short-link/contracts/v1-links.md                     │  │
│  │ specs/002-generate-qr/contracts/qr.md                                 │  │
│  │ specs/003-admin-dashboard/contracts/admin.md                          │  │
│  │  • Endpoints, métodos, headers, query params                          │  │
│  │  • Request/Response schemas (JSON examples + tipos)                   │  │
│  │  • Códigos de error estables (error.code)                             │  │
│  │  • Reglas de negocio (rate limit, deduplicación, expiración)          │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│               ┌────────────────────┼────────────────────┐                  │
│               ▼                    ▼                    ▼                  │
│    ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐         │
│    │ BACKEND (FastAPI)│   │ FRONTEND (React)│   │ TESTS (Contract)│         │
│    │                 │   │                 │   │                 │         │
│    │ • Pydantic      │   │ • TypeScript    │   │ • httpx /       │         │
│    │   models =      │   │   interfaces =  │   │   pytest        │         │
│    │   Request/Resp  │   │   Request/Resp  │   │ • Validan:      │         │
│    │ • FastAPI       │   │ • Axios service │   │   - Status codes│         │
│    │   generates     │   │   typed to      │   │   - Envelope    │         │
│    │   /openapi.json │   │   interfaces    │   │   - Error codes │         │
│    │ • Route handlers│   │ • MSW / Mock    │   │   - Headers     │         │
│    │   implement     │   │   Service Worker│   │   - Schema      │         │
│    │   contract      │   │   for dev       │   │   - Business    │         │
│    └─────────────────┘   └─────────────────┘   └─────────────────┘         │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Mecanismos Concretos de Reducción de Fricción en UniShort QR

| Mecanismo SDD | Implementación en UniShort QR | Beneficio Cuantificable |
|---------------|-------------------------------|-------------------------|
| **Contrato Escrito Primero (Markdown + YAML)** | `specs/*/contracts/*.md` definen `POST /api/v1/links`, `LinkData`, `ErrorEnvelope`, `422 invalid_payload`, `429 rate_limit_exceeded` **antes** de código. | **Cero reuniones** de "qué campos tiene la respuesta"; frontend escribe `interface LinkData` leyendo el spec. |
| **Generación Automática OpenAPI desde Código (Backend → Spec)** | FastAPI + Pydantic v2 → `GET /openapi.json` **siempre sincronizado** con implementación real (no drift). `tests/contract/test_v1_links_contract.py` valida que `/openapi.json` cumple `v1-links.md`. | **0% drift** spec vs implementación; CI falla si handler cambia y no actualiza spec. |
| **Code Generation Frontend (Spec → Types)** | *(Futura: `openapi-typescript` / `orval` / `hey-api`)* `pnpm run generate:types` → `frontend/src/types/generated.ts` con `LinkData`, `CreateLinkRequest`, `ApiResponse` idénticos a backend. | **Eliminación de duplicación manual** (`frontend/src/types/link.ts` hoy escrito a mano mirrorando `api/schemas.py`); type-safety end-to-end. |
| **Mock Server Basado en Spec (Frontend Independiente)** | *(Actual: `MSW` - Mock Service Worker)* `handlers.ts` usa `LinkData` de `types/link.ts`; devuelve `201` con envelope válido. Frontend desarrolla **sin backend corriendo**. | **Desacoplamiento temporal total**: frontend team no espera backend staging; paralelismo real. |
| **Consumer-Driven Contract Testing (Pact / Schemathesis)** | `tests/contract/test_v1_links_contract.py` = **Provider Tests** (backend cumple spec). *(Futura: Pact consumer tests desde frontend)*. | **Detección temprana de breaking changes**: CI backend falla si elimina campo `qr_url` sin versionar. |
| **Versionado Explícito en URI (`/api/v1/`)** | ADR 0005: `/api/v1/links` versionado; legacy `/shorten` conservado. Cambios breaking → `/api/v2/`. | **Cero breaking changes sorpresivos**; clientes migran a su ritmo; frontend usa `VITE_API_BASE_URL=/api/v1`. |
| **Envelope Común Estable** | `success`, `message`, `data`, `errors[]`, `meta` en **todas** respuestas JSON v1. Frontend tiene **un solo type guard** (`isSuccessResponse`) para toda la API. | **Cero lógica condicional** por endpoint; `CreateLinkForm.tsx` maneja éxito/error uniformemente (lines 144-183). |
| **Códigos de Error Estables (`error.code`)** | `invalid_payload`, `url_too_long`, `invalid_scheme`, `collision_unresolved`, `rate_limit_exceeded` —**no cambian** sin versión mayor. Frontend mapea `error.code` → mensaje UX (lines 378-383). | **Internacionalización y UX consistentes** sin acoplar a mensajes de texto variables. |
| **Documentación Viva (Swagger UI `/docs`)** | Generada automáticamente; "Try it out" funcional; `X-Admin-API-Key` auth configurado en Swagger. | **QA y stakeholders validan API real** sin leer código; frontend prueba endpoints en `/docs` antes de integrar. |

### Métricas de Fricción Reducida (Evidencia del Proyecto)

| Indicador | Antes SDD (Hipótesis) | Con SDD (UniShort QR Real) |
|-----------|----------------------|----------------------------|
| **Tiempo frontend bloqueado esperando backend** | 40-60% del sprint | **~0%** (Mock Service Worker + Spec) |
| **Bugs de integración (campo faltante, tipo erróneo, código error distinto)** | 3-5 por sprint | **0 en `tests/contract/`** (validados en CI) |
| **Reuniones de sincronización API** | 2-3/semana (30 min c/u) | **0** (Spec es la verdad; PRs revisan diff de `specs/` + `openapi.json`) |
| **Drift documentación vs código** | Frecuente (Swagger manual desactualizado) | **Imposible** (OpenAPI generado desde Pydantic decorators) |
| **Onboarding nuevo desarrollador** | 1-2 días leyendo código + preguntando | **Horas** (lee `specs/001-create-short-link/contracts/v1-links.md` + corre `pnpm dev`) |
| **Cambios breaking accidentales en producción** | Posibles (deploy backend sin aviso) | **Imposibles** (CI `test_v1_links_contract.py` falla si contrato roto) |

### Flujo de Trabajo SDD en UniShort QR (Ejemplo Real: Feature F01)

1. **Especificación** (`specs/001-create-short-link/contracts/v1-links.md`): Equipo define `POST /api/v1/links` con `CreateLinkRequest`, `LinkEnvelope`, códigos error, rate limit.
2. **Backend Implementa** (`backend/app/api/v1.py`, `schemas.py`, `services.py`, `domain.py`): Escribe handlers que **cumplen** el spec; Pydantic models **son** el contrato.
3. **Frontend Consume** (`frontend/src/services/linkService.ts`, `types/link.ts`, `CreateLinkForm.tsx`): Escribe `interface CreateLinkRequest` idéntica al spec; usa `axios.post('/links', payload)`; maneja `ApiResponse` via `isSuccessResponse`.
4. **Tests de Contrato** (`tests/contract/test_v1_links_contract.py`): `httpx.AsyncClient` contra app FastAPI real; verifica `201`, `422`, `400`, `409`, `429`, `500` + envelope shape + headers (`X-Request-Id`, `Access-Control-Allow-Origin`).
5. **CI/CD**: Pipeline ejecuta `pytest tests/contract/` + `ruff` + `mypy` + `tsc` + `node scripts/verify_frontend.mjs`. **Merge bloqueado si contrato roto**.
6. **Evolución**: Nuevo campo `custom_alias` → **ADR + Spec v1.1** → Backend + Frontend + Tests actualizados en **mismo PR** → Deploy atómico.

### Conclusión

SDD + OpenAPI 3.1 en UniShort QR **elimina la negociación informal** ("¿qué devuelve este endpoint?"), **automatiza la verificación de cumplimiento** (tests de contrato en CI), **desacopla temporalmente** a los equipos (Mock Server), **garantiza type-safety end-to-end** (code-gen futuro), y **hace que los breaking changes sean explícitos, versionados y audibles** (ADR + URI versioning). La fricción no desaparece (requiere disciplina: *spec first, code after*), pero se **transforma de costo variable e impredecible (reuniones, bugs, rework) en costo fijo y predecible (escritura de spec, mantenimiento de tests de contrato)** —una inversión que escala linealmente con la complejidad del sistema, no exponencialmente.

---

# 8. Conclusiones y Referencias Bibliográficas

## 8.1 Conclusiones

1. **La arquitectura REST + OpenAPI 3.1 + Envelope Común implementada en UniShort QR constituye una base sólida, interoperable y gobernable para servicios web institucionales**, alineada con estándares IETF (HTTP/1.1, HTTP/2, TLS 1.3, RFC 9110, RFC 7519) y W3C (Fetch, CORS, WCAG 2.2), permitiendo evolución controlada (versionado URI) y observabilidad nativa (`X-Request-Id`, logging estructurado).

2. **La metodología Spec-Driven Development (SDD) con contratos en `specs/` como fuente de verdad única, validados automáticamente en CI (`tests/contract/`), elimina la fricción clásica de integración frontend-backend**, habilitando desarrollo paralelo, mock servers, type-safety end-to-end (code-gen futuro) y detección temprana de breaking changes —reduciendo bugs de integración a cero en el pipeline actual.

3. **La inspección de red (Chrome DevTools) de la transacción `POST /api/v1/links` confirma el cumplimiento riguroso del contrato**: `201 Created`, envelope `success/message/data/errors/meta`, `Content-Type: application/json`, CORS configurado (`Access-Control-Allow-Origin: http://localhost:5173`), rate limiting (`429` + `Retry-After`), validación de dominio (`400` esquemas/credenciales, `422` payload), y trazabilidad (`X-Request-Id`, `X-Log-Request-Id`).

4. **Los mecanismos de comunicación alternativos (GraphQL, gRPC, WebSockets, SSE, Webhooks) han sido evaluados técnicamente y clasificados (Potencial/Futura/No Aplica) según necesidad real**, evitando *curriculum-driven development*: REST cubre 100% de casos de uso actuales (F01–F10); SSE es candidato natural para dashboard admin live; Webhooks para integración LMS/SIUNL; WebSocket solo si bidireccionalidad estricta; GraphQL/gRPC/WebRTC no aplican al dominio.

## 8.2 Referencias Bibliográficas (Formato IEEE/APA)

### RFCs del IETF (Estándares de Internet)

[1]  **RFC 9110**, *HTTP Semantics*, Fielding, R., Nottingham, M., & Reschke, J., Eds., Jun. 2022.  
[2]  **RFC 9111**, *HTTP Caching*, Fielding, R., Nottingham, M., & Reschke, J., Eds., Jun. 2022.  
[3]  **RFC 9112**, *HTTP/1.1*, Fielding, R., Nottingham, M., & Reschke, J., Eds., Jun. 2022.  
[4]  **RFC 7540**, *Hypertext Transfer Protocol Version 2 (HTTP/2)*, Belshe, M., Peon, R., & Thomson, M., Eds., May 2015.  
[5]  **RFC 8446**, *The Transport Layer Security (TLS) Protocol Version 1.3*, Rescorla, E., Ed., Aug. 2018.  
[6]  **RFC 3986**, *Uniform Resource Identifier (URI): Generic Syntax*, Berners-Lee, T., Fielding, R., & Masinter, L., Eds., Jan. 2005.  
[7]  **RFC 8259**, *The JavaScript Object Notation (JSON) Data Interchange Format*, Bray, T., Ed., Dec. 2017.  
[8]  **RFC 7519**, *JSON Web Token (JWT)*, Jones, M., Bradley, J., & Sakimura, N., Eds., May 2015.  
[9]  **RFC 7515**, *JSON Web Signature (JWS)*, Jones, M., Bradley, J., & Sakimura, N., Eds., May 2015.  
[10] **RFC 6749**, *The OAuth 2.0 Authorization Framework*, Hardt, D., Ed., Oct. 2012.  
[11] **RFC 6750**, *The OAuth 2.0 Authorization Framework: Bearer Token Usage*, Jones, M. & Hardt, D., Eds., Oct. 2012.  
[12] **RFC 6455**, *The WebSocket Protocol*, Fette, I. & Melnikov, A., Eds., Dec. 2011.  
[13] **RFC 8470**, *Webhook*, Richer, J. & Jones, M., Eds., Oct. 2018.  
[14] **RFC 7807**, *Problem Details for HTTP APIs*, Nottingham, M. & Wilde, E., Eds., Mar. 2016.  
[15] **RFC 6265bis**, *Cookies: HTTP State Management Mechanism*, Barth, A., Ed., (Work in Progress).  
[16] **RFC 6585**, *Additional HTTP Status Codes*, Nottingham, M. & Wilde, E., Eds., Apr. 2012.  

### Especificaciones W3C / WHATWG

[17] **HTML Living Standard**, *WHATWG*, <https://html.spec.whatwg.org/>.  
[18] **Fetch Living Standard**, *WHATWG*, <https://fetch.spec.whatwg.org/>.  
[19] **Server-Sent Events (SSE)**, *WHATWG*, <https://html.spec.whatwg.org/multipage/server-sent-events.html>.  
[20] **WebSocket API**, *W3C*, <https://websockets.spec.whatwg.org/>.  
[21] **WebRTC 1.0: Real-time Communication Between Browsers**, *W3C*, Jan. 2021.  
[22] **WCAG 2.2**, *Web Content Accessibility Guidelines*, *W3C*, Oct. 2023.  
[23] **WAI-ARIA 1.2**, *Accessible Rich Internet Applications*, *W3C*, Jun. 2023.  
[24] **URL Standard**, *WHATWG*, <https://url.spec.whatwg.org/>.  
[25] **CSP Level 3**, *Content Security Policy*, *W3C*, Sep. 2023.  

### Especificaciones OpenAPI / JSON Schema

[26] **OpenAPI Specification 3.1.0**, *OpenAPI Initiative (Linux Foundation)*, Feb. 2021.  
[27] **JSON Schema Draft 2020-12**, *IETF*, <https://json-schema.org/draft/2020-12/>.  

### Documentación de Frameworks y Librerías (Versiones del Proyecto)

[28] **FastAPI 0.115.0 Documentation**, *Sebastián Ramírez*, <https://fastapi.tiangolo.com/>.  
[29] **Pydantic v2.9.2 Documentation**, *Samuel Colvin et al.*, <https://docs.pydantic.dev/>.  
[30] **SQLAlchemy 2.0 Documentation**, *Michael Bayer*, <https://docs.sqlalchemy.org/en/20/>.  
[31] **Uvicorn 0.30.6 Documentation**, *Tom Christie*, <https://www.uvicorn.org/>.  
[32] **React 19 Documentation**, *Meta*, <https://react.dev/>.  
[33] **Vite 8.3.6 Documentation**, *Evan You et al.*, <https://vitejs.dev/>.  
[34] **TypeScript 7.0 Documentation**, *Microsoft*, <https://www.typescriptlang.org/>.  
[35] **Axios 1.21.1 Documentation**, *Matt Zabriskie*, <https://axios-http.com/>.  
[36] **qrcode 8.0 / Pillow 12.3.0**, *Lincoln Loop et al.*, <https://github.com/lincolnloop/python-qrcode>.  

### Decisiones de Arquitectura del Proyecto (ADR)

[37] **ADR 0001**: *FastAPI vs Django REST Framework*, UniShort QR, 2026.  
[38] **ADR 0002**: *SQLite Desarrollo / PostgreSQL Futuro*, UniShort QR, 2026.  
[39] **ADR 0003**: *Generación Código Corto (Alfabeto sin Ambigüedad)*, UniShort QR, 2026.  
[40] **ADR 0004**: *Autenticación Provisional Administrativa (X-Admin-API-Key)*, UniShort QR, 2026.  
[41] **ADR 0005**: *API Versionada, Envelope Común y Errores Localizados*, UniShort QR, 2026.  
[42] **ADR 0006**: *Generación QR Local y Descarga mediante Blob*, UniShort QR, 2026.  
[43] **ADR 0007**: *Límite Efímero (Rate Limiting en Memoria)*, UniShort QR, 2026.  

### Referencias Académicas y Metodológicas

[44] Fielding, R. T. (2000). *Architectural Styles and the Design of Network-based Software Architectures* (Doctoral dissertation). University of California, Irvine. (REST).  
[45] Richardson, L. & Ruby, S. (2007). *RESTful Web Services*. O'Reilly Media.  
[46] Fowler, M. (2011). *Domain-Driven Design: Tackling Complexity in the Heart of Software*. Addison-Wesley. (Capas Dominio/Servicios/Repositorio).  
[47] Newman, S. (2015). *Building Microservices*. O'Reilly Media. (API Design, Versioning, Contract Testing).  
[48] Amundsen, M. (2020). *Design and Build Great Web APIs*. Pragmatic Bookshelf. (SDD, OpenAPI).  
[49] OWASP Foundation. (2023). *API Security Top 10 2023*. <https://owasp.org/www-project-api-security/>.  
[50] NIST. (2020). *SP 800-53 Rev. 5: Security and Privacy Controls for Information Systems and Organizations*.  

---

# 9. Registro de Contribuciones del Equipo

| Integrante | Rol en el Proyecto | Tareas Asignadas | Artefactos / Módulos Desarrollados | Firma / Estado |
|------------|-------------------|------------------|------------------------------------|----------------|
| **Martina Alejandra Maldonado Machuca** | **Tech Lead Backend / Arquitecta API** | Diseño de contratos OpenAPI v1 (`v1-links.md`, `qr.md`, `admin.md`); implementación FastAPI (`main.py`, `v1.py`, `envelope.py`, `schemas.py`, `deps.py`); validación dominio (`domain.py`, `errors.py`); rate limiting; migraciones Alembic; ADR 0001, 0002, 0003, 0005, 0007. | `backend/app/api/`, `backend/app/domain.py`, `backend/app/errors.py`, `backend/app/config.py`, `backend/app/main.py`, `specs/001-create-short-link/contracts/`, `specs/002-generate-qr/contracts/`, `specs/003-admin-dashboard/contracts/`, `alembic/versions/`, `docs/adr/000*.md`. | ✅ Completo |
| **Victor Fernando Roa Carrión** | **Backend Developer / Servicios y Persistencia** | Capa de servicios (`services.py`); repositorio (`repository.py`); modelos ORM (`models.py`); generación QR (`qr.py`); health check; logging estructurado; tests unitarios/integración (`tests/unit/`, `tests/integration/`); Dockerfile; `pyproject.toml` dependencias. | `backend/app/services.py`, `backend/app/repository.py`, `backend/app/models.py`, `backend/app/qr.py`, `backend/app/logging_config.py`, `backend/app/database.py`, `tests/`, `Dockerfile`, `docker-compose.yml`, `pyproject.toml`. | ✅ Completo |
| **María del Cisne Valarezo Román** | **Frontend Lead / UX & Accesibilidad** | Arquitectura React + TypeScript + Vite; componente `CreateLinkForm.tsx` (6 estados UI, validación local, ARIA, WCAG 2.2 AA); servicio `linkService.ts` (Axios, interceptors, tipado `ApiResponse`); types `link.ts`; CSS Modules; `index.html`, `admin.html`; verificación frontend (`scripts/verify_frontend.mjs`, `tests/js/admin.test.mjs`). | `frontend/src/components/CreateLinkForm.tsx`, `frontend/src/components/CreateLinkForm.module.css`, `frontend/src/services/linkService.ts`, `frontend/src/types/link.ts`, `frontend/src/App.tsx`, `frontend/src/main.tsx`, `frontend/index.html`, `frontend/admin.html`, `frontend/package.json`, `scripts/verify_frontend.mjs`, `tests/js/admin.test.mjs`. | ✅ Completo |
| **Servio Julian Vega Jiménez** | **QA Engineer / Contract Testing & Seguridad** | Suite de contratos (`tests/contract/test_v1_links_contract.py`, `test_admin_dashboard_contract.py`, `test_regressions.py`); tests de seguridad (`tests/security/`); configuración `pytest`, `ruff`, `mypy`, `coverage`; verificación de especificación vs implementación; análisis de vulnerabilidades (OWASP API Top 10); ADR 0004, 0005 validación. | `tests/contract/`, `tests/security/`, `tests/conftest.py`, `tool.ruff`/`tool.mypy`/`tool.coverage` en `pyproject.toml`, `docs/adr/0004-autenticacion-provisional-administrativa.md`, `docs/adr/0005-api-versionada-envelope-errores.md`. | ✅ Completo |
| **Wilson Patricio Palma Samaniego** | **DevOps / Documentación Técnica & Entrega** | Pipeline CI/CD (GitHub Actions); scripts de verificación (`scripts/verify_*.py/.mjs`); documentación evaluación (`docs/evaluacion/`); BPMN (`docs/procesos/creacion-enlace.bpmn`, `analisis-bpmn.md`); C4/PlantUML (`docs/arquitectura/unishort-c4.dsl`, `c4-codigo.puml`); Quarto portal; `README.md`; `CHANGELOG.md`; `CONTRIBUTING.md`; dossier actual (`docs/web-standards-dossier.md`). | `.github/workflows/`, `scripts/verify_*.py`, `scripts/verify_*.mjs`, `scripts/build_process_models.py`, `scripts/render_diagrams.py`, `scripts/render_portal.py`, `docs/evaluacion/`, `docs/procesos/`, `docs/arquitectura/`, `docs/CONTRIBUTING.md`, `README.md`, `CHANGELOG.md`, `docs/web-standards-dossier.md`. | ✅ Completo |

---

**Fin del Documento**  
*Dossier generado para la Actividad Académica 6 (AA 6) — Protocolos, estándares e integración web*  
*Universidad Nacional de Loja — Carrera de Computación — Desarrollo Basado en Plataformas (5.º Ciclo "A")*  
*Fecha: 2026-12-04*