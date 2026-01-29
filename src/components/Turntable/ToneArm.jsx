import { useMemo } from 'react';
import { useAudio } from '../../context/AudioContext';
import './ToneArm.css';

export function ToneArm() {
  const { state } = useAudio();
  const { isPlaying, currentTime, duration } = state;

  const armAngle = useMemo(() => {
    // Resting position: arm lifted to the right, away from record
    if (!isPlaying && currentTime === 0) {
      return 28; // Resting position (off the record)
    }

    // Playing: arm starts at outer edge and moves INWARD toward center
    // Outer edge (start of song) = ~2 degrees
    // Inner edge (end of song, near label) = ~22 degrees
    // The arm rotates counter-clockwise (increasing angle) as song progresses
    const progress = duration > 0 ? currentTime / duration : 0;

    // Start at 2deg (outer edge), end at 22deg (inner, near label)
    const startAngle = 2;
    const endAngle = 22;

    return startAngle + (progress * (endAngle - startAngle));
  }, [currentTime, duration, isPlaying]);

  const isOnRecord = isPlaying || currentTime > 0;

  return (
    <div className="tonearm-container">
      <div
        className={`tonearm ${isOnRecord ? 'on-record' : ''}`}
        style={{ '--arm-angle': `${armAngle}deg` }}
      >
        {/* Pivot base */}
        <div className="arm-pivot" />

        {/* Arm tube */}
        <div className="arm-tube">
          {/* Counterweight at the back */}
          <div className="arm-counterweight" />

          {/* Headshell with cartridge and needle at the front */}
          <div className="arm-headshell">
            <div className="arm-cartridge">
              <div className="arm-needle" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
