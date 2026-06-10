# MetriCut — Sistema de Presupuestos de Mecanizado

## Documentación de la Aplicación para el Cliente

\---

## 1\. Descripción General

**MetriCut** es una aplicación de escritorio diseñada para **MetriCut Industrial S.L.** que permite generar presupuestos de mecanizado CNC de forma rápida, precisa y profesional.

La aplicación permite:

* **Subir archivos 3D** (STEP, STP, STL, IGES, etc.) y extraer automáticamente dimensiones y volumen
* **Subir planos 2D** (PDF) y extraer información técnica (material, dimensiones, cantidades)
* **Visualizar piezas en 3D** directamente en la aplicación con un visor interactivo
* **Calcular automáticamente**: tiempos de mecanizado, costes de material, costes de máquina, desgaste de herramienta y precio final
* **Generar presupuestos en PDF** con formato profesional y datos de la empresa
* **Guardar un historial** de todos los presupuestos generados
* **Funcionar sin conexión**: cálculos disponibles incluso si el servidor no está activo

> \\\\\\\\\\\\\\\[!NOTE]
> La aplicación funciona íntegramente en español, con moneda en euros (€) y unidades adaptadas al sector del mecanizado industrial (mm, cm³, g/cm³, €/kg, €/h).

\---

## 2\. Interfaz de la Aplicación

La aplicación tiene una interfaz de pantalla única organizada en secciones verticales:

```mermaid
flowchart TD
    A\\\\\\\\\\\\\\\["Barra superior (Navbar)"] --> B\\\\\\\\\\\\\\\["Zona de carga de archivos\\\\\\\\\\\\\\\\n3D CAD + 2D PDF"]
    B --> C\\\\\\\\\\\\\\\["Visores: 3D interactivo + PDF"]
    C --> D\\\\\\\\\\\\\\\["Panel de configuración técnica\\\\\\\\\\\\\\\\n(sidebar derecho)"]
    D --> E\\\\\\\\\\\\\\\["Resultado del presupuesto\\\\\\\\\\\\\\\\n(desglose de costes)"]
    E --> F\\\\\\\\\\\\\\\["Historial de presupuestos"]
    F --> G\\\\\\\\\\\\\\\["Pie de página"]
```

\---

### 2.1 Barra Superior (Navbar)

* Logo de la empresa: **MetriCut — Herramientas Hidráulicas**
* **Indicador de estado del backend**: punto verde ("Backend conectado") o rojo ("Backend desconectado")
* Se actualiza automáticamente cada 30 segundos

\---

### 2.2 Carga de Archivos

Dos zonas de carga lado a lado:

|Zona|Formatos aceptados|Qué hace|
|-|-|-|
|**Modelo 3D CAD**|`.step`, `.stp`, `.glb`, `.gltf`, `.iges`, `.igs`, `.dxf`, `.obj`, `.stl`, `.sldprt`, `.sldasm`|Sube el archivo al servidor, extrae dimensiones y volumen automáticamente, convierte a formato visualizable (GLB)|
|**Plano 2D PDF**|`.pdf`|Sube el PDF, extrae información técnica: material, dimensiones, perfil, cantidades|

**Comportamiento:**

* Al subir un archivo, se muestra un indicador de carga ("Procesando 3D..." / "Subiendo PDF...")
* Los datos extraídos se rellenan automáticamente en el panel de configuración
* Cada archivo tiene un botón para eliminarlo y subir otro
* Los archivos SolidWorks (`.sldprt`, `.sldasm`) no se pueden visualizar en 3D directamente — se recomienda exportarlos como STEP

\---

### 2.3 Visores (3D + PDF)

#### Visor 3D Interactivo (Three.js)

* **Con modelo cargado**: muestra la pieza 3D real del archivo subido
* **Sin modelo cargado**: muestra una forma paramétrica basada en las dimensiones y el tipo de perfil introducidos:

  * Pletina → caja rectangular
  * Redondo → cilindro
  * Tubo → cilindro hueco
  * Hexágono → prisma hexagonal
