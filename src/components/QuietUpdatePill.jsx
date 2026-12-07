import React from 'react';
import { RefreshCw, X } from 'lucide-react';

export default function QuietUpdatePill({ visible, onRefresh, onDismiss }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        top: '64px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9990,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 10px 6px 12px',
        borderRadius: '999px',
        backgroundColor: 'rgba(255, 253, 249, 0.96)',
        border: '1px solid rgba(197, 160, 89, 0.45)',
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontSize: '12px',
        color: '#1A1816',
        maxWidth: 'calc(100vw - 32px)',
        boxSizing: 'border-box'
      }}
    >
      <span style={{ fontWeight: '500', color: '#57534E', whiteSpace: 'nowrap' }}>
        New menu &amp; updates ready
      </span>

      <button
        type="button"
        onClick={onRefresh}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          background: '#FF5958',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '999px',
          padding: '4px 10px',
          fontSize: '11.5px',
          fontWeight: '600',
          cursor: 'pointer'
        }}
      >
        <RefreshCw size={11} />
        <span>Refresh</span>
      </button>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss update notice"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          border: 'none',
          color: '#78716C',
          cursor: 'pointer',
          padding: '2px'
        }}
      >
        <X size={13} />
      </button>
    </div>
  );
}