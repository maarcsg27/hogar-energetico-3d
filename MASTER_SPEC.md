# MASTER SPEC — Hogar Energético 3D (España)

> **Propósito de este documento:** Es la **fuente única de verdad** para construir desde cero la web interactiva **Hogar Energético 3D** (combinación de simulador de consumo de electrodomésticos por estancias + simulador de placas solares y aerotermia por provincia en España). Está redactado para que un agente de IA en una **nueva conversación sin historial previo** pueda leerlo de principio a fin y ejecutar el proyecto fase a fase sin ambigüedades.

---

## 1. Prompt de arranque para la nueva conversación + Protocolo para el Agente

### 1.1 Prompt listo para copiar y pegar al abrir la nueva conversación

```text
Abre y lee por completo el archivo MASTER_SPEC.md en este workspace (C:\Users\marcs\.gemini\antigravity\scratch\hogar-energetico-3d\MASTER_SPEC.md).
Actúa como ingeniero frontend senior, arquitecto 3D (Three.js / React Three Fiber) y especialista en SEO técnico en Astro.
Antes de nada, inicializa Git en el workspace, crea un repositorio en GitHub llamado hogar-energetico-3d y vincúlalo con Vercel para que cada push a main despliegue automáticamente la web (si GitHub CLI o Vercel CLI no tienen sesión iniciada, avísame para autenticarme antes de continuar).
Después, ejecuta el proyecto siguiendo estrictamente las decisiones técnicas, fórmulas, estructura de carpetas y criterios de aceptación definidos en MASTER_SPEC.md.
Empieza ejecutando la Fase 1 (MVP) al completo, creando los tests unitarios con Vitest para los motores de cálculo, ejecutando el build estático, verificando el funcionamiento visual y subiendo el resultado a GitHub para comprobar el despliegue en Vercel. Al terminar la Fase 1, muéstrame el resumen de lo construido, la URL pública desplegada y los resultados de las verificaciones antes de pasar a la Fase 2.
```

### 1.2 Protocolo obligatorio para el agente ejecutor
1. **Idioma:** toda la interfaz visible, títulos, metas SEO, textos legales, consejos del avatar y mensajes de error deben estar en **español natural de España** (usar `€`, coma decimal en UI `1,25 €/mes`, `PVPC`, `2.0TD`, `Comunidad`, `provincia`, `frigorífico`, `aire acondicionado`). Código, tipos e identificadores internos en inglés limpio (`energy-engine.ts`, `PlacedAppliance`).
2. **Sin placeholders ni deuda oculta:** cero `TODO`, cero botones muertos, cero componentes que simulen resultados con números aleatorios. Todo cálculo visible debe venir de los motores en `src/lib/`.
3. **Prioridad SEO + 3D diferido:** nunca renderizar una SPA vacía. Todas las páginas públicas se pre-renderizan como HTML estático con Astro (`output: 'static'`). El lienzo 3D se hidrata como isla React diferida (`client:visible` o `client:idle`) con **fallback 2D SVG interactivo** automático si WebGL falla o el usuario activa el "Modo ligero 2D".
4. **Tests obligatorios:** todo motor matemático (`energy-engine.ts`, `solar-engine.ts`, `aerotermia-engine.ts`, `avatar-rules.ts`) debe tener tests unitarios en `tests/*.test.ts` ejecutables con `npm run test` (Vitest) y pasando al 100 %.
5. **Verificación visual antes de cerrar cada fase:** levantar el servidor de preview (`npm run build && npm run preview` o `npm run dev`), comprobar que la escena 3D renderiza sin errores de consola en escritorio (1280×720) y móvil (390×844), y verificar que no haya scroll horizontal ni solapamientos de anuncios con el visor 3D.
6. **Seguridad y cumplimiento:** no pedir nunca datos personales (correo, teléfono, tarjeta), no integrar APIs de pago ni llaves privadas en el frontend, y mantener los anuncios desactivados en local/desarrollo mediante `PUBLIC_ADSENSE_ENABLED=false`.

---

## 2. Visión del Producto, Objetivo de Negocio y Alcance

### 2.1 Concepto (Ideas 5 + 6 integradas)
**Hogar Energético 3D** es una web interactiva en español que convierte el cálculo de la factura eléctrica y de renovables domésticas en una experiencia entretenida estilo **Los Sims**:
* **Interior 3D (Estancias y Electrodomésticos):** el usuario entra en dioramas isométricos *low-poly / toon* de cada estancia (Cocina, Salón, Baño, Dormitorio/Despacho, Lavadero/Garaje), añade, quita o sustituye electrodomésticos por alternativas eficientes, enciende/apaga aparatos, cambia su etiqueta energética (A–G) y horas de uso, y observa su consumo en `€/día`, `€/mes` y `€/año` al instante con precios oficiales de la luz en España (**PVPC / 2.0TD**).
* **Avatar 3D Guía:** un personaje humano animado *low-poly* camina hacia el aparato seleccionado, gesticula (señala, suda si el gasto se dispara, celebra si el usuario ahorra) y muestra bocadillos con consejos prácticos y comparativas rápidas.
* **Exterior / Tejado 3D (Placas Solares + Aerotermia):** en la vista exterior de la casa, el usuario selecciona una de las **52 provincias españolas**, ajusta número/orientación de paneles y equipo de aerotermia, y ve un flujo animado de energía (sol → paneles → vivienda → batería/red) con estimación transparente de inversión, ahorro anual, bonificación IBI, deducción IRPF orientativa y años de amortización (*payback*) **sin formularios de teléfono ni registro**.

### 2.2 Objetivo de negocio
* Construir un activo web **100 % evergreen** (tráfico los 12 meses: calefacción/aerotermia en invierno, A/C y solar en verano, cocina/lavado todo el año).
* Monetizar principalmente con **Google AdSense** (vertical energía/hogar, RPM alto en España) y secundariamente con **afiliación contextual no intrusiva** (electrodomésticos clase A, enchufes medidores inteligentes, comparadores/presupuestos voluntarios de solar/aerotermia).

### 2.3 Alcance cerrado
* **EN alcance:**
  * Simulador interactivo 3D (procedural *low-poly / toon* en React Three Fiber) + fallback 2D SVG interactivo.
  * 6 vistas/estancias (Cocina y Salón en Fase 1; resto en Fase 2; Exterior/Tejado en Fase 3).
  * Motor de tarifas España (PVPC diario cacheado de REE, tarifa fija manual, tarifa 2.0TD editable, impuestos opcionales).
  * Catálogo de electrodomésticos (20 en Fase 1, 50–60 en Fase 2).
  * Comparadores "aparato vs. aparato" y calculadora de amortización de cambio.
  * Simulador de placas solares + aerotermia para las 52 provincias españolas (datos oficiales PVGIS v5.3 precalculados offline + zona climática CTE).
  * Estado compartible por URL (`?state=...` en Base64URL/compresión ligera) sin base de datos.
  * SEO programático estático (25–30 páginas en Fase 1 → 100+ en Fase 2 → 220+ en Fase 3) + páginas legales obligatorias para AdSense.
* **FUERA de alcance:**
  * Login, cuentas de usuario, backend propio o base de datos de usuarios.
  * APIs de IA de pago para los consejos del avatar (el avatar usa un motor determinista local en TypeScript).
  * Mapas de pago o APIs con facturación por visita.
  * Asesoría fiscal/legal vinculante (todo resultado económico llevará aviso claro de *"estimación orientativa"*).

---

## 3. Decisiones Técnicas Cerradas y Árbol de Carpetas

### 3.1 Stack cerrado