* **Controles**:

  * 🖱️ Clic izquierdo + arrastrar → rotar
  * 🖱️ Clic derecho + arrastrar → desplazar
  * 🖱️ Rueda del ratón → zoom
* Incluye: suelo con rejilla, iluminación de estudio, auto-rotación cuando no hay modelo

#### Visor PDF

* Muestra el plano técnico subido en un `iframe` integrado
* Botón **"Ampliar"** para abrir el PDF en el visor externo del sistema

\---

### 2.4 Panel de Configuración Técnica

Es el panel lateral derecho con **5 secciones numeradas** y plegables:

\---

#### Sección 1 — Identificación

|Campo|Descripción|
|-|-|
|**Nombre del cliente / empresa**|Nombre que aparecerá en el presupuesto PDF|
|**Nombre de la pieza**|Identificación de la pieza a mecanizar|

\---

#### Sección 2 — Material en Bruto (Stock)

**Tipo de perfil** (selector):

|Perfil|Dimensiones requeridas|Icono visual|
|-|-|-|
|Pletina / Rectangular|Largo, Ancho, Alto|▬ Barra rectangular|
|Redondo|Largo, Diámetro|● Barra cilíndrica|
|Tubo|Largo, Diámetro Ext., Espesor Pared|◯ Tubo hueco|
|Hexágono|Largo, Llave de Caras|⬡ Barra hexagonal|

**Volumen acabado (cm³)**: Se rellena automáticamente desde el archivo 3D o se introduce manualmente.

**Panel de métricas en tiempo real** — Se actualiza instantáneamente al cambiar cualquier dimensión:

* Peso bruto (kg) = Volumen bruto × Densidad del material
* Peso neto (kg) = Volumen acabado × Densidad
* Coste de material (€) = Peso bruto × Precio/kg

> \\\\\\\\\\\\\\\[!TIP]
> Las dimensiones del bruto se calculan automáticamente como: \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*dimensión de la pieza + 6 mm\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\* (3 mm de creces por cara). Esto se aplica en el cálculo final, no en los campos de entrada.

\---

#### Sección 3 — Material y Maquinaria CNC

**Selector de material** — Desplegable con 15 materiales precargados:

|Material|Densidad (g/cm³)|Precio (€/kg)|
|-|:-:|:-:|
|Acero F-114|7.85|1.20|
|Acero F-522|7.85|2.50|
|Inox AISI 304|7.93|4.50|
|Inox AISI 316|7.98|6.00|
|Aluminio 6082-T6|2.71|3.80|
|Aluminio 7075-T6|2.81|8.50|
|Bronce|8.80|9.00|
|Latón|8.50|7.00|
|Fundición GG25|7.25|1.80|
|Fundición GGG50|7.10|2.20|
|Nylon (PA6)|1.14|12.00|
|POM (Poliacetal)|1.41|10.00|
|PTFE (Teflón)|2.17|25.00|
|Cobre|8.96|8.00|
|Titanio Gr.5|4.43|45.00|

Al seleccionar un material, se muestran sus datos: densidad y precio/kg.

**Selector de máquina CNC** — Desplegable agrupado por tipo:

|Grupo|Máquinas|€/hora (rango)|
|-|-|:-:|
|**Tornos CNC**|CMZ TC 35, CMZ TC 30 Y, CMZ TL-25, OKUMA LB3000 2SP, OKUMA LB3000 Punto|45–60 €/h|
|**Multitarea / 5 Ejes**|OKUMA MULTUS U3000 P-300, U3000 P-500, U4000 P-300 5 Ejes|75–110 €/h|
|**Fresadoras CNC**|MAZAK VTC 200C, MAZAK VTC 530C|55–65 €/h|
|**Convencional**|Torno Pinacho, Fresadora Fexac, Taladros Erlo/Bandera|25–30 €/h|
|**Rectificado**|Danobat RCU, GER|50–55 €/h|
|**Tallado / Brochado**|Phauter P400, Jarbe BHH1300, Mortajadora Meco|40–45 €/h|
|**Corte / Deformación**|Sierra DoALL, Geka Hydracrop, Plasma, Prensas|15–35 €/h|
|**Automatización**|Fanuc CR15IA, Célula Cellro|30–40 €/h|
|**Metrología**|Hexagon Global S (CMM), HandyScan 3D|20–25 €/h|
|**Auxiliar**|Marcado láser Datamark, limpieza, pintura, soldadura|20–30 €/h|

