# 🎨 PROMPT COMPLETO: Diseño Visual del Validador de Emails GCBA

## 📋 RESUMEN EJECUTIVO
Crear una aplicación web institucional de validación de emails siguiendo estrictamente el manual de marca del Gobierno de la Ciudad de Buenos Aires (GCBA), con diseño profesional, accesible y moderno.

---

## 🎨 PALETA DE COLORES OFICIAL GCBA

### Colores Principales:
```css
--gcba-yellow: #FFCC00    /* Amarillo institucional - CTAs y acentos */
--gcba-cyan: #8DE2D6      /* Cyan/Turquesa - Secundario y highlights */
--gcba-blue: #153244      /* Azul oscuro - Textos principales y header/footer */
--gcba-gray: #3C3C3B      /* Gris oscuro - Textos secundarios */
--gcba-offwhite: #FCFCFC  /* Blanco roto - Fondo principal */
```

### Aplicación de Colores:
- **Fondo de página**: `#FCFCFC` (off-white)
- **Textos principales**: `#153244` (azul oscuro)
- **Textos secundarios**: `#3C3C3B` (gris)
- **Botones primarios**: Fondo `#FFCC00` (amarillo) con texto `#153244` (azul)
- **Botones outline**: Borde `#153244` (azul), hover con fondo azul y texto blanco
- **Acentos/highlights**: `#8DE2D6` (cyan)
- **Header/Footer**: Fondo `#153244` (azul) con texto blanco
- **Cards**: Fondo blanco `#FFFFFF` con bordes sutiles

---

## 📝 TIPOGRAFÍA

### Fuente:
- **Family**: Archivo (Google Font)
- **Weights**: 400 (Regular), 500 (Medium), 700 (Bold)
- **Variable**: `--font-archivo`
- **Display**: swap
- **Subsets**: latin

### Jerarquía tipográfica:
```css
H1 (Títulos principales): text-4xl font-bold text-gcba-blue (36px bold azul)
H2 (Subtítulos): text-2xl font-bold text-gcba-blue (24px bold azul)
H3 (Card titles): text-lg font-medium text-gcba-blue (18px medium azul)
Párrafos principales: text-lg text-gcba-gray (18px gris)
Párrafos secundarios: text-sm text-gcba-gray (14px gris)
Texto pequeño/hints: text-xs text-muted-foreground (12px gris claro)
Emails (monospace): text-sm font-mono (14px monospace)
```

---

## 🏗️ ESTRUCTURA Y LAYOUT

### Layout Principal:
```
┌─────────────────────────────────────────┐
│          HEADER (h-24)                   │ ← Fondo off-white, borde inferior
├─────────────────────────────────────────┤
│                                          │
│          MAIN CONTENT                    │ ← Container mx-auto, max-w-6xl
│          (space-y-8)                     │
│                                          │
├─────────────────────────────────────────┤
│          FOOTER (py-8)                   │ ← Fondo azul oscuro
└─────────────────────────────────────────┘
```

### Container:
- `container mx-auto` (contenedor centrado)
- `max-w-6xl` (ancho máximo 1152px)
- `px-4 py-8` (padding horizontal 16px, vertical 32px)
- `space-y-8` (espacio vertical entre secciones de 32px)

---



## 📱 HEADER

### Estructura:
```
┌──────────────────────────────────────────────────────────┐
│  [Logo 80x80] | Validador de Emails          Nav Links  │
│               | GO Observatorio y Datos                  │
└──────────────────────────────────────────────────────────┘
```

### Especificaciones:
- **Altura**: `h-24` (96px)
- **Fondo**: `bg-gcba-offwhite` con `border-b` (borde inferior)
- **Container**: `container mx-auto flex items-center justify-between px-4`
- **Logo**: 80x80px, `object-contain`, imagen desde `/logo.jfif`
- **Título header**: `text-xl font-bold text-gcba-blue`
- **Subtítulo**: `text-sm text-gcba-gray`
- **Links navegación**: 
  - Color: `text-gcba-blue`
  - Hover: `hover:underline`
  - Focus: `focus-visible:ring-2 focus-visible:ring-gcba-blue`
  - Tamaño: `text-sm font-medium`

