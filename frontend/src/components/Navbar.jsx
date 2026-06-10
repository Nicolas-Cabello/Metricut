import { useState, useEffect } from 'react'
import { apiUrl } from '../config'

function Navbar() {
  const [backendOnline, setBackendOnline] = useState(false)

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch(apiUrl('/api/materials'), { signal: AbortSignal.timeout(3000) })
        setBackendOnline(res.ok)
      } catch {
        setBackendOnline(false)
      }
    }
    checkBackend()
    const interval = setInterval(checkBackend, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <nav className="navbar">
      <div className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
        <img 
          src="./logo.png" 
          alt="MetriCut Logo" 
          style={{ 
            height: '42px', 
            borderRadius: 'var(--radius-sm)', 
            border: '1px solid var(--border-default)',
            boxShadow: '0 2px 8px rgba(45, 45, 44, 0.1)'
          }} 
        />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span className="navbar-logo" style={{ fontSize: 'var(--text-lg)', lineHeight: '1.2' }}>METRICUT</span>
          <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginTop: '2px' }}>Presupuestos de Mecanizado</span>
        </div>
        <span className="navbar-subtitle">Sistema de Presupuestación Industrial</span>
      </div>
      <div className="navbar-status">
        <span className={`dot ${backendOnline ? '' : 'offline'}`} />
        <span>{backendOnline ? 'Backend conectado' : 'Backend desconectado'}</span>
      </div>
    </nav>
  )
}

export default Navbar

// Hecho por: Nicolás Cabello Alonso