Al seleccionar una máquina, se muestran: tipo, tarifa €/h, capacidad y descripción.

\---

#### Sección 4 — Operación y Lote

|Campo|Opciones|Descripción|
|-|-|-|
|**Tipo de operación**|Completo · Desbaste · Acabado|Determina la tasa de arranque de viruta|
|**Cantidad (lote)**|Número|Cantidad de piezas a fabricar|

\---

#### Sección 5 — Costes y Margen (Avanzado)

|Campo|Valor por defecto|Descripción|
|-|:-:|-|
|**Tiempo de preparación**|Calculado automáticamente|Minutos de preparación de la máquina (amarre, centrado, etc.)|
|**Margen de beneficio (%)**|25%|Porcentaje de margen sobre los costes|
|**Desgaste de herramienta (%)**|15%|Porcentaje del coste de máquina asignado a herramientas|

> \\\\\\\\\\\\\\\[!IMPORTANT]
> El tiempo de preparación se calcula automáticamente considerando: tipo de máquina (base), peso de la pieza (>50kg → grúa), dimensión máxima (>500mm → alineación extra), dureza del material, y tipo de perfil (tubo/hexágono → extra).

**Botón "CALCULAR PRESUPUESTO"** al final del panel — lanza el cálculo completo.

\---

### 2.5 Resultado del Presupuesto

Tras pulsar "Calcular Presupuesto", se muestra un desglose completo en **3 tarjetas**:

#### Tarjeta 1 — Geometría y Peso Teórico

|Concepto|Pieza Final|Material Bruto (+6mm)|A Mecanizar|
|-|:-:|:-:|:-:|
|Dimensiones (mm)|L × A × H|L+6 × A+6 × H+6|—|
|Volumen (cm³)|✔|✔|✔ (diferencia)|
|Peso teórico (kg)|✔|✔|✔|

*(Adaptado según tipo de perfil: para redondo muestra diámetros, para tubo diámetros + espesor, etc.)*

#### Tarjeta 2 — Tiempos de Producción

|Dato|Descripción|
|-|-|
|**Tiempo mecanizado unitario**|Minutos por pieza|
|**Tiempo mecanizado total**|Tiempo unitario × cantidad de piezas|
|**Tiempo de preparación**|Tiempo de setup (una vez por lote)|
|**Tiempo total del lote**|Preparación + mecanizado total|

#### Tarjeta 3 — Desglose Estructural de Costes

|Concepto|Descripción|
|-|-|
|**Coste de material**|Peso bruto × Precio/kg × Cantidad|
|**Coste de mecanizado**|(Tiempo mecanizado + preparación) × Tarifa máquina/hora|
|**Coste de herramienta**|% desgaste × Coste de mecanizado|
|**Precio total del lote**|Suma de todos los costes + margen|
|**Precio unitario**|Precio total ÷ Cantidad|

> \\\\\\\\\\\\\\\[!NOTE]
> El margen de beneficio se distribuye proporcionalmente entre los conceptos de coste en el presupuesto. No aparece como línea separada en el PDF del cliente — está integrado en cada partida.

**Botones de acción:**

* **"Guardar Presupuesto"** → Guarda en la base de datos y genera el PDF automáticamente
* **"Descargar Presupuesto en PDF"** → Abre el PDF en una pestaña nueva (requiere haber guardado primero)

\---

### 2.6 Historial de Presupuestos

Tabla inferior con todos los presupuestos guardados:

|Columna|Descripción|
|-|-|
|ID|Identificador único|
|Fecha|Fecha de creación|
|Cliente|Nombre del cliente|
|Pieza|Nombre de la pieza|
|Dimensiones|L × A × H (mm)|
|Material|Material seleccionado|
|Máquina|Máquina CNC utilizada|
|Precio Neto|Precio total del presupuesto|