---

## 🎯 SECCIÓN HERO (Título Principal)

### Estructura:
```
┌─────────────────────────────────────────┐
│         Validador de Emails              │ ← H1 centrado
│                                          │
│  Cargá tu lista de correos electrónicos │ ← Descripción
│  y obtené un análisis detallado de su   │
│  validez según los parámetros de Doppler│
│                                          │
│  Desarrollado por GO Observatorio y Datos│ ← Cyan pequeño
└─────────────────────────────────────────┘
```

### Especificaciones:
- **Alineación**: `text-center`
- **H1**: `text-4xl font-bold text-gcba-blue`
- **Descripción**: `mt-2 text-lg text-gcba-gray`
- **Firma**: `mt-1 text-sm text-gcba-cyan`

---

## 📤 COMPONENTE DE CARGA DE ARCHIVOS

### Estructura Visual:
```
┌───────────────────────────────────────┐
│                                        │
│         ○ [Ícono Upload]               │ ← Círculo cyan/20 con ícono azul
│                                        │
│    Arrastrá y soltá tu archivo        │ ← Texto azul bold lg
│    o hacé clic para seleccionarlo     │ ← Texto gris sm
│  Archivos aceptados: .xlsx, .csv      │ ← Texto xs gris claro
│         (máximo 10MB)                  │
│                                        │
│      [Botón Seleccionar archivo]      │ ← Botón amarillo lg
│                                        │
└───────────────────────────────────────┘
```

### Especificaciones:
- **Card**: Fondo blanco, padding `p-8`
- **Estado drag activo**: `border-gcba-blue bg-gcba-cyan/10`
- **Ícono círculo**: `rounded-full bg-gcba-cyan/20 p-6`
- **Ícono Upload**: `h-12 w-12 text-gcba-blue`
- **Spacing**: `gap-4` entre elementos
- **Input file**: `hidden`
- **Botón**: `variant="default" size="lg"` (amarillo, grande)

---

## ⚙️ PANEL DE PARÁMETROS

### Estructura:
```
┌───────────────────────────────────────┐
│ ⚙ Parámetros de validación            │ ← Card header con ícono
│ Configurá las reglas de validación... │
├───────────────────────────────────────┤
│                                        │
│ Permitir correos de rol        [○]    │ ← Switch desactivado
│ Incluir emails como info@...          │
│                                        │
│ Solo Latinoamérica             [○]    │ ← Switch desactivado
│ Filtrar emails fuera de LATAM...      │
│                                        │
└───────────────────────────────────────┘
```

### Especificaciones:
- **Ícono**: Settings `h-5 w-5 text-gcba-blue`
- **Título**: `text-lg font-medium`
- **Descripción**: `text-sm text-muted-foreground`
- **Switches**: Componente Radix UI Switch
- **Labels**: 
  - Principal: `font-medium`
  - Descripción: `text-xs font-normal text-muted-foreground`
- **Layout**: `space-y-4` entre opciones
- **Cada opción**: `flex items-center justify-between space-x-2`

---

## 📊 RESUMEN DE RESULTADOS

### Estructura Visual:
```
┌────────────────────────────────────────────┐
│  ✓ 33,907 Emails Válidos                   │ ← Card verde
│    Listos para usar                        │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│  ✗ 15,234 Emails Inválidos                 │ ← Card roja
│    Requieren corrección                    │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│  📧 49,141 Emails Procesados               │ ← Card azul
│    1,245 Duplicados Removidos              │
└────────────────────────────────────────────┘
```

### Especificaciones Cards Resumen:
- **Grid**: `grid gap-6 md:grid-cols-3`
- **Card verde (válidos)**:
  - Borde: `border-green-500 bg-green-50/50`
  - Ícono: `CheckCircle2 text-green-500 h-8 w-8`
  - Número: `text-3xl font-bold text-green-700`
  - Label: `text-sm text-green-600`
- **Card roja (inválidos)**:
  - Borde: `border-red-500 bg-red-50/50`
  - Ícono: `XCircle text-red-500 h-8 w-8`
  - Número: `text-3xl font-bold text-red-700`
  - Label: `text-sm text-red-600`