| Capa | Tecnología | Motivo |
|---|---|---|
| Framework SSG + SEO | **Astro 5** (`output: 'static'`) | 0 KB JS en texto SEO, excelente LCP, ideal para AdSense |
| UI interactiva + Islas | **React 19** (`@astrojs/react`) + **TypeScript** estricto | Ecosistema natural para React Three Fiber y controles |
| Estilos | **Tailwind CSS v4** (`@tailwindcss/vite`) | Rápido, limpio y sin sobrecarga CSS |
| Motor 3D | **Three.js** + **`@react-three/fiber`** + **`@react-three/drei`** | Dioramas procedurales reactivos al estado en React |
| Estado compartido | **Zustand** | Sincroniza escena 3D, paneles laterales y avatar sin re-renders pesados |
| Gráficos | **Recharts** | Curva PVPC 24 h, producción solar mensual y amortización |
| Iconografía | **Lucide React** | Iconos nítidos y ligeros |
| Testing | **Vitest** | Tests rápidos para motores matemáticos y reglas del avatar |
| Sitemap SEO | **`@astrojs/sitemap`** | Generación automática de `/sitemap-index.xml` |
| Control de versiones y CI/CD | **GitHub** + **Vercel** (plan Hobby gratuito) | Repositorio Git + despliegue automático en cada `push` a `main`, CDN global, SSL, coste 0 € |

### 3.2 Comandos exactos de scaffolding (Fase 1)

```powershell
# Desde C:\Users\marcs\.gemini\antigravity\scratch
mkdir -p hogar-energetico-3d
cd hogar-energetico-3d

# Paso 0: Inicializar Git, crear repositorio en GitHub y vincular con Vercel
git init -b main
gh repo create hogar-energetico-3d --public --source=. --remote=origin
vercel link

# Scaffolding del proyecto Astro + dependencias
npm create astro@latest . -- --template minimal --typescript strict --no-git --yes
npx astro add react sitemap --yes
npm install tailwindcss @tailwindcss/vite three @types/three @react-three/fiber @react-three/drei zustand recharts lucide-react
npm install -D vitest @types/node
```

> **Nota de compatibilidad React 19 + R3F:** Instalar `@react-three/fiber@^9` y `@react-three/drei@^10` (compatibles con React 19). Si npm reporta conflictos de `peerDependencies` con alguna subdependencia de Drei, resolver ajustando la versión o usar `--legacy-peer-deps` solo como último recurso y verificar el build limpio.

### 3.3 Árbol completo de archivos y carpetas

```text
hogar-energetico-3d/
├── MASTER_SPEC.md
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .env.example
├── .github/
│   └── workflows/
│       └── update-pvpc.yml          # Cron diario gratuito para actualizar PVPC (REE)
├── public/
│   ├── ads.txt                      # Placeholder configurable antes de AdSense
│   ├── robots.txt
│   └── favicon.svg
├── scripts/
│   ├── fetch-pvpc.mjs               # Descarga PVPC diario desde REE APIDatos
│   └── build-provinces-pvgis.mjs    # Script offline: precalcula 52 provincias desde PVGIS v5.3
├── src/
│   ├── config/
│   │   └── site.ts                  # Nombre de marca, URL base, flags AdSense, contacto
│   ├── data/
│   │   ├── appliances.ts            # Catálogo de electrodomésticos (20 MVP -> 60 Fase 2)
│   │   ├── rooms.ts                 # Definición de estancias y coordenadas de slots 3D
│   │   ├── comparisons.ts           # Duelos aparato vs. aparato (para comparador y SEO)
│   │   ├── provinces.ts             # 52 provincias españolas (PVGIS + zona CTE) [Fase 3]
│   │   ├── pvpc-fallback.json       # Datos PVPC horarios reales/referencia de respaldo
│   │   └── faqs.ts                  # FAQs estructuradas por estancia, aparato y provincia
│   ├── lib/
│   │   ├── types.ts                 # Interfaces TypeScript compartidas
│   │   ├── format.ts                # Formateadores es-ES (€, kWh, W, %)
│   │   ├── energy-engine.ts         # Motor consumo, tarifas 2.0TD/PVPC, impuestos, letra A-G
│   │   ├── solar-engine.ts          # Motor fotovoltaico PVGIS, excedentes, IBI, IRPF [Fase 3]
│   │   ├── aerotermia-engine.ts     # Motor CTE, SCOP, comparativa térmica, sinergia solar [Fase 3]
│   │   ├── avatar-rules.ts          # Motor determinista de consejos y animaciones del avatar
│   │   └── share-url.ts             # Serialización / lectura segura del estado en URL [Fase 2]
│   ├── store/
│   │   └── houseStore.ts            # Store Zustand (estancia, aparatos, tarifa, avatar, solar)
│   ├── styles/
│   │   └── global.css               # Tailwind v4 + tokens de color cálidos
│   ├── components/
│   │   ├── scene3d/
│   │   │   ├── HouseScene.tsx       # Canvas R3F + luces 2.0TD + OrbitControls + ErrorBoundary
│   │   │   ├── RoomDiorama.tsx      # Suelo, paredes cortadas, ventana, decoración base
│   │   │   ├── ApplianceMesh.tsx    # Modelos 3D procedurales por categoría + animaciones + aura
│   │   │   ├── Avatar3D.tsx         # Avatar humano articulado + máquina de estados + movimiento
│   │   │   ├── RoofSolarScene.tsx   # Vista exterior/tejado: placas, sol, aerotermia [Fase 3]
│   │   │   └── Fallback2DSvg.tsx    # Diorama isométrico 2D interactivo si no hay WebGL
│   │   ├── ui/
│   │   │   ├── SimulatorApp.tsx     # Contenedor principal React (hidrata 3D + HUD + controles)
│   │   │   ├── ResultsPanel.tsx     # €/día, €/mes, €/año, letra A-G, potencia pico, Top 3 ahorros
│   │   │   ├── ApplianceDrawer.tsx  # Controles del aparato seleccionado (estado, clase, horas, eco)
│   │   │   ├── CatalogBar.tsx       # Barra inferior estilo Los Sims (añadir / cambiar / franja 2.0TD)
│   │   │   ├── TariffBar.tsx        # Selector PVPC / 2.0TD / fija + toggle impuestos
│   │   │   ├── AvatarBubble.tsx     # Bocadillo flotante estilo cómic con CTA rápido
│   │   │   ├── HourlyChart.tsx      # Gráfico Recharts de precios horarios 2.0TD/PVPC
│   │   │   ├── ComparisonPanel.tsx  # Duelo aparato vs. aparato + amortización [Fase 2]
│   │   │   ├── SolarPanel.tsx       # Controles e informe Solar + Aerotermia [Fase 3]
│   │   │   └── AdSlot.tsx           # Bloque AdSense con altura reservada (CLS = 0)
│   ├── layouts/
│   │   └── BaseLayout.astro         # SEO head, OpenGraph, JSON-LD, Header, Footer legal
│   └── pages/
│       ├── index.astro              # Home con simulador completo
│       ├── estancias/[room].astro   # Landings por estancia preconfigurada
│       ├── electrodomesticos/[slug].astro  # Landings por electrodoméstico
│       ├── comparativas/[slug].astro       # Landings de duelos [Fase 2]
│       ├── placas-solares/[provincia].astro # 52 provincias [Fase 3]
│       ├── aerotermia/[provincia].astro     # 52 provincias [Fase 3]
│       ├── guias/[slug].astro       # Guías evergreen (factura 2.0TD, standby, potencia)
│       ├── aviso-legal.astro
│       ├── privacidad.astro
│       ├── cookies.astro
│       ├── contacto.astro
│       └── sobre-nosotros.astro
└── tests/
    ├── energy-engine.test.ts
    ├── avatar-rules.test.ts
    ├── solar-engine.test.ts         # [Fase 3]
    └── aerotermia-engine.test.ts    # [Fase 3]
```

### 3.4 Diagrama de arquitectura

