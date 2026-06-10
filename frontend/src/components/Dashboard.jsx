import { useState } from 'react'
import { apiUrl } from '../config'
import FileUpload from './FileUpload'
import Viewer3D from './Viewer3D'
import ConfigPanel from './ConfigPanel'
import QuoteResult from './QuoteResult'
import QuoteHistory from './QuoteHistory'

function Dashboard() {
  // Config state
  const [config, setConfig] = useState({
    client_name: 'Cliente General',
    piece_name: 'Pieza MetriCut',
    material_id: '',
    machine_id: '',
    operation_type: 'completo',
    quantity: 1,
    setup_time_override: '',
    tool_percentage: 15,
    margin_percentage: 25
  })

  // Physical dimensions state
  const [dimensions, setDimensions] = useState({
    profile_type: 'pletina',
    largo: '',
    ancho: '',
    alto: '',
    piece_diameter: '',
    piece_thickness: '',
    piece_hexagon_flat: '',
    volumenPieza: ''
  })

  // Independent Files state
  const [uploaded3DFile, setUploaded3DFile] = useState(null)
  const [uploadedPdfFile, setUploadedPdfFile] = useState(null)
  const [file3DUploading, setFile3DUploading] = useState(false)
  const [filePdfUploading, setFilePdfUploading] = useState(false)
  const [modelUrl, setModelUrl] = useState(null)
  const [pdfUrl, setPdfUrl] = useState(null)
  const [filePathStep, setFilePathStep] = useState(null)
  const [filePathPdf2d, setFilePathPdf2d] = useState(null)

  // Results state
  const [result, setResult] = useState(null)
  const [calculating, setCalculating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [historyTrigger, setHistoryTrigger] = useState(0)

  // Handle 3D CAD Upload
  const handle3DFileSelect = async (file) => {
    if (!file) {
      setUploaded3DFile(null)
      setModelUrl(null)
      setFilePathStep(null)
      return
    }

    setUploaded3DFile(file)

    // Show direct GLB immediately in the canvas
    if (file.name.toLowerCase().endsWith('.glb')) {
      const url = URL.createObjectURL(file)
      setModelUrl(url)
    }

    setFile3DUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(apiUrl('/api/upload'), {
        method: 'POST',
        body: formData
      })
      if (!res.ok) throw new Error('Error al subir archivo 3D')
      const data = await res.json()
      
      if (data.success && data.is_3d) {
        setFilePathStep(data.file_path)
        if (data.glb_url) {
          setModelUrl(apiUrl(data.glb_url))
        }
        
        if (data.dimensions) {
          setDimensions(prev => ({
            ...prev,
            profile_type: 'pletina',
            largo: data.dimensions.length || '',
            ancho: data.dimensions.width || '',
            alto: data.dimensions.height || '',
            volumenPieza: data.volume || ''
          }))
        }
        
        if (data.piece_name) {
          setConfig(prev => ({
            ...prev,
            piece_name: data.piece_name
          }))
        }
      }
    } catch (err) {
      console.error('Error uploading 3D file:', err)
      const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name
      setConfig(prev => ({
        ...prev,
        piece_name: baseName
      }))
    } finally {
      setFile3DUploading(false)
    }
  }

  // Handle Plano 2D PDF Upload
  const handlePdfFileSelect = async (file) => {
    if (!file) {
      setUploadedPdfFile(null)
      setPdfUrl(null)
      setFilePathPdf2d(null)
      return
    }

    setUploadedPdfFile(file)
    setFilePdfUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(apiUrl('/api/upload'), {
        method: 'POST',
        body: formData
      })
      if (!res.ok) throw new Error('Error al subir plano PDF')
      const data = await res.json()

      if (data.success && data.is_pdf_2d) {
        setFilePathPdf2d(data.file_path)
        setPdfUrl(apiUrl(data.pdf_url))
        
        // Auto-populate technical configuration from PDF drawing/budget extraction!
        if (data.extracted_config) {
          const ext = data.extracted_config
          
          setConfig(prev => ({
            ...prev,
            piece_name: ext.piece_name || prev.piece_name,
            material_id: ext.material_id !== undefined ? String(ext.material_id) : prev.material_id,
            machine_id: ext.machine_id !== undefined ? String(ext.machine_id) : prev.machine_id,
            quantity: ext.quantity !== undefined ? ext.quantity : prev.quantity,
            operation_type: ext.operation_type || prev.operation_type
          }))
          
          setDimensions(prev => ({
            ...prev,
            profile_type: ext.profile_type || prev.profile_type,
            largo: ext.largo !== undefined && ext.largo !== null ? String(ext.largo) : prev.largo,
            ancho: ext.ancho !== undefined && ext.ancho !== null ? String(ext.ancho) : '',
            alto: ext.alto !== undefined && ext.alto !== null ? String(ext.alto) : '',
            piece_diameter: ext.piece_diameter !== undefined && ext.piece_diameter !== null ? String(ext.piece_diameter) : '',
            piece_thickness: ext.piece_thickness !== undefined && ext.piece_thickness !== null ? String(ext.piece_thickness) : '',
            piece_hexagon_flat: ext.piece_hexagon_flat !== undefined && ext.piece_hexagon_flat !== null ? String(ext.piece_hexagon_flat) : ''
          }))
        }
      }
    } catch (err) {
      console.error('Error uploading PDF file:', err)
    } finally {
      setFilePdfUploading(false)
    }
  }

  const handleRemove3D = () => {
    setUploaded3DFile(null)
    setModelUrl(null)
    setFilePathStep(null)
  }

  const handleRemovePdf = () => {
    setUploadedPdfFile(null)
    setPdfUrl(null)
    setFilePathPdf2d(null)
  }

  // Cost calculation trigger
  const handleCalculate = async () => {
    const profile = dimensions.profile_type || 'pletina'
    
    if (profile === 'pletina') {
      if (!dimensions.largo || !dimensions.ancho || !dimensions.alto) {
        alert('Por favor, introduce las dimensiones (Largo, Ancho, Alto) de la pletina.')
        return
      }
    } else if (profile === 'redondo') {
      if (!dimensions.largo || !dimensions.piece_diameter) {
        alert('Por favor, introduce el diámetro y el largo de la barra redonda.')
        return
      }
    } else if (profile === 'tubo') {
      if (!dimensions.largo || !dimensions.piece_diameter || !dimensions.piece_thickness) {
        alert('Por favor, introduce el diámetro, espesor de pared y largo del tubo redondo.')
        return
      }
    } else if (profile === 'hexagono') {
      if (!dimensions.largo || !dimensions.piece_hexagon_flat) {
        alert('Por favor, introduce la llave (ancho entre caras) y largo de la barra hexagonal.')
        return
      }
    }

    if (!config.material_id) {
      alert('Por favor, selecciona un material de la lista.')
      return
    }
    if (!config.machine_id) {
      alert('Por favor, selecciona una máquina CNC/taller de la lista.')
      return
    }

    setCalculating(true)
    
    const payload = {
      piece_length: parseFloat(dimensions.largo),
      piece_width: profile === 'pletina' ? parseFloat(dimensions.ancho) : null,
      piece_height: profile === 'pletina' ? parseFloat(dimensions.alto) : null,
      profile_type: profile,
      piece_diameter: ['redondo', 'tubo'].includes(profile) ? parseFloat(dimensions.piece_diameter) : null,
      piece_thickness: profile === 'tubo' ? parseFloat(dimensions.piece_thickness) : null,
      piece_hexagon_flat: profile === 'hexagono' ? parseFloat(dimensions.piece_hexagon_flat) : null,
      material_id: parseInt(config.material_id),
      machine_id: parseInt(config.machine_id),
      operation_type: config.operation_type,
      piece_volume: dimensions.volumenPieza ? parseFloat(dimensions.volumenPieza) : null,
      setup_time_override: config.setup_time_override !== '' ? parseFloat(config.setup_time_override) : null,
      tool_percentage: parseFloat(config.tool_percentage),
      margin_percentage: parseFloat(config.margin_percentage),
      quantity: parseInt(config.quantity)
    }

    try {
      const res = await fetch(apiUrl('/api/calculate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) throw new Error('Error en el cálculo')
      const data = await res.json()
      setResult(data)
      
      setTimeout(() => {
        document.querySelector('.quote-result-container')?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (err) {
      console.error('Error calculating quote:', err)
      simulateOfflineCalculation()
    } finally {
      setCalculating(false)
    }
  }

  // Simulated calculation in case backend is offline
  const simulateOfflineCalculation = () => {
    const profile = dimensions.profile_type || 'pletina'
    const l = parseFloat(dimensions.largo) || 100
    const w = parseFloat(dimensions.ancho) || 50
    const h = parseFloat(dimensions.alto) || 50
    const dia = parseFloat(dimensions.piece_diameter) || 50
    const th = parseFloat(dimensions.piece_thickness) || 5
    const hex = parseFloat(dimensions.piece_hexagon_flat) || 30
    const q = parseInt(config.quantity) || 1

    const raw_l = l + 6
    let raw_w = w + 6
    let raw_h = h + 6
    let raw_vol = 0
    let piece_vol = 0

    if (profile === 'redondo') {
      const raw_dia = dia + 6
      raw_w = raw_dia
      raw_h = raw_dia
      raw_vol = (Math.PI * Math.pow(raw_dia / 2, 2) * raw_l) / 1000.0
      piece_vol = parseFloat(dimensions.volumenPieza) || ((Math.PI * Math.pow(dia / 2, 2) * l) / 1000.0) * 0.75
    } else if (profile === 'tubo') {
      const raw_dia = dia + 6
      raw_w = raw_dia
      raw_h = raw_dia
      const finished_id = Math.max(0.0, dia - 2 * th)
      const raw_id = Math.max(0.0, finished_id - 6.0)
      raw_vol = (Math.PI * (Math.pow(raw_dia / 2, 2) - Math.pow(raw_id / 2, 2)) * raw_l) / 1000.0
      piece_vol = parseFloat(dimensions.volumenPieza) || ((Math.PI * (Math.pow(dia / 2, 2) - Math.pow(finished_id / 2, 2)) * l) / 1000.0) * 0.75
    } else if (profile === 'hexagono') {
      const raw_flat = hex + 6
      raw_w = raw_flat
      raw_h = raw_flat * 1.154700538
      raw_vol = (0.86602540378 * Math.pow(raw_flat, 2) * raw_l) / 1000.0
      piece_vol = parseFloat(dimensions.volumenPieza) || ((0.86602540378 * Math.pow(hex, 2) * l) / 1000.0) * 0.75
    } else {
      raw_vol = (raw_l * raw_w * raw_h) / 1000.0
      piece_vol = parseFloat(dimensions.volumenPieza) || ((l * w * h) / 1000.0) * 0.75
    }

    if (piece_vol > raw_vol) {
      piece_vol = raw_vol * 0.9
    }
    const rem_vol = Math.max(0.0, raw_vol - piece_vol)

    const density = 7.85 // Steel F-114
    const mat_price = 1.8
    const raw_weight = (raw_vol * density) / 1000.0
    const piece_weight = (piece_vol * density) / 1000.0

    const single_machining_time = Math.max(2.0, rem_vol / (12.0 * 1.0))
    const total_machining_time = single_machining_time * q
    const setup_time = config.setup_time_override !== '' ? parseFloat(config.setup_time_override) : 30.0

    const total_mat_cost = raw_weight * mat_price * q
    const total_machine_cost = ((total_machining_time + setup_time) / 60.0) * 55.0
    const total_tool_cost = total_machine_cost * (config.tool_percentage / 100.0)

    const subtotal = total_mat_cost + total_machine_cost + total_tool_cost
    const margin_val = subtotal * (config.margin_percentage / 100.0)
    const total = subtotal + margin_val

    setResult({
      profile_type: profile,
      raw_dimensions: { length: raw_l, width: raw_w, height: raw_h },
      piece_dimensions: { 
        length: l, 
        width: profile === 'pletina' ? w : null, 
        height: profile === 'pletina' ? h : null,
        diameter: ['redondo', 'tubo'].includes(profile) ? dia : null,
        thickness: profile === 'tubo' ? th : null,
        hexagon_flat: profile === 'hexagono' ? hex : null
      },
      volumes: { raw_volume: raw_vol, piece_volume: piece_vol, volume_to_remove: rem_vol },
      weights: { raw_weight, piece_weight, removed_weight: raw_weight - piece_weight },
      times: {
        single_machining_time: roundNum(single_machining_time),
        total_machining_time: roundNum(total_machining_time),
        setup_time: roundNum(setup_time),
        total_time: roundNum(total_machining_time + setup_time)
      },
      costs: {
        single_material_cost: roundNum(total_mat_cost / q),
        total_material_cost: roundNum(total_mat_cost),
        total_machine_cost: roundNum(total_machine_cost),
        total_tool_cost: roundNum(total_tool_cost),
        subtotal: roundNum(subtotal),
        profit_margin_value: roundNum(margin_val),
        total_price: roundNum(total),
        single_price: roundNum(total / q)
      },
      config: {
        quantity: q,
        tool_percentage: config.tool_percentage,
        margin_percentage: config.margin_percentage,
        operation_type: config.operation_type
      },
      material_name: 'Acero F-114 (Modo Offline)',
      machine_name: 'CMZ TC 35 (Modo Offline)'
    })

    setTimeout(() => {
      document.querySelector('.quote-result-container')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const roundNum = (n) => Math.round(n * 100) / 100

  // Save quote history handler
  const handleSaveQuote = async () => {
    if (!result) return null
    setSaving(true)

    const profile = dimensions.profile_type || 'pletina'
    const payload = {
      client_name: config.client_name,
      piece_name: config.piece_name,
      piece_length: parseFloat(dimensions.largo),
      piece_width: profile === 'pletina' ? parseFloat(dimensions.ancho) : null,
      piece_height: profile === 'pletina' ? parseFloat(dimensions.alto) : null,
      profile_type: profile,
      piece_diameter: ['redondo', 'tubo'].includes(profile) ? parseFloat(dimensions.piece_diameter) : null,
      piece_thickness: profile === 'tubo' ? parseFloat(dimensions.piece_thickness) : null,
      piece_hexagon_flat: profile === 'hexagono' ? parseFloat(dimensions.piece_hexagon_flat) : null,
      material_id: parseInt(config.material_id),
      machine_id: parseInt(config.machine_id),
      operation_type: config.operation_type,
      piece_volume: dimensions.volumenPieza ? parseFloat(dimensions.volumenPieza) : null,
      setup_time_override: config.setup_time_override !== '' ? parseFloat(config.setup_time_override) : null,
      tool_percentage: parseFloat(config.tool_percentage),
      margin_percentage: parseFloat(config.margin_percentage),
      quantity: parseInt(config.quantity),
      file_path_step: filePathStep,
      file_path_pdf_2d: filePathPdf2d
    }

    try {
      const res = await fetch(apiUrl('/api/quotes'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) throw new Error('Error al guardar presupuesto')
      const data = await res.json()
      
      // Reload history list
      setHistoryTrigger(prev => prev + 1)
      return data.quote_id
    } catch (err) {
      alert('No se pudo conectar con el servidor de base de datos para guardar el presupuesto.')
      return null
    } finally {
      setSaving(false)
    }
  }

  // Load quote from database row click
  const handleSelectQuote = (quoteDetail) => {
    const profile = quoteDetail.profile_type || 'pletina'
    setDimensions({
      profile_type: profile,
      largo: quoteDetail.piece_dimensions.length,
      ancho: quoteDetail.piece_dimensions.width || '',
      alto: quoteDetail.piece_dimensions.height || '',
      piece_diameter: quoteDetail.piece_dimensions.diameter || '',
      piece_thickness: quoteDetail.piece_dimensions.thickness || '',
      piece_hexagon_flat: quoteDetail.piece_dimensions.hexagon_flat || '',
      volumenPieza: quoteDetail.volumes.piece_volume || ''
    })

    setConfig({
      client_name: quoteDetail.client_name || 'Cliente General',
      piece_name: quoteDetail.piece_name || 'Pieza MetriCut',
      material_id: quoteDetail.material_id || '',
      machine_id: quoteDetail.machine_id || '',
      operation_type: quoteDetail.operation_type || 'completo',
      quantity: quoteDetail.config?.quantity || 1,
      setup_time_override: quoteDetail.times?.setup_time || '',
      tool_percentage: quoteDetail.config?.tool_percentage || 15,
      margin_percentage: quoteDetail.config?.margin_percentage || 25
    })
    
    setFilePathStep(quoteDetail.file_path_step || null)
    setFilePathPdf2d(quoteDetail.file_path_pdf_2d || null)
    
    if (quoteDetail.file_path_pdf_2d) {
      const name = quoteDetail.file_path_pdf_2d.split(/[\\/]/).pop()
      setPdfUrl(apiUrl(`/static/${name}`))
      setUploadedPdfFile({ name })
    } else {
      setPdfUrl(null)
      setUploadedPdfFile(null)
    }
    
    if (quoteDetail.file_path_step) {
      const name = quoteDetail.file_path_step.split(/[\\/]/).pop()
      const baseName = name.substring(0, name.lastIndexOf('.')) || name
      setModelUrl(apiUrl(`/static/${baseName}.glb`))
      setUploaded3DFile({ name })
    } else {
      setModelUrl(null)
      setUploaded3DFile(null)
    }
    
    setResult(quoteDetail)
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard">
        {/* Left Side: Uploads & Dual Parallel Visualizers */}
        <div className="dashboard-main flex flex-column gap-md">
          <FileUpload
            fileStep={uploaded3DFile}
            filePdf={uploadedPdfFile}
            on3DFileSelect={handle3DFileSelect}
            onPdfFileSelect={handlePdfFileSelect}
            onRemove3D={handleRemove3D}
            onRemovePdf={handleRemovePdf}
            uploading3D={file3DUploading}
            uploadingPdf={filePdfUploading}
          />
          
          <div className="visualizer-split-grid animate-fadeIn">
            {/* Visor 3D */}
            <div className="card viewer-card">
              <div className="card-header flex justify-between items-center">
                <div className="flex items-center gap-sm">
                  <span className="icon">📐</span>
                  <h4 style={{ margin: 0 }}>Visor Técnico 3D (CAD / STEP)</h4>
                </div>
                {modelUrl && <span className="badge badge-cyan">MODELO 3D ACTIVO</span>}
              </div>
              <div className="card-body" style={{ padding: 0 }}>
                <Viewer3D
                  modelUrl={modelUrl}
                  dimensions={dimensions}
                  uploadedFileName={uploaded3DFile?.name}
                />
              </div>
            </div>

            {/* Visor 2D Plano PDF */}
            <div className="card viewer-card">
              <div className="card-header flex justify-between items-center">
                <div className="flex items-center gap-sm">
                  <span className="icon">📄</span>
                  <h4 style={{ margin: 0 }}>Plano 2D de Taller (PDF)</h4>
                </div>
                {pdfUrl && (
                  <div className="flex items-center gap-sm">
                    <span className="badge badge-orange">PLANO PDF ACTIVO</span>
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '4px 8px', fontSize: 'var(--text-xs)' }}
                    >
                      Ampliar ↗
                    </a>
                  </div>
                )}
              </div>
              <div className="card-body" style={{ padding: 0 }}>
                {pdfUrl ? (
                  <iframe
                    src={pdfUrl}
                    className="pdf-iframe"
                    title="Visor Plano PDF de Taller"
                  />
                ) : (
                  <div className="pdf-placeholder flex flex-col items-center justify-center">
                    <div className="empty-icon">📂</div>
                    <p className="placeholder-text">Sin plano 2D técnico cargado</p>
                    <p className="placeholder-subtext">Sube el PDF correspondiente en la sección superior para ver tolerancias y cotas simultáneamente.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Config sidebar */}
        <div className="dashboard-sidebar">
          <ConfigPanel
            config={config}
            onConfigChange={setConfig}
            dimensions={dimensions}
            onDimensionsChange={setDimensions}
            onCalculate={handleCalculate}
            calculating={calculating || file3DUploading || filePdfUploading}
          />
        </div>
      </div>

      {/* Pricing Breakdown Bottom Full Width */}
      <div className="quote-result-container">
        <QuoteResult
          result={result}
          onSaveQuote={handleSaveQuote}
          saving={saving}
        />
      </div>

      {/* Database History Table */}
      <QuoteHistory
        refreshTrigger={historyTrigger}
        onSelectQuote={handleSelectQuote}
      />
    </div>
  )
}

export default Dashboard
// Hecho por: Nicolás Cabello Alonso
