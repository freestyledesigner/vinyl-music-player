import { useRef, useCallback, useEffect } from 'react';

/**
 * Hook for realistic vinyl scratch effect
 * Uses playbackRate to change pitch based on scratch speed/direction
 */
export function useScratch(audioRef) {
  const isScratching = useRef(false);
  const lastTime = useRef(0);
  const lastAngle = useRef(0);
  const velocityHistory = useRef([]);
  const animationFrame = useRef(null);
  const wasPlaying = useRef(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, []);

  const startScratch = useCallback((initialAngle) => {
    const audio = audioRef.current;
    if (!audio || audio.duration === 0) return;

    isScratching.current = true;
    lastAngle.current = initialAngle;
    lastTime.current = performance.now();
    velocityHistory.current = [];
    wasPlaying.current = !audio.paused;

    // Enable pitch shifting with speed (like real vinyl)
    audio.preservesPitch = false;

    // Start with current position
    audio.play().catch(() => {});
  }, [audioRef]);

  const updateScratch = useCallback((currentAngle, duration) => {
    const audio = audioRef.current;
    if (!audio || !isScratching.current) return;

    const now = performance.now();
    const deltaTime = Math.max(now - lastTime.current, 1); // Prevent division by zero
    let deltaAngle = currentAngle - lastAngle.current;

    // Handle angle wrapping (-180 to 180)
    if (deltaAngle > 180) deltaAngle -= 360;
    if (deltaAngle < -180) deltaAngle += 360;

    lastAngle.current = currentAngle;
    lastTime.current = now;

    // Calculate angular velocity (degrees per millisecond)
    const angularVelocity = deltaAngle / deltaTime;

    // Store velocity for smoothing
    velocityHistory.current.push(angularVelocity);
    if (velocityHistory.current.length > 5) {
      velocityHistory.current.shift();
    }

    // Average velocity for smoother response
    const avgVelocity = velocityHistory.current.reduce((a, b) => a + b, 0)
      / velocityHistory.current.length;

    // Convert angular velocity to playback rate
    // Positive = forward (clockwise), Negative = backward (counter-clockwise)
    // Scale: ~0.5 deg/ms = normal speed (1x)
    const baseRate = avgVelocity * 2;

    // Clamp playback rate between -3 and 3
    let playbackRate = Math.max(-3, Math.min(3, baseRate));

    // Handle direction
    if (playbackRate >= 0) {
      // Forward scratch
      audio.playbackRate = Math.max(0.1, playbackRate);
    } else {
      // Backward scratch - move time backwards manually
      // Since browsers don't support negative playbackRate
      audio.playbackRate = 0.1; // Slow down to near stop

      // Move currentTime backwards based on velocity
      const timeShift = (Math.abs(playbackRate) * deltaTime) / 1000;
      const newTime = Math.max(0, audio.currentTime - timeShift * 2);
      audio.currentTime = newTime;
    }

    // Update audio position based on rotation
    // 360 degrees = ~1.5 seconds of audio
    const timeChange = (deltaAngle / 360) * 1.5;
    const proposedTime = audio.currentTime + timeChange;

    // Only update if significantly different (prevents jitter)
    if (Math.abs(proposedTime - audio.currentTime) > 0.01) {
      const newTime = Math.max(0, Math.min(duration, proposedTime));
      audio.currentTime = newTime;
    }

    return deltaAngle;
  }, [audioRef]);

  const endScratch = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    isScratching.current = false;
    velocityHistory.current = [];

    // Reset to normal playback
    audio.preservesPitch = true;
    audio.playbackRate = 1;

    // Resume or pause based on previous state
    if (wasPlaying.current) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [audioRef]);

  return {
    startScratch,
    updateScratch,
    endScratch,
    isScratching: isScratching.current,
  };
}