```mermaid
flowchart TD
    User["Usuario / Bot de Google"] --> CDN["Vercel Edge CDN (vinculado a GitHub)"]
    CDN --> Astro["Astro 5 HTML estático (SEO inmediato)"]
    Astro --> Content["Tablas, fórmulas, FAQs y JSON-LD (LCP < 1.5s)"]
    Astro --> Island["Isla React (SimulatorApp - hidratación diferida)"]
    Island --> Store["Zustand (houseStore)"]
    Store --> Scene["React Three Fiber (Diorama 3D + Avatar)"]
    Store --> Fallback["Fallback 2D SVG interactivo"]
    Store --> Engines["Motores TypeScript (Energy / Solar / Aerotermia / Avatar)"]
    Cron["GitHub Actions diario"] --> REE["API Pública REE (PVPC)"]
    REE --> JsonPVPC["pvpc-latest.json estático"]
    ScriptOff["Script offline único"] --> PVGIS["API Pública PVGIS v5.3"]
    PVGIS --> JsonProv["provinces.ts (52 provincias)"]
    JsonPVPC --> Engines
    JsonProv --> Engines
```

---

## 4. Especificación Visual 3D Estilo *Los Sims*, Slots y Avatar 3D

### 4.1 Estrategia anti-bloqueo: Geometría procedural *low-poly / toon*
Para garantizar que el proyecto funcione desde el día 1 sin depender de buscar, descargar o optimizar decenas de archivos `.glb` externos:
* Cada electrodoméstico y estancia se construye con **primitivas estilizadas compuestas en React Three Fiber** (`RoundedBox` de `@react-three/drei`, cilindros, planos con iconos/texturas simples en canvas, materiales mate cálidos `MeshStandardMaterial` con `roughness: 0.72` o `MeshToonMaterial`).
* La interfaz `ApplianceDef` incluye un campo opcional `modelUrl?: string` para que, si más adelante se añaden `.glb` comprimidos con Draco, `ApplianceMesh.tsx` pueda cargarlos sin tocar la lógica ni el store.
* **Rendimiento obligatorio:** no usar sombras en tiempo real costosas (`PCFSoftShadowMap` en 4K prohibido). Usar `hemisphereLight` + `directionalLight` ligera + `ContactShadows` en baja resolución (`resolution={256}`, `frames={1}` al cambiar objetos o sombra estática en el suelo). Limitar `dpr={[1, 1.75]}`.

### 4.2 Paleta de colores exacta e iluminación reactiva 2.0TD

* **Identidad de marca (cozy / solar / hogar limpio):**
  * Fondo interfaz: `#FAF7F2` (crema cálido)
  * Superficie tarjetas: `#FFFFFF` con borde `#E7E1D8`
  * Texto principal: `#1F2937` | Texto secundario: `#6B7280`
  * Acento principal (ahorro / energía verde): `#10B981` (hover `#059669`)
  * Acento solar / calidez: `#F59E0B`
  * Acento eléctrico frío / Valle: `#38BDF8`
  * Acento alerta / Punta / vampiro: `#F43F5E`
* **Iluminación de la escena 3D según franja horaria seleccionada:**
  * **Valle (`valle`):** fondo/cielo `#DBEAFE` → tintado azulado suave (`#BFDBFE`), `ambientLight` `0.55`, ventana nocturna azul `#1E3A5F` con luz cálida interior.
  * **Llano (`llano`):** fondo/cielo `#FEF3C7` → luz tarde dorada (`#FDE68A`), `ambientLight` `0.75`, ventana celeste cálida `#7DD3FC`.
  * **Punta (`punta`):** fondo/cielo `#FFE4E6` → luz clara intensa (`#FFF1F2`) con sutil halo coral en el indicador de medidor de la pared, `ambientLight` `0.85`, ventana azul brillante `#38BDF8`.

### 4.3 Las 6 estancias/vistas y sistema de slots

Cada estancia es un diorama cuadrado de aproximadamente **`6 × 6` unidades 3D** con el suelo en `y = 0`, pared trasera en `z = -3` y pared izquierda en `x = -3` (altura `3,2`), dejando el frontal y lateral derecho abiertos para cámara isométrica (`OrbitControls` con `minPolarAngle={0.45}`, `maxPolarAngle={1.25}`, `minAzimuthAngle={0.1}`, `maxAzimuthAngle={1.45}`, `enablePan={false}`).

* **Cocina (Fase 1):** suelo damero crema/salvia `#F3EFE6` / `#DDE5DC`, encimera en L de madera clara `#D9B382` y encimera blanca `#F8FAFC`, ventana sobre el fregadero. **Slots base (8–10):**
  * `k-fridge` `(-2.2, 0, -2.1, rotY: 0)` — Frigorífico
  * `k-oven` `(-0.9, 0, -2.2, rotY: 0)` — Horno / Encimera cocción (`k-cooktop` sobre él)
  * `k-cooktop` `(-0.9, 0.92, -2.2, rotY: 0)` — Vitrocerámica / Inducción
  * `k-hood` `(-0.9, 2.05, -2.55, rotY: 0)` — Campana extractora
  * `k-dishwasher` `(0.3, 0, -2.2, rotY: 0)` — Lavavajillas
  * `k-counter-1` `(0.3, 0.92, -2.2, rotY: 0)` — Microondas / Freidora de aire / Cafetera / Hervidor / Robot
  * `k-counter-2` `(1.4, 0.92, -2.2, rotY: 0)` — Freidora de aire / Cafetera / Hervidor / Microondas / Robot
  * `k-counter-3` `(-2.1, 0.92, -0.4, rotY: 1.57)` — Pequeño electrodoméstico extra
* **Salón (Fase 1):** suelo tarima miel `#C9A27A`, alfombra `#E8E1D5`, sofá modular `#5F8D8B`, mesa baja y ventanal grande en pared trasera. **Slots base (8):**
  * `l-tv` `(0.0, 0.55, -2.4, rotY: 0)` — Televisor LED / OLED
  * `l-console` `(-0.9, 0.45, -2.35, rotY: 0)` — Consola videojuegos
  * `l-router` `(0.9, 0.45, -2.35, rotY: 0)` — Router / Decodificador (standby 24 h)
  * `l-ac` `(-2.78, 2.4, 0.2, rotY: 1.57)` — Aire acondicionado split (frío/calor)
  * `l-heater` `(1.8, 0, -2.35, rotY: 0)` — Radiador eléctrico / Radiador aceite / Estufa pellets
  * `l-ceiling-fan` `(0.0, 2.95, 0.0, rotY: 0)` — Ventilador de techo / Lámpara
  * `l-lamp` `(-2.1, 0, 1.5, rotY: 0)` — Lámpara de pie (LED vs. halógena)
  * `l-humidifier` `(2.0, 0, 1.2, rotY: -0.7)` — Deshumidificador / Purificador
* **Baño (Fase 2):** azulejo claro `#E2EEF0`, ducha/mampara, lavabo, espejo. Slots: termo eléctrico, radiador toallero, secador de pelo, espejo LED, extractor, unidad ACS.
* **Dormitorio / Despacho (Fase 2):** cama o escritorio amplio. Slots: PC sobremesa gamer, portátil, monitor extra, lámpara LED, A/C, radiador aceite, regleta cargadores, manta eléctrica.
* **Lavadero / Garaje (Fase 2):** suelo técnico gris claro `#E5E7EB`. Slots: lavadora, secadora (condensación vs. bomba de calor), arcón congelador, plancha, aspirador sin cable, Wallbox coche eléctrico.
* **Vista Exterior / Tejado (Fase 3):** casa unifamiliar *low-poly* sobre parcela de césped `#9CD08F`, tejado inclinable (a dos aguas o plano), sol animado recorriendo un arco según la hora y mes de la provincia elegida, array dinámico de paneles solares (1 a 20 módulos), inversor en pared, batería física opcional, unidad exterior de aerotermia y partículas de flujo energético (sol → paneles → casa → batería/red).

