import { useState, useEffect } from 'react'
import { apiUrl } from '../config'

function MachineSelector({ value, onChange }) {
  const [machines, setMachines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Default machines for offline mode
  const defaultMachines = [
    { id: 1, name: 'CMZ TC 35', capacity: 'Ø550 x 1350mm', hourly_rate: 55.0, machine_type: 'torno_cnc', description: 'Torno CNC de alta precisión' },
    { id: 2, name: 'CMZ TC 30 Y', capacity: 'Ø450 x 1000mm', hourly_rate: 50.0, machine_type: 'torno_cnc', description: 'Torno CNC con herramientas motorizadas' },
    { id: 4, name: 'OKUMA LB3000 2SP', capacity: 'Ø410 x 500mm', hourly_rate: 65.0, machine_type: 'torno_cnc', description: 'Torno CNC doble husillo' },
    { id: 6, name: 'OKUMA MULTUS U3000 P-300', capacity: 'Ø650 x 1000mm', hourly_rate: 85.0, machine_type: 'multitarea', description: 'Multitarea integral 5 ejes' },
    { id: 10, name: 'MAZAK VTC 200 C', capacity: '1660 x 510 x 510mm', hourly_rate: 60.0, machine_type: 'fresadora_cnc', description: 'Centro de mecanizado vertical' },
    { id: 11, name: 'MAZAK VTC 530 C', capacity: '1740 x 530 x 510mm', hourly_rate: 70.0, machine_type: 'fresadora_cnc', description: 'Mecanizado pesado vertical' },
    { id: 12, name: 'DANOBAT RCU', capacity: 'Rectificadora cilíndrica', hourly_rate: 50.0, machine_type: 'rectificadora', description: 'Rectificadora de precisión' },
    { id: 16, name: 'Torno Pinacho', capacity: 'Convencional manual', hourly_rate: 30.0, machine_type: 'torno_convencional', description: 'Torno paralelo manual' },
    { id: 17, name: 'Fresadora Fexac', capacity: 'Convencional manual', hourly_rate: 30.0, machine_type: 'fresadora_convencional', description: 'Fresadora universal manual' },
    { id: 18, name: 'Sierra DoALL', capacity: 'Sierra de cinta', hourly_rate: 15.0, machine_type: 'sierra', description: 'Corte de barra' },
  ]

  useEffect(() => {
    const fetchMachines = async () => {
      try {
        const res = await fetch(apiUrl('/api/machines'), { signal: AbortSignal.timeout(5000) })
        if (!res.ok) throw new Error('Error al cargar máquinas')
        const data = await res.json()
        setMachines(data)
        setError(null)
      } catch {
        setMachines(defaultMachines)
        setError('offline')
      } finally {
        setLoading(false)
      }
    }
    fetchMachines()
  }, [])

  // Group machines by type
  const groupedMachines = machines.reduce((groups, mac) => {
    const type = mac.machine_type || 'otros'
    if (!groups[type]) groups[type] = []
    groups[type].push(mac)
    return groups
  }, {})

  const typeLabels = {
    torno_cnc: 'Tornos CNC',
    multitarea: 'Multitarea / 5 Ejes',
    fresadora_cnc: 'Fresadoras / Centros CNC',
    rectificadora: 'Rectificadoras',
    talladora: 'Tallado de Engranajes',
    brochadora: 'Brochadoras',
    torno_convencional: 'Torno Convencional',
    fresadora_convencional: 'Fresadora Convencional',
    sierra: 'Sierras y Auxiliares',
    corte: 'Corte por Plasma',
    conformacion: 'Conformado y Prensas',
    marcado: 'Marcado y Trazabilidad',
    metrologia: 'Metrología y Control'
  }

  const selectedMachine = machines.find(m => m.id == value)

  return (
    <div className="form-group">
      <label className="form-label">Máquina Requerida</label>
      {loading ? (
        <div className="flex items-center gap-sm">
          <span className="loading-spinner" />
          <span className="text-secondary" style={{ fontSize: 'var(--text-xs)' }}>Cargando inventario de máquinas...</span>
        </div>
      ) : (
        <>
          <select
            className="select select-mono"
            value={value || ''}
            onChange={(e) => {
              const mac = machines.find(m => m.id === parseInt(e.target.value))
              onChange(mac)
            }}
          >
            <option value="">— Seleccionar máquina CNC / Taller —</option>
            {Object.keys(groupedMachines).map(groupKey => (
              <optgroup key={groupKey} label={typeLabels[groupKey] || groupKey.toUpperCase()}>
                {groupedMachines[groupKey].map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.hourly_rate.toFixed(0)} €/h)
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {selectedMachine && (
            <div className="flex flex-column gap-xs" style={{ marginTop: 'var(--space-xs)' }}>
              <div className="flex justify-between">
                <span className="badge badge-cyan" style={{ textTransform: 'capitalize' }}>
                  {typeLabels[selectedMachine.machine_type] || selectedMachine.machine_type}
                </span>
                <span className="badge badge-orange">
                  {selectedMachine.hourly_rate.toFixed(0)} €/hora
                </span>
              </div>
              {selectedMachine.capacity && (
                <div className="text-secondary" style={{ fontSize: 'var(--text-xs)' }}>
                  <strong>Capacidad:</strong> {selectedMachine.capacity}
                </div>
              )}
              {selectedMachine.description && (
                <div className="text-muted" style={{ fontSize: 'var(--text-xxs)', fontStyle: 'italic' }}>
                  {selectedMachine.description}
                </div>
              )}
            </div>
          )}
          {error === 'offline' && (
            <span className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '4px' }}>
              ⚠ Usando inventario predeterminado (modo offline)
            </span>
          )}
        </>
      )}
    </div>
  )
}

export default MachineSelector
// Hecho por: Nicolás Cabello Alonso
