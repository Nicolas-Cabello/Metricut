import { useState, useEffect } from 'react'
import { apiUrl } from '../config'

function QuoteHistory({ refreshTrigger, onSelectQuote }) {
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchQuotes = async () => {
    try {
      const res = await fetch(apiUrl('/api/quotes'), { signal: AbortSignal.timeout(5000) })
      if (!res.ok) throw new Error('Error al cargar historial')
      const data = await res.json()
      setQuotes(data)
      setError(null)
    } catch {
      setError('offline')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuotes()
  }, [refreshTrigger])

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!confirm('¿Estás seguro de que deseas eliminar este presupuesto del historial?')) return

    try {
      const res = await fetch(apiUrl(`/api/quote/${id}`), { method: 'DELETE' })
      if (res.ok) {
        setQuotes(quotes.filter(q => q.id !== id))
      } else {
        alert('Error al eliminar presupuesto.')
      }
    } catch (err) {
      alert('Error de conexión al eliminar.')
    }
  }

  const handleRowClick = async (id) => {
    try {
      const res = await fetch(apiUrl(`/api/quote/${id}`))
      if (res.ok) {
        const data = await res.json()
        onSelectQuote(data)
        // Scroll to results
        document.querySelector('.quote-result-container')?.scrollIntoView({ behavior: 'smooth' })
      }
    } catch (err) {
      console.error('Error al cargar detalle de presupuesto:', err)
    }
  }

  if (error === 'offline') {
    return (
      <div className="card animate-fadeIn" style={{ marginTop: 'var(--space-xl)' }}>
        <div className="card-header">
          <span className="icon">📂</span>
          <h4>Historial de Presupuestos</h4>
        </div>
        <div className="card-body">
          <div className="text-muted text-center" style={{ padding: 'var(--space-lg) 0' }}>
            Historial no disponible en modo offline (se requiere conexión con el backend de base de datos)
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card animate-fadeIn" style={{ marginTop: 'var(--space-xl)' }}>
      <div className="card-header flex justify-between items-center">
        <div className="flex items-center gap-sm">
          <span className="icon">📂</span>
          <h4>Historial de Presupuestos Recientes</h4>
        </div>
        <button className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: 'var(--text-xs)' }} onClick={fetchQuotes}>
          🔄 Actualizar
        </button>
      </div>

      <div className="card-body" style={{ padding: 0, overflowX: 'auto' }}>
        {loading ? (
          <div className="flex items-center justify-center gap-sm" style={{ padding: 'var(--space-xl) 0' }}>
            <span className="loading-spinner" />
            <span className="text-secondary">Cargando base de datos del taller...</span>
          </div>
        ) : quotes.length === 0 ? (
          <div className="text-muted text-center" style={{ padding: 'var(--space-xl) 0' }}>
            No hay presupuestos guardados aún. Realiza un cálculo y haz clic en "Guardar Presupuesto".
          </div>
        ) : (
          <table className="history-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Pieza</th>
                <th>Dimensiones</th>
                <th>Material</th>
                <th>Máquina</th>
                <th>Precio Neto</th>
                <th style={{ textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map(q => (
                <tr key={q.id} onClick={() => handleRowClick(q.id)} style={{ cursor: 'pointer' }}>
                  <td className="mono text-accent">#CQ-{q.id}</td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{q.date.split(' ')[0]}</td>
                  <td><strong>{q.client_name}</strong></td>
                  <td>{q.piece_name}</td>
                  <td className="mono" style={{ fontSize: 'var(--text-xs)' }}>{q.piece_dimensions}</td>
                  <td>{q.material_name}</td>
                  <td>{q.machine_name}</td>
                  <td className="mono text-secondary" style={{ fontWeight: 'bold' }}>{q.total_price.toFixed(2)} €</td>
                  <td onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
                    <div className="flex gap-sm justify-center">
                      <button
                        className="btn-action btn-pdf"
                        title="Descargar PDF Oficial"
                        onClick={() => window.open(apiUrl(`/api/quote/${q.id}/pdf`), '_blank')}
                      >
                        📄 PDF
                      </button>
                      <button
                        className="btn-action btn-delete"
                        title="Eliminar"
                        onClick={(e) => handleDelete(e, q.id)}
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default QuoteHistory
// Hecho por: Nicolás Cabello Alonso