### 4.4 Micro-animaciones procedurales y "Aura de gasto"
* **Encendido (`on`):**
  * *Horno / Vitro / Radiador:* brillo interior cálido (`emissive`) y ondas suaves ascendentes.
  * *Freidora de aire / Microondas / Cafetera:* luz de trabajo + esferas translúcidas de vapor subiendo (`useFrame`).
  * *Aire acondicionado:* barras/ondas translúcidas celestes (modo frío) o naranjas (modo calor) moviéndose desde el split.
  * *Ventilador:* rotación continua de aspas.
  * *TV / Monitor / PC:* pantalla iluminada con degradado suave.
  * *Lavadora / Secadora (Fase 2):* rotación del tambor interior.
* **Standby (`standby`):** pequeño LED rojo parpadeando suavemente cerca de la base.
* **Modo "Visión térmica / Aura de gasto" (botón toggle en UI):** dibuja un anillo en el suelo o contorno pulsante bajo cada aparato coloreado según su gasto mensual en €:
  * `< 3 €/mes`: verde `#10B981`
  * `3 – 10 €/mes`: amarillo `#F59E0B`
  * `10 – 25 €/mes`: naranja `#F97316`
  * `> 25 €/mes`: rojo pulsante `#F43F5E` (*"vampiro energético"*)

### 4.5 Avatar 3D procedural articulado (`Avatar3D.tsx`)
Construido con primitivas limpias (cabeza esfera con ojos y boca sencilla, pelo/gorra estilizada, torso cápsula/caja redondeada color `#3B82F6` o selectable entre 3 colores, brazos y piernas en pivotes `group` para rotación):
* **Altura total:** ~`1,55` unidades (coherente con encimeras de `0,92` y puerta/pared de `3,2`).
* **Estados de animación (`AvatarMood`):**
  1. `idle`: ligero balanceo respiratorio, parpadeo cada 3–4 s.
  2. `walk_to`: interpola posición `(x, z)` hacia el punto seguro más cercano al slot seleccionado (`THREE.Vector3.lerp`), orienta el cuerpo hacia el destino y oscila brazos/piernas al caminar.
  3. `point_explain`: se detiene mirando hacia el electrodoméstico/cámara y levanta el brazo derecho señalando.
  4. `shock_sweat`: se lleva ambas manos cerca de la cabeza, pequeña vibración lateral y gotita azul translúcida flotando (se dispara con gasto alto en punta o alerta ICP).
  5. `thumbs_up_celebrate`: pequeño salto feliz + brazo arriba con estrellas/partículas verdes flotando (al activar Eco, cambiar a clase A, mover a hora valle o mejorar letra energética).
  6. `solar_look_up`: en la vista exterior, inclina la cabeza mirando al tejado/sol (con gafas de sol simples en la cara cuando la radiación es alta).

### 4.6 Fallback 2D SVG interactivo (`Fallback2DSvg.tsx`)
* Detección automática de soporte WebGL (`canvas.getContext('webgl2') || canvas.getContext('webgl')`) + `ErrorBoundary` React alrededor del `<Canvas>`.
* Botón siempre visible en la esquina del visor: **`Modo 2D ligero` / `Modo 3D`**.
* El fallback dibuja un plano isométrico SVG limpio de la estancia actual con los mismos electrodomésticos clicables, mismos colores de aura térmica y la misma conexión a `houseStore`.

---

## 5. Modelos de Datos (`src/lib/types.ts`)

```typescript
export type RoomId =
  | 'cocina'
  | 'salon'
  | 'bano'
  | 'despacho'
  | 'lavadero'
  | 'tejado';

export type ApplianceCategory =
  | 'refrigeracion'
  | 'coccion'
  | 'pequeno_cocina'
  | 'lavado'
  | 'climatizacion'
  | 'calefaccion'
  | 'agua_caliente'
  | 'ocio'
  | 'iluminacion'
  | 'informatica'
  | 'movilidad';

export type EnergyClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export type TariffPeriod = 'punta' | 'llano' | 'valle' | 'auto';
export type TariffMode = 'pvpc' | '20td' | 'fija';
export type ApplianceState = 'on' | 'standby' | 'off';

export interface ApplianceDef {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  roomId: RoomId;
  category: ApplianceCategory;
  /** Potencia nominal en vatios (W) */
  watts: number;
  /** Fracción real media de trabajo cuando está encendido (ej. frigorífico 0.35, termo 0.50, TV 1.0) */
  dutyCycle: number;
  /** Potencia en espera (standby) en W */
  standbyWatts: number;
  /** Horas medias de uso diario por defecto (para el MVP) */
  defaultHoursPerDay: number;
  /** Días de uso a la semana por defecto (1..7) */
  defaultDaysPerWeek: number;
  /** Clase energética inicial por defecto */
  defaultEnergyClass: EnergyClass;
  /** Franja preferida por defecto */
  defaultPeriod: TariffPeriod;
  /** Ahorro porcentual al activar Modo Eco (0..0.5) */
  ecoSavingsPct: number;
  /** Descripción breve del modo eco (ej. "Programa 30 °C en lugar de 60 °C") */
  ecoLabel?: string;
  /** ID de otro aparato recomendado para sustituirlo o compararlo */
  efficientAlternativeId?: string;
  /** Precio orientativo de renovación a clase A (€) para amortización */
  typicalUpgradeCostEur?: number;
  /** Geometría procedural en ApplianceMesh.tsx */
  meshType: string;
  /** Ruta opcional a futuro modelo .glb comprimido con Draco */
  modelUrl?: string;
  /** Texto corto para SEO / tooltip */
  summary: string;
  /** Consejo principal si el gasto es elevado */
  savingTip: string;
}

export interface RoomSlot {
  id: string;
  roomId: RoomId;
  position: [number, number, number];
  rotationY: number;
  allowedCategories: ApplianceCategory[];
  /** Punto seguro donde se para el avatar para señalar este slot */
  avatarStop: [number, number, number];
  defaultApplianceId?: string;
}

export interface RoomDef {
  id: RoomId;
  slug: string;
  name: string;
  description: string;
  floorColor: string;
  wallColor: string;
  slots: RoomSlot[];
  availableInPhase: 1 | 2 | 3;
}

export interface PlacedAppliance {
  instanceId: string;
  slotId: string;
  roomId: RoomId;
  applianceId: string;
  state: ApplianceState;
  energyClass: EnergyClass;
  hoursPerDay: number;
  daysPerWeek: number;
  period: TariffPeriod;
  ecoMode: boolean;
  /** Si el usuario quiere sobrescribir la potencia nominal manualmente */
  customWatts?: number;
}

export interface TariffConfig {
  mode: TariffMode;
  /** Precio único en tarifa fija (€/kWh) */
  fixedPrice: number;
  /** Precios 2.0TD editables (€/kWh) */
  puntaPrice: number;
  llanoPrice: number;
  vallePrice: number;
  /** 24 precios horarios PVPC del día actual (€/kWh) */
  pvpcHourly: number[];
  /** Fecha YYYY-MM-DD de los datos PVPC cargados */
  pvpcDate: string;
  /** Potencia contratada en kW para avisos ICP */
  contractedPowerKw: number;
  /** Incluir Impuesto Eléctrico (5,1127%) e IVA (21%) en los resultados € */
  includeTaxes: boolean;
}

export interface ApplianceCostResult {
  instanceId: string;
  applianceId: string;
  activeKwhDay: number;
  standbyKwhDay: number;
  totalKwhDay: number;
  costDayEur: number;
  costMonthEur: number;
  costYearEur: number;
  effectiveWatts: number;
  effectivePricePerKwh: number;
  auraLevel: 'low' | 'medium' | 'high' | 'vampire';
}

export interface HouseSavingTip {
  id: string;
  instanceId?: string;
  title: string;
  detail: string;
  monthlySavingEur: number;
  actionType: 'eco' | 'valle' | 'turn_off_standby' | 'replace' | 'upgrade_class';
  targetApplianceId?: string;
}

export interface HouseSummary {
  byInstance: Record<string, ApplianceCostResult>;
  totalKwhDay: number;
  totalKwhMonth: number;
  totalCostDayEur: number;
  totalCostMonthEur: number;
  totalCostYearEur: number;
  standbyCostMonthEur: number;
  peakSimultaneousKw: number;
  icpWarning: boolean;
  efficiencyScore: number; // 0..100
  efficiencyLetter: EnergyClass;
  topTips: HouseSavingTip[];
}

export type AvatarMood =
  | 'idle'
  | 'walk_to'
  | 'point_explain'
  | 'shock_sweat'
  | 'thumbs_up_celebrate'
  | 'solar_look_up';

export interface AvatarReaction {
  id: string;
  priority: number;
  mood: AvatarMood;
  message: string;
  ctaLabel?: string;
  ctaAction?:
    | { type: 'apply_eco'; instanceId: string }
    | { type: 'move_valle'; instanceId: string }
    | { type: 'replace'; instanceId: string; newApplianceId: string }
    | { type: 'open_comparison'; slug: string }
    | { type: 'go_roof' };
}

/** Fase 3: Placas solares y Aerotermia */
export type ClimateZoneCTE = 'A' | 'B' | 'C' | 'D' | 'E';

export interface ProvinceSolarData {
  slug: string;
  name: string;
  community: string;
  lat: number;
  lon: number;
  climateZone: ClimateZoneCTE;
  /** kWh generados al año por cada kWp instalado (orientación sur óptima, pérdidas 14%) */
  annualKwhPerKwp: number;
  /** 12 valores de kWh/kWp por mes (Ene..Dic) */
  monthlyKwhPerKwp: number[];
  /** Multiplicador orientativo típico de bonificación IBI en capitales (editable por usuario) */
  defaultIbiBonusPct: number;
}

export interface SolarInput {
  provinceSlug: string;
  monthlyBillEur: number;
  roofAreaM2: number;
  panelWatts: number;           // ej. 450
  panelCount: number;           // ej. 6..16
  azimuthDeg: number;           // 0 = Sur, -90 = Este, +90 = Oeste
  tiltDeg: number;              // 0..45 (óptimo ~30-35 en España)
  storageMode: 'none' | 'virtual_battery' | 'physical_battery';
  batteryKwh: number;           // si physical_battery
  gridPriceEurPerKwh: number;
  surplusPriceEurPerKwh: number;
  annualIbiEur: number;
  ibiBonusPct: number;
  ibiBonusYears: number;
  irpfDeductionPct: number;     // 0, 20, 40 o 60 (si aplica)
}

export interface SolarResult {
  peakPowerKwp: number;
  annualProductionKwh: number;
  monthlyProductionKwh: number[];
  selfConsumedKwh: number;
  surplusKwh: number;
  annualSavingsEur: number;
  estimatedCostLowEur: number;
  estimatedCostMidEur: number;
  estimatedCostHighEur: number;
  ibiTotalBonusEur: number;
  irpfDeductionEur: number;
  netCostMidEur: number;
  paybackYears: number;
  savings25YearsEur: number;
  co2SavedKgYear: number;
}

export type InsulationLevel = 'antiguo' | 'medio' | 'bueno';
export type EmitterType = 'suelo_radiante' | 'radiadores_baja_temp' | 'fancoils';
export type CurrentHeatingType = 'gas_natural' | 'gasoil' | 'radiadores_electricos';

export interface AerotermiaInput {
  provinceSlug: string;
  areaM2: number;
  insulation: InsulationLevel;
  emitter: EmitterType;
  currentSystem: CurrentHeatingType;
  electricityPriceEurPerKwh: number;
  includeDomesticHotWater: boolean;
  combineWithSolarKwp: number;
}

export interface AerotermiaResult {
  thermalDemandKwhYear: number;
  scop: number;
  electricConsumptionKwhYear: number;
  aerotermiaAnnualCostEur: number;
  currentSystemAnnualCostEur: number;
  annualSavingsEur: number;
  solarOffsetEur: number;
  combinedAnnualSavingsEur: number;
  estimatedCostMidEur: number;
  paybackYears: number;
}
```