- **Card azul (procesados)**:
  - Borde: `border-gcba-blue bg-gcba-cyan/10`
  - Ícono: `FileText text-gcba-blue h-8 w-8`
  - Número: `text-3xl font-bold text-gcba-blue`
  - Label: `text-sm text-gcba-gray`

---

## 🗂️ TABS DE RESULTADOS

### Estructura Visual:
```
┌─────────────────────────────────────────────┐
│  [Válidos (33,907)] [Inválidos (15,234)]   │ ← Tabs navegación
├─────────────────────────────────────────────┤
│                                             │
│  [Buscador]                  [Botones]     │
│  ┌─────────────────────┐    CSV XLSX...   │
│  │ 🔍 Buscar email...  │                   │
│  └─────────────────────┘                   │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │ # │ Email             │ Motivo        │ │ ← Tabla
│  ├───┼───────────────────┼───────────────┤ │
│  │ 1 │ test@email.com    │ Solo números  │ │
│  │ 2 │ info@empresa.com  │ Correo de rol │ │
│  └───────────────────────────────────────┘ │
│                                             │
│  [Anterior] Página 1 de 20 [Siguiente]    │ ← Paginación
│                                             │
└─────────────────────────────────────────────┘
```

### Especificaciones Tabs:
- **TabsList**: `grid grid-cols-2 w-full`
- **TabsTrigger**: 
  - Default: `text-gcba-gray`
  - Active: `bg-white text-gcba-blue`
  - Contador en el trigger: `(33,907)`

### Especificaciones Buscador:
- **Input con ícono**: 
  - Ícono Search: `absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4`
  - Input: `pl-10` para dejar espacio al ícono
  - Placeholder: `"Buscar email..."`

### Especificaciones Botones de Exportación:
```
[Copiar] [CSV] [XLSX] [CSV Original] [XLSX Original] [CSV Dividido (20k)] [XLSX Dividido (20k)]
```

- **Botones normales**: `variant="outline" size="sm"`
- **Botones divididos**: `variant="default" size="sm"` (amarillo, aparecen solo si >20,000)
- **Layout**: `flex flex-wrap gap-2`
- **Íconos**: Copy, Download (lucide-react) `h-4 w-4 mr-2`

### Especificaciones Tabla:
- **Container**: `rounded-lg border`
- **Tabla**: `w-full` con `overflow-x-auto`
- **Header**: `bg-muted/50` (gris muy claro)
- **Celdas header**: `px-4 py-3 text-left text-sm font-medium`
- **Filas**: Hover `hover:bg-muted/50`
- **Celdas**: `px-4 py-3 text-sm`
- **Emails**: `font-mono` (monospace)
- **Columna #**: `text-muted-foreground` (gris claro)
- **Paginación**: 100 items por página

### Especificaciones Badges (motivos):
```css
Badge warning: bg-yellow-100 text-yellow-800 border-yellow-200
Texto: text-xs, padding interno en badge
```

### Especificaciones Paginación:
- **Container**: `flex items-center justify-between`
- **Botones**: `variant="outline" size="sm"`
- **Estado disabled**: `disabled={currentPage === 1}` (para "Anterior")
- **Texto contador**: `text-sm text-muted-foreground`
- **Layout**: "Anterior" | "Página X de Y" | "Siguiente"

---

## 🎴 CARDS Y COMPONENTES

### Card Estándar:
```css
Fondo: bg-white
Borde: border (1px gris claro)
Bordes redondeados: rounded-lg
Sombra: Sutil, default de shadcn/ui
```

### CardHeader:
```css
Padding: px-6 pt-6 pb-3
Título: text-lg font-medium
Descripción: text-sm text-muted-foreground
```

### CardContent:
```css
Padding: p-6
Spacing interno: space-y-4 (para elementos)
```

---

## 🎨 COMPONENTES INTERACTIVOS

### Botones (Variantes):

#### Default (Amarillo - CTA Principal):
```css
bg-gcba-yellow
text-gcba-blue
hover:bg-gcba-yellow/90
hover:shadow-md
rounded-lg
h-10 px-6 py-2 (default)
h-12 px-8 (lg)
h-9 px-3 (sm)
```

