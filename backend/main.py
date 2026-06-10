import os
import shutil
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

import models
import database
from database import engine, get_db
from seed_data import seed_db
from calculator import calculate_machining_quote
from step_processor import process_step_file
from pdf_generator import generate_quote_pdf

# Ensure folders exist
# If running as packaged executable, store in AppData for write permissions
import sys
if getattr(sys, 'frozen', False):
    app_data = os.environ.get('APPDATA', os.path.expanduser('~'))
    base_dir = os.path.join(app_data, "MetriCut")
else:
    base_dir = os.path.abspath(".")

UPLOAD_DIR = os.path.join(base_dir, "uploads")
PDF_DIR = os.path.join(base_dir, "pdfs")
INSTALL_DATE_FILE = os.path.join(base_dir, ".install_date")

os.makedirs(base_dir, exist_ok=True)
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(PDF_DIR, exist_ok=True)

app = FastAPI(title="MetriCut API", version="1.0.0")

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

def get_installation_date():
    from datetime import datetime
    if not os.path.exists(INSTALL_DATE_FILE):
        try:
            now = datetime.now()
            with open(INSTALL_DATE_FILE, "w") as f:
                f.write(now.isoformat())
            return now
        except Exception as e:
            print(f"Error saving installation date: {e}")
            return datetime.now()
    else:
        try:
            with open(INSTALL_DATE_FILE, "r") as f:
                date_str = f.read().strip()
            return datetime.fromisoformat(date_str)
        except Exception as e:
            print(f"Error reading installation date: {e}")
            return datetime.now()

# Middleware de control de expiración (1 semana de prueba gratuita)
@app.middleware("http")
async def check_expiration(request, call_next):
    from datetime import datetime, timedelta
    
    # Permitir CORS preflight (OPTIONS) para evitar errores CORS en el navegador
    if request.method == "OPTIONS":
        return await call_next(request)
        
    install_date = get_installation_date()
    limit = install_date + timedelta(days=7)
    
    if datetime.now() >= limit:
        from fastapi.responses import JSONResponse
        response = JSONResponse(
            status_code=403,
            content={"detail": "Forbidden"}
        )
        # Inyectar cabeceras CORS necesarias
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "*"
        return response
        
    return await call_next(request)

# Mount static uploads directory
app.mount("/static", StaticFiles(directory=UPLOAD_DIR), name="static")


# Database Startup Event (Tables Creation + Auto-Seeding + Migration)
@app.on_event("startup")
def startup_event():
    models.Base.metadata.create_all(bind=engine)
    db = next(get_db())
    try:
        # Run a simple migration to ensure the 'quantity' column exists in 'quotes'
        from sqlalchemy import text
        db.execute(text("ALTER TABLE quotes ADD COLUMN quantity INTEGER DEFAULT 1"))
        db.commit()
        print("Migración: Columna 'quantity' añadida con éxito.")
    except Exception:
        db.rollback()

    try:
        # Seed only if database is empty of materials
        if db.query(models.Material).count() == 0:
            print("Base de datos vacía. Iniciando seeding automático...")
            seed_db(db)
            print("Base de datos inicializada con éxito.")
        else:
            print("Base de datos ya inicializada. Omitiendo seeding.")
    except Exception as e:
        print(f"Error al inicializar la base de datos: {e}")
    finally:
        db.close()

# Pydantic Schemas for validation
class MaterialSchema(BaseModel):
    id: int
    name: str
    density: float
    price_per_kg: float
    machinability_factor: float
    # Spanish aliases for frontend compatibility
    nombre: Optional[str] = None
    densidad: Optional[float] = None
    precio_kg: Optional[float] = None

    class Config:
        from_attributes = True

class MachineSchema(BaseModel):
    id: int
    name: str
    capacity: Optional[str] = None
    max_rpm: Optional[int] = None
    hourly_rate: float
    machine_type: str
    description: Optional[str] = None

    class Config:
        from_attributes = True

