import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import { checkExpired } from './config'

function App() {
  const [isExpired, setIsExpired] = useState(checkExpired());

  useEffect(() => {
    const timer = setInterval(() => {
      const expired = checkExpired();
      if (expired !== isExpired) {
        setIsExpired(expired);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isExpired]);

  const handleGlobalClick = (e) => {
    if (isExpired) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleGlobalKeyDown = (e) => {
    if (isExpired && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div 
      className={`app-layout ${isExpired ? 'app-expired' : ''}`}
      onClickCapture={handleGlobalClick}
      onKeyDownCapture={handleGlobalKeyDown}
    >
      {isExpired && (
        <div className="expiration-banner">
          <div className="expiration-banner-content">
            <span className="expiration-icon">⚠️</span>
            <span>La prueba gratuita de 7 días ha expirado. Por favor, contacte con soporte técnico para adquirir la licencia completa.</span>
          </div>
        </div>
      )}
      <Navbar />
      <Dashboard />
      <footer className="app-footer" style={{
        textAlign: 'center',
        padding: 'var(--space-md) var(--space-md)',
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--border-default)',
        background: 'rgba(255, 255, 255, 0.5)',
        backdropFilter: 'var(--blur)',
        marginTop: 'var(--space-2xl)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 'var(--space-xs)',
        position: 'relative',
        zIndex: 10
      }}>
        <span>© {new Date().getFullYear()} MetriCut.</span>
        <span style={{ color: 'var(--border-default)' }}>|</span>
        <span style={{ fontWeight: '600', color: 'var(--accent-secondary)' }}>Hecho por: Nicolás Cabello Alonso</span>
      </footer>
    </div>
  )
}

export default App

// Hecho por: Nicolás Cabello Alonso