#### Outline (Azul - Secundario):
```css
border border-gcba-blue
text-gcba-blue
hover:bg-gcba-blue
hover:text-white
rounded-lg
```

#### Secondary (Cyan):
```css
bg-gcba-cyan
text-gcba-blue
hover:bg-gcba-cyan/80
```

### Switch (Toggle):
- Componente: Radix UI Switch
- Color activo: Azul GCBA
- Color inactivo: Gris
- Tamaño: Default de Radix

### Input:
```css
Altura: h-10
Padding: px-3 py-2
Borde: border border-input rounded-md
Focus: focus-visible:ring-2 focus-visible:ring-ring
Placeholder: placeholder:text-muted-foreground
```

---

## 🦶 FOOTER

### Estructura:
```
┌─────────────────────────────────────────────────────────┐
│  [Logo Fondo] | Gobierno de la Ciudad...    [Links]    │
│               | Herramienta de validación...            │
├─────────────────────────────────────────────────────────┤
│  © 2025 Gobierno de la Ciudad de Buenos Aires          │
└─────────────────────────────────────────────────────────┘
```

### Especificaciones:
- **Fondo**: `bg-gcba-blue` (azul oscuro)
- **Texto**: `text-white`
- **Padding**: `py-8`
- **Borde superior**: `mt-12 border-t`
- **Logo**: 120x120px, `/fondo.png`
- **Layout**: `flex-col md:flex-row` (responsive)
- **Spacing**: `gap-6` entre elementos
- **Links**: 
  - Color: `text-gcba-cyan`
  - Hover: `hover:text-gcba-yellow`
  - Focus: `focus-visible:ring-2 focus-visible:ring-gcba-yellow focus-visible:ring-offset-gcba-blue`
- **Copyright**:
  - Borde superior: `border-t border-gcba-cyan/20`
  - Texto: `text-xs text-gcba-cyan/80`
  - Padding: `mt-6 pt-6`
  - Centrado: `text-center`

---

## 🎭 ESTADOS Y ANIMACIONES

### Loading (Spinner):
```tsx
<Loader2 className="h-8 w-8 animate-spin text-gcba-cyan" />
```
- Ícono: Loader2 de lucide-react
- Animación: `animate-spin` (rotación infinita)
- Color: cyan GCBA

### Estados de Cards de Resultados:
- **Sin resultados**: Card con mensaje centrado `"No hay datos"`
- **Con error**: Card con borde rojo, ícono XCircle rojo, fondo rojo claro
- **Loading**: Card con Loader2 animado centrado

### Drag & Drop en FileUpload:
- **Normal**: Borde default
- **Drag activo**: `border-gcba-blue bg-gcba-cyan/10`
- **Transición**: `transition-all` en todos los estados

### Hover States:
- **Filas de tabla**: `hover:bg-muted/50`
- **Botones**: `hover:shadow-md` (amarillos), `hover:bg-gcba-blue hover:text-white` (outline)
- **Links**: `hover:underline` o cambio de color

---

## 📐 ESPACIADO Y MÁRGENES

### Espaciado entre secciones:
- **Sección a sección**: `space-y-8` (32px)
- **Dentro de cards**: `space-y-4` (16px)
- **Entre grupos de botones**: `gap-2` (8px)
- **Entre labels y inputs**: `space-y-2` (8px)

### Padding:
- **Container principal**: `px-4 py-8`
- **Cards**: `p-6` (CardContent) o `p-8` (FileUpload)
- **Tabla celdas**: `px-4 py-3`
- **Botones**: `px-6 py-2` (default), `px-8` (lg), `px-3` (sm)

### Bordes redondeados:
- **Cards**: `rounded-lg` (12px)
- **Botones**: `rounded-lg` (12px)
- **Inputs**: `rounded-md` (6px)
- **Badges**: `rounded-full` (completamente redondeado)
- **Círculos de íconos**: `rounded-full`

---

## 🎨 COMPONENTES UI (shadcn/ui)

