import { useState, useEffect } from 'react'
import { apiUrl } from '../config'

function MaterialSelector({ value, onChange }) {
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Default materials for offline mode
  const defaultMaterials = [
    { id: 1, nombre: 'Acero F-114 (SAE 1010)', densidad: 7.85, precio_kg: 1.80 },
    { id: 2, nombre: 'Acero F-125 (SAE 1045)', densidad: 7.85, precio_kg: 2.10 },
    { id: 3, nombre: 'Acero Inoxidable 304', densidad: 8.00, precio_kg: 4.50 },
    { id: 4, nombre: 'Acero Inoxidable 316', densidad: 8.00, precio_kg: 5.80 },
    { id: 5, nombre: 'Aluminio 6061-T6', densidad: 2.70, precio_kg: 3.50 },
    { id: 6, nombre: 'Aluminio 7075-T6', densidad: 2.81, precio_kg: 6.20 },
    { id: 7, nombre: 'Bronce SAE 40', densidad: 8.80, precio_kg: 9.50 },
    { id: 8, nombre: 'Latón', densidad: 8.50, precio_kg: 7.20 },
    { id: 9, nombre: 'Cobre', densidad: 8.96, precio_kg: 8.80 },
    { id: 10, nombre: 'Titanio Gr.5 (Ti-6Al-4V)', densidad: 4.43, precio_kg: 35.00 },
    { id: 11, nombre: 'Nylon 6', densidad: 1.14, precio_kg: 5.00 },
    { id: 12, nombre: 'POM (Delrin)', densidad: 1.41, precio_kg: 6.00 },
  ]

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const res = await fetch(apiUrl('/api/materials'), { signal: AbortSignal.timeout(5000) })
        if (!res.ok) throw new Error('Error al cargar materiales')
        const data = await res.json()
        setMaterials(data)
        setError(null)
      } catch {
        setMaterials(defaultMaterials)
        setError('offline')
      } finally {
        setLoading(false)
      }
    }
    fetchMaterials()
  }, [])

  const selectedMaterial = materials.find(m => m.id == value)

  return (
    <div className="form-group">
      <label className="form-label">Material</label>
      {loading ? (
        <div className="flex items-center gap-sm">
          <span className="loading-spinner" />
          <span className="text-secondary" style={{ fontSize: 'var(--text-xs)' }}>Cargando materiales...</span>
        </div>
      ) : (
        <>
          <select
            className="select"
            value={value || ''}
            onChange={(e) => {
              const mat = materials.find(m => m.id === parseInt(e.target.value))
              onChange(mat)
            }}
          >
            <option value="">— Seleccionar material —</option>
            {materials.map(m => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
          {selectedMaterial && (
            <div className="flex justify-between" style={{ marginTop: 'var(--space-xs)' }}>
              <span className="badge badge-cyan">
                ρ {selectedMaterial.densidad} g/cm³
              </span>
              <span className="badge badge-orange">
                {selectedMaterial.precio_kg.toFixed(2)} €/kg
              </span>
            </div>
          )}
          {error === 'offline' && (
            <span className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '4px' }}>
              ⚠ Usando materiales predeterminados (modo offline)
            </span>
          )}
        </>
      )}
    </div>
  )
}

export default MaterialSelector
// Hecho por: Nicolás Cabello Alonso
