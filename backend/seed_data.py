from sqlalchemy.orm import Session
from database import SessionLocal, Base, engine
from models import Material, Machine

def seed_db(db: Session):
    # Seed Materials
    materials_data = [
        {"name": "Acero al carbono F-114", "density": 7.85, "price_per_kg": 1.20, "machinability_factor": 1.00},
        {"name": "Acero bonificado F-522", "density": 7.85, "price_per_kg": 2.50, "machinability_factor": 0.80},
        {"name": "Acero inoxidable AISI 304", "density": 7.93, "price_per_kg": 4.50, "machinability_factor": 0.50},
        {"name": "Acero inoxidable AISI 316", "density": 7.98, "price_per_kg": 5.80, "machinability_factor": 0.45},
        {"name": "Aluminio 6082-T6", "density": 2.71, "price_per_kg": 3.80, "machinability_factor": 3.00},
        {"name": "Aluminio 7075-T6", "density": 2.81, "price_per_kg": 6.50, "machinability_factor": 2.50},
        {"name": "Bronce SAE 620", "density": 8.80, "price_per_kg": 9.50, "machinability_factor": 2.00},
        {"name": "Latón CuZn39Pb3", "density": 8.47, "price_per_kg": 7.20, "machinability_factor": 4.00},
        {"name": "Fundición gris GG25", "density": 7.20, "price_per_kg": 1.50, "machinability_factor": 0.90},
        {"name": "Fundición nodular GGG50", "density": 7.10, "price_per_kg": 2.00, "machinability_factor": 0.90},
        {"name": "Nylon PA6", "density": 1.14, "price_per_kg": 8.00, "machinability_factor": 4.00},
        {"name": "POM (Delrin)", "density": 1.41, "price_per_kg": 9.50, "machinability_factor": 4.00},
        {"name": "PTFE (Teflón)", "density": 2.15, "price_per_kg": 25.00, "machinability_factor": 4.00},
        {"name": "Cobre Cu-ETP", "density": 8.94, "price_per_kg": 12.00, "machinability_factor": 1.50},
        {"name": "Titanio Gr.5 (Ti6Al4V)", "density": 4.43, "price_per_kg": 45.00, "machinability_factor": 0.25}
    ]

    for mat in materials_data:
        existing = db.query(Material).filter(Material.name == mat["name"]).first()
        if not existing:
            db_mat = Material(**mat)
            db.add(db_mat)
             # Seed Machines
    machines_data = [
        # Tornos CNC y Multitarea (Alta precisión y complejidad)
        {"name": "CMZ TC 35", "capacity": "Ø550 x 1350 mm", "max_rpm": 3000, "hourly_rate": 55.0, "machine_type": "torno_cnc", "description": "Muy rígida, ideal ejes y piezas pesadas."},
        {"name": "CMZ TC 30 Y", "capacity": "Ø450 x 1000 mm", "max_rpm": 4000, "hourly_rate": 50.0, "machine_type": "torno_cnc", "description": "Herramienta motorizada y eje Y."},
        {"name": "CMZ TL-25", "capacity": "Ø350 x 600 mm", "max_rpm": 4500, "hourly_rate": 45.0, "machine_type": "torno_cnc", "description": "Series medias y piezas hidráulicas."},
        {"name": "OKUMA LB3000 2SP", "capacity": "Ø410 x 500 mm", "max_rpm": 5000, "hourly_rate": 65.0, "machine_type": "torno_cnc", "description": "Contrahusillo, producción automática, series."},
        {"name": "OKUMA LB3000 PUNTO", "capacity": "Ø410 x 500 mm", "max_rpm": 5000, "hourly_rate": 60.0, "machine_type": "torno_cnc", "description": "Alta precisión y estabilidad térmica."},
        {"name": "OKUMA MULTUS U3000 P-300", "capacity": "Ø650 x 1000 mm", "max_rpm": 5000, "hourly_rate": 85.0, "machine_type": "multitarea", "description": "Torneado + fresado completo."},
        {"name": "OKUMA MULTUS U3000 P-500", "capacity": "Ø650 x 1500 mm", "max_rpm": 5000, "hourly_rate": 90.0, "machine_type": "multitarea", "description": "Piezas largas y complejas."},
        {"name": "OKUMA MULTUS U4000 P-300", "capacity": "Ø700 x 1500 mm", "max_rpm": 4000, "hourly_rate": 95.0, "machine_type": "multitarea", "description": "Gran capacidad y rigidez, pesada."},
        {"name": "OKUMA MULTUS U4000 5 AXIS", "capacity": "Ø700 x 1500 mm", "max_rpm": 4000, "hourly_rate": 110.0, "machine_type": "multitarea", "description": "Mecanizado integral 5 ejes."},
        {"name": "MAZAK VTC 200 C", "capacity": "1660 x 510 x 510 mm", "max_rpm": 8000, "hourly_rate": 60.0, "machine_type": "fresadora_cnc", "description": "Fresado general y estructuras."},
        {"name": "MAZAK VTC 530 C", "capacity": "1740 x 530 x 510 mm", "max_rpm": 10000, "hourly_rate": 70.0, "machine_type": "fresadora_cnc", "description": "Pieza grande y mecanizado pesado."},
        
        # Máquinas convencionales
        {"name": "TORNO PINACHO MANUAL", "capacity": "Ø400 x 1000 mm", "max_rpm": 2000, "hourly_rate": 30.0, "machine_type": "convencional", "description": "Reparaciones, prototipos y torneado manual."},
        {"name": "FRESADORA FEXAC", "capacity": "1000 x 400 mm", "max_rpm": 1800, "hourly_rate": 30.0, "machine_type": "convencional", "description": "Ajustes y pequeñas piezas de fresado manual."},
        {"name": "TALADRO ERLO", "capacity": "Columna Ø40-50 mm", "max_rpm": 1500, "hourly_rate": 20.0, "machine_type": "convencional", "description": "Taladrado pesado de columna."},
        {"name": "TALADRO BANDERA", "capacity": "Radial grandes Ø", "max_rpm": 1200, "hourly_rate": 20.0, "machine_type": "convencional", "description": "Taladrado radial para piezas grandes."},
        {"name": "TALADRO EAP", "capacity": "Mesa auxiliar", "max_rpm": 2000, "hourly_rate": 20.0, "machine_type": "convencional", "description": "Taladrado convencional rápido."},
        {"name": "TORNO REVOLVER", "capacity": "Ø30 mm rápido", "max_rpm": 2500, "hourly_rate": 25.0, "machine_type": "convencional", "description": "Roscos y casquillos en serie manual rápida."},

        # Rectificado y acabado
        {"name": "RECTIFICADORA RCU DANOBAT", "capacity": "Ø300 x 1000 mm", "max_rpm": None, "hourly_rate": 50.0, "machine_type": "rectificado", "description": "Rectificadora cilíndrica de alta precisión."},
        {"name": "PLANIFICADORA GER", "capacity": "Tangencial 1000+ mm", "max_rpm": None, "hourly_rate": 45.0, "machine_type": "rectificado", "description": "Rectificadora tangencial de superficies planas."},
        {"name": "AFILADORA", "capacity": "Universal", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "rectificado", "description": "Afiladora técnica de herramientas."},
        {"name": "LAPEADORA SUNNEN", "capacity": "Interiores de precisión", "max_rpm": None, "hourly_rate": 35.0, "machine_type": "rectificado", "description": "Lapeadora de lapeado interior micrométrico."},
        {"name": "REBARBADORA GEAR SPECT", "capacity": "Rebarbado engranajes", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "rectificado", "description": "Rebarbado y chaflanado técnico de dientes."},

        # Tallado y brochado
        {"name": "TALLADORA PHAUTER P400", "capacity": "Módulos medios", "max_rpm": None, "hourly_rate": 55.0, "machine_type": "tallado", "description": "Dentados y tallado de engranajes técnicos."},
        {"name": "BROCHADORA JARBE BHH1300", "capacity": "Hasta 1300 mm", "max_rpm": None, "hourly_rate": 50.0, "machine_type": "brochado", "description": "Brochadora de chaveteros y estrías de alta fuerza."},
        {"name": "ENTALLADORA MECO", "capacity": "Interiores ciegos", "max_rpm": None, "hourly_rate": 40.0, "machine_type": "tallado", "description": "Entallado interior de chaveteros."},

        # Corte y deformación
        {"name": "SIERRA DOALL", "capacity": "Ø400 mm", "max_rpm": None, "hourly_rate": 15.0, "machine_type": "corte", "description": "Corte rápido de barra y perfiles."},
        {"name": "GEKA HYDRACROP 80", "capacity": "Cizalla punzonadora", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "corte", "description": "Punzonado y corte estructural de chapas y perfiles."},
        {"name": "PLASMA", "capacity": "Mesa de corte", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "corte", "description": "Corte rápido por plasma de chapas."},
        {"name": "CURVADORA DE PERFILES", "capacity": "Perfiles y tubos", "max_rpm": None, "hourly_rate": 20.0, "machine_type": "deformacion", "description": "Curvadora de tubos y perfiles metálicos."},
        {"name": "LAMINADORA IZPE 200", "capacity": "Roscado por laminación", "max_rpm": None, "hourly_rate": 35.0, "machine_type": "deformacion", "description": "Laminadora para roscado sin arranque de viruta."},
        {"name": "LAMINADORA IZPE GRANDE", "capacity": "Laminado pesado", "max_rpm": None, "hourly_rate": 40.0, "machine_type": "deformacion", "description": "Laminadora pesada para roscas y estrías."},
        {"name": "PRENSA TRUNZ 150", "capacity": "150 toneladas", "max_rpm": None, "hourly_rate": 20.0, "machine_type": "deformacion", "description": "Prensa hidráulica pesada para embutición/conformado."},
        {"name": "PRENSA TRUNZ 110", "capacity": "110 toneladas", "max_rpm": None, "hourly_rate": 20.0, "machine_type": "deformacion", "description": "Prensa hidráulica mediana de embutición y enderezado."},
        {"name": "PRENSA PEQUEÑA", "capacity": "Mecánica", "max_rpm": None, "hourly_rate": 15.0, "machine_type": "deformacion", "description": "Prensa auxiliar rápida."},
        {"name": "REBORDEADORA AGME", "capacity": "Rebordeado rápido", "max_rpm": None, "hourly_rate": 20.0, "machine_type": "deformacion", "description": "Remachadora/rebordeadora de tubos y uniones."},

        # Automatización y control
        {"name": "ROBOT FANUC CR15IA", "capacity": "15 kg colaborativo", "max_rpm": None, "hourly_rate": 15.0, "machine_type": "automatizacion", "description": "Robot colaborativo para carga y descarga en CNC."},
        {"name": "ROBOT CELLRO", "capacity": "Célula robotizada", "max_rpm": None, "hourly_rate": 30.0, "machine_type": "automatizacion", "description": "Célula robotizada multimáquina flexible."},
        {"name": "ESCANER 3D HANDY SCAN", "capacity": "Portátil precisión", "max_rpm": None, "hourly_rate": 30.0, "machine_type": "metrologia", "description": "Digitalización 3D portátil e ingeniería inversa."},
        {"name": "TRIDIMENSIONAL HEXAGON GLOBAL S", "capacity": "MMT pórtico", "max_rpm": None, "hourly_rate": 40.0, "machine_type": "metrologia", "description": "Verificación dimensional de máxima precisión métrica."},

        # Otros equipos y auxiliares
        {"name": "LASER DATAMARK", "capacity": "Marcado trazabilidad", "max_rpm": None, "hourly_rate": 35.0, "machine_type": "auxiliar", "description": "Marcado láser de piezas terminadas."},
        {"name": "MAQUINA DE ULTRASONIDOS TIERRA TECH", "capacity": "Lavado industrial", "max_rpm": None, "hourly_rate": 15.0, "machine_type": "auxiliar", "description": "Limpieza técnica profunda por ultrasonidos."},
        {"name": "MAQUINA PRENSAR LATIGUILLOS PARKER", "capacity": "Parker TH8E-800-CM", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "auxiliar", "description": "Prensado técnico de latiguillos hidráulicos."},
        {"name": "CORTADORA MANGUERA PARKER", "capacity": "Corte manguera", "max_rpm": None, "hourly_rate": 20.0, "machine_type": "auxiliar", "description": "Cortadora auxiliar Parker para mangueras."},
        {"name": "CABINA DE PINTURA", "capacity": "Acabado pintura", "max_rpm": None, "hourly_rate": 30.0, "machine_type": "auxiliar", "description": "Cabina para pintado y secado de estructuras."},
        {"name": "SOLDADURA HILO", "capacity": "Soldadura MIG/MAG", "max_rpm": None, "hourly_rate": 30.0, "machine_type": "auxiliar", "description": "Equipos de soldadura industrial MIG/MAG."},
        {"name": "SOLDADURA TASVI RESISTENCIA", "capacity": "Soldadura puntos", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "auxiliar", "description": "Soldadura por puntos por resistencia Tasvi."},
        {"name": "LIMPIEZA MANUAL", "capacity": "Desengrase", "max_rpm": None, "hourly_rate": 15.0, "machine_type": "auxiliar", "description": "Desbarbado y lavado manual básico."},
        {"name": "HERRAMIENTA PEQUEÑA", "capacity": "Auxiliar", "max_rpm": None, "hourly_rate": 10.0, "machine_type": "auxiliar", "description": "Trabajos manuales rápidos y premontajes."},
        {"name": "EQUILIBRADORA", "capacity": "Equilibrado dinámico", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "auxiliar", "description": "Equilibrado dinámico de rotores y rodillos."},
        {"name": "ROSCADORA", "capacity": "M3-M24", "max_rpm": None, "hourly_rate": 20.0, "machine_type": "auxiliar", "description": "Roscadora de brazo articulado para series."},
        {"name": "REFRENTADORA PUNTEADORA", "capacity": "Auxiliar ejes", "max_rpm": None, "hourly_rate": 25.0, "machine_type": "auxiliar", "description": "Refrentadora punteadora para centrado de ejes."}
    ]

    for mac in machines_data:
        existing = db.query(Machine).filter(Machine.name == mac["name"]).first()
        if not existing:
            db_mac = Machine(**mac)
            db.add(db_mac)

    db.commit()

if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_db(db)
    db.close()
    print("Base de datos e inventario pre-cargados con éxito.")
