import React from 'react';
import { Link } from 'react-router-dom';

export default function NavaBar() {
  const barStyle = {
    background: 'var(--nav-bg)',
    padding: '0',
    height: '72px',
    borderBottom: '2px solid var(--nav-border)',
    position: 'sticky',
    top: 0,
    left: 0,
    right: 0,
    width: '100vw',
    boxSizing: 'border-box',
    zIndex: 1000,
  };

  const titleStyle = {
    margin: 20,
    fontSize: '20px',
    fontWeight: 700,
    color: 'var(--text)',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: 'inline-block',
  };

  return (
    <header style={barStyle}>
      <div style={{ width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <div style={{ flex: 1 }} />
          <div style={{ flex: 0, textAlign: 'center' }}>
            <Link to="/" style={titleStyle}>Issue Tracker System</Link>
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', paddingRight: 8 }}>
            {/* right side placeholder - keeps the spacing on the right */}
          </div>
        </div>
      </div>
    </header>
  );
}
