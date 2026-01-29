export function NavigationButtons({ onPrevious, onNext, showNext }) {
  if (showNext) {
    return (
      <button className="control-btn nav-btn" onClick={onNext} aria-label="Next">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
        </svg>
      </button>
    );
  }

  return (
    <button className="control-btn nav-btn" onClick={onPrevious} aria-label="Previous">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
      </svg>
    </button>
  );
}