### Componentes utilizados:
1. **Button** - Variantes: default, outline, secondary, ghost, link
2. **Card** - Con CardHeader, CardTitle, CardDescription, CardContent
3. **Input** - Text, file, password
4. **Label** - Para formularios
5. **Switch** - Toggle de Radix UI
6. **Tabs** - TabsList, TabsTrigger, TabsContent
7. **Badge** - Para etiquetas de estado

### Configuración shadcn:
- **Border radius**: `0.75rem` (12px)
- **Ring width**: `2px`
- **Ring offset**: `2px`
- **Focus visible**: Siempre con ring azul GCBA

---

## 🖼️ RECURSOS GRÁFICOS

### Imágenes requeridas:
1. **Logo header**: `/logo.jfif` (80x80px)
2. **Logo footer**: `/fondo.png` (120x120px)

### Íconos (lucide-react):
- **Upload**: Carga de archivos (h-12 w-12)
- **Settings**: Parámetros (h-5 w-5)
- **CheckCircle2**: Válidos (h-8 w-8)
- **XCircle**: Inválidos (h-8 w-8)
- **FileText**: Procesados (h-8 w-8)
- **Download**: Exportar (h-4 w-4)
- **Copy**: Copiar (h-4 w-4)
- **Search**: Buscar (h-4 w-4)
- **Loader2**: Loading (h-8 w-8)
- **Lock**: Login (h-8 w-8)

---

## 📱 RESPONSIVE DESIGN

### Breakpoints:
```css
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1400px (container max)
```

### Adaptaciones mobile:

#### Grid de resultados:
- **Mobile**: `grid-cols-1` (columna única)
- **Tablet**: `md:grid-cols-3` (3 columnas)

#### Header:
- **Mobile**: Logo + título apilados
- **Desktop**: Logo + título horizontal con nav a la derecha

#### Footer:
- **Mobile**: `flex-col` (columna única)
- **Desktop**: `md:flex-row` (fila horizontal)

#### Botones de exportación:
- **Siempre**: `flex-wrap gap-2` (se envuelven automáticamente)

#### Tabla:
- **Siempre**: `overflow-x-auto` (scroll horizontal si necesario)

---

## 🎯 GRID Y LAYOUT

### Layout principal del validador:
```
┌─────────────────────────────────────────┐
│  [FileUpload Card - 2/3]  [Params - 1/3]│ ← lg:grid-cols-3
└─────────────────────────────────────────┘
```

- **Grid**: `grid gap-6 lg:grid-cols-3`
- **FileUpload**: `lg:col-span-2` (ocupa 2/3)
- **Params**: `lg:col-span-1` (ocupa 1/3)

### Layout de resultados:
```
Resumen (3 cards en grid)
    ↓
Tabs (Válidos | Inválidos)
    ↓
Tabla con paginación
    ↓
Botón "Validar otra lista"
```

---

## 🔤 TEXTOS Y MENSAJES

### Mensajes de error:
```
"No se recibió ningún archivo"
"El archivo no contiene datos"
"No se encontró ninguna columna de emails..."
"Error procesando el archivo: [detalle]"
```

### Labels de parámetros:
```
"Permitir correos de rol"
"Incluir emails como info@, ventas@, contacto@ (Doppler recomienda evitarlos)"

"Solo Latinoamérica"
"Filtrar emails fuera de Latinoamérica (.ar, .mx, .co, .cl, etc.)"
```

### Botones:
```
"Seleccionar archivo"
"Procesar lista"
"Validar otra lista"
"Copiar"
"CSV" / "XLSX"
"CSV Original" / "XLSX Original"
"CSV Dividido (20k)" / "XLSX Dividido (20k)"
```

### Tabla headers:
```
"#" | "Email" | "Motivo" (solo en inválidos)
```

---

## ⚡ FUNCIONALIDADES Y COMPORTAMIENTO

### Drag & Drop:
- **onDragEnter**: Cambiar borde a azul y fondo a cyan/10
- **onDragLeave**: Volver a estado normal
- **onDrop**: Validar archivo y procesar

