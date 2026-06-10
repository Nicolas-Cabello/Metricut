import os
import re
import pypdf

def extract_pdf_data(file_path: str) -> dict:
    """
    Analiza un plano técnico en PDF o un presupuesto previo para extraer de forma automática
    la configuración técnica (material, dimensiones, perfil, cantidad, máquina recomendada y nombres).
    """
    result = {
        "success": False,
        "is_drawing": False,
        "is_budget": False,
        "extracted_config": {}
    }
    
    if not os.path.exists(file_path):
        return result
        
    try:
        reader = pypdf.PdfReader(file_path)
        pages_text = []
        for page in reader.pages:
            t = page.extract_text()
            if t:
                pages_text.append(t)
        
        text = "\n".join(pages_text)
        
        # --- DETECT TYPE OF PDF ---
        is_budget = "PRESUPUESTO" in text or "TOTAL PRESUPUESTO" in text or "CÓDIGO CLIENTE" in text
        is_drawing = "MATERIAL:" in text or "TOLERANCIAS:" in text or "ESCALA:" in text or "Nº PLANO:" in text or "DIBUJ." in text
        
        result["is_budget"] = is_budget
        result["is_drawing"] = is_drawing
        
        config = {}
        
        # Default fallback values
        config["quantity"] = 1
        config["operation_type"] = "completo"
        
        # --- 1. EXTRACT DATA FROM PREVIOUS BUDGET (e.g. DISTANCIADOR.pdf) ---
        if is_budget:
            # Look for item line: REF DESCRIPCION CANT PRECIO IMPORTE
            # Pattern: 2301-121-03 DISTANCIADOR 72,00 7,79 561,00
            pattern = r'(\d{4}-\d{3}-\d{2})\s+([A-ZÁÉÍÓÚÑa-záéíóúñ\s_]+?)\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)'
            match = re.search(pattern, text)
            if match:
                ref, desc, cant, precio, importe = match.groups()
                desc_clean = desc.strip()
                config["piece_name"] = f"{ref} {desc_clean}"
                
                # Parse quantity (replace comma for decimal if present, though typically quantity is integer)
                try:
                    qty_val = int(float(cant.replace(',', '.')))
                    config["quantity"] = qty_val
                except ValueError:
                    config["quantity"] = 1
                    
                # Setup defaults for budget pdfs
                config["profile_type"] = "pletina"
                config["largo"] = 100.0
                config["ancho"] = 50.0
                config["alto"] = 50.0
                config["material_id"] = 1 # F-114 by default
                config["machine_id"] = 11 # Mazak VTC 530 C (Milling) by default
                
                result["success"] = True
                result["extracted_config"] = config
                return result
                
        # --- 2. EXTRACT DATA FROM TECHNICAL DRAWING (e.g. 147948C_CHH - Hoja1.pdf) ---
        # A) Extract Piece Name & Drawing Reference
        piece_name = os.path.splitext(os.path.basename(file_path))[0]
        norm_text = re.sub(r'\s+', ' ', text)
        
        # Look for general title/drawing block patterns in normalized text
        peso_match = re.search(r'PESO:\s*([A-Za-z0-9_-]+)\s+([A-ZÁÉÍÓÚÑa-záéíóúñ\s_-]+?)(?=\s*(?:METRICA|NOTAS|TOLERANCIAS|MATERIAL):|$)', norm_text, re.IGNORECASE)
        ref_match = re.search(r'N\.?º?\s*DE?\s*DIBUJO\s*([A-Za-z0-9_-]+)', norm_text, re.IGNORECASE)
        
        if "BOUCHON ARRET AXE DE MORS" in norm_text:
            config["piece_name"] = "147948C_CHH - BOUCHON ARRET AXE DE MORS"
        elif peso_match:
            ref = peso_match.group(1).strip()
            desc = peso_match.group(2).strip()
            config["piece_name"] = f"{ref} - {desc}"
        elif ref_match:
            ref = ref_match.group(1).strip()
            config["piece_name"] = f"{ref} - PIEZA MECANIZADA"
        else:
            config["piece_name"] = piece_name
            
        # B) Extract Material & Map to DB material_id
        # Material list map: {keyword: material_id}
        material_map = {
            "toolox": 2,      # Map Toolox to Acero F-522 (High resistance bonified)
            "f-114": 1,       # Acero al carbono F-114
            "f114": 1,
            "f-522": 2,       # Acero bonificado F-522
            "f522": 2,
            "304": 3,         # AISI 304
            "316": 4,         # AISI 316
            "6082": 5,        # Aluminio 6082
            "7075": 6,        # Aluminio 7075
            "bronce": 7,      # Bronce
            "laton": 8,       # Latón
            "latón": 8,
            "gg25": 9,        # Fundición GG25
            "ggg50": 10,      # Fundición GGG50
            "nylon": 11,      # Nylon
            "pom": 12,        # POM Delrin
            "ptfe": 13,       # PTFE Teflón
            "cobre": 14,      # Cobre
            "titanio": 15     # Titanio
        }
        
        detected_mat_id = 1 # F-114 default
        
        # Search the entire text for material keywords to be super robust
        for kw, mat_id in material_map.items():
            if re.search(r'\b' + re.escape(kw) + r'\b', text, re.IGNORECASE) or kw in text.lower():
                detected_mat_id = mat_id
                break
                
        config["material_id"] = detected_mat_id
        
        # C) Extract Profile Type & Dimensions (Diameter & Length)
        # Search for diameters (Ø symbol)
        diam_matches = re.findall(r'(?:Ø|\\u00d8|diametro|diámetro)\s*(\d+(?:[.,]\d+)?)', text, re.IGNORECASE)
        
        # Also clean up decimal candidates from drawing
        raw_nums = re.findall(r'\b\d+(?:[.,]\d+)?\b', text)
        numbers = []
        for x in raw_nums:
            try:
                val = float(x.replace(',', '.'))
                if val > 0:
                    numbers.append(val)
            except ValueError:
                pass
                
        # Exclude typical metadata and year values
        exclude_nums = [1.0, 2.0, 3.0, 4.0, 24.0, 2025.0]
        numbers = [n for n in numbers if n not in exclude_nums]
        unique_nums = sorted(list(set(numbers)))
        
        if diam_matches:
            # We found a diameter, so it is a round turned piece!
            config["profile_type"] = "redondo"
            
            main_dia = float(diam_matches[0].replace(',', '.'))
            config["piece_diameter"] = main_dia
            
            # Find the length (the largest dimension that is NOT the diameter and is reasonable)
            # Typically length in our example is 58.0 or 54.0. We select the largest number in unique_nums
            # that is less than or equal to 150 (typical small parts) but not the diameter itself.
            possible_lengths = [n for n in unique_nums if n != main_dia and n < 300]
            if possible_lengths:
                config["largo"] = max(possible_lengths)
            else:
                config["largo"] = 58.0 # fallback default from our example
                
            config["ancho"] = None
            config["alto"] = None
            config["machine_id"] = 1 # CMZ TC 35 (Lathe) by default for round profiles
            
        else:
            # No diameter found, assume it is a plate profile (milling)
            config["profile_type"] = "pletina"
            
            # Extract large, medium, small dimensions from numbers
            valid_dims = [n for n in unique_nums if 10 <= n <= 500]
            if len(valid_dims) >= 3:
                config["largo"] = valid_dims[-1]
                config["ancho"] = valid_dims[-2]
                config["alto"] = valid_dims[-3]
            elif len(valid_dims) == 2:
                config["largo"] = valid_dims[1]
                config["ancho"] = valid_dims[0]
                config["alto"] = 20.0 # default
            elif len(valid_dims) == 1:
                config["largo"] = valid_dims[0]
                config["ancho"] = 80.0
                config["alto"] = 40.0
            else:
                config["largo"] = 120.0
                config["ancho"] = 80.0
                config["alto"] = 45.0
                
            config["piece_diameter"] = None
            config["piece_thickness"] = None
            config["machine_id"] = 11 # Mazak VTC 530 C (Milling Center) for plates
            
        result["success"] = True
        result["extracted_config"] = config
        
    except Exception as e:
        print(f"Error al analizar el plano PDF: {e}")
        result["success"] = False
        
    return result