class CalculationRequestSchema(BaseModel):
    piece_length: float
    piece_width: Optional[float] = None
    piece_height: Optional[float] = None
    material_id: int
    machine_id: int
    operation_type: str = "completo"
    piece_volume: Optional[float] = None
    setup_time_override: Optional[float] = None
    tool_percentage: float = 15.0
    margin_percentage: float = 25.0
    quantity: int = 1
    profile_type: Optional[str] = "pletina"
    piece_diameter: Optional[float] = None
    piece_thickness: Optional[float] = None
    piece_hexagon_flat: Optional[float] = None

class QuoteCreateSchema(CalculationRequestSchema):
    client_name: str = "Cliente General"
    piece_name: str = "Pieza Mecanizada"
    file_path_step: Optional[str] = None
    file_path_pdf_2d: Optional[str] = None



# --- ENDPOINTS ---

@app.get("/")
def read_root():
    return {"message": "Bienvenido a la API de MetriCut. El sistema está funcionando."}

# 1. Materials List
@app.get("/api/materials", response_model=List[MaterialSchema])
def get_materials(db: Session = Depends(get_db)):
    db_mats = db.query(models.Material).all()
    results = []
    for m in db_mats:
        results.append({
            "id": m.id,
            "name": m.name,
            "nombre": m.name,
            "density": m.density,
            "densidad": m.density,
            "price_per_kg": m.price_per_kg,
            "precio_kg": m.price_per_kg,
            "machinability_factor": m.machinability_factor
        })
    return results

# 2. Machines List
@app.get("/api/machines", response_model=List[MachineSchema])
def get_machines(db: Session = Depends(get_db)):
    return db.query(models.Machine).all()

