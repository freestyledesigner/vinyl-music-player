import { usePlaylist } from '../../context/PlaylistContext';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { FileUploader } from './FileUploader';
import { PlaylistItem } from './PlaylistItem';
import './Playlist.css';

export function Playlist() {
  const { state } = usePlaylist();
  const { playTrackAtIndex } = useAudioPlayer();

  return (
    <div className="playlist">
      <div className="playlist-header">
        <h2>Playlist</h2>
        <span className="track-count">{state.tracks.length} tracks</span>
      </div>

      <FileUploader />

      <div className="playlist-items">
        {state.tracks.length === 0 ? (
          <div className="playlist-empty">
            <p>No tracks yet</p>
            <p>Drag and drop audio files or click above to add</p>
          </div>
        ) : (
          state.tracks.map((track, index) => (
            <PlaylistItem
              key={track.id}
              track={track}
              index={index}
              isActive={index === state.currentIndex}
              onPlay={playTrackAtIndex}
            />
          ))
        )}
      </div>
    </div>
  );
}