---

## 6. Motores de Cálculo y Fórmulas Exactas

### 6.1 Motor 1: `src/lib/energy-engine.ts`

* **Multiplicadores de eficiencia energética (`ENERGY_CLASS_FACTOR`):**
  * `A`: `0.72`
  * `B`: `0.80`
  * `C`: `0.90`
  * `D`: `1.00` (referencia neutra)
  * `E`: `1.12`
  * `F`: `1.25`
  * `G`: `1.40`
* **Factor de impuestos España (`TAX_MULTIPLIER`):**
  * Impuesto Especial sobre la Electricidad (`IEE`): `1.0511269` (`5,1127 %`)
  * IVA estándar: `1.21` (`21 %`)
  * Total cuando `includeTaxes === true`: `1.0511269 * 1.21 ≈ 1.27186`
* **Consumo diario de cada aparato colocado:**
  * `usageFactor = clamp(daysPerWeek / 7, 0, 1)`
  * `baseWatts = customWatts ?? def.watts`
  * `effectiveWatts = baseWatts * ENERGY_CLASS_FACTOR[energyClass] * (ecoMode ? (1 - def.ecoSavingsPct) : 1)`
  * Si `state === 'off'`: `activeKwhDay = 0`, `standbyKwhDay = 0`.
  * Si `state === 'standby'`: `activeKwhDay = 0`, `standbyKwhDay = (def.standbyWatts * 24) / 1000`.
  * Si `state === 'on'`:
    * `dailyOnHours = hoursPerDay * usageFactor`
    * `activeKwhDay = (effectiveWatts * def.dutyCycle * dailyOnHours) / 1000`
    * `standbyHours = Math.max(0, 24 - dailyOnHours)`
    * `standbyKwhDay = (def.standbyWatts * standbyHours) / 1000`
  * `totalKwhDay = activeKwhDay + standbyKwhDay`
* **Precio efectivo del kWh (`effectivePricePerKwh`):**
  * Si `tariff.mode === 'fija'`: `tariff.fixedPrice`.
  * Si `tariff.mode === '20td'`:
    * `punta` → `tariff.puntaPrice`
    * `llano` → `tariff.llanoPrice`
    * `valle` → `tariff.vallePrice`
    * `auto` (reparto medio realista 2.0TD) → `0.25 * puntaPrice + 0.35 * llanoPrice + 0.40 * vallePrice`
  * Si `tariff.mode === 'pvpc'` y `tariff.pvpcHourly.length === 24`:
    * `punta`: media de horas `[10, 11, 12, 13, 18, 19, 20, 21]`
    * `llano`: media de horas `[8, 9, 14, 15, 16, 17, 22, 23]`
    * `valle`: media de horas `[0, 1, 2, 3, 4, 5, 6, 7]`
    * `auto`: media aritmética de las 24 horas.
* **Costes:**
  * `taxMult = tariff.includeTaxes ? 1.0511269 * 1.21 : 1`
  * `costDayEur = totalKwhDay * effectivePricePerKwh * taxMult`
  * `costMonthEur = costDayEur * 30`
  * `costYearEur = costDayEur * 365`
* **Nivel de aura (`auraLevel`):**
  * `< 3 €/mes` → `'low'` | `3–10` → `'medium'` | `10–25` → `'high'` | `>= 25` → `'vampire'`.
* **Potencia simultánea pico (`peakSimultaneousKw`) e ICP:**
  * Sumar `effectiveWatts` de aparatos en estado `'on'` cuya `category` sea de uso activo puntual o continuo importante (para evitar falsos picos irreales, calcular también un perfil realista `simultaneousPeak`: si hay varios aparatos encendidos, se aplica el factor de uso `dutyCycle` en refrigeración y `1.0` en el resto de aparatos encendidos en la misma franja). Si `peakSimultaneousKw > tariff.contractedPowerKw`, activar `icpWarning = true`.
