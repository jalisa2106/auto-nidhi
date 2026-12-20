import { useState } from 'react'
import { RotateCcw, Sparkles, X } from 'lucide-react'
import { resetDemoDb } from '../../mock/demoDb'

export default function DemoBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const handleReset = () => {
    if (window.confirm('Reset all demo data back to the initial synthetic dataset?')) {
      resetDemoDb()
      window.location.reload()
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 14,
        right: 14,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 12px',
        borderRadius: 999,
        background: 'rgba(15, 23, 42, 0.9)',
        backdropFilter: 'blur(8px)',
        color: '#f8fafc',
        fontSize: '0.75rem',
        fontWeight: 500,
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
        border: '1px solid rgba(148, 163, 184, 0.25)',
        maxWidth: 'calc(100vw - 28px)',
      }}
    >
      <Sparkles size={13} style={{ color: '#fbbf24', flexShrink: 0 }} />
      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        Interactive Demo · Synthetic mock data
      </span>
      <button
        type="button"
        onClick={handleReset}
        title="Reset demo data"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          background: 'rgba(255,255,255,0.12)',
          color: '#e2e8f0',
          border: 'none',
          borderRadius: 999,
          padding: '3px 8px',
          fontSize: '0.7rem',
          fontWeight: 600,
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <RotateCcw size={11} />
        Reset
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss demo notice"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          background: 'transparent',
          color: '#94a3b8',
          border: 'none',
          padding: 2,
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <X size={13} />
      </button>
    </div>
  )
}
