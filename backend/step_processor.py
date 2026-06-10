import re
import os
import trimesh

def process_step_file(file_path: str):
    """
    Fase 2: Procesador Geométrico 3D Universal.
    Soporta formatos CAD (STEP, STP) y formatos de malla (STL, OBJ, GLB, GLTF, PLY, etc.).
    Extrae Bounding Box, calcula volumen real (o aproximado si no es estanco) y exporta a GLB.
    """
    filename = os.path.basename(file_path)
    base_name, ext = os.path.splitext(filename)
    ext = ext.lower()
    
    try:
        # Load file using trimesh (uses cascadio for STEP/STP)
        mesh = trimesh.load(file_path)
        
        # Determine bounding box and dimensions
        if isinstance(mesh, trimesh.Scene):
            # If it's a Scene (e.g. GLTF or STEP assembly), merge geometries or get bounds of the scene
            if len(mesh.geometry) > 0:
                merged = trimesh.util.concatenate(list(mesh.geometry.values()))
                extents = merged.extents
                volume_val = merged.volume
                mesh_to_export = merged
            else:
                extents = mesh.extents
                volume_val = mesh.volume
                mesh_to_export = mesh
        else:
            extents = mesh.extents
            volume_val = mesh.volume
            mesh_to_export = mesh
            
        length = float(extents[0])
        width = float(extents[1])
        height = float(extents[2])
        
        # Sort dimensions so that length is always the largest, width intermediate, height smallest
        dims = sorted([length, width, height], reverse=True)
        length, width, height = dims[0], dims[1], dims[2]
        
        # Volume conversion (typically trimesh assumes the file units are mm, so mm3 to cm3 -> /1000)
        # Check if the volume is valid (watertight mesh). If negative, zero, or extremely small, estimate it.
        bounding_box_vol = (length * width * height) / 1000.0  # cm3
        
        if volume_val is not None and volume_val > 0.001:
            piece_volume = volume_val / 1000.0  # mm3 to cm3
        else:
            # Fallback for non-watertight models (common in OBJ/STL/DXF files)
            piece_volume = bounding_box_vol * 0.65
            
        # Ensure piece volume doesn't exceed bounding box volume
        if piece_volume > bounding_box_vol:
            piece_volume = bounding_box_vol * 0.9
            
        # Export mesh to GLB format so that Three.js can render it
        glb_filename = f"{base_name}.glb"
        glb_path = os.path.join(os.path.dirname(file_path), glb_filename)
        
        # Save GLB
        mesh_to_export.export(glb_path, file_type='glb')
        
        return {
            "success": True,
            "piece_name": base_name,
            "dimensions": {
                "length": round(length, 2),
                "width": round(width, 2),
                "height": round(height, 2)
            },
            "volume": round(piece_volume, 3),
            "glb_url": f"/static/{glb_filename}",
            "message": f"Archivo 3D '{filename}' procesado y convertido a GLB con éxito."
        }
        
    except Exception as e:
        print(f"Error al procesar archivo 3D real ({filename}): {e}. Aplicando simulación de respaldo...")
        # Fallback to simulation
        return process_step_file_mock(file_path)

def process_step_file_mock(file_path: str):
    filename = os.path.basename(file_path)
    base_name = os.path.splitext(filename)[0]
    
    # Try to extract dimensions from filename (e.g. soporte_150x100x50.step)
    dim_match = re.search(r'(\d+)\s*[xX]\s*(\d+)\s*[xX]\s*(\d+)', filename)
    
    if dim_match:
        length = float(dim_match.group(1))
        width = float(dim_match.group(2))
        height = float(dim_match.group(3))
    else:
        length = 120.0
        width = 80.0
        height = 45.0

    bounding_box_vol = (length * width * height) / 1000.0  # cm3
    piece_volume = bounding_box_vol * 0.65

    return {
        "success": True,
        "piece_name": base_name,
        "dimensions": {
            "length": length,
            "width": width,
            "height": height
        },
        "volume": round(piece_volume, 3),
        "message": f"Procesamiento simulado de respaldo para '{filename}'."
    }