* **Puntuación Energética de la Casa (0..100 → Letra A–G):**
  * Base `100` menos:
    * Penalización por clase energética ponderada por kWh (A=0, B=4, C=9, D=16, E=24, F=33, G=42).
    * Penalización por consumo standby mensual (`min(15, standbyCostMonthEur * 1.2)`).
    * Penalización por uso de aparatos grandes (`>= 1000 W`) en franja `punta` (`min(18, count * 6)`).
    * Bonus de hasta `+10` si existe `solarKwp > 0` (Fase 3).
  * Escala letra: `>= 85` A, `75–84` B, `65–74` C, `50–64` D, `35–49` E, `20–34` F, `< 20` G.
* **Amortización de renovación (`calculateUpgradePayback`):**
  * `monthlySaving = currentMonthlyCost - newMonthlyCost`
  * Si `monthlySaving <= 0`, devolver `null` ("no se amortiza solo por ahorro eléctrico").
  * `months = upgradeCostEur / monthlySaving`, `saving10Years = monthlySaving * 120 - upgradeCostEur`.

### 6.2 Motor 2: `src/lib/solar-engine.ts` (Fase 3)
* `peakPowerKwp = (panelCount * panelWatts) / 1000`
* Factor orientación/inclinación simplificado (validado para España ~40° N):
  * `azimuthPenalty = 1 - Math.min(0.28, (Math.abs(azimuthDeg) / 90) * 0.18)`
  * `tiltOptimal = 33`
  * `tiltPenalty = 1 - Math.min(0.18, (Math.abs(tiltDeg - tiltOptimal) / 35) * 0.12)`
  * `orientationFactor = azimuthPenalty * tiltPenalty`
* `annualProductionKwh = peakPowerKwp * province.annualKwhPerKwp * orientationFactor`
* **Autoconsumo directo estimado:**
  * `storageMode === 'none'` → `0.40` (40 % de la producción se consume al instante).
  * `storageMode === 'virtual_battery'` → `0.40` directo + excedentes valorados en batería virtual (topado a la factura eléctrica anual).
  * `storageMode === 'physical_battery'` → `min(0.80, 0.40 + batteryKwh * 0.045)`.
* **Compensación de excedentes:**
  * `surplusKwh = annualProductionKwh - selfConsumedKwh`
  * `directSavings = selfConsumedKwh * gridPriceEurPerKwh`
  * `surplusSavings = Math.min(surplusKwh * surplusPriceEurPerKwh, maxAnnualBillOffset)`
  * `annualSavingsEur = directSavings + surplusSavings`
* **Inversión orientativa en España (banda):**
  * Coste base por kWp decreciente según tamaño: `≤ 3 kWp: 1.750 €/kWp`, `3–5 kWp: 1.450 €/kWp`, `> 5 kWp: 1.250 €/kWp` + si batería física `+550 €/kWh`.
  * Banda baja `× 0.85`, banda media `× 1.0`, banda alta `× 1.15`.
* **Bonificaciones (editables, por defecto conservadoras):**
  * `ibiTotalBonusEur = annualIbiEur * (ibiBonusPct / 100) * ibiBonusYears`
  * `irpfDeductionEur = estimatedCostMidEur * (irpfDeductionPct / 100)`
  * `netCostMidEur = Math.max(0, estimatedCostMidEur - ibiTotalBonusEur - irpfDeductionEur)`
* **Payback y 25 años:**
  * `paybackYears = netCostMidEur / Math.max(1, annualSavingsEur)`
  * `savings25YearsEur = annualSavingsEur * 25 - netCostMidEur` *(con degradación ligera opcional de paneles `-0.5 %/año`)*.
  * `co2SavedKgYear = annualProductionKwh * 0.25`.

### 6.3 Motor 3: `src/lib/aerotermia-engine.ts` (Fase 3)
* **Demanda térmica base (`kWh_t / m² · año`) por zona climática CTE:**
  * `A`: `32` | `B`: `48` | `C`: `70` | `D`: `95` | `E`: `120`
* **Multiplicador por aislamiento:** `bueno`: `0.70`, `medio`: `1.00`, `antiguo`: `1.38`.
* **ACS (Agua Caliente Sanitaria opcional):** `+2.400 kWh_t/año` base para vivienda estándar (ajustado ligeramente por superficie).
* **SCOP (eficiencia estacional de la bomba de calor):**
  * Base por emisor: `suelo_radiante: 4.3`, `fancoils: 3.7`, `radiadores_baja_temp: 3.2`.
  * Ajuste por zona climática: `A/B: +0.25`, `C: 0`, `D: -0.25`, `E: -0.45`.
* **Costes anuales:**
  * `electricConsumptionKwhYear = thermalDemandKwhYear / scop`
  * `aerotermiaAnnualCostEur = electricConsumptionKwhYear * electricityPriceEurPerKwh`
  * Sistema actual de comparación (eficiencia y precio medio orientativo editable):
    * `gas_natural`: eficiencia `0.90`, `0.095 €/kWh`
    * `gasoil`: eficiencia `0.85`, `0.135 €/kWh`
    * `radiadores_electricos`: eficiencia `1.00`, `electricityPriceEurPerKwh`
* **Sinergia con placas solares:** si `combineWithSolarKwp > 0`, se estima que entre el `25 %` y el `45 %` del consumo de aerotermia (según zona climática) coincide con horas solares o batería, descontando ese porcentaje del recibo eléctrico anual.

### 6.4 Casos de prueba unitarios obligatorios (`tests/*.test.ts`)
1. `energy-engine.test.ts`:
   * Un aparato en estado `'off'` devuelve `0 kWh` y `0 €`.
   * Un aparato en estado `'standby'` cobra solo `standbyWatts * 24 / 1000`.
   * La clase `A` consume exactamente un `28 %` menos que `D` (`0.72 / 1.00`).
   * Activar `includeTaxes: true` multiplica el coste por `1.0511269 * 1.21`.
   * En modo `20td`, mover un termo eléctrico de `punta` a `valle` reduce el coste exactamente según el ratio `vallePrice / puntaPrice`.
   * Cuando los aparatos activos superan `contractedPowerKw`, `icpWarning` pasa a `true`.
2. `avatar-rules.test.ts`:
   * Encender radiador eléctrico en punta dispara `shock_sweat` con CTA para comparar o bajar franja.
   * Activar modo Eco dispara `thumbs_up_celebrate`.
   * Dejar 3+ aparatos en standby alto dispara aviso de consumo fantasma.
3. `solar-engine.test.ts` (Fase 3):
   * Sevilla produce más kWh/año que Bilbao a igualdad de paneles.
   * Cambiar de Sur (`0°`) a Este (`-90°`) reduce la producción anual.
   * Batería física aumenta el autoconsumo directo frente a `'none'`.
4. `aerotermia-engine.test.ts` (Fase 3):
   * Zona `E` con aislamiento `antiguo` demanda bastante más calor que zona `A` con `bueno`.
   * Suelo radiante obtiene mayor SCOP que radiadores de baja temperatura.

---

## 7. Catálogo Inicial del MVP (20 Electrodomésticos) y APIs Gratuitas

### 7.1 Tabla de los 20 electrodomésticos de Fase 1 (Cocina + Salón)

