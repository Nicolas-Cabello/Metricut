from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Material(Base):
    __tablename__ = "materials"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    density = Column(Float, nullable=False)  # g/cm3
    price_per_kg = Column(Float, nullable=False)  # EUR/kg
    machinability_factor = Column(Float, default=1.0)  # relative to F-114

    quotes = relationship("Quote", back_populates="material")

class Machine(Base):
    __tablename__ = "machines"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    capacity = Column(String, nullable=True)
    max_rpm = Column(Integer, nullable=True)
    hourly_rate = Column(Float, nullable=False)  # EUR/hour
    machine_type = Column(String, nullable=False)  # torno_cnc, multitarea, fresadora_cnc, etc.
    description = Column(String, nullable=True)

    quotes = relationship("Quote", back_populates="machine")

class Quote(Base):
    __tablename__ = "quotes"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, default=datetime.utcnow)
    client_name = Column(String, default="Cliente General")
    piece_name = Column(String, default="Pieza Mecanizada")
    
    # Piece original dimensions (mm)
    piece_length = Column(Float, nullable=False)
    piece_width = Column(Float, nullable=False)
    piece_height = Column(Float, nullable=False)
    piece_volume = Column(Float, nullable=False)  # cm3
    piece_weight = Column(Float, nullable=False)  # kg

    # Raw profile configuration (Fase 2)
    profile_type = Column(String, default="pletina")  # pletina, redondo, tubo, hexagono
    piece_diameter = Column(Float, nullable=True)
    piece_thickness = Column(Float, nullable=True)
    piece_hexagon_flat = Column(Float, nullable=True)

    # Raw dimensions (+6mm allowance)
    raw_length = Column(Float, nullable=False)
    raw_width = Column(Float, nullable=False)
    raw_height = Column(Float, nullable=False)
    raw_volume = Column(Float, nullable=False)  # cm3
    raw_weight = Column(Float, nullable=False)  # kg

    volume_to_remove = Column(Float, nullable=False)  # cm3
    
    # Times (minutes)
    machining_time = Column(Float, nullable=False)
    setup_time = Column(Float, nullable=False)
    
    # Costs (EUR)
    material_cost = Column(Float, nullable=False)
    machine_cost = Column(Float, nullable=False)
    tool_cost = Column(Float, nullable=False)
    subtotal = Column(Float, nullable=False)
    
    # Margins and Total
    profit_margin_percent = Column(Float, default=25.0)
    profit_margin_value = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)
    quantity = Column(Integer, default=1, nullable=False)

    # Relations
    material_id = Column(Integer, ForeignKey("materials.id"), nullable=False)
    machine_id = Column(Integer, ForeignKey("machines.id"), nullable=False)
    
    material = relationship("Material", back_populates="quotes")
    machine = relationship("Machine", back_populates="quotes")

    # Files
    file_path_step = Column(String, nullable=True)
    file_path_pdf = Column(String, nullable=True)
    file_path_pdf_2d = Column(String, nullable=True)


