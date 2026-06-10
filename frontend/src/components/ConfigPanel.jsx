import { useState, useEffect } from 'react'
import { apiUrl } from '../config'
import MaterialSelector from './MaterialSelector'
import MachineSelector from './MachineSelector'

// List of default materials to perform high-fidelity real-time physical estimations in the panel
const DEFAULT_MATERIALS = [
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

// Fallback machines in case API is offline or slow
const DEFAULT_MACHINES = [
  { id: 1, name: 'CMZ TC 35', capacity: 'Ø550 x 1350mm', hourly_rate: 55.0, machine_type: 'torno_cnc', description: 'Torno CNC de alta precisión' },
  { id: 2, name: 'CMZ TC 30 Y', capacity: 'Ø450 x 1000mm', hourly_rate: 50.0, machine_type: 'torno_cnc', description: 'Torno CNC con herramientas motorizadas' },
  { id: 4, name: 'OKUMA LB3000 2SP', capacity: 'Ø410 x 500mm', hourly_rate: 65.0, machine_type: 'torno_cnc', description: 'Torno CNC doble husillo' },
  { id: 6, name: 'OKUMA MULTUS U3000 P-300', capacity: 'Ø650 x 1000mm', hourly_rate: 85.0, machine_type: 'multitarea', description: 'Mecanizado integral 5 ejes' },
  { id: 10, name: 'MAZAK VTC 200 C', capacity: '1660 x 510 x 510mm', hourly_rate: 60.0, machine_type: 'fresadora_cnc', description: 'Centro de mecanizado vertical' },
  { id: 11, name: 'MAZAK VTC 530 C', capacity: '1740 x 530 x 510mm', hourly_rate: 70.0, machine_type: 'fresadora_cnc', description: 'Mecanizado pesado vertical' },
  { id: 12, name: 'DANOBAT RCU', capacity: 'Rectificadora cilíndrica', hourly_rate: 50.0, machine_type: 'rectificado', description: 'Rectificadora de precisión' },
  { id: 16, name: 'Torno Pinacho', capacity: 'Convencional manual', hourly_rate: 30.0, machine_type: 'convencional', description: 'Torno paralelo manual' },
  { id: 17, name: 'Fresadora Fexac', capacity: 'Convencional manual', hourly_rate: 30.0, machine_type: 'convencional', description: 'Fresadora universal manual' },
  { id: 18, name: 'Sierra DoALL', capacity: 'Sierra de cinta', hourly_rate: 15.0, machine_type: 'corte', description: 'Corte de barra' },
]

// Pure JS equivalent of the backend automatic setup time calculation logic
function calculateAutomaticSetupTime(machineType, materialName, rawWeight, maxDimension, profileType) {
  // 1. Tiempos base por tipo de máquina (en minutos)
  const baseTimes = {
    multitarea: 90.0,
    fresadora_cnc: 50.0,
    torno_cnc: 40.0,
    rectificado: 45.0,
    tallado: 60.0,
    brochado: 30.0,
    convencional: 20.0,
    corte: 10.0,
    deformacion: 25.0,
    automatizacion: 30.0,
    metrologia: 15.0,
    auxiliar: 15.0
  }

  // Tiempo base de setup (por defecto 30.0 si es desconocido)
  let setup = machineType ? (baseTimes[machineType] ?? 30.0) : 30.0

  // 2. Incremento por peso de la pieza (dificultad de amarre/carga)
  if (rawWeight > 50.0) {
    setup += 30.0  // Requiere grúa de taller
  } else if (rawWeight > 15.0) {
    setup += 15.0  // Carga pesada manual / elevación asistida
  }

  // 3. Incremento por tamaño físico (recorridos y alineaciones largas)
  if (maxDimension > 500.0) {
    setup += 15.0  // Requiere soporte / alineación extra
  }

  // 4. Incremento por dureza o tipo de material (calibración fina y cortes de prueba)
  if (materialName) {
    const matLower = materialName.toLowerCase()
    if (matLower.includes("toolox") || matLower.includes("f-522") || matLower.includes("titanio")) {
      setup += 10.0  // Verificación de desgaste de insertos y test-cut
    } else if (matLower.includes("inoxidable") || matLower.includes("304") || matLower.includes("316")) {
      setup += 5.0   // Herramental especializado
    }
  }

  // 5. Incremento por perfil geométrico
  if (profileType === "tubo") {
    setup += 10.0  // Ajuste de garras de expansión interna o mandril tubular
  } else if (profileType === "hexagono") {
    setup += 5.0   // Pinzas hexagonales o alineación de mordazas indexadas
  }

  return setup;
}

function ConfigPanel({
  config,
  onConfigChange,
  onCalculate,
  calculating,
  dimensions,
  onDimensionsChange
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [dbMaterials, setDbMaterials] = useState([])
  const [dbMachines, setDbMachines] = useState([])

  useEffect(() => {
    const fetchDbData = async () => {
      try {
        const matRes = await fetch(apiUrl('/api/materials'))
        if (matRes.ok) {
          const matData = await matRes.json()
          setDbMaterials(matData)
        }
      } catch (err) {
        console.warn("Error fetching materials in ConfigPanel:", err)
      }

      try {
        const macRes = await fetch(apiUrl('/api/machines'))
        if (macRes.ok) {
          const macData = await macRes.json()
          setDbMachines(macData)
        }
      } catch (err) {
        console.warn("Error fetching machines in ConfigPanel:", err)
      }
    }
    fetchDbData()
  }, [])

  const handleChange = (field, value) => {
    onConfigChange({ ...config, [field]: value })
  }

  const handleDimChange = (field, value) => {
    const numVal = value === '' ? '' : parseFloat(value) || 0
    onDimensionsChange({ ...dimensions, [field]: numVal })
  }

  // Calculate real-time physical metrics based on dimensions and material density
  const getRawCalculations = () => {
    const profile = dimensions?.profile_type || 'pletina'
    const l = parseFloat(dimensions?.largo) || 0
    const w = parseFloat(dimensions?.ancho) || 0
    const h = parseFloat(dimensions?.alto) || 0
    const dia = parseFloat(dimensions?.piece_diameter) || 0
    const th = parseFloat(dimensions?.piece_thickness) || 0
    const hex = parseFloat(dimensions?.piece_hexagon_flat) || 0
    const volumenPieza = parseFloat(dimensions?.volumenPieza) || 0

    if (l <= 0) return null

    // Determine the list of materials and machines to use
    const materialsList = dbMaterials.length > 0 ? dbMaterials : DEFAULT_MATERIALS
    const machinesList = dbMachines.length > 0 ? dbMachines : DEFAULT_MACHINES

    const matId = parseInt(config.material_id)
    const selectedMat = materialsList.find(m => m.id === matId)
    // database keys might be 'densidad' or 'density', 'precio_kg' or 'price_per_kg'
    const density = selectedMat ? (selectedMat.densidad ?? selectedMat.density ?? 7.85) : 7.85
    const priceKg = selectedMat ? (selectedMat.precio_kg ?? selectedMat.price_per_kg ?? 1.80) : 1.80
    const materialName = selectedMat ? (selectedMat.nombre ?? selectedMat.name ?? '') : ''

    // Exact backend raw volume calculations with allowance (+6mm) for setup time raw weight estimation
    const rawLength = l + 6.0
    let rawVolBackend = 0
    if (profile === 'redondo') {
      const rawDia = dia + 6.0
      rawVolBackend = (Math.PI * Math.pow(rawDia / 2.0, 2) * rawLength) / 1000.0
    } else if (profile === 'tubo') {
      const rawDia = dia + 6.0
      const finishedId = Math.max(0.0, dia - 2.0 * th)
      const rawId = Math.max(0.0, finishedId - 6.0)
      rawVolBackend = (Math.PI * (Math.pow(rawDia / 2.0, 2) - Math.pow(rawId / 2.0, 2)) * rawLength) / 1000.0
    } else if (profile === 'hexagono') {
      const rawFlat = hex + 6.0
      rawVolBackend = (0.86602540378 * Math.pow(rawFlat, 2) * rawLength) / 1000.0
    } else { // pletina
      const rawW = w + 6.0
      const rawH = h + 6.0
      rawVolBackend = (rawLength * rawW * rawH) / 1000.0
    }
    const rawWeightBackend = (rawVolBackend * density) / 1000.0 // kg

    // Current panel raw volume calculation (without allowance or as currently displayed in panel)
    let rawVol = 0 // in cm^3 (mm^3 / 1000)
    if (profile === 'pletina') {
      if (w > 0 && h > 0) {
        rawVol = (l * w * h) / 1000.0
      }
    } else if (profile === 'redondo') {
      if (dia > 0) {
        rawVol = (Math.PI * Math.pow(dia / 2, 2) * l) / 1000.0
      }
    } else if (profile === 'tubo') {
      if (dia > 0 && th > 0) {
        const finishedId = Math.max(0, dia - 2 * th)
        rawVol = (Math.PI * (Math.pow(dia / 2, 2) - Math.pow(finishedId / 2, 2)) * l) / 1000.0
      }
    } else if (profile === 'hexagono') {
      if (hex > 0) {
        rawVol = (0.8660254 * Math.pow(hex, 2) * l) / 1000.0
      }
    }

    if (rawVol <= 0) return null

    const rawWeight = (rawVol * density) / 1000.0 // kg
    const pieceWeight = (volumenPieza * density) / 1000.0 // kg
    const chipVol = Math.max(0, rawVol - volumenPieza)
    const chipWeight = Math.max(0, rawWeight - pieceWeight)
    const matCost = rawWeight * priceKg

    // Max dimension estimation
    const maxDim = Math.max(
      l,
      profile === 'pletina' ? w : 0,
      profile === 'pletina' ? h : 0,
      (profile === 'redondo' || profile === 'tubo') ? dia : 0,
      profile === 'hexagono' ? hex : 0
    )

    // Find machine info
    const macId = parseInt(config.machine_id)
    const selectedMac = machinesList.find(m => m.id === macId)
    const machineType = selectedMac ? selectedMac.machine_type : ''

    // Calculate automatic setup time
    const estSetup = calculateAutomaticSetupTime(machineType, materialName, rawWeightBackend, maxDim, profile)

    return {
      rawVolume: rawVol,
      rawWeight,
      pieceWeight,
      chipVol,
      chipWeight,
      matCost,
      density,
      priceKg,
      materialName: selectedMat ? (selectedMat.nombre ?? selectedMat.name ?? 'Acero Estándar') : 'Acero Estándar',
      estSetup
    }
  }

  const rawCalc = getRawCalculations()

  return (
    <div className={`card config-card ${collapsed ? 'collapsed' : ''} animate-fadeIn`}>
      {/* HEADER CARD */}
      <div 
        className="card-header flex justify-between items-center" 
        style={{ cursor: 'pointer', paddingBottom: '16px', borderBottom: '2px solid var(--accent-primary)' }} 
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="flex items-center gap-sm">
          <span className="icon">⚙️</span>
          <h4 style={{ margin: 0, fontSize: 'var(--text-md)', letterSpacing: '1px' }}>Configuración Técnica</h4>
        </div>
        <button className="btn-icon" style={{ background: 'none', border: 'none', color: 'var(--accent-secondary)', cursor: 'pointer' }}>
          {collapsed ? '➕' : '➖'}
        </button>
      </div>

      {!collapsed && (
        <div className="card-body flex flex-col gap-lg" style={{ paddingTop: '20px' }}>
          
          {/* SECCIÓN 1: Identificación del Proyecto */}
          <div className="config-section" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
            <div className="config-section-header">
              <span className="config-section-title">
                <span className="badge badge-dark">1</span>
                Identificación
              </span>
            </div>
            <div className="config-section-body">
              <div className="form-group">
                <label className="form-label">🏢 Cliente / Empresa</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Nombre de la empresa o cliente"
                  value={config.client_name || ''}
                  onChange={(e) => handleChange('client_name', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">⚙️ Nombre de la Pieza</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Ej. Eje de transmisión"
                  value={config.piece_name || ''}
                  onChange={(e) => handleChange('piece_name', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: Bruto de Partida */}
          <div className="config-section" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
            <div className="config-section-header">
              <span className="config-section-title">
                <span className="badge badge-dark">2</span>
                Material en Bruto (Stock)
              </span>
            </div>
            
            <div className="config-section-body">
              <div className="form-group">
                <label className="form-label">📐 Perfil de Partida</label>
                <select
                  className="select"
                  value={dimensions?.profile_type || 'pletina'}
                  onChange={(e) => {
                    onDimensionsChange({
                      ...dimensions,
                      profile_type: e.target.value
                    })
                  }}
                >
                  <option value="pletina">Pletina / Bloque Rectangular</option>
                  <option value="redondo">Barra Redonda (Cilíndrica)</option>
                  <option value="tubo">Tubo Redondo (Hollow)</option>
                  <option value="hexagono">Barra Hexagonal</option>
                </select>
              </div>

              {/* INPUTS DINÁMICOS SEGÚN PERFIL */}
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Largo (mm)</label>
                  <input
                    type="number"
                    className="input input-mono"
                    placeholder="0.0"
                    min="0"
                    step="0.1"
                    value={dimensions?.largo ?? ''}
                    onChange={(e) => handleDimChange('largo', e.target.value)}
                  />
                </div>

                {(!dimensions?.profile_type || dimensions.profile_type === 'pletina') && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Ancho (mm)</label>
                      <input
                        type="number"
                        className="input input-mono"
                        placeholder="0.0"
                        min="0"
                        step="0.1"
                        value={dimensions?.ancho ?? ''}
                        onChange={(e) => handleDimChange('ancho', e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                      <label className="form-label">Alto / Espesor (mm)</label>
                      <input
                        type="number"
                        className="input input-mono"
                        placeholder="0.0"
                        min="0"
                        step="0.1"
                        value={dimensions?.alto ?? ''}
                        onChange={(e) => handleDimChange('alto', e.target.value)}
                      />
                    </div>
                  </>
                )}

                {['redondo', 'tubo'].includes(dimensions?.profile_type) && (
                  <div className="form-group">
                    <label className="form-label">
                      {dimensions.profile_type === 'tubo' ? 'Diámetro Ext. (mm)' : 'Diámetro (mm)'}
                    </label>
                    <input
                      type="number"
                      className="input input-mono"
                      placeholder="0.0"
                      min="0"
                      step="0.1"
                      value={dimensions?.piece_diameter ?? ''}
                      onChange={(e) => handleDimChange('piece_diameter', e.target.value)}
                    />
                  </div>
                )}

                {dimensions?.profile_type === 'tubo' && (
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Espesor Pared (mm)</label>
                    <input
                      type="number"
                      className="input input-mono"
                      placeholder="0.0"
                      min="0"
                      step="0.1"
                      value={dimensions?.piece_thickness ?? ''}
                      onChange={(e) => handleDimChange('piece_thickness', e.target.value)}
                    />
                  </div>
                )}

                {dimensions?.profile_type === 'hexagono' && (
                  <div className="form-group">
                    <label className="form-label">Llave Caras (HEX mm)</label>
                    <input
                      type="number"
                      className="input input-mono"
                      placeholder="0.0"
                      min="0"
                      step="0.1"
                      value={dimensions?.piece_hexagon_flat ?? ''}
                      onChange={(e) => handleDimChange('piece_hexagon_flat', e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* VOLUMEN PIEZA FINAL */}
              <div className="form-group" style={{ borderTop: '1px solid var(--border-default)', paddingTop: '16px', marginTop: '8px' }}>
                <label className="form-label">📦 Volumen Acabado (cm³)</label>
                <input
                  type="number"
                  className="input input-mono"
                  placeholder="Automático (STEP) o manual"
                  min="0"
                  step="0.01"
                  value={dimensions?.volumenPieza ?? ''}
                  onChange={(e) => handleDimChange('volumenPieza', e.target.value)}
                />
              </div>

              {/* ESTIMACIÓN EN TIEMPO REAL DEL BRUTO */}
              {rawCalc && (
                <div style={{
                  marginTop: '12px',
                  padding: '16px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'rgba(239, 229, 66, 0.04)',
                  border: '1px solid var(--accent-primary)',
                  fontSize: 'var(--text-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-sm)',
                  boxShadow: 'var(--glow-primary)'
                }}>
                  <div style={{ 
                    fontWeight: 'bold', 
                    color: 'var(--accent-secondary)', 
                    fontSize: 'var(--text-xs)', 
                    textTransform: 'uppercase',
                    borderBottom: '1px solid var(--border-default)', 
                    paddingBottom: '8px', 
                    marginBottom: '4px'
                  }}>
                    📊 MÉTRICAS DEL STOCK
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-secondary">Peso Bruto:</span>
                    <span className="text-mono highlight">{rawCalc.rawWeight.toFixed(2)} kg</span>
                  </div>

                  {dimensions?.volumenPieza > 0 && (
                    <div className="flex justify-between">
                      <span className="text-secondary">Peso Neto:</span>
                      <span className="text-mono highlight" style={{ color: 'var(--accent-success)' }}>{rawCalc.pieceWeight.toFixed(2)} kg</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between" style={{ borderTop: '1px solid rgba(239, 229, 66, 0.25)', paddingTop: '8px', marginTop: '4px', fontWeight: 'bold' }}>
                    <span className="text-primary">Materia Prima:</span>
                    <span className="text-mono" style={{ color: 'var(--accent-secondary)' }}>{rawCalc.matCost.toFixed(2)} € / ud</span>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* SECCIÓN 3: Selección de Material y Máquina */}
          <div className="config-section" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
            <div className="config-section-header">
              <span className="config-section-title">
                <span className="badge badge-dark">3</span>
                Material y Maquinaria CNC
              </span>
            </div>
            <div className="config-section-body">
              <MaterialSelector
                value={config.material_id}
                onChange={(mat) => {
                  if (mat) {
                    handleChange('material_id', mat.id)
                  } else {
                    handleChange('material_id', '')
                  }
                }}
              />

              <MachineSelector
                value={config.machine_id}
                onChange={(mac) => {
                  if (mac) {
                    handleChange('machine_id', mac.id)
                  } else {
                    handleChange('machine_id', '')
                  }
                }}
              />
            </div>
          </div>

          {/* SECCIÓN 4: Proceso y Cantidad */}
          <div className="config-section" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
            <div className="config-section-header">
              <span className="config-section-title">
                <span className="badge badge-dark">4</span>
                Operación y Lote
              </span>
            </div>
            
            <div className="config-section-body">
              <div className="form-group">
                <label className="form-label">🛠️ Tipo de Operación</label>
                <select
                  className="select"
                  value={config.operation_type || 'completo'}
                  onChange={(e) => handleChange('operation_type', e.target.value)}
                >
                  <option value="completo">Completo (Desbaste + Acabado)</option>
                  <option value="desbaste">Sólo Desbaste (Rápido)</option>
                  <option value="acabado">Sólo Acabado (Precisión)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">🔢 Cantidad (Lote)</label>
                <input
                  type="number"
                  className="input input-mono"
                  min="1"
                  step="1"
                  value={config.quantity || 1}
                  onChange={(e) => handleChange('quantity', parseInt(e.target.value) || 1)}
                />
              </div>
            </div>
          </div>

          {/* SECCIÓN 5: Parámetros Financieros y Taller */}
          <div className="config-section" style={{ borderLeft: '3px solid var(--accent-secondary)' }}>
            <div className="config-section-header">
              <span className="config-section-title">
                <span className="badge badge-yellow">5</span>
                Costes y Margen (Avanzado)
              </span>
            </div>
            
            <div className="config-section-body">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">⚙️ Setup (min)</label>
                  <input
                    type="number"
                    className="input input-mono"
                    placeholder={rawCalc?.estSetup ? `Auto (${rawCalc.estSetup} min)` : "Auto"}
                    min="0"
                    value={config.setup_time_override ?? ''}
                    onChange={(e) => handleChange('setup_time_override', e.target.value === '' ? '' : parseFloat(e.target.value))}
                  />
                  {!config.setup_time_override && rawCalc?.estSetup && (
                    <span 
                      className="text-secondary" 
                      style={{ 
                        fontSize: 'var(--text-xxs)', 
                        marginTop: '4px', 
                        color: 'var(--accent-primary)', 
                        opacity: 0.85 
                      }}
                    >
                      Est. automático: <strong>{rawCalc.estSetup} min</strong>
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">📈 Margen (%)</label>
                  <input
                    type="number"
                    className="input input-mono"
                    placeholder="25"
                    min="0"
                    max="100"
                    value={config.margin_percentage ?? 25}
                    onChange={(e) => handleChange('margin_percentage', parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">🔥 Desgaste Herramienta (%)</label>
                <input
                  type="number"
                  className="input input-mono"
                  placeholder="15"
                  min="0"
                  value={config.tool_percentage ?? 15}
                  onChange={(e) => handleChange('tool_percentage', parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
          </div>

          {/* Calculate Button */}
          <button
            className="btn btn-primary w-full flex items-center justify-center gap-sm btn-glow"
            style={{ marginTop: '12px', height: '48px', fontSize: 'var(--text-base)', fontWeight: 'bold' }}
            onClick={onCalculate}
            disabled={calculating}
          >
            {calculating ? (
              <>
                <span className="loading-spinner spinner-white" />
                Procesando Cotización...
              </>
            ) : (
              <>
                <span>⚡</span>
                CALCULAR PRESUPUESTO
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}

export default ConfigPanel
// Hecho por: Nicolás Cabello Alonso