| # | `id` | Nombre | Estancia | `watts` | `dutyCycle` | `standbyW` | `defaultHoursPerDay` | `defaultDaysPerWeek` | `ecoSavingsPct` | Alternativa sugerida |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---|
| 1 | `frigo-combi` | Frigorífico combi | cocina | 180 | 0.35 | 0 | 24 | 7 | 0.08 | — |
| 2 | `horno-elec` | Horno eléctrico | cocina | 2400 | 0.65 | 2 | 0.75 | 4 | 0.15 | `freidora-aire` |
| 3 | `freidora-aire` | Freidora de aire | cocina | 1500 | 0.75 | 1 | 0.5 | 5 | 0.10 | — |
| 4 | `vitro` | Vitrocerámica | cocina | 1800 | 0.65 | 1 | 1.0 | 7 | 0.10 | `induccion` |
| 5 | `induccion` | Placa de inducción | cocina | 2000 | 0.50 | 1 | 0.85 | 7 | 0.10 | — |
| 6 | `microondas` | Microondas | cocina | 1100 | 0.90 | 3 | 0.25 | 7 | 0.05 | — |
| 7 | `lavavajillas` | Lavavajillas | cocina | 1800 | 0.60 | 2 | 1.5 | 5 | 0.32 | — |
| 8 | `campana` | Campana extractora | cocina | 180 | 1.00 | 1 | 1.0 | 7 | 0.25 | — |
| 9 | `cafetera-capsulas` | Cafetera de cápsulas | cocina | 1350 | 0.35 | 2 | 0.2 | 7 | 0.10 | — |
| 10 | `hervidor` | Hervidor eléctrico | cocina | 2200 | 1.00 | 0 | 0.12 | 7 | 0.05 | — |
| 11 | `robot-cocina` | Robot de cocina | cocina | 1000 | 0.60 | 2 | 0.6 | 4 | 0.10 | — |
| 12 | `tv-led-55` | TV LED 55" | salon | 95 | 1.00 | 2 | 4.0 | 7 | 0.18 | — |
| 13 | `tv-oled-65` | TV OLED 65" | salon | 150 | 1.00 | 2 | 4.0 | 7 | 0.20 | `tv-led-55` |
| 14 | `consola` | Videoconsola | salon | 180 | 1.00 | 10 | 2.0 | 5 | 0.15 | — |
| 15 | `router-deco` | Router + decodificador | salon | 22 | 1.00 | 12 | 24 | 7 | 0.10 | — |
| 16 | `ac-split` | Aire acondicionado Split | salon | 1200 | 0.55 | 3 | 4.0 | 7 | 0.22 | — |
| 17 | `radiador-elec` | Radiador eléctrico | salon | 2000 | 0.70 | 0 | 5.0 | 7 | 0.12 | `ac-split` |
| 18 | `radiador-aceite` | Radiador de aceite | salon | 1500 | 0.65 | 0 | 5.0 | 7 | 0.12 | `ac-split` |
| 19 | `ventilador-techo` | Ventilador de techo | salon | 45 | 1.00 | 0 | 6.0 | 7 | 0.20 | — |
| 20 | `lampara-halogena` | Lámpara pie (halógena) | salon | 120 | 1.00 | 0 | 4.0 | 7 | 0.85 | *(Eco = LED)* |

*(En Fase 2 se añaden 30–40 más en Baño, Despacho y Lavadero/Garaje).*

### 7.2 Integración de APIs oficiales gratuitas

#### A) PVPC diario España — Red Eléctrica (`apidatos.ree.es`)
* **Endpoint público sin API key:**
  `https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real?start_date=YYYY-MM-DDT00:00&end_date=YYYY-MM-DDT23:59&time_trunc=hour`
* **Estrategia de coste 0 y alta velocidad:**
  * `scripts/fetch-pvpc.mjs` consulta la API, extrae las 24 horas del indicador PVPC (`included` → título `PVPC`), convierte de `€/MWh` a `€/kWh` (dividiendo entre `1000`) y escribe `src/data/pvpc-fallback.json` (y opcionalmente `public/data/pvpc-latest.json`).
  * Si la respuesta falla o cambia de estructura, conserva el último JSON válido sin romper el build.
  * `.github/workflows/update-pvpc.yml` ejecuta el script 1 vez al día (08:30 CET), hace commit si cambia el precio y actualiza la rama `main` para que Vercel redespliegue automáticamente con los precios del día.

#### B) Radiación solar 52 provincias — PVGIS v5.3 (Comisión Europea)
* **Endpoint público sin API key (solo uso offline en script):**
  `https://re.jrc.ec.europa.eu/api/v5_3/PVcalc?lat={LAT}&lon={LON}&peakpower=1&loss=14&angle=30&aspect=0&outputformat=json`
* `scripts/build-provinces-pvgis.mjs` recorre las 52 capitales de provincia españolas (respetando un pequeño `sleep` de 300 ms entre llamadas), extrae `outputs.totals.fixed.E_y` (`annualKwhPerKwp`) y `outputs.monthly.fixed[].E_m` (12 meses), añade su zona climática CTE (`A`..`E`) y genera `src/data/provinces.ts`.
* **En producción NO se llama a PVGIS**: la web lee `src/data/provinces.ts` instantáneamente en 0 ms.

---

## 8. SEO Programático, UX/UI y Políticas de AdSense

### 8.1 Mapa de rutas Astro
* `/` — Simulador completo (abre en Cocina o selector de estancia) + precio luz hoy + accesos rápidos + FAQs.
* `/estancias/[room]` — Landings de estancia (`/estancias/cocina`, `/estancias/salon` en Fase 1; +4 en Fases 2–3).
* `/electrodomesticos/[slug]` — 20 landings en Fase 1 → 50–60 en Fase 2. Al cargar, el simulador **selecciona automáticamente ese aparato** y el avatar camina a explicarlo.
* `/comparativas/[slug]` (Fase 2) — ej. `/comparativas/freidora-de-aire-vs-horno`, `/comparativas/radiador-electrico-vs-bomba-de-calor`, `/comparativas/induccion-vs-vitroceramica`.
* `/placas-solares/[provincia]` y `/aerotermia/[provincia]` (Fase 3) — 52 + 52 = 104 landings con la provincia precargada.
* `/guias/[slug]` — 4 guías base en Fase 1 (cómo entender tarifa 2.0TD, qué es el standby/consumo fantasma, cómo elegir potencia contratada, trucos para bajar la factura).
* **Páginas legales y E-E-A-T (Fase 1, obligatorias para AdSense):** `/aviso-legal`, `/privacidad`, `/cookies`, `/contacto`, `/sobre-nosotros`.

### 8.2 Plantilla obligatoria de cada landing SEO
1. `<h1>` claro con intención de búsqueda (ej. *"¿Cuánto consume un aire acondicionado al mes? Calculadora 3D"*).
2. Visor interactivo preconfigurado (`SimulatorApp`) con resultados inmediatos (`€/día`, `€/mes`, `€/año`).
3. Tabla HTML estática pre-renderizada (con ejemplos realistas para `1 h`, `3 h`, `6 h` y clases `A`, `D`, `G`) — legible por Google sin JS.
4. Bloque transparente *"Cómo hacemos este cálculo"* mostrando la fórmula y supuestos.
5. Sección de **FAQs** (3–5 preguntas reales) con Schema JSON-LD (`FAQPage` + `WebApplication`).
6. Enlaces internos a la estancia correspondiente, comparativas y 3–4 aparatos relacionados.

### 8.3 Wireframes y colocación segura de AdSense

```text
ESCRITORIO (1280px+)
+-----------------------------------------------------------------------+
| HEADER: Logo | Luz HOY (PVPC) | Estancias | Comparativas | Solar | ? |
+---------------------------------------------+-------------------------+
|                                             | RESULTADOS EN VIVO      |
|   DIORAMA 3D ESTILO LOS SIMS (min-h:480px)  | • €/día  €/mes  €/año   |
|   [Botón 2D/3D] [Aura Térmica]              | • Letra Casa: [ B ]     |
|   Avatar 3D + Bocadillo flotante            | • Pico kW / Aviso ICP   |
|                                             | • Top 3 cambios ahorro  |
+---------------------------------------------+-------------------------+
| BARRA CATÁLOGO (Añadir / Cambiar / Franja: Valle · Llano · Punta)     |
+-----------------------------------------------------------------------+
|     [ AdSlot horizontal (min-h: 90px) — margen >= 24px del canvas ]   |
+-----------------------------------------------------------------------+
| CONTROLES APARATO / GRÁFICO PVPC 24H / TABLA ESTÁTICA + FÓRMULAS      |
+----------------------------------------------------+------------------+
|            Guía útil y FAQs (SEO)                  | [ AdSlot side ]  |
+----------------------------------------------------+------------------+
```

