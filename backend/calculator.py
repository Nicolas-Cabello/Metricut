import math

def calculate_automatic_setup_time(
    machine_type: str = None,
    material_name: str = None,
    raw_weight: float = 0.0,
    max_dimension: float = 0.0,
    profile_type: str = "pletina"
) -> float:
    """
    Calcula dinámicamente el tiempo de setup (preparación de máquina) en minutos
    basándose en la máquina, material, peso, tamaño y perfil geométrico.
    """
    # 1. Tiempos base por tipo de máquina (en minutos)
    base_times = {
        "multitarea": 90.0,
        "fresadora_cnc": 50.0,
        "torno_cnc": 40.0,
        "rectificado": 45.0,
        "tallado": 60.0,
        "brochado": 30.0,
        "convencional": 20.0,
        "corte": 10.0,
        "deformacion": 25.0,
        "automatizacion": 30.0,
        "metrologia": 15.0,
        "auxiliar": 15.0
    }
    
    # Tiempo base de setup (por defecto 30.0 si es desconocido)
    setup = base_times.get(machine_type, 30.0) if machine_type else 30.0
    
    # 2. Incremento por peso de la pieza (dificultad de amarre/carga)
    if raw_weight > 50.0:
        setup += 30.0  # Requiere grúa de taller
    elif raw_weight > 15.0:
        setup += 15.0  # Carga pesada manual / elevación asistida
        
    # 3. Incremento por tamaño físico (recorridos y alineaciones largas)
    if max_dimension > 500.0:
        setup += 15.0  # Requiere soporte / alineación extra
        
    # 4. Incremento por dureza o tipo de material (calibración fina y cortes de prueba)
    if material_name:
        mat_lower = material_name.lower()
        if "toolox" in mat_lower or "f-522" in mat_lower or "titanio" in mat_lower:
            setup += 10.0  # Verificación de desgaste de insertos y test-cut
        elif "inoxidable" in mat_lower or "304" in mat_lower or "316" in mat_lower:
            setup += 5.0   # Herramental especializado
            
    # 5. Incremento por perfil geométrico
    if profile_type == "tubo":
        setup += 10.0  # Ajuste de garras de expansión interna o mandril tubular
    elif profile_type == "hexagono":
        setup += 5.0   # Pinzas hexagonales o alineación de mordazas indexadas
        
    return setup

