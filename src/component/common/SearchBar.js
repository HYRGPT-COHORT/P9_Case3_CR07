import React, { useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [q, setQ] = useState('');

  function handleChange(e) {
    const v = e.target.value;
    setQ(v);
  }

  function submitSearch() {
    if (typeof onSearch === 'function') onSearch(q);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitSearch();
    }
  }

  return (
    <div className="input-group">
      <input
        type="search"
        className="form-control"
        placeholder="Search issue by summary or description"
        value={q}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-label="Search issues"
      />
      <button
        type="button"
        className="btn"
        onClick={submitSearch}
        aria-label="Submit search"
        title="Search"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242 0a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/>
        </svg>
      </button>
    </div>
  );
}
