# MetriCut

Aplicación de escritorio para la **generación de presupuestos de mecanizado CNC**. Permite calcular costes de fabricación a partir de las dimensiones de una pieza, el material seleccionado y la máquina a utilizar, generando presupuestos en PDF de forma automática.

## 📥 Descarga

> **[⬇️ Descargar instalador de MetriCut](https://drive.google.com/file/d/1TG8ChzQCM1zl0ZTSJszB-99iaxEURPwe/view?usp=sharing)**
>
> Descarga el instalador de la aplicación de escritorio para Windows.

## Características

- 📐 **Cálculo de presupuestos** — Estimación detallada de tiempos de mecanizado, costes de material, herramienta y margen de beneficio.
- 📁 **Importación de archivos 3D** — Soporte para STEP, STP, STL, GLB, GLTF, OBJ, IGES y otros formatos CAD.
- 📄 **Extracción de planos 2D** — Lectura automática de dimensiones desde planos en PDF.
- 🖨️ **Generación de PDF** — Creación automática de presupuestos profesionales en PDF.
- 📊 **Historial de presupuestos** — Consulta y gestión de presupuestos anteriores.
- 🎨 **Visor 3D integrado** — Visualización de piezas 3D directamente en la aplicación.
- 🔧 **Perfiles múltiples** — Soporte para pletina, redondo, tubo y hexágono.

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| **Frontend** | React 19 · Vite · React Three Fiber · Three.js |
| **Backend** | Python · FastAPI · SQLAlchemy · SQLite |
| **Desktop** | Electron |
| **PDF** | ReportLab |
| **3D Processing** | trimesh · cascadio (OpenCASCADE) |

## Estructura del proyecto

```
Metricut/
├── backend/                # API REST (FastAPI)
│   ├── main.py             # Servidor principal y endpoints
│   ├── calculator.py       # Motor de cálculo de presupuestos
│   ├── models.py           # Modelos SQLAlchemy
│   ├── database.py         # Configuración de la base de datos
│   ├── seed_data.py        # Datos iniciales (materiales, máquinas)
│   ├── step_processor.py   # Procesamiento de archivos STEP/3D
│   ├── pdf_extractor.py    # Extracción de datos desde PDF
│   ├── pdf_generator.py    # Generación de presupuestos en PDF
│   └── requirements.txt    # Dependencias Python
├── frontend/               # Interfaz de usuario (React + Electron)
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   ├── styles/         # Estilos CSS
│   │   ├── App.jsx         # Componente principal
│   │   └── config.js       # Configuración del frontend
│   ├── electron/
│   │   └── main.cjs        # Proceso principal de Electron
│   ├── public/             # Assets estáticos
│   └── package.json        # Dependencias y scripts npm
└── README.md
```

## Requisitos previos

- **Python 3.10+** (recomendado 3.13)
- **Node.js 18+**
- **npm 9+**

## Instalación

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
```

### 2. Frontend

```bash
cd frontend
npm install
```

## Ejecución en desarrollo

### Backend

```bash
cd backend
python main.py
```

El servidor se iniciará en `http://127.0.0.1:8000`.

### Frontend (navegador)

```bash
cd frontend
npm run dev
```

### Frontend (Electron - escritorio)

```bash
cd frontend
npm run electron:dev
```

## Build de producción

### Compilar backend (PyInstaller)

```bash
cd backend
pyinstaller metricut-backend.spec
```

### Compilar aplicación Electron

```bash
cd frontend
npm run electron:build
```

Esto generará el instalador en `frontend/dist/`.

## Autor

**Nicolás Cabello Alonso**

## Licencia

Proyecto privado — Todos los derechos reservados.
