# Documentación Técnica — MetriCut

**Sistema de Presupuestos de Mecanizado CNC**
**MetriCut Industrial S.L.**

**Autor:** Nicolás Cabello Alonso
**Versión:** 1.0.0
**Fecha:** Mayo 2026

---

## Índice

1. [Descripción del Proyecto](#1-descripción-del-proyecto)
   - 1.1 [Proyecto Propuesto](#11-proyecto-propuesto)
   - 1.2 [Proyecto Implementado](#12-proyecto-implementado)
   - 1.3 [Comparativa Propuesto vs. Implementado](#13-comparativa-propuesto-vs-implementado)
2. [Arquitectura del Sistema](#2-arquitectura-del-sistema)
   - 2.1 [Diagrama de Arquitectura](#21-diagrama-de-arquitectura)
   - 2.2 [Stack Tecnológico](#22-stack-tecnológico)
3. [Backend — Servidor API](#3-backend--servidor-api)
   - 3.1 [Estructura de Archivos](#31-estructura-de-archivos-backend)
   - 3.2 [API REST (Endpoints)](#32-api-rest-endpoints)
   - 3.3 [Motor de Cálculo](#33-motor-de-cálculo)
   - 3.4 [Procesador de Archivos 3D](#34-procesador-de-archivos-3d)
   - 3.5 [Extractor de Datos PDF](#35-extractor-de-datos-pdf)
   - 3.6 [Generador de PDF](#36-generador-de-pdf)
   - 3.7 [Dependencias Python](#37-dependencias-python)
4. [Frontend — Interfaz de Usuario](#4-frontend--interfaz-de-usuario)
   - 4.1 [Estructura de Archivos](#41-estructura-de-archivos-frontend)
   - 4.2 [Componentes React](#42-componentes-react)
   - 4.3 [Visor 3D (Three.js)](#43-visor-3d-threejs)
   - 4.4 [Dependencias Frontend](#44-dependencias-frontend)
5. [Base de Datos](#5-base-de-datos)
   - 5.1 [Modelo Entidad-Relación](#51-modelo-entidad-relación)
   - 5.2 [Tablas](#52-tablas)
   - 5.3 [Datos Precargados (Seed)](#53-datos-precargados-seed)
6. [Empaquetado y Despliegue](#6-empaquetado-y-despliegue)
   - 6.1 [Electron (Frontend)](#61-electron-frontend)
   - 6.2 [PyInstaller (Backend)](#62-pyinstaller-backend)
   - 6.3 [Proceso Completo de Build](#63-proceso-completo-de-build)
7. [Líneas Futuras de Mejora](#7-líneas-futuras-de-mejora)
   - 7.1 [Integración de IA con Google Gemini API](#71-integración-de-ia-con-google-gemini-api)
   - 7.2 [Conexión con Base de Datos de Clientes y Presupuestos](#72-conexión-con-base-de-datos-de-clientes-y-presupuestos)
   - 7.3 [Otras Mejoras Potenciales](#73-otras-mejoras-potenciales)

---

## 1. Descripción del Proyecto

### 1.1 Proyecto Propuesto

El cliente, **MetriCut Industrial S.L.**, solicitó el desarrollo de una herramienta de presupuestos de mecanizado CNC inspirada en [MechQuote](https://mechquote.com/), adaptada a las necesidades específicas de su taller.

Los requisitos iniciales del proyecto propuesto eran:

**Cálculos automáticos requeridos:**
- Tiempos de mecanizado
- Costes de material
- Costes de herramienta
- Coste máquina/hora
- Tiempo de preparación (setup)
- Peso teórico del material
- Rendimiento y productividad
- Márgenes y precio final

**Datos de entrada requeridos:**
- Material de la pieza
- Dimensiones del bruto
- Operaciones de mecanizado
- Máquina utilizada
- Herramientas de corte
- Velocidades de corte y avances
- Número de piezas (lote)
- Tiempos reales ya conocidos

**Tipos de máquina a cubrir:**
- Tornos CNC
- Fresadoras CNC
- Centros multitarea
- Piezas unitarias y series

**Requisitos adicionales solicitados durante el desarrollo:**
- Interfaz moderna, visual y funcional ("tipo A")
- Plataforma local sencilla (sin necesidad de servidor externo)
- Cálculo automático de bruto con creces (+3 mm por cara)
- Generación automática de presupuestos en PDF
- Base de datos de materiales con densidades y precios
- Historial de piezas ya fabricadas
- Aprendizaje continuo según ejemplos reales (propuesto como línea futura)
- Integración futura de herramientas recomendadas

La aplicación fue bautizada como **"MetriCut"**.

---

### 1.2 Proyecto Implementado

Se ha desarrollado una **aplicación de escritorio completa** que cumple y amplía los requisitos iniciales propuestos. A continuación se detalla lo que se ha implementado:

**Cálculos implementados (✅ todos los solicitados):**
- ✅ Tiempos de mecanizado (unitario, total y setup automático)
- ✅ Costes de material (peso bruto × precio/kg × cantidad)
- ✅ Costes de herramienta (% configurable del coste de máquina)
- ✅ Coste máquina/hora (tarifa real de cada máquina del taller)
- ✅ Tiempo de preparación (cálculo automático multi-factor)
- ✅ Peso teórico del material (volumen × densidad)
- ✅ Márgenes configurables (% del subtotal)
- ✅ Precio final con desglose completo

**Funcionalidades adicionales implementadas (no solicitadas inicialmente):**
- ✅ **Visor 3D interactivo** con Three.js (WebGL) para visualizar piezas
- ✅ **Subida y procesamiento de archivos 3D** (STEP, STL, IGES, OBJ, GLB, SolidWorks)
- ✅ **Extracción automática de dimensiones y volumen** desde archivos CAD
- ✅ **Subida de planos PDF 2D** con extracción inteligente de datos técnicos
- ✅ **4 tipos de perfil geométrico**: Pletina, Redondo, Tubo, Hexágono
- ✅ **48 máquinas del inventario real** del taller clasificadas por categorías
- ✅ **15 materiales precargados** con densidad, precio y factor de maquinabilidad
- ✅ **Generación de PDF profesional** con formato corporativo (logo, firmas, datos legales)
- ✅ **Modo offline** completo (cálculos locales sin backend)
- ✅ **Métricas en tiempo real** actualizadas instantáneamente al cambiar dimensiones
- ✅ **Formas paramétricas 3D** generadas desde las dimensiones introducidas
- ✅ **Cálculo de setup automático multi-factor** (máquina, peso, tamaño, material, perfil)
- ✅ **Historial persistente** con opción de recargar, editar y eliminar presupuestos
- ✅ **Aplicación de escritorio nativa** empaquetada con Electron + PyInstaller

---

### 1.3 Comparativa Propuesto vs. Implementado

| Requisito | Propuesto | Implementado | Estado |
|---|---|---|:-:|
| Cálculo de tiempos de mecanizado | ✅ | ✅ Con tasa ajustada por maquinabilidad | ✅ |
| Costes de material | ✅ | ✅ Con 15 materiales y precios reales | ✅ |
| Costes de herramienta | ✅ | ✅ Porcentaje configurable | ✅ |
| Coste máquina/hora | ✅ | ✅ Con 48 máquinas reales del taller | ✅ |
| Tiempo de preparación | ✅ | ✅ Cálculo automático multi-factor | ✅+ |
| Peso teórico | ✅ | ✅ En tiempo real para 4 perfiles | ✅+ |
| Márgenes y precio final | ✅ | ✅ Con margen distribuido en partidas | ✅ |
| Tornos CNC / Fresadoras / Multitarea | ✅ | ✅ 48 máquinas en 12 categorías | ✅+ |
| Interfaz moderna y visual | ✅ | ✅ React + diseño industrial profesional | ✅ |
| Plataforma local | ✅ | ✅ Electron + PyInstaller (sin servidor externo) | ✅ |
| Cálculo automático de bruto (+3mm) | ✅ | ✅ Para los 4 tipos de perfil | ✅ |
| Generación de presupuestos PDF | ✅ | ✅ PDF con formato corporativo completo | ✅ |
| Base de datos de materiales | ✅ | ✅ SQLite con 15 materiales precargados | ✅ |
| Historial de piezas | ✅ | ✅ Con historial persistente y recarga | ✅ |
| Velocidades de corte / avances | ✅ | ⚠️ Simplificado como tasas de arranque | ⚠️ |
| Herramientas recomendadas | ✅ | ❌ Pendiente (línea futura con IA) | ❌ |
| Aprendizaje continuo | ✅ | ❌ Pendiente (línea futura con IA) | ❌ |
| **Subida de archivos 3D** | — | ✅ STEP, STL, IGES, OBJ, GLB, SolidWorks | ✅ Extra |
| **Visor 3D interactivo** | — | ✅ Three.js WebGL con OrbitControls | ✅ Extra |
| **Extracción de datos PDF** | — | ✅ Material, dimensiones, cantidades | ✅ Extra |
| **4 tipos de perfil** | — | ✅ Pletina, Redondo, Tubo, Hexágono | ✅ Extra |
| **Modo offline** | — | ✅ Cálculos sin backend | ✅ Extra |
| **Formas paramétricas 3D** | — | ✅ Generadas desde dimensiones | ✅ Extra |

---

## 2. Arquitectura del Sistema

### 2.1 Diagrama de Arquitectura

```
┌──────────────────────────────────────────────────────────────┐
│                         ELECTRON                             │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                    FRONTEND (React)                     │  │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────┐ ┌─────────┐ │  │
│  │  │FileUpload│ │ Viewer3D │ │ConfigPanel │ │QuoteRes.│ │  │
│  │  │          │ │ (Three.js│ │  Material  │ │         │ │  │
│  │  │ 3D + PDF │ │  WebGL)  │ │  Machine   │ │ Costes  │ │  │
│  │  └────┬─────┘ └────┬─────┘ │  Operación │ │Tiempos │ │  │
│  │       │             │       └──────┬─────┘ └────┬────┘ │  │
│  │       │             │              │            │      │  │
│  │  ┌────┴─────────────┴──────────────┴────────────┴────┐ │  │
│  │  │              Dashboard (Estado Central)            │ │  │
│  │  └───────────────────────┬────────────────────────────┘ │  │
│  │                          │ HTTP (fetch)                  │  │
│  └──────────────────────────┼──────────────────────────────┘  │
│                             │                                 │
│  ┌──────────────────────────┼──────────────────────────────┐  │
│  │                BACKEND (Python FastAPI)                  │  │
│  │                          │                               │  │
│  │  ┌──────────────────────┐│┌───────────────────────────┐ │  │
│  │  │   API REST (main.py) │││  Procesamiento de Datos   │ │  │
│  │  │                      │││                           │ │  │
│  │  │ /api/materials       │││  step_processor.py        │ │  │
│  │  │ /api/machines        │││  (trimesh + cascadio)     │ │  │
│  │  │ /api/upload          │││                           │ │  │
│  │  │ /api/calculate       │││  pdf_extractor.py         │ │  │
│  │  │ /api/quotes          │││  (pypdf)                  │ │  │
│  │  │ /api/quote/{id}      │││                           │ │  │
│  │  │ /api/quote/{id}/pdf  │││  calculator.py            │ │  │
│  │  └──────────┬───────────┘││  (motor de cálculo)       │ │  │
│  │             │            ││                           │ │  │
│  │             │            ││  pdf_generator.py         │ │  │
│  │             │            ││  (reportlab)              │ │  │
│  │             │            │└───────────────────────────┘ │  │
│  │  ┌──────────┴───────────┐│                              │  │
│  │  │   SQLite Database    ││                              │  │
│  │  │   (SQLAlchemy ORM)   ││                              │  │
│  │  │                      ││                              │  │
│  │  │ materials (15)       ││                              │  │
│  │  │ machines  (48)       ││                              │  │
│  │  │ quotes    (N)        ││                              │  │
│  │  └──────────────────────┘│                              │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### 2.2 Stack Tecnológico

| Capa | Tecnología | Versión | Función |
|---|---|---|---|
| **Shell de escritorio** | Electron | 34.3.0 | Ventana nativa Windows, gestión del ciclo de vida, lanzamiento del backend como sidecar |
| **Frontend** | React | 19.2.6 | Interfaz de usuario reactiva con componentes |
| **Bundler** | Vite | 8.0.12 | Empaquetado y servidor de desarrollo del frontend |
| **Renderizado 3D** | Three.js | 0.184.0 | Visor 3D WebGL con OrbitControls |
| **Integración 3D** | @react-three/fiber | 9.6.1 | Bridge React ↔ Three.js |
| **Helpers 3D** | @react-three/drei | 10.7.7 | OrbitControls, Grid, Center, useGLTF |
| **API Backend** | FastAPI | 0.110.0 | Framework API REST asíncrono de alto rendimiento |
| **Servidor ASGI** | Uvicorn | 0.28.0 | Servidor HTTP para FastAPI |
| **ORM** | SQLAlchemy | 2.0.28 | Mapeo objeto-relacional para SQLite |
| **Base de datos** | SQLite | Integrada | Base de datos relacional embebida sin servidor |
| **Procesamiento 3D** | trimesh | 4.12.2 | Lectura de mallas 3D, cálculo de volumen, exportación GLB |
| **Soporte CAD** | cascadio | 0.0.17 | Plugin Open CASCADE para trimesh (lectura STEP/IGES) |
| **Generación PDF** | ReportLab | 4.1.0 | Generación programática de documentos PDF |
| **Extracción PDF** | pypdf | — | Lectura y extracción de texto de archivos PDF |
| **Validación** | Pydantic | 2.6.4 | Validación de esquemas de datos en la API |
| **Build Backend** | PyInstaller | — | Empaquetado del backend Python en ejecutable .exe |
| **Build Frontend** | electron-builder | 25.1.8 | Empaquetado del frontend en instalador NSIS |

---

## 3. Backend — Servidor API

### 3.1 Estructura de Archivos (Backend)

```
backend/
├── main.py                  # Servidor FastAPI — definición de endpoints y middleware
├── models.py                # Modelos SQLAlchemy (Material, Machine, Quote)
├── database.py              # Configuración de conexión SQLite y sesiones
├── calculator.py            # Motor de cálculo de costes de mecanizado
├── step_processor.py        # Procesador de archivos 3D (STEP, STL, GLB, etc.)
├── pdf_extractor.py         # Extractor de datos técnicos desde PDF
├── pdf_generator.py         # Generador de presupuestos en PDF profesional
├── seed_data.py             # Datos iniciales (15 materiales + 48 máquinas)
├── requirements.txt         # Dependencias Python
├── metricut-backend.spec    # Especificación PyInstaller para build
├── metricut_logo_0.png      # Logo corporativo para el PDF (JPG)
├── metricut_logo_0.png      # Logo corporativo para el PDF (PNG)
├── metricut.db        # Base de datos SQLite (generada en runtime)
├── uploads/                 # Directorio de archivos subidos por el usuario
├── pdfs/                    # Directorio de PDFs generados
├── dist/                    # Ejecutable empaquetado (output de PyInstaller)
└── build/                   # Archivos temporales de build
```

### 3.2 API REST (Endpoints)

La API está construida sobre **FastAPI** y expone los siguientes endpoints:

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/` | Health check — confirma que el servidor está activo |
| `GET` | `/api/materials` | Lista completa de materiales (id, nombre, densidad, precio/kg, factor maquinabilidad) |
| `GET` | `/api/machines` | Lista completa de máquinas (id, nombre, capacidad, rpm, tarifa/hora, tipo, descripción) |
| `POST` | `/api/upload` | Subida de archivos 3D o PDF. Procesa automáticamente y devuelve datos extraídos |
| `POST` | `/api/calculate` | Cálculo de presupuesto sin guardar (preview). Recibe parámetros técnicos, devuelve desglose completo |
| `POST` | `/api/quotes` | Calcula, guarda el presupuesto en BD y genera el PDF. Devuelve el ID del presupuesto |
| `GET` | `/api/quotes` | Historial de presupuestos guardados (ordenados por fecha descendente) |
| `GET` | `/api/quote/{id}` | Detalle completo de un presupuesto específico (dimensiones, volúmenes, tiempos, costes, configuración) |
| `GET` | `/api/quote/{id}/pdf` | Descarga del PDF del presupuesto (lo regenera si no existe en disco) |
| `DELETE` | `/api/quote/{id}` | Eliminación de un presupuesto y su PDF asociado |

**Middleware:**
- **CORS** — Habilitado para todos los orígenes (`*`), métodos y cabeceras, necesario para la comunicación Electron ↔ Servidor local.

**Archivos estáticos:**
- El directorio `uploads/` se monta como `/static/` para servir archivos GLB (modelos 3D convertidos) y PDFs de planos al frontend.

#### Ejemplo de flujo de cálculo (`POST /api/calculate`)

```json
// Request Body
{
  "piece_length": 150.0,
  "piece_width": 80.0,
  "piece_height": 50.0,
  "profile_type": "pletina",
  "material_id": 1,
  "machine_id": 1,
  "operation_type": "completo",
  "piece_volume": null,
  "quantity": 5,
  "margin_percentage": 25.0,
  "tool_percentage": 15.0
}
```

```json
// Response
{
  "profile_type": "pletina",
  "raw_dimensions": { "length": 156.0, "width": 86.0, "height": 56.0 },
  "piece_dimensions": { "length": 150.0, "width": 80.0, "height": 50.0 },
  "volumes": { "raw_volume": 751.3, "piece_volume": 450.0, "volume_to_remove": 301.3 },
  "weights": { "raw_weight": 5.897, "piece_weight": 3.532, "removed_weight": 2.365 },
  "times": { "single_machining_time": 25.11, "total_machining_time": 125.55, "setup_time": 40.0, "total_time": 165.55 },
  "costs": { "total_material_cost": 53.07, "total_machine_cost": 151.76, "total_tool_cost": 22.76, "total_price": 284.49, "single_price": 56.9 },
  "material_name": "Acero al carbono F-114",
  "machine_name": "CMZ TC 35"
}
```

### 3.3 Motor de Cálculo

El archivo `calculator.py` contiene el motor central de presupuestación. El cálculo sigue este flujo:

```
Dimensiones de la pieza
        │
        ▼
┌─────────────────────────┐
│ 1. Cálculo del bruto    │  Pieza + 6mm (3mm creces/cara)
│    (4 tipos de perfil)  │  → Volumen bruto (cm³)
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ 2. Pesos teóricos       │  Vol × Densidad = Peso (kg)
│    (bruto, pieza, vir.) │  Bruto, pieza acabada, viruta
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ 3. Tiempo de mecanizado │  Vol. a mecanizar ÷ Tasa arranque
│    (ajustado por maqui.)│  Tasa base × factor maquinabilidad
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ 4. Tiempo de setup      │  Base máquina + peso + tamaño
│    (cálculo multi-factor│  + material + perfil
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ 5. Costes               │  Material + Máquina + Herramienta
│    + Margen → Precio    │  Subtotal × (1 + margen%)
└─────────────────────────┘
```

**Fórmulas principales:**

| Concepto | Fórmula |
|---|---|
| Dimensiones del bruto | `pieza + 6 mm` (por eje) |
| Volumen bruto (pletina) | `(L+6) × (A+6) × (H+6) / 1000` cm³ |
| Volumen bruto (redondo) | `π × (Ø+6)²/4 × (L+6) / 1000` cm³ |
| Volumen bruto (tubo) | `π × ((ØExt+6)²/4 − (ØInt−6)²/4) × (L+6) / 1000` cm³ |
| Volumen bruto (hexágono) | `0.866 × (S+6)² × (L+6) / 1000` cm³ |
| Peso | `Volumen (cm³) × Densidad (g/cm³) / 1000` kg |
| Tiempo mecanizado | `Vol. a mecanizar / (Tasa base × Factor maquinabilidad)` min |
| Coste material | `Peso bruto × Precio/kg × Cantidad` € |
| Coste máquina | `(Tiempo mecanizado + Setup) / 60 × Tarifa €/h` |
| Coste herramienta | `Coste máquina × % desgaste` |
| Precio final | `(Material + Máquina + Herramienta) × (1 + Margen%)` |

**Tasas de arranque base (cm³/min, referencia Acero F-114):**

| Operación | Tasa base | Descripción |
|---|:-:|---|
| Desbaste | 20 cm³/min | Arranque agresivo, alta productividad |
| Acabado | 5 cm³/min | Precisión superficial, bajo avance |
| Completo | 12 cm³/min | Media ponderada desbaste + acabado |

**Factores de maquinabilidad (multiplicador sobre la tasa base):**

| Material | Factor | Efecto |
|---|:-:|---|
| Latón CuZn39Pb3 | 4.0 | Muy fácil de mecanizar |
| Nylon PA6 / POM / PTFE | 4.0 | Plásticos, arranque rápido |
| Aluminio 6082-T6 | 3.0 | Arranque rápido |
| Bronce SAE 620 | 2.0 | Buena maquinabilidad |
| Cobre Cu-ETP | 1.5 | Moderada |
| Acero F-114 | 1.0 | Referencia base |
| Fundición GG25 / GGG50 | 0.9 | Ligeramente inferior |
| Acero F-522 | 0.8 | Material bonificado, más duro |
| Inox AISI 304 | 0.5 | Material tenaz, difícil |
| Inox AISI 316 | 0.45 | Más tenaz aún |
| Titanio Gr.5 | 0.25 | Muy difícil de mecanizar |

**Cálculo automático de Setup:**

El tiempo de preparación se calcula dinámicamente según 5 factores:

| Factor | Condición | Incremento |
|---|---|:-:|
| **Tipo de máquina** | Base por tipo (10–90 min) | Variable |
| **Peso de la pieza** | > 50 kg (grúa) | +30 min |
| | > 15 kg (elevación asistida) | +15 min |
| **Tamaño físico** | Dimensión máxima > 500 mm | +15 min |
| **Material** | Titanio, Toolox, F-522 | +10 min |
| | Inoxidable (304, 316) | +5 min |
| **Perfil geométrico** | Tubo (mandril tubular) | +10 min |
| | Hexágono (pinzas hexagonales) | +5 min |

### 3.4 Procesador de Archivos 3D

El archivo `step_processor.py` gestiona la lectura y conversión de modelos 3D:

**Flujo de procesamiento:**

```
Archivo 3D subido
       │
       ▼
┌─────────────────────────┐
│ trimesh.load()          │  Soporta: STEP, STP, STL, OBJ,
│ (con cascadio para CAD) │  GLB, GLTF, IGES, IGS, DXF, PLY
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ Cálculo de geometría    │  Bounding box → L × A × H
│                         │  Volumen real (watertight) o estimado
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ Exportación a GLB       │  trimesh.export(file_type='glb')
│                         │  Para renderizado en Three.js
└────────────┬────────────┘
             │
             ▼
   Respuesta JSON con dimensiones, volumen y URL del GLB
```

**Formatos soportados:**

| Formato | Extensiones | Tipo | Calidad geométrica |
|---|---|---|---|
| STEP | `.step`, `.stp` | CAD sólido (B-Rep) | ⭐⭐⭐ Excelente |
| IGES | `.iges`, `.igs` | CAD superficie | ⭐⭐ Buena |
| STL | `.stl` | Malla triangular | ⭐ Aproximada |
| OBJ | `.obj` | Malla poligonal | ⭐ Aproximada |
| GLB/GLTF | `.glb`, `.gltf` | Malla optimizada web | ⭐⭐ Buena |
| DXF | `.dxf` | Intercambio 2D/3D | ⭐ Variable |
| SolidWorks | `.sldprt`, `.sldasm` | Propietario | ⚠️ Solo estimación |

> **Nota:** Los archivos SolidWorks (`.sldprt`, `.sldasm`) se procesan para extraer dimensiones y volumen, pero no pueden renderizarse en el visor 3D por ser formatos propietarios. Se recomienda exportarlos como STEP.

**Fallback de simulación:** Si el procesamiento 3D falla (dependencias faltantes, archivo corrupto, etc.), se activa un modo de simulación (`process_step_file_mock`) que intenta extraer dimensiones del nombre del archivo o usa valores por defecto.

### 3.5 Extractor de Datos PDF

El archivo `pdf_extractor.py` analiza planos técnicos y presupuestos previos en PDF:

**Tipos de PDF detectados:**
1. **Presupuesto previo** — Detecta palabras clave `PRESUPUESTO`, `TOTAL PRESUPUESTO`, `CÓDIGO CLIENTE`. Extrae referencia, descripción, cantidad y precio.
2. **Plano técnico** — Detecta `MATERIAL:`, `TOLERANCIAS:`, `ESCALA:`, `Nº PLANO:`. Extrae material, dimensiones, diámetros y perfil.

**Datos extraídos automáticamente:**

| Dato | Fuente | Método de extracción |
|---|---|---|
| Nombre de la pieza | Plano técnico | Regex sobre bloque de título |
| Material (material_id) | Plano técnico | Diccionario de 15 palabras clave → ID de material |
| Perfil (pletina/redondo) | Plano técnico | Presencia de símbolo Ø → redondo, sino pletina |
| Diámetro | Plano técnico | Regex: `Ø{valor}` |
| Dimensiones L×A×H | Plano técnico | Extracción de números válidos del texto (10–500 mm) |
| Máquina sugerida | Plano técnico | Redondo → CMZ TC 35 (torno); Pletina → MAZAK VTC 530 C (fresadora) |
| Cantidad | Presupuesto previo | Regex sobre tabla de partidas |

### 3.6 Generador de PDF

El archivo `pdf_generator.py` genera presupuestos profesionales con **ReportLab** siguiendo el formato corporativo de MetriCut:

**Estructura del documento PDF generado:**

```
┌─────────────────────────────────────────────┐
│  [LOGO MetriCut]    MetriCut AGRÍCOLA E     │  ← Cabecera
│                     INDUSTRIAL, S.L.        │
│                     Ctra. Madrid-Toledo...   │
├─════════════════════════════════════════════─┤
│  ◄◄◄  ██████ PRESUPUESTO ██████  ►►►        │  ← Banner (gris + amarillo)
├─────────────────────────────────────────────┤
│  EMPRESA: [Cliente]     CÓDIGO CLIENTE: ... │  ← Datos del cliente
│  DIRECCION:             Nº Presupuesto: ... │
│  CIF:                   FECHA: dd/mm/yyyy   │
├──────┬────────────┬──────┬────────┬─────────┤
│ REF. │ DESCRIPCION│ CANT.│ PRECIO │ IMPORTE │  ← Tabla de partidas
├──────┼────────────┼──────┼────────┼─────────┤
│ ...  │ ...        │ ...  │ ...    │ ...     │
├──────┴────────────┴──────┴────────┴─────────┤
│  I.V.A. NO INCLUIDO  TOTAL: XX.XXX,XX €    │  ← Total
│                                             │
│                                             │
│       EMPRESA              EL CLIENTE       │  ← Firmas
│                                             │
├─────────────────────────────────────────────┤
│  Inscrita en el Registro Mercantil de       │  ← Pie legal
│  Toledo, Tomo 735, ...                      │
└─────────────────────────────────────────────┘
```

**Características del PDF:**
- Formato **A4** con márgenes optimizados (40pt laterales)
- **Logo corporativo** embebido (JPG/PNG con fallback a texto)
- Precios formateados en **estilo español** (1.250,50 €)
- **Referencia de pieza** extraída inteligentemente del nombre del archivo
- Margen de beneficio **distribuido proporcionalmente** entre las partidas (no visible como línea separada)

### 3.7 Dependencias Python

```
fastapi==0.110.0          # Framework API REST
uvicorn==0.28.0           # Servidor ASGI
python-multipart==0.0.9   # Manejo de uploads multipart/form-data
sqlalchemy==2.0.28        # ORM para SQLite
reportlab==4.1.0          # Generación de PDFs
pydantic==2.6.4           # Validación de esquemas de datos
aiofiles==23.2.1          # Archivos asíncronos
cascadio==0.0.17          # Plugin Open CASCADE para trimesh (STEP/IGES)
trimesh==4.12.2           # Procesamiento de mallas 3D
```

---

## 4. Frontend — Interfaz de Usuario

### 4.1 Estructura de Archivos (Frontend)

```
frontend/
├── index.html                    # Punto de entrada HTML
├── package.json                  # Dependencias npm y configuración de builds
├── vite.config.js                # Configuración de Vite (proxy, base path)
├── eslint.config.js              # Reglas de linting
├── electron/
│   └── main.cjs                  # Proceso principal de Electron (gestión backend sidecar)
├── public/
│   └── logo.jpg                  # Logo de la aplicación (favicon/icono)
├── src/
│   ├── main.jsx                  # Punto de entrada React (createRoot)
│   ├── App.jsx                   # Componente raíz (Navbar + Dashboard + Footer)
│   ├── App.css                   # Estilos del layout principal
│   ├── index.css                 # Reset CSS y variables globales
│   ├── config.js                 # Helper de URL del API (apiUrl)
│   ├── components/
│   │   ├── Dashboard.jsx         # Orquestador principal (estado, lógica de negocio)
│   │   ├── FileUpload.jsx        # Zonas de carga de archivos (3D + PDF)
│   │   ├── Viewer3D.jsx          # Visor 3D interactivo (Three.js Canvas)
│   │   ├── ConfigPanel.jsx       # Panel de configuración técnica (5 secciones)
│   │   ├── MaterialSelector.jsx  # Selector desplegable de materiales
│   │   ├── MachineSelector.jsx   # Selector desplegable de máquinas
│   │   ├── QuoteResult.jsx       # Resultado del presupuesto (3 tarjetas)
│   │   ├── QuoteHistory.jsx      # Historial de presupuestos (tabla)
│   │   └── Navbar.jsx            # Barra superior con indicador de estado
│   ├── styles/
│   │   └── *.css                 # Archivos de estilos por componente
│   └── assets/                   # Recursos estáticos (imágenes, iconos)
└── dist/                         # Output de build de producción (Vite)
```

### 4.2 Componentes React

La aplicación está construida con **9 componentes React funcionales** organizados en un árbol jerárquico:

```
App
├── Navbar                          # Barra superior + indicador backend
└── Dashboard                       # Estado central + lógica de negocio
    ├── FileUpload                  # Zona de carga (3D + PDF)
    ├── Viewer3D                    # Visor Three.js
    │   ├── GlbModel               # Renderizado de modelo GLB real
    │   ├── PlaceholderMesh         # Formas paramétricas (pletina, redondo, tubo, hex.)
    │   ├── LoadingFallback         # Cubo wireframe de carga
    │   └── ErrorBoundary           # Captura de errores WebGL/GLTF
    ├── ConfigPanel                 # Panel lateral de configuración
    │   ├── MaterialSelector        # Selector de material
    │   └── MachineSelector         # Selector de máquina
    ├── QuoteResult                 # Resultado con 3 tarjetas
    └── QuoteHistory                # Tabla de historial
```

**Flujo de datos:**

El componente `Dashboard` actúa como **estado centralizado** (lifting state up pattern). Todos los datos fluyen de arriba hacia abajo mediante props y los cambios se propagan mediante callbacks:

| Componente | Datos que recibe | Datos que emite |
|---|---|---|
| `FileUpload` | Estado de archivos, flags de carga | `on3DFileSelect()`, `onPdfFileSelect()` |
| `Viewer3D` | `modelUrl`, `dimensions`, nombre archivo | — (solo renderizado) |
| `ConfigPanel` | `config`, `dimensions` | `onConfigChange()`, `onDimensionsChange()`, `onCalculate()` |
| `QuoteResult` | `result` (costes, tiempos) | `onSaveQuote()` |
| `QuoteHistory` | `refreshTrigger` | `onSelectQuote()` |

**Modo offline en el frontend:**

El componente `Dashboard` incluye una función `simulateOfflineCalculation()` que replica el motor de cálculo del backend completamente en JavaScript. Si la llamada HTTP a `/api/calculate` falla (backend desconectado), el cálculo se ejecuta localmente con valores por defecto de materiales y máquinas.

### 4.3 Visor 3D (Three.js)

El visor 3D está implementado en `Viewer3D.jsx` usando `@react-three/fiber` y `@react-three/drei`:

**Escena 3D:**
- **Iluminación de estudio**: luz ambiente (0.6) + 2 direccionales + 1 puntual amarilla
- **Grid infinito**: rejilla con celdas de 0.5 unidades, secciones de 2 unidades, fade a 15 unidades
- **OrbitControls**: rotación, desplazamiento y zoom. Auto-rotación cuando no hay modelo.
- **Cámara**: posición [7.5, 6.0, 7.5], FOV 38°

**Modos de renderizado:**

| Modo | Condición | Qué se renderiza |
|---|---|---|
| **Modelo real** | `modelUrl` presente | `GlbModel` — modelo GLB cargado con useGLTF, escalado automático |
| **Forma paramétrica** | Sin modelo, sin archivo | `PlaceholderMesh` — geometría generada desde dimensiones |
| **Modo estimación** | Archivo SolidWorks subido | `PlaceholderMesh` + aviso visual sobre el visor |
| **Loading** | Mientras carga el modelo | `LoadingFallback` — cubo wireframe amarillo |

**Formas paramétricas soportadas:**

| Perfil | Geometría Three.js | Visual |
|---|---|---|
| Pletina | `boxGeometry` | Caja + wireframe amarillo |
| Redondo | `cylinderGeometry` (32 segm.) | Cilindro + wireframe amarillo |
| Tubo | `cylinderGeometry` exterior + interior negro | Cilindro hueco |
| Hexágono | `cylinderGeometry` (6 segm.) | Prisma hexagonal + wireframe |

### 4.4 Dependencias Frontend

**Dependencias de producción:**

| Paquete | Versión | Función |
|---|---|---|
| `react` | ^19.2.6 | Librería de interfaz de usuario |
| `react-dom` | ^19.2.6 | Renderizado DOM |
| `three` | ^0.184.0 | Motor de renderizado 3D WebGL |
| `@react-three/fiber` | ^9.6.1 | Integración React ↔ Three.js |
| `@react-three/drei` | ^10.7.7 | Helpers y controles para Three.js |

**Dependencias de desarrollo:**

| Paquete | Versión | Función |
|---|---|---|
| `vite` | ^8.0.12 | Bundler y servidor de desarrollo |
| `@vitejs/plugin-react` | ^6.0.1 | Plugin React para Vite (JSX, HMR) |
| `electron` | ^34.3.0 | Shell de escritorio |
| `electron-builder` | ^25.1.8 | Constructor de instaladores |
| `eslint` | ^10.3.0 | Linter de código JavaScript |

**Configuración del proxy (Vite):**

```javascript
// vite.config.js
server: {
  port: 5173,
  proxy: {
    '/api': { target: 'http://localhost:8000', changeOrigin: true },
    '/static': { target: 'http://localhost:8000', changeOrigin: true }
  }
}
```

Todas las peticiones a `/api/*` y `/static/*` durante el desarrollo se redirigen automáticamente al backend FastAPI en el puerto 8000.

---

## 5. Base de Datos

### 5.1 Modelo Entidad-Relación

```
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│    materials     │       │      quotes      │       │    machines      │
├──────────────────┤       ├──────────────────┤       ├──────────────────┤
│ PK  id           │◄──┐   │ PK  id           │   ┌──►│ PK  id           │
│     name         │   │   │     date         │   │   │     name         │
│     density      │   │   │     client_name  │   │   │     capacity     │
│     price_per_kg │   │   │     piece_name   │   │   │     max_rpm      │
│     machinab.fac.│   │   │     ...dims...   │   │   │     hourly_rate  │
└──────────────────┘   │   │     ...costs...  │   │   │     machine_type │
                       │   │ FK  material_id  │───┘   │     description  │
                       └───│ FK  machine_id   │       └──────────────────┘
                           │     file_path_*  │
                           └──────────────────┘
```

### 5.2 Tablas

#### Tabla `materials` — Materiales de mecanizado

| Columna | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | INTEGER | PK, AUTO | Identificador único |
| `name` | VARCHAR | UNIQUE, NOT NULL | Nombre del material (ej: "Acero al carbono F-114") |
| `density` | FLOAT | NOT NULL | Densidad en g/cm³ |
| `price_per_kg` | FLOAT | NOT NULL | Precio en €/kg |
| `machinability_factor` | FLOAT | DEFAULT 1.0 | Factor de maquinabilidad relativo al F-114 |

#### Tabla `machines` — Máquinas del taller

| Columna | Tipo | Restricción | Descripción |
|---|---|---|---|
| `id` | INTEGER | PK, AUTO | Identificador único |
| `name` | VARCHAR | UNIQUE, NOT NULL | Nombre de la máquina (ej: "CMZ TC 35") |
| `capacity` | VARCHAR | NULLABLE | Capacidad (ej: "Ø550 x 1350 mm") |
| `max_rpm` | INTEGER | NULLABLE | RPM máximas |
| `hourly_rate` | FLOAT | NOT NULL | Tarifa en €/hora |
| `machine_type` | VARCHAR | NOT NULL | Tipo de máquina (clasificación) |
| `description` | VARCHAR | NULLABLE | Descripción breve |

**Tipos de máquina (`machine_type`):**

| Valor | Descripción | Setup base (min) |
|---|---|:-:|
| `torno_cnc` | Tornos CNC | 40 |
| `multitarea` | Centros multitarea | 90 |
| `fresadora_cnc` | Fresadoras CNC | 50 |
| `convencional` | Máquinas manuales | 20 |
| `rectificado` | Rectificadoras | 45 |
| `tallado` | Talladoras de engranajes | 60 |
| `brochado` | Brochadoras | 30 |
| `corte` | Sierras y plasma | 10 |
| `deformacion` | Prensas y curvadoras | 25 |
| `automatizacion` | Robots y células | 30 |
| `metrologia` | CMM y escáneres | 15 |
| `auxiliar` | Marcado, soldadura, etc. | 15 |

#### Tabla `quotes` — Presupuestos guardados

| Columna | Tipo | Descripción |
|---|---|---|
| `id` | INTEGER (PK) | Número de presupuesto |
| `date` | DATETIME | Fecha de creación |
| `client_name` | VARCHAR | Nombre del cliente |
| `piece_name` | VARCHAR | Nombre de la pieza |
| `piece_length/width/height` | FLOAT | Dimensiones de la pieza (mm) |
| `piece_volume` | FLOAT | Volumen de la pieza acabada (cm³) |
| `piece_weight` | FLOAT | Peso de la pieza acabada (kg) |
| `profile_type` | VARCHAR | Tipo de perfil |
| `piece_diameter` | FLOAT (NULL) | Diámetro (solo redondo/tubo) |
| `piece_thickness` | FLOAT (NULL) | Espesor pared (solo tubo) |
| `piece_hexagon_flat` | FLOAT (NULL) | Llave de caras (solo hexágono) |
| `raw_length/width/height` | FLOAT | Dimensiones del bruto (mm) |
| `raw_volume` | FLOAT | Volumen del bruto (cm³) |
| `raw_weight` | FLOAT | Peso del bruto (kg) |
| `volume_to_remove` | FLOAT | Volumen a mecanizar (cm³) |
| `machining_time` | FLOAT | Tiempo de mecanizado (min) |
| `setup_time` | FLOAT | Tiempo de preparación (min) |
| `material_cost` | FLOAT | Coste de material (€) |
| `machine_cost` | FLOAT | Coste de máquina (€) |
| `tool_cost` | FLOAT | Coste de herramienta (€) |
| `subtotal` | FLOAT | Subtotal sin margen (€) |
| `profit_margin_percent` | FLOAT | Porcentaje de margen aplicado |
| `profit_margin_value` | FLOAT | Valor absoluto del margen (€) |
| `total_price` | FLOAT | Precio final (€) |
| `quantity` | INTEGER | Cantidad del lote |
| `material_id` | FK → materials | Referencia al material utilizado |
| `machine_id` | FK → machines | Referencia a la máquina utilizada |
| `file_path_step` | VARCHAR (NULL) | Ruta del archivo 3D subido |
| `file_path_pdf` | VARCHAR (NULL) | Ruta del PDF del presupuesto generado |
| `file_path_pdf_2d` | VARCHAR (NULL) | Ruta del plano 2D subido |

### 5.3 Datos Precargados (Seed)

Al iniciar la aplicación por primera vez, si la base de datos está vacía, se ejecuta `seed_data.py` que inserta:

- **15 materiales** — Desde Acero F-114 hasta Titanio Gr.5, con densidades, precios y factores de maquinabilidad reales
- **48 máquinas** — El inventario completo del taller de MetriCut, clasificadas en 12 categorías con tarifas €/hora, capacidades y descripciones

---

## 6. Empaquetado y Despliegue

### 6.1 Electron (Frontend)

El proceso principal de Electron (`electron/main.cjs`) gestiona:

1. **Lanzamiento del backend como sidecar** — En producción, ejecuta `metricut-backend.exe` (empaquetado con PyInstaller). En desarrollo, ejecuta `python -m uvicorn main:app`.
2. **Espera activa del backend** — Realiza hasta 30 intentos (cada 500ms = 15s máximo) de conexión HTTP al endpoint `/api/materials` antes de abrir la ventana.
3. **Creación de la ventana** — BrowserWindow de 1280×800 (mínimo 1024×768), sin menú de navegador.
4. **Cierre del backend** — Al cerrar la ventana, ejecuta `taskkill` (Windows) para terminar el proceso Python y todos sus hijos.

**Configuración de electron-builder (`package.json`):**

```json
{
  "build": {
    "appId": "com.MetriCut.quote",
    "productName": "MetriCut",
    "win": { "target": "nsis", "icon": "public/logo.jpg" },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": "always",
      "createStartMenuShortcut": true,
      "shortcutName": "MetriCut",
      "runAfterFinish": true
    },
    "extraResources": [{
      "from": "../backend/dist/metricut-backend",
      "to": "metricut-backend"
    }]
  }
}
```

### 6.2 PyInstaller (Backend)

El backend Python se empaqueta como un ejecutable standalone con PyInstaller mediante el archivo `metricut-backend.spec`:

**Contenido del bundle:**
- `main.py` + todas las dependencias Python
- Logos corporativos (`metricut_logo_0.png`, `metricut_logo_0.png`)
- Librerías nativas: OpenSSL, SQLite, OpenCASCADE (cascadio), trimesh, reportlab
- DLLs del entorno Anaconda: `libcrypto-3-x64.dll`, `libssl-3-x64.dll`, `sqlite3.dll`, etc.

**Ubicación en producción:**
- En modo empaquetado (`frozen`), la base de datos y los archivos se almacenan en `%APPDATA%/MetriCut/` para evitar problemas de permisos de escritura.

### 6.3 Proceso Completo de Build

```
1. Backend:
   cd backend
   pyinstaller metricut-backend.spec
   → genera dist/metricut-backend/ (ejecutable + DLLs)

2. Frontend:
   cd frontend
   npm run build
   → genera dist/ (HTML/JS/CSS estático)

3. Electron:
   cd frontend
   npm run electron:build
   → genera instalador NSIS (.exe) con:
      ├── Frontend compilado (dist/)
      ├── Electron runtime
      └── Backend empaquetado (extraResources/metricut-backend/)
```

---

## 7. Líneas Futuras de Mejora

### 7.1 Integración de IA con Google Gemini API

**Objetivo:** Incorporar un asistente de inteligencia artificial que genere instrucciones de fabricación para las piezas presupuestadas y que aprenda de los datos históricos del taller para mejorar la precisión de los presupuestos con el tiempo.

**Descripción de la mejora:**

Se propone integrar la **API de Google Gemini** (modelo de lenguaje avanzado de Google DeepMind) para añadir capacidades de IA generativa a la aplicación. Esta integración permitiría:

1. **Generación automática de instrucciones de fabricación:**
   - A partir de los datos de la pieza (material, dimensiones, perfil, máquina seleccionada), la IA generaría una **hoja de ruta de fabricación** completa: secuencia de operaciones, parámetros de corte recomendados (velocidad, avance, profundidad de pasada), herramientas sugeridas, puntos de amarre, y consideraciones de calidad.
   - Las instrucciones se incluirían como un anexo adicional en el PDF del presupuesto o como un documento separado descargable.

2. **Aprendizaje progresivo con datos reales del taller:**
   - A medida que se acumulen presupuestos y piezas fabricadas en el historial, la IA podría analizar los tiempos reales de mecanizado vs. los estimados, aprendiendo a ajustar las tasas de arranque y los tiempos de preparación para cada tipo de pieza, material y máquina.
   - El sistema utilizaría **fine-tuning contextual** (context caching o prompts con historial) para proporcionar estimaciones cada vez más precisas basadas en la experiencia acumulada del propio taller.

3. **Recomendación inteligente de máquinas y herramientas:**
   - Dado un conjunto de dimensiones, material y tipo de operación, la IA recomendaría la máquina más adecuada del inventario y las herramientas de corte óptimas.

**Requisitos técnicos de implementación:**

| Aspecto | Detalle |
|---|---|
| **API** | Google Gemini API (modelo `gemini-pro` o superior) |
| **Plan de pago** | Se requiere un **plan de pago de Google Cloud** (Gemini API en modo de pago) |
| **Confidencialidad** | El uso de la API de pago garantiza que los datos enviados **NO se utilizan para entrenar los modelos de Google**, asegurando la confidencialidad de la información industrial del cliente. En el plan gratuito, Google puede usar los datos para mejorar sus modelos, lo cual es inaceptable para datos industriales sensibles. |
| **Integración backend** | Nuevo módulo `ai_assistant.py` con llamadas a la API de Gemini via `google-genai` SDK |
| **Nuevo endpoint** | `POST /api/ai/instructions` — Recibe datos de la pieza, devuelve instrucciones de fabricación |
| **Coste estimado** | Variable según volumen de uso (típicamente 0.001–0.01 €/consulta) |
| **Almacenamiento** | Las instrucciones generadas se guardarían en la BD asociadas al presupuesto |

**Ejemplo de prompt para la IA:**

```
Eres un ingeniero de fabricación CNC experto. Genera instrucciones de
fabricación detalladas para la siguiente pieza:

- Material: Acero inoxidable AISI 304 (densidad 7.93 g/cm³)
- Perfil: Barra redonda Ø50 × 120 mm
- Máquina: OKUMA MULTUS U3000 P-300 (multitarea, 5000/12000 rpm)
- Operación: Mecanizado completo (desbaste + acabado)
- Volumen a mecanizar: 85.3 cm³

Incluye: secuencia de operaciones, herramientas recomendadas,
parámetros de corte (Vc, fz, ap), sujeción, y consideraciones
de calidad.
```

> **⚠️ IMPORTANTE — Confidencialidad de datos:** Es imprescindible utilizar la **API de pago de Google Gemini** (Google Cloud con facturación activa) para garantizar que los datos industriales del taller (piezas, materiales, procesos, precios) no sean utilizados por Google para entrenar sus modelos de IA. La política de privacidad de Google establece que los datos enviados a la API gratuita pueden ser revisados y utilizados para mejorar los modelos, mientras que en la API de pago, los datos del usuario están protegidos bajo los términos de servicio empresariales y NO se usan para entrenamiento.

---

### 7.2 Conexión con Base de Datos de Clientes y Presupuestos

**Objetivo:** Conectar MetriCut con la base de datos existente de gestión de clientes y presupuestos de la empresa, de manera que los campos del documento de presupuesto se rellenen automáticamente y correctamente.

**Descripción de la mejora:**

Actualmente, los datos del cliente en el presupuesto PDF (empresa, dirección, población, provincia, CIF, código de cliente) se introducen manualmente o se dejan en blanco. Esta mejora permitiría:

1. **Auto-completado de datos del cliente:**
   - Al introducir el nombre o CIF del cliente, la aplicación consultaría la base de datos de gestión de la empresa y rellenaría automáticamente todos los campos: razón social completa, dirección fiscal, CIF/NIF, población, provincia, código postal, código interno de cliente, persona de contacto y teléfono.
   - Se incluiría un **buscador con autocompletado** (typeahead) para seleccionar el cliente de manera rápida.

2. **Numeración automática de presupuestos:**
   - La numeración de los presupuestos se sincronizaría con el sistema de numeración existente de la empresa (ej: `PRES-2026-0147`), evitando duplicados y manteniendo la trazabilidad.

3. **Acceso al historial de presupuestos previos del cliente:**
   - Al seleccionar un cliente, se mostrarían sus presupuestos anteriores, permitiendo consultarlos, duplicarlos o utilizarlos como referencia para nuevas cotizaciones.

4. **Rellenado completo del PDF:**
   - Todos los campos del documento de presupuesto generado (cabecera del cliente, datos fiscales, código de cliente, condiciones de pago, plazo de entrega) se rellenarían correctamente a partir de la información de la base de datos, generando un presupuesto profesional listo para enviar sin necesidad de edición manual posterior.

**Opciones técnicas de implementación:**

| Opción | Descripción | Complejidad |
|---|---|---|
| **A) Conexión directa SQL** | Conectar con la BD existente (SQL Server, MySQL, etc.) desde el backend Python mediante un driver específico | Media |
| **B) API del ERP** | Si la empresa usa un ERP (SAP, Sage, Navision...), conectar via su API REST | Media-Alta |
| **C) Sincronización periódica** | Exportar la lista de clientes a un CSV/Excel e importarla periódicamente en SQLite | Baja |
| **D) BD compartida** | Migrar la BD de clientes a SQLite o PostgreSQL compartido con MetriCut | Media |

**Nuevas tablas necesarias en la BD:**

```sql
CREATE TABLE clients (
    id INTEGER PRIMARY KEY,
    code VARCHAR UNIQUE,         -- Código interno (ej: 116.855)
    company_name VARCHAR,         -- Razón social
    trade_name VARCHAR,           -- Nombre comercial
    cif VARCHAR,                  -- CIF/NIF
    address VARCHAR,              -- Dirección fiscal
    city VARCHAR,                 -- Población
    province VARCHAR,             -- Provincia
    postal_code VARCHAR,          -- Código postal
    country VARCHAR DEFAULT 'España',
    contact_name VARCHAR,         -- Persona de contacto
    phone VARCHAR,                -- Teléfono
    email VARCHAR,                -- Email
    payment_terms VARCHAR,        -- Condiciones de pago
    notes TEXT                    -- Observaciones
);
```

**Cambios en la tabla `quotes`:**

```sql
ALTER TABLE quotes ADD COLUMN client_id INTEGER REFERENCES clients(id);
ALTER TABLE quotes ADD COLUMN quote_number VARCHAR;  -- Numeración formal
ALTER TABLE quotes ADD COLUMN delivery_days INTEGER;  -- Plazo de entrega
ALTER TABLE quotes ADD COLUMN payment_terms VARCHAR;  -- Condiciones de pago
```

---

### 7.3 Otras Mejoras Potenciales

| Mejora | Descripción | Prioridad |
|---|---|:-:|
| **Multi-operación por pieza** | Permitir definir varias operaciones secuenciales (desbaste + taladrado + acabado) con diferentes máquinas y herramientas para una misma pieza | Alta |
| **Base de datos de herramientas** | Catálogo de herramientas de corte con geometrías, parámetros de corte recomendados y vida útil. Integración con catálogos online (ej: ToolScout, Sandvik CoroPlus) | Media |
| **Exportación a Excel** | Generar los presupuestos también en formato Excel (.xlsx) además de PDF | Media |
| **Tiempos reales retroalimentados** | Permitir introducir el tiempo real de mecanizado tras fabricar la pieza, para comparar con el estimado y calibrar el motor de cálculo | Alta |
| **Gestión de usuarios y permisos** | Sistema de login con roles (administrador, operario, comercial) para controlar el acceso a funcionalidades sensibles como el margen de beneficio | Baja |
| **Multi-idioma** | Soporte para presupuestos en otros idiomas (inglés, francés) para clientes internacionales | Baja |
| **Notificaciones y recordatorios** | Alertas de presupuestos pendientes de respuesta del cliente, con seguimiento del estado (enviado, aceptado, rechazado) | Media |
| **Dashboard de métricas** | Panel de estadísticas con gráficos: presupuestos por mes, materiales más utilizados, máquinas más rentables, tasa de aceptación | Media |
| **Versionado de presupuestos** | Permitir crear revisiones de un mismo presupuesto (Rev.A, Rev.B) manteniendo el historial de cambios | Media |
| **Cálculo de lotes con descuento** | Descuentos por volumen automáticos según rangos de cantidad configurables | Baja |

---

*Documentación técnica generada para MetriCut Industrial S.L.*
*Aplicación: MetriCut v1.0.0*
*Autor: Nicolás Cabello Alonso*