**Acciones disponibles:**

* **Clic en una fila** → Carga todos los datos del presupuesto en el formulario (para revisarlo o recalcular)
* **📄 PDF** → Descarga el PDF del presupuesto
* **✕ Eliminar** → Borra el presupuesto (con confirmación)
* **Botón "Actualizar"** → Refresca la lista

\---

## 3\. Flujo de Trabajo Típico

```mermaid
flowchart TD
    A\\\\\\\\\\\\\\\["1. Abrir la aplicación"] --> B{"¿Tiene archivo\\\\\\\\\\\\\\\\n3D o plano PDF?"}
    B -->|Sí| C\\\\\\\\\\\\\\\["2a. Subir archivo 3D y/o PDF\\\\\\\\\\\\\\\\n→ Se extraen datos automáticamente"]
    B -->|No| D\\\\\\\\\\\\\\\["2b. Introducir dimensiones\\\\\\\\\\\\\\\\nmanualmente"]
    C --> E\\\\\\\\\\\\\\\["3. Revisar y ajustar\\\\\\\\\\\\\\\\nel panel de configuración"]
    D --> E
    E --> F\\\\\\\\\\\\\\\["4. Seleccionar material\\\\\\\\\\\\\\\\ny máquina CNC"]
    F --> G\\\\\\\\\\\\\\\["5. Elegir operación,\\\\\\\\\\\\\\\\ncantidad y margen"]
    G --> H\\\\\\\\\\\\\\\["6. Pulsar\\\\\\\\\\\\\\\\n'CALCULAR PRESUPUESTO'"]
    H --> I\\\\\\\\\\\\\\\["7. Revisar resultado:\\\\\\\\\\\\\\\\ngeometría, tiempos y costes"]
    I --> J{"¿Correcto?"}
    J -->|No| E
    J -->|Sí| K\\\\\\\\\\\\\\\["8. 'Guardar Presupuesto'"]
    K --> L\\\\\\\\\\\\\\\["9. 'Descargar PDF'\\\\\\\\\\\\\\\\n→ Entregar al cliente"]
```

### Pasos recomendados:

1. **Abrir la aplicación** — verificar que el indicador de backend esté en verde
2. **Subir el archivo 3D** (STEP preferiblemente) — las dimensiones y volumen se rellenan automáticamente
3. **Subir el plano 2D** (PDF) si se dispone de él — puede extraer material, cantidades y dimensiones
4. **Revisar el panel de configuración** — ajustar los datos que no se hayan extraído automáticamente
5. **Seleccionar material y máquina** apropiados para la pieza
6. **Ajustar operación y cantidad** — elegir el tipo de mecanizado y el número de piezas del lote
7. **Revisar costes avanzados** — ajustar margen y desgaste de herramienta si es necesario
8. **Pulsar "Calcular Presupuesto"** y revisar el desglose
9. **Guardar y descargar el PDF** para enviar al cliente

\---

## 4\. Funcionalidades Clave

### 4.1 Extracción Automática de Datos

|Fuente|Datos extraídos|
|-|-|
|**Archivo 3D (STEP)**|Dimensiones del bounding box (L×A×H), volumen de la pieza, nombre|
|**Plano PDF (Presupuesto previo)**|Referencia, descripción, cantidad, precio|
|**Plano PDF (Plano técnico)**|Material, dimensiones, diámetros (Ø), tipo de perfil, máquina sugerida|

### 4.2 Motor de Cálculo de Costes

El sistema calcula automáticamente:

|Cálculo|Fórmula|
|-|-|
|**Dimensiones del bruto**|Pieza + 6 mm (3 mm de creces por cara)|
|**Peso teórico**|Volumen × Densidad del material|
|**Volumen a mecanizar**|Volumen bruto − Volumen pieza acabada|
|**Tiempo de mecanizado**|Volumen a mecanizar ÷ Tasa de arranque ajustada|
|**Coste de material**|Peso bruto × Precio/kg × Cantidad|
|**Coste de máquina**|(Tiempo mecanizado + Preparación) × Tarifa €/h|
|**Coste de herramienta**|% desgaste × Coste de máquina|
|**Precio final**|(Material + Máquina + Herramienta) × (1 + Margen%)|

