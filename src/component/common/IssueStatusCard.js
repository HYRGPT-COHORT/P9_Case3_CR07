import React from 'react';

export default function StatusCard({ status, count, color }) {
  const colorMap = {
    red: '#dc3545',
    orange: '#ffa500',
    blue: '#17a2b8',
    green: '#28a745',
  };

  const iconMap = {
    'TO DO': '☰',
    'DEVELOPMENT': '</>',
    'TESTING': '⚡',
    'COMPLETED': '✓',
  };

  const bgColor = colorMap[color] || '#6c757d';
  const icon = iconMap[status] || '•';

  return (
    <div 
      className="card h-100" 
      style={{ 
        border: 'none',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.05)'
      }}
    >
      <div style={{ 
        height: '3px', 
        backgroundColor: bgColor,
        width: '100%'
      }} />
      <div className="card-body d-flex align-items-center justify-content-between px-3 py-3" style={{
        backgroundColor: '#f0f0f0'
      }}>
        <div className="d-flex align-items-center gap-2">
          <span style={{ 
            fontSize: '1.2rem',
            color: '#333',
            fontWeight: '500'
          }}>
            {icon}
          </span>
          <span style={{ 
            fontSize: '0.85rem',
            fontWeight: '600',
            color: '#333',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {status}
          </span>
        </div>
        {count > 0 && (
          <span 
            className="badge rounded-circle d-flex align-items-center justify-content-center"
            style={{ 
              backgroundColor: bgColor,
              color: 'white',
              width: '28px',
              height: '28px',
              fontSize: '0.85rem',
              fontWeight: '600'
            }}
          >
            {count}
          </span>
        )}
      </div>
    </div>
  );
}
