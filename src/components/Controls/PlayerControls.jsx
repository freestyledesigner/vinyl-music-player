import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { PlayPauseButton } from './PlayPauseButton';
import { ProgressBar } from './ProgressBar';
import { VolumeControl } from './VolumeControl';
import { NavigationButtons } from './NavigationButtons';
import { RepeatButton } from './RepeatButton';
import { ShuffleButton } from './ShuffleButton';
import './PlayerControls.css';

function formatTime(seconds) {
  if (isNaN(seconds) || seconds === 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function PlayerControls() {
  const player = useAudioPlayer();

  return (
    <div className="player-controls">
      <div className="track-info">
        <span className="track-name">
          {player.currentTrack?.name || 'No track selected'}
        </span>
      </div>

      <div className="progress-section">
        <span className="time">{formatTime(player.currentTime)}</span>
        <ProgressBar
          currentTime={player.currentTime}
          duration={player.duration}
          onSeek={player.seek}
        />
        <span className="time">{formatTime(player.duration)}</span>
      </div>

      <div className="controls-main">
        <ShuffleButton
          isActive={player.isShuffled}
          onClick={player.toggleShuffle}
        />
        <NavigationButtons
          onPrevious={player.handlePrevious}
          onNext={player.handleNext}
        />
        <PlayPauseButton
          isPlaying={player.isPlaying}
          onClick={player.togglePlayPause}
          disabled={!player.currentTrack}
        />
        <NavigationButtons
          onPrevious={player.handlePrevious}
          onNext={player.handleNext}
          showNext
        />
        <RepeatButton
          mode={player.repeatMode}
          onClick={player.cycleRepeatMode}
        />
      </div>

      <VolumeControl
        volume={player.volume}
        isMuted={player.isMuted}
        onVolumeChange={player.setVolume}
        onToggleMute={player.toggleMute}
      />
    </div>
  );
}