**Tasas de arranque de material** (cm³/min, base para acero F-114):

|Operación|Tasa base|
|-|:-:|
|Desbaste|20 cm³/min|
|Acabado|5 cm³/min|
|Completo|12 cm³/min|

Se ajusta por el **factor de maquinabilidad** del material (ej: Aluminio 6082 = ×3.0, Titanio = ×0.25).

### 4.3 Generación de PDF Profesional

El PDF generado incluye:

1. **Cabecera**: Logo de MetriCut + datos de la empresa (nombre, dirección, CIF, teléfono)
2. **Banner "PRESUPUESTO"**: Banda gris con acentos amarillos
3. **Datos del cliente**: Nombre, dirección, CIF, número de presupuesto, fecha
4. **Tabla de partidas**: Columnas REF, DESCRIPCIÓN, CANT, PRECIO, IMPORTE
5. **Total**: Con indicación "I.V.A. NO INCLUIDO"
6. **Sección de firmas**: "EMPRESA" y "EL CLIENTE"
7. **Pie legal**: Datos del Registro Mercantil de Toledo

> \\\\\\\\\\\\\\\[!NOTE]
> Los precios se formatean en estilo español: `1.250,50 €`

### 4.4 Modo Offline (Sin Conexión)

La aplicación puede funcionar **sin el servidor backend activo**:

* El cálculo de costes se ejecuta localmente en el navegador
* Los selectores de material y máquina cargan datos por defecto (12 materiales, 10 máquinas)
* Se muestra un aviso de "Backend desconectado" en la barra superior
* **Limitaciones offline**: No se pueden subir archivos 3D/PDF, guardar presupuestos ni generar PDFs

### 4.5 Visor 3D Interactivo

* Renderizado WebGL con Three.js
* Iluminación de estudio profesional (ambiente + 2 direccionales + 1 puntual)
* Controles orbitales (rotar, desplazar, zoom)
* Formas paramétricas en tiempo real según las dimensiones introducidas
* Wireframe amarillo superpuesto para mejor visualización

\---

## 5\. Inventario Completo de Máquinas

La aplicación incluye el inventario real del taller con **\~48 máquinas**:

|Categoría|Máquinas principales|
|-|-|
|**Tornos CNC**|CMZ TC 35, CMZ TC 30 Y, CMZ TL-25, OKUMA LB3000 (2SP y Punto)|
|**Centros Multitarea**|OKUMA MULTUS U3000 P-300, U3000 P-500, U4000 P-300 (5 ejes)|
|**Fresadoras CNC**|MAZAK VTC 200C, MAZAK VTC 530C|
|**Convencional**|Torno Pinacho, Fresadora Fexac, Taladros Erlo/Bandera, Torno Revólver|
|**Rectificado**|Danobat RCU, GER, Afiladora|
|**Tallado de engranajes**|Phauter P400, Lapidadora Sunnen, Desbarbadora Gear Spect|
|**Brochado**|Jarbe BHH1300, Mortajadora Meco|
|**Corte**|Sierra DoALL, Geka Hydracrop 80, Plasma|
|**Deformación**|Curvadora perfiles, Laminadoras Izpe, Prensas Trunz, Pestañadora AGME|
|**Automatización**|Robot FANUC CR15IA, Célula robótica Cellro|
|**Metrología**|CMM Hexagon Global S, Escáner 3D HandyScan|
|**Auxiliar**|Marcadora láser Datamark, Limpiadora ultrasonidos, Cabina pintura, Soldadura, Parker hidráulica|

\---

## 6\. Datos Técnicos de Referencia