### Validación de archivos:
- **Formatos aceptados**: .xlsx, .xls, .csv
- **Tamaño máximo**: 10MB (mostrar alert si excede)
- **Mensaje de error**: Alert del navegador

### Estados de botón "Procesar":
- **Disabled**: Si no hay archivo seleccionado
- **Loading**: Mostrar Loader2 animado con texto "Procesando..."
- **Normal**: Texto "Procesar lista"

### Paginación:
- **Items per page**: 100
- **Navegación**: Anterior/Siguiente disabled según página actual
- **Contador**: "Mostrando X a Y de Z resultados"

### Exportación dividida:
- **Visible solo si**: >20,000 emails
- **Chunk size**: 20,000 filas por archivo
- **Nombres**: `emails_validos_parte_1_de_3.xlsx`
- **Pausa entre descargas**: 500ms
- **Alert al final**: "Se descargaron X archivos con éxito"

---

## 🎨 DETALLES VISUALES ADICIONALES

### Sombras:
- **Cards**: Sombra sutil default de shadcn/ui
- **Botones hover**: `hover:shadow-md`
- **Sin sombras fuertes**: Diseño limpio y plano

### Bordes:
- **Grosor default**: 1px
- **Color**: `hsl(var(--border))` (gris claro)
- **Cards**: Borde completo
- **Inputs**: Borde completo
- **Divisores de tabla**: `divide-y`

### Transiciones:
- **Botones**: `transition-all`
- **Cards drag**: Cambio suave de borde y fondo
- **Hover states**: Transición suave de colores

### Focus states:
```css
focus-visible:outline-none
focus-visible:ring-2
focus-visible:ring-ring (azul GCBA)
focus-visible:ring-offset-2
```

### Accesibilidad:
- **Contraste mínimo**: AA (4.5:1 para textos)
- **Focus visible**: Siempre presente con ring azul
- **ARIA labels**: En inputs y botones
- **Keyboard navigation**: Todos los elementos interactivos

---

## 📊 DATOS DE EXPORTACIÓN

### Estructura CSV/XLSX Simple:
```
email | estado | fecha_validacion
------|--------|------------------
juan@email.com | Válido | 16/10/2025
```

### Estructura CSV/XLSX Original:
```
[Columnas originales del Excel] | estado_validacion | motivo_invalidez | fecha_validacion
```

### Estructura para inválidos:
```
email | motivo | estado | fecha_validacion
------|--------|--------|------------------
test@email.com | Sólo números antes de @ (Doppler) | Inválido | 16/10/2025
```

---

## 🔧 TECNOLOGÍAS Y DEPENDENCIAS

### Stack principal:
- **Framework**: Next.js 14 (App Router)
- **React**: 18.3
- **TypeScript**: 5.4
- **Styling**: Tailwind CSS 3.4
- **UI Components**: shadcn/ui (Radix UI)
- **Icons**: lucide-react
- **Excel/CSV**: xlsx 0.18.5
- **Fonts**: Google Fonts (Archivo)

### Componentes shadcn/ui:
```bash
button, card, input, label, switch, tabs, badge
```

