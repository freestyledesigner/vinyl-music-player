import { useRef, useState, useCallback, useEffect } from 'react';
import { useAudio } from '../../context/AudioContext';
import { usePlaylist } from '../../context/PlaylistContext';
import { useScratch } from '../../hooks/useScratch';
import './VinylDisc.css';

export function VinylDisc() {
  const { state: audioState, audioRef } = useAudio();
  const { state: playlistState } = usePlaylist();
  const { isPlaying, duration } = audioState;
  const { currentTrack } = playlistState;

  const discRef = useRef(null);
  const [isScratching, setIsScratching] = useState(false);
  const [scratchRotation, setScratchRotation] = useState(0);
  const centerRef = useRef({ x: 0, y: 0 });

  const { startScratch, updateScratch, endScratch } = useScratch(audioRef);

  // Get artwork from current track
  const artwork = currentTrack?.artwork || null;

  // Calculate angle from center of disc to pointer
  const getAngle = useCallback((clientX, clientY) => {
    const { x: centerX, y: centerY } = centerRef.current;
    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
  }, []);

  // Update disc center when scratching starts
  const updateCenter = useCallback(() => {
    if (discRef.current) {
      const rect = discRef.current.getBoundingClientRect();
      centerRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }, []);

  const handleScratchStart = useCallback((clientX, clientY) => {
    if (!duration || duration === 0) return;

    updateCenter();
    const angle = getAngle(clientX, clientY);

    setIsScratching(true);
    setScratchRotation(0);

    // Start audio scratch effect
    startScratch(angle);
  }, [duration, getAngle, updateCenter, startScratch]);

  const handleScratchMove = useCallback((clientX, clientY) => {
    if (!isScratching || !duration) return;

    const currentAngle = getAngle(clientX, clientY);

    // Update audio with scratch effect (returns delta angle)
    const deltaAngle = updateScratch(currentAngle, duration);

    if (deltaAngle !== undefined) {
      // Update visual rotation
      setScratchRotation(prev => prev + deltaAngle);
    }
  }, [isScratching, duration, getAngle, updateScratch]);

  const handleScratchEnd = useCallback(() => {
    if (!isScratching) return;

    setIsScratching(false);
    setScratchRotation(0);

    // End audio scratch effect
    endScratch();
  }, [isScratching, endScratch]);

  // Mouse events
  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    handleScratchStart(e.clientX, e.clientY);
  }, [handleScratchStart]);

  // Touch events
  const handleTouchStart = useCallback((e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleScratchStart(touch.clientX, touch.clientY);
  }, [handleScratchStart]);

  // Global move/end listeners
  useEffect(() => {
    if (!isScratching) return;

    const handleMouseMove = (e) => {
      handleScratchMove(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleScratchMove(touch.clientX, touch.clientY);
    };

    const handleEnd = () => {
      handleScratchEnd();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
    window.addEventListener('touchcancel', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('touchcancel', handleEnd);
    };
  }, [isScratching, handleScratchMove, handleScratchEnd]);

  // Calculate rotation for display
  const baseRotation = isPlaying && !isScratching ? 'spinning' : 'paused';

  const discStyle = isScratching ? {
    transform: `rotate(${scratchRotation}deg)`,
    animation: 'none',
  } : {};

  return (
    <div className="vinyl-disc-container">
      <div
        ref={discRef}
        className={`vinyl-disc ${baseRotation} ${isScratching ? 'scratching' : ''}`}
        style={discStyle}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <div className="vinyl-grooves" />

        {/* Label with artwork or default */}
        <div className={`vinyl-label ${artwork ? 'has-artwork' : ''}`}>
          {artwork && (
            <img
              src={artwork}
              alt="Album artwork"
              className="vinyl-label-artwork"
              draggable={false}
            />
          )}
          <div className="vinyl-label-content">
            <span className="label-text">VINYL</span>
          </div>
        </div>

        {/* Center hole (spindle) - always visible on top */}
        <div className="vinyl-hole" />

        <div className="vinyl-shine" />
      </div>
    </div>
  );
}