# 3. File Upload (STEP / PDF / 3D CAD)
@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    # Standard check for valid extensions
    filename = file.filename
    ext = os.path.splitext(filename)[1].lower()
    
    allowed_3d = [".step", ".stp", ".glb", ".gltf", ".iges", ".igs", ".dxf", ".obj", ".stl", ".sldprt", ".sldasm"]
    allowed_2d = [".pdf"]
    
    if ext not in allowed_3d + allowed_2d:
        raise HTTPException(
            status_code=400, 
            detail="Tipo de archivo no admitido. Formatos permitidos: 3D (STEP, STP, GLB, GLTF, IGES, IGS, DXF, OBJ, STL) y 2D (PDF)."
        )
    
    # Save the uploaded file
    file_path = os.path.join(UPLOAD_DIR, filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Process geometry if it's a 3D file
    if ext in allowed_3d:
        result = process_step_file(file_path)
        result["file_path"] = file_path
        result["is_3d"] = True
        return result
    
    # Process if it's a PDF 2D Drawing/Budget
    if ext == ".pdf":
        from pdf_extractor import extract_pdf_data
        pdf_res = extract_pdf_data(file_path)
        extracted = pdf_res.get("extracted_config", {})
        
        return {
            "success": True,
            "is_3d": False,
            "is_pdf_2d": True,
            "piece_name": extracted.get("piece_name", os.path.splitext(filename)[0]),
            "file_path": file_path,
            "pdf_url": f"/static/{filename}",
            "extracted_config": extracted,
            "message": f"Plano 2D '{filename}' subido y analizado con éxito." if pdf_res.get("success") else f"Plano 2D '{filename}' subido correctamente."
        }
    
    return {
        "success": True,
        "is_3d": False,
        "is_pdf_2d": False,
        "piece_name": os.path.splitext(filename)[0],
        "file_path": file_path,
        "message": f"Archivo '{filename}' subido correctamente."
    }


# 4. Cost Calculation (Simulation / Preview)
@app.post("/api/calculate")
def calculate_quote(req: CalculationRequestSchema, db: Session = Depends(get_db)):
    # Fetch material
    material = db.query(models.Material).filter(models.Material.id == req.material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material no encontrado")
        
    # Fetch machine
    machine = db.query(models.Machine).filter(models.Machine.id == req.machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Máquina no encontrada")
        
    # Perform calculation
    result = calculate_machining_quote(
        piece_length=req.piece_length,
        piece_width=req.piece_width,
        piece_height=req.piece_height,
        density=material.density,
        material_price=material.price_per_kg,
        machinability_factor=material.machinability_factor,
        machine_hourly_rate=machine.hourly_rate,
        operation_type=req.operation_type,
        piece_volume=req.piece_volume,
        setup_time_override=req.setup_time_override,
        tool_percentage=req.tool_percentage,
        margin_percentage=req.margin_percentage,
        quantity=req.quantity,
        profile_type=req.profile_type,
        piece_diameter=req.piece_diameter,
        piece_thickness=req.piece_thickness,
        piece_hexagon_flat=req.piece_hexagon_flat,
        machine_type=machine.machine_type,
        material_name=material.name
    )
    
    # Add material and machine metadata
    result["material_name"] = material.name
    result["material_price_kg"] = material.price_per_kg
    result["machine_name"] = machine.name
    result["machine_hourly_rate"] = machine.hourly_rate
    
    return result


# 5. Save Quote to Database
@app.post("/api/quotes")
def save_quote(req: QuoteCreateSchema, db: Session = Depends(get_db)):
    material = db.query(models.Material).filter(models.Material.id == req.material_id).first()
    machine = db.query(models.Machine).filter(models.Machine.id == req.machine_id).first()
    if not material or not machine:
        raise HTTPException(status_code=404, detail="Material o Máquina no encontrados")
        
    # Perform calculations to get figures
    result = calculate_machining_quote(
        piece_length=req.piece_length,
        piece_width=req.piece_width,
        piece_height=req.piece_height,
        density=material.density,
        material_price=material.price_per_kg,
        machinability_factor=material.machinability_factor,
        machine_hourly_rate=machine.hourly_rate,
        operation_type=req.operation_type,
        piece_volume=req.piece_volume,
        setup_time_override=req.setup_time_override,
        tool_percentage=req.tool_percentage,
        margin_percentage=req.margin_percentage,
        quantity=req.quantity,
        profile_type=req.profile_type,
        piece_diameter=req.piece_diameter,
        piece_thickness=req.piece_thickness,
        piece_hexagon_flat=req.piece_hexagon_flat,
        machine_type=machine.machine_type,
        material_name=material.name
    )
    
    # Create DB model
    db_quote = models.Quote(
        client_name=req.client_name,
        piece_name=req.piece_name,
        
        piece_length=req.piece_length,
        piece_width=req.piece_width if req.piece_width else 0.0,
        piece_height=req.piece_height if req.piece_height else 0.0,
        piece_volume=result["volumes"]["piece_volume"],
        piece_weight=result["weights"]["piece_weight"],
        
        profile_type=req.profile_type,
        piece_diameter=req.piece_diameter,
        piece_thickness=req.piece_thickness,
        piece_hexagon_flat=req.piece_hexagon_flat,
        
        raw_length=result["raw_dimensions"]["length"],
        raw_width=result["raw_dimensions"]["width"],
        raw_height=result["raw_dimensions"]["height"],
        raw_volume=result["volumes"]["raw_volume"],
        raw_weight=result["weights"]["raw_weight"],
        
        volume_to_remove=result["volumes"]["volume_to_remove"],
        
        machining_time=result["times"]["total_machining_time"],
        setup_time=result["times"]["setup_time"],
        
        material_cost=result["costs"]["total_material_cost"],
        machine_cost=result["costs"]["total_machine_cost"],
        tool_cost=result["costs"]["total_tool_cost"],
        subtotal=result["costs"]["subtotal"],
        
        profit_margin_percent=req.margin_percentage,
        profit_margin_value=result["costs"]["profit_margin_value"],
        total_price=result["costs"]["total_price"],
        quantity=req.quantity,
        
        material_id=req.material_id,
        machine_id=req.machine_id,
        file_path_step=req.file_path_step,
        file_path_pdf_2d=req.file_path_pdf_2d
    )
    
    db.add(db_quote)
    db.commit()
    db.refresh(db_quote)
    
    # Generate associated PDF
    # Inject ID and prices back into calculator result for pdf naming and pricing breakdown
    result["id"] = db_quote.id
    result["material_price_kg"] = material.price_per_kg
    result["machine_hourly_rate"] = machine.hourly_rate
    pdf_filename = f"presupuesto_metricut_{db_quote.id}.pdf"
    pdf_path = os.path.join(PDF_DIR, pdf_filename)
    
    try:
        generate_quote_pdf(result, material.name, machine.name, pdf_path)
        db_quote.file_path_pdf = pdf_path
        db.commit()
    except Exception as e:
        print(f"Error al generar el PDF: {e}")

        
    return {
        "success": True,
        "quote_id": db_quote.id,
        "message": f"Presupuesto guardado y PDF generado con éxito.",
        "pdf_url": f"/api/quote/{db_quote.id}/pdf"
    }

# 6. Retrieve Saved Quotes History
@app.get("/api/quotes")
def get_quotes_history(db: Session = Depends(get_db)):
    quotes = db.query(models.Quote).order_by(models.Quote.date.desc()).all()
    
    # Map relation names for convenience in UI
    result = []
    for q in quotes:
        # Generate friendly dimensions description based on profile type
        if q.profile_type == "redondo":
            dims_str = f"Ø{q.piece_diameter} x {q.piece_length} mm"
        elif q.profile_type == "tubo":
            dims_str = f"Ø{q.piece_diameter} x th{q.piece_thickness} x {q.piece_length} mm"
        elif q.profile_type == "hexagono":
            dims_str = f"HEX {q.piece_hexagon_flat} x {q.piece_length} mm"
        else:
            dims_str = f"{q.piece_length}x{q.piece_width}x{q.piece_height} mm"

        result.append({
            "id": q.id,
            "date": q.date.strftime("%Y-%m-%d %H:%M:%S"),
            "client_name": q.client_name,
            "piece_name": q.piece_name,
            "piece_dimensions": dims_str,
            "material_name": q.material.name if q.material else "N/A",
            "machine_name": q.machine.name if q.machine else "N/A",
            "total_price": round(q.total_price, 2),
            "quantity": q.quantity,
            "has_pdf": q.file_path_pdf is not None and os.path.exists(q.file_path_pdf),
            "has_pdf_2d": q.file_path_pdf_2d is not None and os.path.exists(q.file_path_pdf_2d),
            "file_path_pdf_2d": q.file_path_pdf_2d,
            "file_path_step": q.file_path_step
        })
    return result

# 7. Get Single Quote Info
@app.get("/api/quote/{quote_id}")
def get_quote_detail(quote_id: int, db: Session = Depends(get_db)):
    q = db.query(models.Quote).filter(models.Quote.id == quote_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Presupuesto no encontrado")
        
    return {
        "id": q.id,
        "client_name": q.client_name,
        "piece_name": q.piece_name,
        "date": q.date,
        "material_name": q.material.name,
        "machine_name": q.machine.name,
        "profile_type": q.profile_type,
        "raw_dimensions": {"length": q.raw_length, "width": q.raw_width, "height": q.raw_height},
        "piece_dimensions": {
            "length": q.piece_length, 
            "width": q.piece_width, 
            "height": q.piece_height,
            "diameter": q.piece_diameter,
            "thickness": q.piece_thickness,
            "hexagon_flat": q.piece_hexagon_flat
        },
        "volumes": {"raw_volume": q.raw_volume, "piece_volume": q.piece_volume, "volume_to_remove": q.volume_to_remove},
        "weights": {"raw_weight": q.raw_weight, "piece_weight": q.piece_weight, "removed_weight": q.raw_weight - q.piece_weight},
        "times": {
            "single_machining_time": round(q.machining_time, 2),
            "total_machining_time": round(q.machining_time, 2),
            "setup_time": q.setup_time,
            "total_time": q.machining_time + q.setup_time
        },
        "costs": {
            "total_material_cost": q.material_cost,
            "total_machine_cost": q.machine_cost,
            "total_tool_cost": q.tool_cost,
            "subtotal": q.subtotal,
            "profit_margin_value": q.profit_margin_value,
            "total_price": q.total_price,
            "single_price": q.total_price  # simplify
        },
        "config": {
            "quantity": q.quantity,
            "tool_percentage": round((q.tool_cost / q.machine_cost * 100) if q.machine_cost > 0 else 15, 1),
            "margin_percentage": q.profit_margin_percent,
            "operation_type": "completo"
        },
        "file_path_step": q.file_path_step,
        "file_path_pdf_2d": q.file_path_pdf_2d,
        "has_pdf_2d": q.file_path_pdf_2d is not None and os.path.exists(q.file_path_pdf_2d)
    }

# 8. Download PDF Quote
@app.get("/api/quote/{quote_id}/pdf")
def download_quote_pdf(quote_id: int, db: Session = Depends(get_db)):
    q = db.query(models.Quote).filter(models.Quote.id == quote_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Presupuesto no encontrado")
        
    if not q.file_path_pdf or not os.path.exists(q.file_path_pdf):
        # Regenerate PDF if it doesn't exist
        # Perform calculation dictionary to feed pdf generator
        calc_dict = {
            "id": q.id,
            "client_name": q.client_name,
            "piece_name": q.piece_name,
            "profile_type": q.profile_type,
            "raw_dimensions": {"length": q.raw_length, "width": q.raw_width, "height": q.raw_height},
            "piece_dimensions": {
                "length": q.piece_length, 
                "width": q.piece_width, 
                "height": q.piece_height,
                "diameter": q.piece_diameter,
                "thickness": q.piece_thickness,
                "hexagon_flat": q.piece_hexagon_flat
            },
            "volumes": {"raw_volume": q.raw_volume, "piece_volume": q.piece_volume, "volume_to_remove": q.volume_to_remove},
            "weights": {"raw_weight": q.raw_weight, "piece_weight": q.piece_weight, "removed_weight": q.raw_weight - q.piece_weight},
            "times": {
                "single_machining_time": round(q.machining_time, 2),
                "total_machining_time": round(q.machining_time, 2),
                "setup_time": q.setup_time,
                "total_time": q.machining_time + q.setup_time
            },
            "costs": {
                "total_material_cost": q.material_cost,
                "total_machine_cost": q.machine_cost,
                "total_tool_cost": q.tool_cost,
                "subtotal": q.subtotal,
                "profit_margin_value": q.profit_margin_value,
                "total_price": q.total_price,
                "single_price": q.total_price  # simplify
            },
            "config": {
                "quantity": q.quantity,
                "tool_percentage": round((q.tool_cost / q.machine_cost * 100) if q.machine_cost > 0 else 15, 1),
                "margin_percentage": q.profit_margin_percent,
                "operation_type": "completo"
            },
            "material_price_kg": q.material.price_per_kg,
            "machine_hourly_rate": q.machine.hourly_rate
        }
        
        pdf_filename = f"presupuesto_metricut_{q.id}.pdf"
        pdf_path = os.path.join(PDF_DIR, pdf_filename)
        try:
            generate_quote_pdf(calc_dict, q.material.name, q.machine.name, pdf_path)
            q.file_path_pdf = pdf_path
            db.commit()
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error al generar el PDF sobre la marcha: {e}")

            
    return FileResponse(
        path=q.file_path_pdf, 
        media_type="application/pdf", 
        filename=f"Presupuesto_MetriCut_{q.id}.pdf"
    )

# 9. Delete Quote
@app.delete("/api/quote/{quote_id}")
def delete_quote(quote_id: int, db: Session = Depends(get_db)):
    q = db.query(models.Quote).filter(models.Quote.id == quote_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Presupuesto no encontrado")
        
    # Delete PDF file if exists
    if q.file_path_pdf and os.path.exists(q.file_path_pdf):
        try:
            os.remove(q.file_path_pdf)
        except Exception as e:
            print(f"Error al eliminar archivo PDF de disco: {e}")
            
    db.delete(q)
    db.commit()
    return {"success": True, "message": "Presupuesto eliminado correctamente."}

if __name__ == "__main__":
    import uvicorn
    # Use port from environment variable if available, otherwise default to 8000
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="127.0.0.1", port=port)


# Hecho por: Nicolás Cabello Alonso