|Concepto|Valor|
|-|-|
|**Tipo de aplicación**|Escritorio (Electron) con backend Python|
|**Frontend**|React 19 + Vite + Three.js|
|**Backend**|Python FastAPI + SQLite|
|**Idioma**|Español|
|**Moneda**|EUR (€)|
|**Autenticación**|No (herramienta interna)|
|**Formato de precios**|Español (1.250,50 €)|
|**IVA**|No incluido en los presupuestos|
|**Creces por defecto**|+3 mm por cara (6 mm total)|
|**Margen por defecto**|25%|
|**Desgaste herramienta**|15% del coste de máquina|
|**Navegador integrado**|Chromium (via Electron)|

\---

## 7\. Capturas de Pantalla Recomendadas

> \\\\\\\\\\\\\\\[!IMPORTANT]
> A continuación se listan las capturas que deberían acompañar esta documentación para que el cliente tenga una referencia visual completa de la aplicación.

### Capturas esenciales (mínimo recomendado — 8 capturas):

|#|Captura|Qué mostrar exactamente|Sección|
|-|-|-|-|
|1|**Vista general de la aplicación**|Pantalla completa con navbar, zonas de carga, visor 3D y panel de configuración. Ideal con una pieza cargada|§2|
|2|**Carga de archivo 3D**|Zona de carga con un archivo STEP subido, mostrando el nombre del archivo y el indicador "Procesando 3D..." o ya procesado|§2.2|
|3|**Visor 3D con pieza cargada**|El visor Three.js mostrando una pieza 3D real desde un ángulo que se aprecie bien la geometría|§2.3|
|4|**Panel de configuración completo**|Las 5 secciones desplegadas: identificación, dimensiones del bruto, material/máquina, operación y costes avanzados. Con datos rellenados|§2.4|
|5|**Resultado del presupuesto**|Las 3 tarjetas de resultado: geometría/pesos, tiempos de producción, y desglose de costes. Con datos reales|§2.5|
|6|**PDF generado**|El PDF abierto en el navegador, mostrando: cabecera con logo, tabla de partidas, total y firmas|§4.3|
|7|**Historial de presupuestos**|Tabla del historial con varios presupuestos guardados, mostrando las columnas y los botones de acción|§2.6|
|8|**Selector de máquina CNC**|El desplegable de máquinas abierto, mostrando los grupos (Tornos CNC, Multitarea, Fresadoras...) y la info de la máquina seleccionada|§2.4|

### Capturas opcionales (documentación más completa — 6 capturas adicionales):

|#|Captura|Qué mostrar|
|-|-|-|
|9|**Visor 3D con forma paramétrica**|El visor mostrando una forma placeholder (ej: tubo hueco o hexágono) cuando no hay archivo 3D cargado|
|10|**Plano PDF cargado**|Vista con un plano técnico PDF mostrado junto al visor 3D|
|11|**Métricas en tiempo real**|Panel de "Material en Bruto" con las métricas actualizadas (peso bruto, peso neto, coste)|
|12|**Backend desconectado**|Navbar mostrando el punto rojo "Backend desconectado" y los selectores en modo offline|
|13|**Selector de material**|Desplegable de material abierto con las badges de densidad y precio visibles|
|14|**Carga de presupuesto desde historial**|Fila del historial seleccionada con todos los datos restaurados en el formulario|

### Consejos para tomar las capturas:

> \\\\\\\\\\\\\\\[!TIP]
> - \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*Usa datos realistas\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*: Carga una pieza STEP real del taller, con un cliente y nombre de pieza creíbles
> - \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*Pantalla completa\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*: Usa la aplicación maximizada para mejor resolución
> - \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*Datos completos\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*: Antes de capturar, rellena todos los campos del panel de configuración
> - \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*Captura el PDF completo\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*: Haz scroll para que se vea desde la cabecera hasta las firmas
> - \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*Historial con varias filas\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*: Guarda 3-5 presupuestos de ejemplo antes de capturar el historial
> - \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*Para la vista 3D\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*: Rota la pieza a un ángulo que muestre bien la geometría (¾ de vista, no de frente)
> - \\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*Para el modo offline\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\*: Cierra el backend antes de abrir la app, y captura los avisos de desconexión

