# 📘 Guía de Uso — MetriCut

**Sistema de Presupuestos de Mecanizado CNC**
**MetriCut Industrial S.L.**

---

## Índice

1. [Introducción](#1-introducción)
2. [Inicio de la Aplicación](#2-inicio-de-la-aplicación)
3. [Carga de Archivos](#3-carga-de-archivos)
4. [Planos y Visualización 3D](#4-planos-y-visualización-3d)
5. [Panel de Configuración Técnica](#5-panel-de-configuración-técnica)
6. [Calcular Presupuesto](#6-calcular-presupuesto)
7. [Resultados del Presupuesto](#7-resultados-del-presupuesto)
8. [Guardar y Descargar PDF](#8-guardar-y-descargar-pdf)
9. [Historial de Presupuestos](#9-historial-de-presupuestos)
10. [Modo Offline (Sin Conexión)](#10-modo-offline-sin-conexión)
11. [Preguntas Frecuentes](#11-preguntas-frecuentes)

---

## 1. Introducción

**MetriCut** es una aplicación de escritorio diseñada para generar presupuestos de mecanizado CNC de forma rápida, precisa y profesional. Funciona como herramienta interna del taller, permitiendo calcular automáticamente tiempos, costes y precios de cualquier pieza a mecanizar.

### ¿Qué puedo hacer con MetriCut?

| Funcionalidad | Descripción |
|---|---|
| 📐 **Subir modelos 3D** | Carga archivos STEP, STP, STL, IGES, OBJ, GLB y más |
| 📄 **Subir planos 2D** | Carga planos técnicos en PDF para extraer datos automáticamente |
| 🔄 **Visualizar piezas en 3D** | Visor interactivo para rotar, hacer zoom y desplazar |
| ⚡ **Calcular costes** | Tiempos de mecanizado, material, herramienta y precio final |
| 📋 **Generar PDF profesional** | Presupuesto con formato, logo y datos de MetriCut |
| 💾 **Guardar historial** | Base de datos de todos los presupuestos realizados |

---

## 2. Inicio de la Aplicación

### 2.1 Arranque

Al abrir **MetriCut**, la aplicación mostrará la pantalla principal con todas las secciones visibles. La interfaz está organizada de arriba a abajo:

```
┌─────────────────────────────────────────────┐
│  🏭 MetriCut — Barra Superior        │
├─────────────────────────────────────────────┤
│  📁 Carga de Archivos (3D + PDF)            │
├──────────────────────┬──────────────────────┤
│  📐 Visor 3D         │  📄 Visor PDF        │
├──────────────────────┴──────────────────────┤
│  ⚙️ Panel de Configuración (lateral dcho.)  │
├─────────────────────────────────────────────┤
│  💶 Resultado del Presupuesto               │
├─────────────────────────────────────────────┤
│  📊 Historial de Presupuestos               │
└─────────────────────────────────────────────┘
```

### 2.2 Indicador de Estado del Backend

En la **barra superior** (navbar), junto al logo, hay un indicador de estado:

- 🟢 **Verde** → `Backend conectado` — Todas las funcionalidades disponibles
- 🔴 **Rojo** → `Backend desconectado` — Modo offline (cálculo local, sin subida de archivos ni generación de PDF)

> ⚠️ **Importante**: Si el indicador está en rojo, puedes seguir calculando presupuestos con datos manuales, pero no podrás subir archivos 3D/PDF, guardar presupuestos ni generar PDFs.

---

## 3. Carga de Archivos

La zona de carga de archivos contiene **dos zonas** lado a lado:

### 3.1 Modelo 3D CAD (zona izquierda)

**Formatos aceptados:** `.step`, `.stp`, `.glb`, `.gltf`, `.iges`, `.igs`, `.dxf`, `.obj`, `.stl`, `.sldprt`, `.sldasm`

**Cómo cargar:**
1. Haz clic en la zona de carga **"Cargar Modelo 3D CAD"**
2. Selecciona el archivo de tu pieza
3. Espera a que aparezca el mensaje **"Procesando 3D..."**
4. Una vez procesado, las dimensiones y volumen se rellenan automáticamente

**Qué ocurre al subir un modelo 3D:**
- Se extraen automáticamente las **dimensiones del bounding box** (Largo × Ancho × Alto)
- Se calcula el **volumen real** de la pieza (en cm³)
- Se convierte a formato **GLB** para mostrarlo en el visor 3D interactivo
- Se rellena el **nombre de la pieza** con el nombre del archivo

**Para eliminar el archivo:** Pulsa el botón **✕** que aparece junto al nombre del archivo.

### 3.2 Plano 2D PDF (zona derecha)

**Formato aceptado:** `.pdf`

**Cómo cargar:**
1. Haz clic en la zona de carga **"Cargar Plano 2D PDF"**
2. Selecciona el PDF del plano técnico
3. Espera a que aparezca **"Subiendo PDF..."**

**Qué ocurre al subir un plano PDF:**
- Se muestra el plano en el visor PDF integrado
- Se intentan **extraer datos técnicos** del plano (material, dimensiones, cantidades, perfil)
- Si el PDF es un presupuesto previo, se extraen: referencia, descripción, cantidad y precio

> 💡 **Consejo**: Puedes tener cargados **ambos archivos a la vez** (3D + PDF). Así puedes ver la pieza en 3D mientras consultas las cotas y tolerancias del plano 2D.

---

## 4. Planos y Visualización 3D

### 4.1 Visor 3D Interactivo

El visor 3D está situado a la izquierda y utiliza tecnología **Three.js (WebGL)** para renderizar modelos en tiempo real.

#### Controles del visor:

| Acción | Control |
|---|---|
| **Rotar la pieza** | 🖱️ Clic izquierdo + arrastrar |
| **Desplazar la vista** | 🖱️ Clic derecho + arrastrar |
| **Zoom** | 🖱️ Rueda del ratón (scroll) |

#### Modos de visualización:

**Con modelo 3D cargado (STEP, STL, GLB, etc.):**
- Se muestra la **pieza 3D real** del archivo subido
- La pieza se escala y centra automáticamente en la escena
- Incluye iluminación de estudio profesional y suelo con rejilla
- Se muestra un badge **"MODELO 3D ACTIVO"** en la cabecera

**Sin modelo cargado (solo dimensiones manuales):**
- Se muestra una **forma paramétrica** generada a partir de las dimensiones y el tipo de perfil seleccionados:
  - **Pletina** → Caja rectangular
  - **Redondo** → Cilindro sólido
  - **Tubo** → Cilindro hueco
  - **Hexágono** → Prisma hexagonal
- La forma incluye un **wireframe amarillo** superpuesto para mejor visualización
- La escena rota automáticamente (auto-rotación)

---

### ⚠️ AVISO IMPORTANTE — Archivos SolidWorks (.sldprt / .sldasm) en el Visor 3D

> **Los planos y modelos con extensiones propietarias de SolidWorks (`.sldprt` y `.sldasm`) NO se pueden mostrar en el visor 3D interactivo.**
>
> Esto se debe a que estos formatos son **propietarios de Dassault Systèmes** y su contenido está codificado en un formato binario cerrado que **no es compatible con los navegadores web** ni con las librerías de renderizado 3D utilizadas (Three.js / WebGL).
>
> **¿Qué ocurre cuando subes un archivo `.sldprt` o `.sldasm`?**
>
> - ✅ El sistema **SÍ procesa el archivo** — extrae las dimensiones físicas y el volumen estimado
> - ✅ Los datos se rellenan automáticamente en el panel de configuración
> - ✅ El presupuesto se puede calcular con total normalidad
> - ❌ El visor 3D **NO mostrará el modelo real** — en su lugar, se muestra una forma paramétrica de referencia basada en las dimensiones extraídas
> - ℹ️ Se muestra un aviso en pantalla indicando que el archivo está en **"modo estimación"**
>
> **Solución recomendada:**
>
> Para poder visualizar la pieza en 3D con total fidelidad, **exporta el modelo desde SolidWorks** a uno de estos formatos abiertos:
>
> | Formato | Extensión | Cómo exportar en SolidWorks |
> |---|---|---|
> | **STEP** (recomendado) | `.step` / `.stp` | Archivo → Guardar como → STEP (*.step) |
> | **IGES** | `.iges` / `.igs` | Archivo → Guardar como → IGES (*.iges) |
> | **STL** | `.stl` | Archivo → Guardar como → STL (*.stl) |
> | **OBJ** | `.obj` | Archivo → Guardar como → Wavefront OBJ |
>
> El formato **STEP** es el más recomendado porque conserva toda la información geométrica (B-Rep) y permite calcular volúmenes exactos. Los formatos de malla (STL, OBJ) pueden perder precisión en el cálculo de volumen si la malla no es estanca (watertight).

---

### 4.2 Visor PDF

El visor PDF está situado a la derecha y muestra el plano técnico 2D que se ha cargado.

- Se visualiza dentro de un `iframe` integrado en la aplicación
- Incluye un botón **"Ampliar ↗"** para abrir el PDF en una pestaña del navegador externo
- Si no hay PDF cargado, se muestra un mensaje placeholder: *"Sin plano 2D técnico cargado"*
- Se muestra un badge **"PLANO PDF ACTIVO"** cuando hay un plano cargado

---

## 5. Panel de Configuración Técnica

El panel lateral derecho contiene **5 secciones numeradas** y plegables. Aquí es donde se introducen todos los datos necesarios para el presupuesto.

### Sección 1 — Identificación

| Campo | Descripción | Ejemplo |
|---|---|---|
| 🏢 **Cliente / Empresa** | Nombre que aparecerá en el presupuesto PDF | `Industrias López, S.A.` |
| ⚙️ **Nombre de la Pieza** | Identificación de la pieza a mecanizar | `Eje de transmisión Ø50` |

### Sección 2 — Material en Bruto (Stock)

Aquí defines las dimensiones del material de partida (bruto) de la pieza.

**Tipo de perfil** — Selecciona entre:

| Perfil | Dimensiones a introducir | Forma generada en el visor 3D |
|---|---|---|
| **Pletina / Rectangular** | Largo, Ancho, Alto | ▬ Caja rectangular |
| **Barra Redonda** | Largo, Diámetro | ● Cilindro sólido |
| **Tubo Redondo** | Largo, Diámetro Ext., Espesor Pared | ◯ Cilindro hueco |
| **Barra Hexagonal** | Largo, Llave de Caras (HEX) | ⬡ Prisma hexagonal |

**Volumen Acabado (cm³):** Se rellena automáticamente al subir un archivo 3D. También se puede introducir manualmente.

**Métricas del Stock (tiempo real):** Al modificar cualquier dimensión, se actualizan automáticamente:
- **Peso Bruto (kg)** = Volumen × Densidad del material
- **Peso Neto (kg)** = Volumen acabado × Densidad
- **Materia Prima (€/ud)** = Peso bruto × Precio/kg

> 💡 **Nota técnica**: El sistema añade automáticamente **+3 mm de creces por cara** (+6 mm total por eje) al calcular el volumen del bruto real en el presupuesto. Las dimensiones que introduces son las de la pieza final, no las del bruto.

### Sección 3 — Material y Maquinaria CNC

**Selector de Material** — Lista desplegable con 12+ materiales precargados:

| Material | Densidad | Precio/kg |
|---|:-:|:-:|
| Acero F-114 (SAE 1010) | 7.85 g/cm³ | 1.80 €/kg |
| Acero F-125 (SAE 1045) | 7.85 g/cm³ | 2.10 €/kg |
| Acero Inoxidable 304 | 8.00 g/cm³ | 4.50 €/kg |
| Acero Inoxidable 316 | 8.00 g/cm³ | 5.80 €/kg |
| Aluminio 6061-T6 | 2.70 g/cm³ | 3.50 €/kg |
| Aluminio 7075-T6 | 2.81 g/cm³ | 6.20 €/kg |
| Bronce SAE 40 | 8.80 g/cm³ | 9.50 €/kg |
| Latón | 8.50 g/cm³ | 7.20 €/kg |
| Cobre | 8.96 g/cm³ | 8.80 €/kg |
| Titanio Gr.5 | 4.43 g/cm³ | 35.00 €/kg |
| Nylon 6 | 1.14 g/cm³ | 5.00 €/kg |
| POM (Delrin) | 1.41 g/cm³ | 6.00 €/kg |

**Selector de Máquina CNC** — Lista desplegable agrupada por tipo:

| Categoría | Máquinas principales | Tarifa (€/h) |
|---|---|:-:|
| **Tornos CNC** | CMZ TC 35, TC 30 Y, TL-25, OKUMA LB3000 | 50–65 €/h |
| **Multitarea** | OKUMA MULTUS U3000 P-300/P-500, U4000 | 75–110 €/h |
| **Fresadoras CNC** | MAZAK VTC 200C, VTC 530C | 55–70 €/h |
| **Convencional** | Torno Pinacho, Fresadora Fexac | 25–30 €/h |
| **Rectificado** | Danobat RCU, GER | 50–55 €/h |
| **Corte** | Sierra DoALL | 15 €/h |

### Sección 4 — Operación y Lote

| Campo | Opciones | Descripción |
|---|---|---|
| 🛠️ **Tipo de Operación** | Completo / Desbaste / Acabado | Determina la tasa de arranque de viruta |
| 🔢 **Cantidad (Lote)** | 1, 2, 5, 100... | Número de piezas a fabricar |

- **Completo** = Desbaste + Acabado (tasa media de 12 cm³/min para acero)
- **Desbaste** = Solo desbaste rápido (20 cm³/min)
- **Acabado** = Solo acabado de precisión (5 cm³/min)

### Sección 5 — Costes y Margen (Avanzado)

| Campo | Valor por defecto | Descripción |
|---|:-:|---|
| ⚙️ **Setup (min)** | Calculado automáticamente | Tiempo de preparación de la máquina (amarre, centrado, etc.) |
| 📈 **Margen (%)** | 25% | Porcentaje de beneficio sobre los costes |
| 🔥 **Desgaste Herramienta (%)** | 15% | % del coste de máquina asignado a desgaste de herramientas |

> 💡 **El tiempo de preparación (setup)** se calcula automáticamente teniendo en cuenta:
> - El tipo de máquina (las multitarea requieren más setup que un torno convencional)
> - El peso de la pieza (>50 kg → se añade tiempo de grúa)
> - La dimensión máxima (>500 mm → alineación extra)
> - La dureza del material (titanio, inox → más preparación)
> - El tipo de perfil (tubo y hexágono → pinzas especiales)
>
> Puedes sobrescribir este valor manualmente si lo deseas.

---

## 6. Calcular Presupuesto

Una vez rellenados todos los datos necesarios, pulsa el botón:

### ⚡ **CALCULAR PRESUPUESTO**

El botón se encuentra al final del panel de configuración. Si falta algún dato obligatorio, se mostrará un mensaje de alerta indicando qué campo falta.

**Datos obligatorios para calcular:**
- ✅ Dimensiones del bruto (según el tipo de perfil seleccionado)
- ✅ Material seleccionado
- ✅ Máquina CNC seleccionada

**Datos opcionales pero recomendados:**
- Volumen acabado (cm³) — mejora la precisión del cálculo
- Nombre de cliente y pieza — para el PDF
- Cantidad del lote

Tras pulsar el botón, la pantalla hace scroll automático hasta la sección de resultados.

---

## 7. Resultados del Presupuesto

Los resultados se muestran en **3 tarjetas** de información:

### Tarjeta 1 — Geometría y Peso Teórico

| Concepto | Pieza Final | Bruto (+6mm creces) | Remoción |
|---|:-:|:-:|:-:|
| **Dimensiones** | L × A × H mm | L+6 × A+6 × H+6 mm | Diferencia |
| **Volumen** | cm³ | cm³ | cm³ (% del bruto) |
| **Peso Teórico** | kg | kg | kg (viruta) |

Las dimensiones se adaptan según el tipo de perfil:
- **Redondo** → muestra Ø × Largo
- **Tubo** → muestra ØExt × ØInt × Largo
- **Hexágono** → muestra HEX × Largo

### Tarjeta 2 — Tiempos de Producción

| Dato | Descripción |
|---|---|
| **Mecanizado Unitario** | Minutos por pieza |
| **Mecanizado Total** | Tiempo unitario × cantidad de piezas |
| **Prep. Máquina (Setup)** | Tiempo de preparación (una vez por lote) |
| **Tiempo Total (Lote)** | Setup + mecanizado total |

Si el tiempo total supera 60 minutos, se muestra también en formato **horas y minutos** (ej: `2h 35min`).

### Tarjeta 3 — Desglose Estructural de Costes

| Concepto | Cálculo |
|---|---|
| **Coste de Material** | Peso bruto × Precio/kg × Cantidad |
| **Coste de Mecanizado** | (Tiempo + Preparación) × Tarifa máquina/hora |
| **Coste de Herramientas** | % desgaste × Coste de mecanizado |
| **PRECIO NETO DEL LOTE** | Suma total con margen incluido |
| **Precio Unitario** | Precio total ÷ Cantidad (solo si cantidad > 1) |

> ℹ️ **Nota**: El margen de beneficio se distribuye proporcionalmente entre las partidas de coste. No aparece como línea separada en el presupuesto que recibe el cliente.

---

## 8. Guardar y Descargar PDF

Tras calcular el presupuesto, dispones de dos botones de acción:

### 💾 Guardar Presupuesto

- Guarda todos los datos en la base de datos
- Genera automáticamente el número de presupuesto
- Aparece confirmación: **"✓ Presupuesto Guardado"**
- Se actualiza automáticamente el historial inferior

### 📄 Descargar Presupuesto en PDF

- **Requiere haber guardado primero** (el botón estará deshabilitado si no se ha guardado)
- Abre el PDF en una pestaña nueva del navegador
- El PDF incluye:
  - Cabecera con **logo de MetriCut** y datos de la empresa
  - Banda gris con acentos amarillos: **"PRESUPUESTO"**
  - Datos del cliente (nombre, dirección, CIF)
  - Tabla de partidas: REF, DESCRIPCIÓN, CANT, PRECIO, IMPORTE
  - Total con indicación **"I.V.A. NO INCLUIDO"**
  - Sección de firmas: "EMPRESA" y "EL CLIENTE"
  - Pie legal con datos del Registro Mercantil de Toledo

---

## 9. Historial de Presupuestos

En la parte inferior de la pantalla hay una tabla con **todos los presupuestos guardados**.

### Columnas del historial:

| Columna | Descripción |
|---|---|
| **ID** | Número identificador único |
| **Fecha** | Fecha de creación del presupuesto |
| **Cliente** | Nombre del cliente o empresa |
| **Pieza** | Nombre de la pieza presupuestada |
| **Dimensiones** | L × A × H (en mm) |
| **Material** | Material seleccionado |
| **Máquina** | Máquina CNC utilizada |
| **Precio Neto** | Precio total del presupuesto (€) |

### Acciones disponibles:

| Acción | Cómo | Qué hace |
|---|---|---|
| **Cargar presupuesto** | Clic en una fila | Restaura todos los datos del presupuesto en el formulario (cliente, pieza, dimensiones, material, máquina, resultado) |
| **Descargar PDF** | Botón 📄 en la fila | Abre el PDF del presupuesto en una pestaña nueva |
| **Eliminar** | Botón ✕ en la fila | Borra el presupuesto de la base de datos (con confirmación) |
| **Actualizar lista** | Botón "Actualizar" | Refresca la tabla con los datos más recientes |

---

## 10. Modo Offline (Sin Conexión)

Si el servidor backend no está activo, la aplicación entra en **modo offline**:

### ✅ Funciona sin conexión:
- Cálculo de costes (se ejecuta localmente en el navegador)
- Selectores de material y máquina (datos por defecto precargados)
- Visor 3D con formas paramétricas

### ❌ No funciona sin conexión:
- Subir archivos 3D (STEP, STL, etc.)
- Subir planos PDF
- Guardar presupuestos en la base de datos
- Generar y descargar presupuestos en PDF
- Historial de presupuestos

> ℹ️ El indicador de estado en la barra superior mostrará 🔴 **"Backend desconectado"** cuando estés en modo offline.

---

## 11. Preguntas Frecuentes

### ❓ ¿Qué formato de archivo 3D es el mejor?

**STEP (.step / .stp)** es el formato más recomendado porque:
- Conserva toda la información geométrica exacta (B-Rep)
- Permite calcular volúmenes reales con precisión
- Es un estándar abierto, compatible con cualquier CAD
- Se convierte fácilmente a GLB para visualización 3D

### ❓ ¿Por qué mi archivo SolidWorks no se ve en 3D?

Los formatos `.sldprt` y `.sldasm` son formatos propietarios de Dassault Systèmes (SolidWorks). El visor web no puede interpretar estos formatos directamente. **Exporta la pieza como STEP** desde SolidWorks (Archivo → Guardar como → STEP) para poder visualizarla en 3D.

### ❓ ¿Qué son las "creces" de +6 mm?

Son los **3 mm de material extra por cara** (6 mm total por eje) que se añaden al bruto para permitir el mecanizado. Es una práctica estándar en taller. Las dimensiones que introduces son las de la pieza final, y el sistema calcula el bruto automáticamente.

### ❓ ¿Cómo se calcula el tiempo de mecanizado?

```
Tiempo (min) = Volumen a mecanizar (cm³) ÷ Tasa de arranque (cm³/min)
```

La tasa de arranque base depende de la operación:
- **Desbaste**: 20 cm³/min
- **Acabado**: 5 cm³/min
- **Completo**: 12 cm³/min

Y se ajusta por el **factor de maquinabilidad** del material (ej: aluminio es ×3.0, titanio es ×0.25).

### ❓ ¿Se incluye el IVA en los presupuestos?

**No.** Todos los presupuestos generados indican expresamente "I.V.A. NO INCLUIDO".

### ❓ ¿Puedo modificar un presupuesto ya guardado?

Sí. Haz clic en una fila del historial para cargar todos los datos del presupuesto, modifica lo que necesites, recalcula y guarda de nuevo. Se creará un nuevo presupuesto con un nuevo ID.

### ❓ ¿Qué hago si el backend se desconecta?

La aplicación seguirá funcionando en **modo offline** para cálculos básicos. El indicador cambiará a 🔴. Cuando el servidor vuelva a estar disponible, el indicador volverá a 🟢 y todas las funcionalidades se restablecerán automáticamente.

---

## Datos Técnicos de la Aplicación

| Concepto | Valor |
|---|---|
| **Tipo de aplicación** | Escritorio (Electron) |
| **Frontend** | React 19 + Vite + Three.js |
| **Backend** | Python FastAPI + SQLite |
| **Idioma** | Español |
| **Moneda** | EUR (€) |
| **Formato de precios** | Español (1.250,50 €) |
| **IVA** | No incluido |
| **Creces por defecto** | +3 mm por cara |
| **Margen por defecto** | 25% |
| **Desgaste herramienta** | 15% del coste de máquina |

---

## Flujo de Trabajo Recomendado (Paso a Paso)

```
1. Abrir la aplicación
     ↓
2. Verificar que el backend está conectado (🟢)
     ↓
3. Subir el archivo 3D (STEP preferiblemente)
   → Las dimensiones y volumen se rellenan automáticamente
     ↓
4. (Opcional) Subir el plano 2D (PDF)
   → Puede extraer material, cantidades y dimensiones
     ↓
5. Revisar el panel de configuración
   → Ajustar los datos que no se hayan extraído automáticamente
     ↓
6. Seleccionar material y máquina apropiados
     ↓
7. Elegir tipo de operación (Completo / Desbaste / Acabado)
   y cantidad del lote
     ↓
8. (Opcional) Ajustar margen y desgaste de herramienta
     ↓
9. Pulsar ⚡ "CALCULAR PRESUPUESTO"
     ↓
10. Revisar el desglose de costes
     ↓
11. Pulsar 💾 "Guardar Presupuesto"
     ↓
12. Pulsar 📄 "Descargar Presupuesto en PDF"
     ↓
13. Enviar el PDF al cliente ✉️
```

---

*Documentación generada para MetriCut Industrial S.L.*
*Aplicación: MetriCut — Sistema de Presupuestos de Mecanizado CNC*