### Configuración Tailwind:
- **Plugin**: tailwindcss-animate
- **Content**: app/**, components/**, pages/**
- **Dark mode**: class-based
- **Custom colors**: gcba palette

---

## 📝 ESTRUCTURA DE ARCHIVOS

```
app/
  ├── globals.css          ← Estilos globales y variables CSS
  ├── layout.tsx           ← Layout raíz con fuente Archivo
  ├── page.tsx             ← Página principal del validador
  └── api/
      └── validate-data/   ← API para validación

components/
  ├── header.tsx           ← Header con logo y nav
  ├── footer.tsx           ← Footer institucional
  ├── login-form.tsx       ← Formulario de login
  ├── file-upload.tsx      ← Componente drag & drop
  ├── validation-params.tsx ← Panel de parámetros
  ├── data-table.tsx       ← Tabla con paginación
  └── ui/                  ← Componentes shadcn/ui
      ├── button.tsx
      ├── card.tsx
      ├── input.tsx
      ├── label.tsx
      ├── switch.tsx
      ├── tabs.tsx
      └── badge.tsx

lib/
  ├── email-validator.ts   ← Lógica de validación Doppler
  ├── file-processor.ts    ← Procesador de archivos frontend
  └── utils.ts             ← Utilidades (cn)

public/
  ├── logo.jfif            ← Logo header (80x80)
  └── fondo.png            ← Logo footer (120x120)
```

---

## 🎨 COLORES ESPECÍFICOS POR ELEMENTO

### Textos:
- **H1/H2/Títulos**: `text-gcba-blue` (#153244)
- **Párrafos principales**: `text-gcba-gray` (#3C3C3B)
- **Descripciones**: `text-muted-foreground` (gris claro)
- **Highlights**: `text-gcba-cyan` (#8DE2D6)
- **Números grandes (resumen)**: `text-green-700` (válidos), `text-red-700` (inválidos), `text-gcba-blue` (total)

### Fondos:
- **Página**: `bg-gcba-offwhite` (#FCFCFC)
- **Cards**: `bg-white` (#FFFFFF)
- **Header**: `bg-gcba-offwhite` (#FCFCFC)
- **Footer**: `bg-gcba-blue` (#153244)
- **Tabla header**: `bg-muted/50` (gris muy claro)
- **Login fondo**: `bg-gradient-to-br from-gcba-blue to-gcba-gray`

### Bordes:
- **Default**: `border` (gris claro #E5E5E5 aprox)
- **Activo/Focus**: `border-gcba-blue` (#153244)
- **Success**: `border-green-500`
- **Error**: `border-red-500`
- **Divisores**: `border-gcba-cyan/20` (cyan transparente)

---

## 🔢 DIMENSIONES EXACTAS

### Alturas:
- **Header**: `h-24` (96px)
- **Footer**: `py-8` (padding 32px arriba/abajo)
- **Botones default**: `h-10` (40px)
- **Botones lg**: `h-12` (48px)
- **Botones sm**: `h-9` (36px)
- **Inputs**: `h-10` (40px)
- **Logo header**: `80x80px`
- **Logo footer**: `120x120px`
- **Íconos grandes**: `h-12 w-12` (48px)
- **Íconos medianos**: `h-8 w-8` (32px)
- **Íconos pequeños**: `h-5 w-5` (20px) o `h-4 w-4` (16px)

### Anchos:
- **Container máximo**: `max-w-6xl` (1152px)
- **Login card**: `max-w-md` (448px)
- **FileUpload**: Ancho completo del container
- **Params**: 1/3 del grid en desktop

### Espaciado entre elementos:
- `gap-2`: 8px
- `gap-4`: 16px
- `gap-6`: 24px
- `gap-8`: 32px
- `space-y-4`: 16px vertical
- `space-y-6`: 24px vertical
- `space-y-8`: 32px vertical

---

## 📋 CHECKLIST DE IMPLEMENTACIÓN

### ✅ Paso 1: Setup inicial
- [ ] Crear proyecto Next.js 14 con TypeScript
- [ ] Instalar Tailwind CSS
- [ ] Instalar shadcn/ui
- [ ] Configurar fuente Archivo de Google Fonts
- [ ] Agregar variables de color GCBA en globals.css
- [ ] Extender theme en tailwind.config.ts con colores GCBA

### ✅ Paso 2: Componentes base
- [ ] Crear Header con logo y navegación
- [ ] Crear Footer institucional
- [ ] Crear LoginForm con validación Doppler/Doppl123
- [ ] Implementar persistencia en localStorage

### ✅ Paso 3: Componentes de validación
- [ ] FileUpload con drag & drop
- [ ] ValidationParams con switches
- [ ] DataTable con búsqueda y paginación
- [ ] Botones de exportación múltiple

### ✅ Paso 4: Lógica y funcionalidad
- [ ] email-validator.ts con reglas de Doppler
- [ ] file-processor.ts para procesamiento en frontend
- [ ] Exportación CSV/XLSX en frontend
- [ ] Exportación dividida (20k)
- [ ] Exportación con columnas originales

### ✅ Paso 5: Pulido y detalles
- [ ] Animaciones de loading
- [ ] Estados hover/focus
- [ ] Mensajes de error contextuales
- [ ] Responsive design completo
- [ ] Accesibilidad (ARIA, focus-visible)

---

## 🎯 REFERENCIAS VISUALES

### Paleta visual completa:
```
🟨 Amarillo #FFCC00 - Botones CTA, acentos importantes
🟦 Cyan    #8DE2D6 - Secundario, highlights, links footer
🟦 Azul    #153244 - Textos, header/footer, bordes
⬛ Gris    #3C3C3B - Textos secundarios
⬜ Off-white #FCFCFC - Fondo de página
```

### Jerarquía visual:
1. **Más importante**: Botones amarillos (CTAs principales)
2. **Importante**: Títulos en azul bold
3. **Normal**: Textos en gris, cards blancas
4. **Sutil**: Descripciones en gris claro, bordes suaves

### Principios de diseño:
- **Limpio y profesional**: Sin sombras fuertes, bordes sutiles
- **Institucional**: Colores del manual de marca GCBA siempre
- **Accesible**: Contraste AA, focus visible, keyboard navigation
- **Moderno**: Bordes redondeados, espaciado generoso, íconos claros
- **Responsive**: Mobile-first, adaptable a todas las pantallas

---

## 📝 PROMPT FINAL PARA IA

**"Crea una aplicación web Next.js 14 con TypeScript para validar emails, siguiendo EXACTAMENTE estas especificaciones:**

**DISEÑO VISUAL:**
- Paleta de colores oficial GCBA: Amarillo #FFCC00, Cyan #8DE2D6, Azul #153244, Gris #3C3C3B, Off-white #FCFCFC
- Fuente: Archivo (Google Font) en pesos 400, 500, 700
- Bordes redondeados: 12px para cards/botones, 6px para inputs
- Espaciado: generoso con space-y-8 entre secciones
- Sombras: sutiles, solo en hover de botones

**ESTRUCTURA:**
1. Header (96px altura): Logo 80x80 + título "Validador de Emails" + nav links (azul con hover underline)
2. Login screen (obligatorio): Card centrado con degradado azul-gris de fondo, credenciales Doppler/Doppl123, persistencia en localStorage
3. Sección hero: Título centrado 4xl bold azul + descripción lg gris + firma cyan
4. Grid 2/3-1/3: FileUpload (drag&drop con ícono Upload cyan/20) + ValidationParams (2 switches con labels descriptivos)
5. Resumen: 3 cards con íconos y números grandes (verde válidos, roja inválidos, azul total)
6. Tabs: Válidos | Inválidos con contadores
7. Tabla: Búsqueda + botones exportación (CSV, XLSX, CSV Original, XLSX Original, Dividido 20k) + tabla paginada 100 items + paginación
8. Footer (py-8): Logo 120x120 + texto institucional blanco + links cyan con hover amarillo + copyright

**COMPONENTES shadcn/ui:**
Button (variantes: default amarillo, outline azul, secondary cyan), Card, Input, Label, Switch, Tabs, Badge

**FUNCIONALIDADES:**
- Login obligatorio con localStorage
- Drag & drop de archivos con feedback visual
- Procesamiento de Excel/CSV en frontend (sin límites de servidor)
- Validación según Doppler: min 4 chars, no solo números, no genéricos, no patrones sospechosos
- Deduplicación automática
- Exportación: simple (2 columnas mínimo), con columnas originales, dividida en 20k
- Búsqueda y filtrado en tabla
- Paginación de 100 items
- Responsive completo

**ESTADOS:**
- Loading: Loader2 animado cyan
- Error: Card roja con XCircle
- Success: Cards verdes con CheckCircle2
- Drag active: Borde azul, fondo cyan/10

**ACCESIBILIDAD:**
- Focus-visible con ring azul 2px
- Contraste AA mínimo
- ARIA labels
- Keyboard navigation completa

Usa Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui, lucide-react, xlsx para procesar archivos. Implementa todo en el frontend para evitar límites de serverless. Mantén el diseño institucional GCBA en cada detalle."**

---

**Creado**: Octubre 2025  
**GO Observatorio y Datos** - GCBA