def calculate_machining_quote(
    piece_length: float,  # mm
    piece_width: float = None,   # mm (optional, for pletina)
    piece_height: float = None,  # mm (optional, for pletina)
    density: float = 7.85,       # g/cm3
    material_price: float = 1.80, # EUR/kg
    machinability_factor: float = 1.0, # 0.1 to 4.0
    machine_hourly_rate: float = 55.0,  # EUR/hour
    operation_type: str = "completo", # desbaste, acabado, completo
    piece_volume: float = None,  # cm3
    setup_time_override: float = None, # minutes
    tool_percentage: float = 15.0, # % of machine cost
    margin_percentage: float = 25.0, # % of subtotal
    quantity: int = 1,
    profile_type: str = "pletina",  # pletina, redondo, tubo, hexagono
    piece_diameter: float = None,   # mm (for redondo/tubo)
    piece_thickness: float = None,  # mm (for tubo)
    piece_hexagon_flat: float = None, # mm (for hexagono)
    machine_type: str = None,
    material_name: str = None
):
    # Ensure fallback values are reasonable
    if not piece_width: piece_width = 50.0
    if not piece_height: piece_height = 50.0
    if not piece_diameter: piece_diameter = 50.0
    if not piece_thickness: piece_thickness = 5.0
    if not piece_hexagon_flat: piece_hexagon_flat = 30.0

    # 1. Bounding box & allowance (+3mm per face = +6mm total)
    raw_length = piece_length + 6.0
    
    if profile_type == "redondo":
        raw_diameter = piece_diameter + 6.0
        raw_width = raw_diameter
        raw_height = raw_diameter
        # volume = pi * r^2 * h
        raw_volume = (math.pi * (raw_diameter / 2.0) ** 2 * raw_length) / 1000.0  # mm3 to cm3
        
        # Finished volume estimate if not provided
        if piece_volume is None or piece_volume <= 0:
            piece_volume = (math.pi * (piece_diameter / 2.0) ** 2 * piece_length) / 1000.0 * 0.75

    elif profile_type == "tubo":
        raw_diameter = piece_diameter + 6.0
        raw_width = raw_diameter
        raw_height = raw_diameter
        
        finished_id = max(0.0, piece_diameter - 2.0 * piece_thickness)
        raw_id = max(0.0, finished_id - 6.0) # allowance inside increases material removal or decreases inner volume
        
        # volume = pi * (R_ext^2 - R_int^2) * h
        raw_volume = (math.pi * ((raw_diameter / 2.0) ** 2 - (raw_id / 2.0) ** 2) * raw_length) / 1000.0
        
        if piece_volume is None or piece_volume <= 0:
            piece_volume = (math.pi * ((piece_diameter / 2.0) ** 2 - (finished_id / 2.0) ** 2) * piece_length) / 1000.0 * 0.75

    elif profile_type == "hexagono":
        raw_flat = piece_hexagon_flat + 6.0
        raw_width = raw_flat
        # vertex-to-vertex = flat-to-flat / cos(30) = flat * 1.1547
        raw_height = raw_flat * 1.154700538
        
        # Area regular hexagon = (sqrt(3)/2) * S^2  (S = flat-to-flat)
        # Area = 0.86602540378 * S^2
        raw_volume = (0.86602540378 * (raw_flat ** 2) * raw_length) / 1000.0
        
        if piece_volume is None or piece_volume <= 0:
            piece_volume = (0.86602540378 * (piece_hexagon_flat ** 2) * piece_length) / 1000.0 * 0.75

    else:  # pletina
        profile_type = "pletina"
        raw_width = piece_width + 6.0
        raw_height = piece_height + 6.0
        raw_volume = (raw_length * raw_width * raw_height) / 1000.0
        
        if piece_volume is None or piece_volume <= 0:
            piece_volume = (piece_length * piece_width * piece_height) / 1000.0 * 0.75
    
    # Validation: piece volume cannot exceed raw volume
    if piece_volume > raw_volume:
        piece_volume = raw_volume * 0.9
        
    volume_to_remove = raw_volume - piece_volume
    if volume_to_remove < 0:
        volume_to_remove = 0.0

    # 3. Weights (kg)
    # volume (cm3) * density (g/cm3) = weight (g) -> / 1000 = kg
    raw_weight = (raw_volume * density) / 1000.0
    piece_weight = (piece_volume * density) / 1000.0
    removed_weight = max(0.0, raw_weight - piece_weight)

    # 4. Machining time estimation (minutes)
    if operation_type == "desbaste":
        base_removal_rate = 20.0
    elif operation_type == "acabado":
        base_removal_rate = 5.0
    else: # completo
        base_removal_rate = 12.0

    # Adjusted removal rate with material machinability
    adjusted_removal_rate = base_removal_rate * machinability_factor
    
    # Calculate machining time for a single piece
    if volume_to_remove > 0 and adjusted_removal_rate > 0:
        single_machining_time = volume_to_remove / adjusted_removal_rate
    else:
        single_machining_time = 2.0  # minimum machining time

    # Ensure a realistic minimum machining time
    if single_machining_time < 2.0:
        single_machining_time = 2.0

    # Total machining time for quantity
    total_machining_time = single_machining_time * quantity

    # 5. Setup time (minutes)
    if setup_time_override is not None:
        setup_time = setup_time_override
    else:
        # Determine maximum raw dimension for size check
        max_dim = max(
            piece_length,
            piece_width if piece_width else 0.0,
            piece_height if piece_height else 0.0,
            piece_diameter if piece_diameter else 0.0,
            piece_hexagon_flat if piece_hexagon_flat else 0.0
        )
        setup_time = calculate_automatic_setup_time(
            machine_type=machine_type,
            material_name=material_name,
            raw_weight=raw_weight,
            max_dimension=max_dim,
            profile_type=profile_type
        )

    # 6. Cost calculation
    # Material cost
    single_material_cost = raw_weight * material_price
    total_material_cost = single_material_cost * quantity

    # Machine cost
    total_time_hours = (total_machining_time + setup_time) / 60.0
    total_machine_cost = total_time_hours * machine_hourly_rate

    # Tool and consumables cost
    total_tool_cost = total_machine_cost * (tool_percentage / 100.0)

    # Subtotals
    subtotal = total_material_cost + total_machine_cost + total_tool_cost
    
    # Profit margin
    profit_margin_value = subtotal * (margin_percentage / 100.0)
    
    # Total price
    total_price = subtotal + profit_margin_value
    single_price = total_price / quantity

    return {
        "profile_type": profile_type,
        "raw_dimensions": {
            "length": round(raw_length, 2),
            "width": round(raw_width, 2),
            "height": round(raw_height, 2)
        },
        "piece_dimensions": {
            "length": round(piece_length, 2),
            "width": round(piece_width, 2),
            "height": round(piece_height, 2),
            "diameter": round(piece_diameter, 2) if profile_type in ["redondo", "tubo"] else None,
            "thickness": round(piece_thickness, 2) if profile_type == "tubo" else None,
            "hexagon_flat": round(piece_hexagon_flat, 2) if profile_type == "hexagono" else None
        },
        "volumes": {
            "raw_volume": round(raw_volume, 3),
            "piece_volume": round(piece_volume, 3),
            "volume_to_remove": round(volume_to_remove, 3)
        },
        "weights": {
            "raw_weight": round(raw_weight, 3),
            "piece_weight": round(piece_weight, 3),
            "removed_weight": round(removed_weight, 3)
        },
        "times": {
            "single_machining_time": round(single_machining_time, 2),
            "total_machining_time": round(total_machining_time, 2),
            "setup_time": round(setup_time, 2),
            "total_time": round(total_machining_time + setup_time, 2)
        },
        "costs": {
            "single_material_cost": round(single_material_cost, 2),
            "total_material_cost": round(total_material_cost, 2),
            "total_machine_cost": round(total_machine_cost, 2),
            "total_tool_cost": round(total_tool_cost, 2),
            "subtotal": round(subtotal, 2),
            "profit_margin_value": round(profit_margin_value, 2),
            "total_price": round(total_price, 2),
            "single_price": round(single_price, 2)
        },
        "config": {
            "quantity": quantity,
            "tool_percentage": tool_percentage,
            "margin_percentage": margin_percentage,
            "operation_type": operation_type
        }
    }

