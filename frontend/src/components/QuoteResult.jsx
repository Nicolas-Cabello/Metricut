import { useState } from 'react'
import { apiUrl } from '../config'

function QuoteResult({ result, onSaveQuote, saving }) {
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [quoteId, setQuoteId] = useState(null)

  if (!result) return null

  const {
    raw_dimensions,
    piece_dimensions,
    volumes,
    weights,
    times,
    costs,
    config,
    material_name,
    machine_name
  } = result

  // Calculate marked-up costs to hide industrial margin inside partials
  const marginMultiplier = 1 + (config.margin_percentage / 100);
  const dispMaterial = Math.round(costs.total_material_cost * marginMultiplier * 100) / 100;
  const dispMachine = Math.round(costs.total_machine_cost * marginMultiplier * 100) / 100;
  // Bulletproof subtraction to prevent any 1-cent discrepancy with total_price
  const dispTool = Math.round((costs.total_price - dispMaterial - dispMachine) * 100) / 100;

  const handleSave = async () => {
    try {
      const savedId = await onSaveQuote()
      if (savedId) {
        setQuoteId(savedId)
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 5000)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDownloadPdf = () => {
    const idToUse = quoteId || result.id
    if (idToUse) {
      window.open(apiUrl(`/api/quote/${idToUse}/pdf`), '_blank')
    } else {
      alert('Por favor, guarda el presupuesto primero para poder generar y descargar el PDF oficial.')
    }
  }

  return (
    <div className="quote-result-container animate-slideUp">
      <div className="section-divider" style={{ margin: 'var(--space-xl) 0 var(--space-md)' }}>
        <span>Resultado del Presupuesto</span>
      </div>

      <div className="quote-grid">
        {/* PHYSICAL & GEOMETRIC DATA */}
        <div className="card result-card">
          <div className="card-header">
            <span className="icon">📐</span>
            <h4>Geometría y Peso Teórico</h4>
          </div>
          <div className="card-body">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Pieza Final</th>
                  <th>Bruto (+6mm creces)</th>
                  <th>Remoción</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Dimensiones</strong></td>
                  <td className="mono text-primary">
                    {result.profile_type === 'redondo' && `Ø${piece_dimensions.diameter} × ${piece_dimensions.length} mm`}
                    {result.profile_type === 'tubo' && `ØExt ${piece_dimensions.diameter} × ØInt ${Math.max(0, piece_dimensions.diameter - 2 * piece_dimensions.thickness).toFixed(1)} × ${piece_dimensions.length} mm`}
                    {result.profile_type === 'hexagono' && `HEX ${piece_dimensions.hexagon_flat} × ${piece_dimensions.length} mm`}
                    {(!result.profile_type || result.profile_type === 'pletina') && `${piece_dimensions.length} × ${piece_dimensions.width} × ${piece_dimensions.height} mm`}
                  </td>
                  <td className="mono text-secondary">
                    {result.profile_type === 'redondo' && `Ø${raw_dimensions.width} × ${raw_dimensions.length} mm`}
                    {result.profile_type === 'tubo' && `ØExt ${raw_dimensions.width} × ØInt ${Math.max(0, (piece_dimensions.diameter - 2 * piece_dimensions.thickness) - 6.0).toFixed(1)} × ${raw_dimensions.length} mm`}
                    {result.profile_type === 'hexagono' && `HEX ${raw_dimensions.width} × ${raw_dimensions.length} mm`}
                    {(!result.profile_type || result.profile_type === 'pletina') && `${raw_dimensions.length} × ${raw_dimensions.width} × ${raw_dimensions.height} mm`}
                  </td>
                  <td className="mono text-muted">
                    {result.profile_type === 'redondo' && '+6.0 mm (Diám/Largo)'}
                    {result.profile_type === 'tubo' && '+6.0 mm (Ext/Int/Largo)'}
                    {result.profile_type === 'hexagono' && '+6.0 mm (Llave/Largo)'}
                    {(!result.profile_type || result.profile_type === 'pletina') && '+6.0 mm por eje'}
                  </td>
                </tr>
                <tr>
                  <td><strong>Volumen</strong></td>
                  <td className="mono text-primary">{volumes.piece_volume.toFixed(1)} cm³</td>
                  <td className="mono text-secondary">{volumes.raw_volume.toFixed(1)} cm³</td>
                  <td className="mono text-accent">{volumes.volume_to_remove.toFixed(1)} cm³ ({((volumes.volume_to_remove / volumes.raw_volume) * 100).toFixed(0)}%)</td>
                </tr>
                <tr>
                  <td><strong>Peso Teórico</strong></td>
                  <td className="mono text-primary">{weights.piece_weight.toFixed(3)} kg</td>
                  <td className="mono text-secondary">{weights.raw_weight.toFixed(3)} kg</td>
                  <td className="mono text-accent">{weights.removed_weight.toFixed(3)} kg (viruta)</td>
                </tr>
              </tbody>
            </table>
            <div className="text-muted" style={{ fontSize: 'var(--text-xxs)', marginTop: 'var(--space-sm)', fontStyle: 'italic' }}>
              * Densidad calculada según tablas de material: <strong>{material_name}</strong>.
            </div>
          </div>
        </div>

        {/* MACHINING TIMES */}
        <div className="card result-card">
          <div className="card-header">
            <span className="icon">⏱️</span>
            <h4>Tiempos de Producción</h4>
          </div>
          <div className="card-body flex flex-column justify-between h-full">
            <div className="times-summary-grid">
              <div className="time-tile">
                <span className="tile-label">Mecanizado Unitario</span>
                <span className="tile-value text-accent">{times.single_machining_time} <span className="unit">min</span></span>
              </div>
              <div className="time-tile">
                <span className="tile-label">Mecanizado Total ({config.quantity} uds)</span>
                <span className="tile-value text-accent">{times.total_machining_time} <span className="unit">min</span></span>
              </div>
              <div className="time-tile">
                <span className="tile-label">Prep. Máquina (Setup)</span>
                <span className="tile-value text-secondary">{times.setup_time} <span className="unit">min</span></span>
              </div>
              <div className="time-tile highlight">
                <span className="tile-label" style={{ color: 'var(--accent-secondary)', fontWeight: 'bold' }}>Tiempo Total (Lote)</span>
                <span className="tile-value text-primary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <span>{times.total_time} <span className="unit">min</span></span>
                  {times.total_time >= 60 && (
                    <span className="unit" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: 'normal' }}>
                      ({Math.floor(times.total_time / 60)}h {Math.round(times.total_time % 60)}min)
                    </span>
                  )}
                </span>
              </div>
            </div>
            <div className="text-secondary" style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-md)' }}>
              <strong>Tasa de arranque estimada:</strong> Basada en la maquinabilidad del material en <strong>{machine_name}</strong>.
            </div>
          </div>
        </div>
      </div>

      {/* ECONOMIC COST STRUCTURE */}
      <div className="card result-card economic-card" style={{ marginTop: 'var(--space-md)' }}>
        <div className="card-header">
          <span className="icon">💶</span>
          <h4>Desglose Estructural de Costes</h4>
        </div>
        <div className="card-body">
          <div className="economic-grid">
            <div className="cost-breakdown">
              <div className="cost-row">
                <span>Coste de Material ({config.quantity} uds)</span>
                <span className="mono">{dispMaterial.toFixed(2)} €</span>
              </div>
              <div className="cost-row">
                <span>Coste de Mecanizado</span>
                <span className="mono">{dispMachine.toFixed(2)} €</span>
              </div>
              <div className="cost-row">
                <span>Coste de herramientas utilizadas</span>
                <span className="mono">{dispTool.toFixed(2)} €</span>
              </div>
            </div>

            <div className="totals-display flex flex-column justify-center items-center">
              <div className="total-badge">
                <span className="label">PRECIO NETO DEL LOTE</span>
                <span className="value text-primary">{costs.total_price.toFixed(2)} €</span>
              </div>
              {config.quantity > 1 && (
                <div className="unit-badge" style={{ marginTop: 'var(--space-sm)' }}>
                  <span className="label">Precio Unitario:</span>
                  <span className="value text-accent">{costs.single_price.toFixed(2)} € / ud</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-md justify-end" style={{ marginTop: 'var(--space-lg)', borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)' }}>
            <button
              className={`btn btn-secondary flex items-center gap-xs ${saveSuccess ? 'btn-success' : ''}`}
              onClick={handleSave}
              disabled={saving || saveSuccess}
            >
              <span>{saveSuccess ? '✓' : '💾'}</span>
              <span>{saveSuccess ? 'Presupuesto Guardado' : saving ? 'Guardando...' : 'Guardar Presupuesto'}</span>
            </button>
            <button
              className="btn btn-primary flex items-center gap-xs btn-glow"
              onClick={handleDownloadPdf}
              disabled={!quoteId && !result.id}
            >
              <span>📄</span>
              <span>Descargar Presupuesto en PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuoteResult
