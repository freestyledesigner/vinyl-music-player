export function RepeatButton({ mode, onClick }) {
  const isActive = mode !== 'none';

  return (
    <button
      className={`control-btn ${isActive ? 'active' : ''}`}
      onClick={onClick}
      aria-label={`Repeat: ${mode}`}
    >
      {mode === 'one' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
          <text x="12" y="14" fontSize="8" textAnchor="middle" fill="currentColor">1</text>
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
        </svg>
      )}
    </button>
  );
}
