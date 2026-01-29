import { usePlaylist } from '../../context/PlaylistContext';

function formatTime(seconds) {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function PlaylistItem({ track, index, isActive, onPlay }) {
  const { dispatch } = usePlaylist();

  const handleRemove = (e) => {
    e.stopPropagation();
    dispatch({ type: 'REMOVE_TRACK', payload: index });
  };

  return (
    <div
      className={`playlist-item ${isActive ? 'active' : ''}`}
      onClick={() => onPlay(index)}
    >
      <div className="track-number">{index + 1}</div>
      <div className="track-details">
        <span className="track-title">{track.name}</span>
        <span className="track-duration">{formatTime(track.duration)}</span>
      </div>
      <button
        className="remove-btn"
        onClick={handleRemove}
        aria-label="Remove track"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      </button>
    </div>
  );
}