* **Reglas de `AdSlot.tsx`:**
  * Solo renderiza scripts reales si `import.meta.env.PUBLIC_ADSENSE_ENABLED === 'true'`.
  * En desarrollo muestra un espacio limpio opcional o nada (`min-h-[90px]`/`min-h-[250px]` para garantizar `CLS = 0`).
  * Separación mínima de **`24 px`** respecto a cualquier botón, slider o canvas 3D (previene clics accidentales).
* **Presupuesto Core Web Vitals:** `LCP < 1,5 s`, `CLS < 0,05`, `INP < 200 ms`, hidratación diferida del canvas 3D, sin fuentes web pesadas (usar `system-ui` o 1 fuente ligera con `font-display: swap`).

---

## 9. Plan de Ejecución por Fases y Definition of Done (DoD)

### Fase 1 — MVP Funcional (Ejecutar primero)
0. **Repositorio GitHub y despliegue en Vercel:** inicializar Git (`git init -b main`), crear el repositorio `hogar-energetico-3d` en GitHub y vincular el proyecto con Vercel (`vercel link` o importación del repo en Vercel) para despliegue automático en cada `push` a `main`. Si `gh` o `vercel` no tienen sesión iniciada, pedir al usuario que complete la autenticación y continuar.
1. **Scaffolding y config:** crear proyecto Astro 5 + React 19 + Tailwind v4 + R3F + Zustand + Vitest según la sección 3.2; configurar `src/config/site.ts`, `vitest.config.ts`, `public/robots.txt` y `public/ads.txt`.
2. **Tipos, motores y tests:** escribir `src/lib/types.ts`, `src/lib/format.ts`, `src/lib/energy-engine.ts`, `src/lib/avatar-rules.ts` y pasar al 100 % `tests/energy-engine.test.ts` y `tests/avatar-rules.test.ts`.
3. **Datos MVP:** crear `src/data/appliances.ts` (los 20 aparatos de la sección 7.1), `src/data/rooms.ts` (Cocina y Salón con slots), `src/data/pvpc-fallback.json` (24 horas realistas 2.0TD), `src/data/faqs.ts` y `scripts/fetch-pvpc.mjs` + workflow `.github/workflows/update-pvpc.yml`.
4. **Store Zustand:** implementar `src/store/houseStore.ts` con carga de presets por estancia o aparato inicial.
5. **Escena 3D y fallback 2D:** crear `RoomDiorama.tsx`, `ApplianceMesh.tsx` (las 20 geometrías estilizadas *low-poly* reconocibles + animaciones de encendido + LED standby + aura térmica), `Avatar3D.tsx` (articulado con los 6 estados de animación y movimiento a slots), `HouseScene.tsx` (iluminación 2.0TD + `OrbitControls` + `ErrorBoundary`) y `Fallback2DSvg.tsx`.
6. **UI de producto:** `SimulatorApp.tsx`, `ResultsPanel.tsx`, `ApplianceDrawer.tsx`, `CatalogBar.tsx`, `TariffBar.tsx`, `AvatarBubble.tsx`, `HourlyChart.tsx`, `AdSlot.tsx`.
7. **Páginas SEO y legales:** `BaseLayout.astro`, `index.astro`, `/estancias/cocina`, `/estancias/salon`, 20 páginas `/electrodomesticos/[slug]`, 4 guías `/guias/[slug]` y las 5 páginas legales (`/aviso-legal`, `/privacidad`, `/cookies`, `/contacto`, `/sobre-nosotros`).
8. **Verificación DoD Fase 1:**
   * `npm run test` → 100 % tests en verde.
   * `npm run build` → compilación estática limpia en `dist/` con ~30 páginas HTML y `sitemap-index.xml`.
   * QA visual en navegador (escritorio 1280×720 y móvil 390×844): comprobar Cocina y Salón en 3D, añadir/quitar aparatos, ver caminar/reaccionar al avatar, activar aura térmica, cambiar franja Valle/Llano/Punta, probar el botón de modo 2D ligero y comprobar cero errores en consola.
   * Hacer commit y `push` a `main` en GitHub y verificar que el despliegue automático en Vercel finaliza correctamente y la URL pública carga sin errores.

### Fase 2 — Casa Completa, Comparadores y Compartir
1. Añadir estancias **Baño**, **Dormitorio/Despacho** y **Lavadero/Garaje** (con Wallbox EV) y ampliar el catálogo a **50–60 electrodomésticos**.
2. Implementar `src/data/comparisons.ts`, `ComparisonPanel.tsx` (duelo lado a lado + amortización en meses) y páginas `/comparativas/[slug]`.
3. Implementar `src/lib/share-url.ts` para compartir la casa configurada por enlace (sin login/DB).
4. Verificación: tests nuevos + build limpio (`100+` páginas) + QA visual de las nuevas estancias y comparadores.

### Fase 3 — Vista Exterior / Tejado 3D: Placas Solares + Aerotermia (52 provincias)
1. Ejecutar `scripts/build-provinces-pvgis.mjs` para generar `src/data/provinces.ts` con datos reales PVGIS v5.3 y zonas CTE para las 52 provincias.
2. Implementar `src/lib/solar-engine.ts` y `src/lib/aerotermia-engine.ts` con sus tests unitarios (`tests/solar-engine.test.ts`, `tests/aerotermia-engine.test.ts`).
3. Crear `RoofSolarScene.tsx` (casa exterior *low-poly*, tejado regulable, sol animado recorriendo el arco real, paneles dinámicos, batería, unidad de aerotermia y partículas de flujo energético).
4. Crear `SolarPanel.tsx`, botón de informe imprimible (CSS `@media print` limpio) y generar las **104 landings provinciales** (`/placas-solares/[provincia]` y `/aerotermia/[provincia]`).
5. Verificación: tests + build limpio (`220+` páginas) + QA visual del tejado 3D y revisión de cálculos en 3 provincias contrastadas (ej. Sevilla, Madrid, Bilbao).

---

## 10. Guía de Despliegue y Checklist Pre-AdSense

### Despliegue automático con GitHub + Vercel
* **Repositorio:** `hogar-energetico-3d` en GitHub (rama principal `main` vinculada a Vercel).
* **Framework Preset en Vercel:** `Astro`
* **Comando de build:** `npm run build`
* **Directorio de salida:** `dist`
* **Variables de entorno en Vercel:**
  * `PUBLIC_SITE_URL=https://tudominio.es`
  * `PUBLIC_ADSENSE_ENABLED=false` (activar a `true` solo tras la aprobación de AdSense)
  * `PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX`

### Checklist antes de enviar el dominio a Google AdSense
- [ ] Dominio propio de primer nivel activo con HTTPS (SSL).
- [ ] Al menos 25–30 páginas útiles indexables en `sitemap-index.xml` (sin páginas vacías ni enlaces rotos).
- [ ] Páginas legales publicadas con datos reales del titular: *Aviso legal*, *Política de privacidad*, *Política de cookies*, *Contacto* y *Sobre nosotros*.
- [ ] Banner de consentimiento RGPD/CMP (puedes activar el CMP gratuito de IAB TCF dentro de AdSense en *Privacidad y mensajes*).
- [ ] Archivo `public/ads.txt` actualizado con tu ID de editor real.
- [ ] Google Search Console verificado y `sitemap-index.xml` enviado.
- [ ] Comprobación de que ningún anuncio tapa ni se pega al visor 3D o a controles interactivos.
- [ ] Nunca hacer clic en los propios anuncios ni pedir tráfico artificial.
