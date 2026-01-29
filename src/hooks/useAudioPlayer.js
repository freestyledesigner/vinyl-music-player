import { useEffect, useCallback, useRef } from 'react';
import { useAudio } from '../context/AudioContext';
import { usePlaylist } from '../context/PlaylistContext';

export function useAudioPlayer() {
  const { state: audioState, dispatch: audioDispatch, audioRef } = useAudio();
  const { state: playlistState, dispatch: playlistDispatch } = usePlaylist();
  const objectUrlRef = useRef(null);

  // Setup audio event listeners
  useEffect(() => {
    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      audioDispatch({ type: 'SET_CURRENT_TIME', payload: audio.currentTime });
    };

    const handleLoadedMetadata = () => {
      audioDispatch({ type: 'SET_DURATION', payload: audio.duration });
      audioDispatch({ type: 'SET_LOADING', payload: false });
    };

    const handleEnded = () => {
      handleNext();
    };

    const handleCanPlay = () => {
      audioDispatch({ type: 'SET_LOADING', payload: false });
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, []);

  // Load track when currentTrack changes
  useEffect(() => {
    const track = playlistState.currentTrack;
    if (!track) return;

    const audio = audioRef.current;

    // Revoke previous object URL
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    audioDispatch({ type: 'SET_LOADING', payload: true });
    audioDispatch({ type: 'SET_CURRENT_TIME', payload: 0 });

    const url = URL.createObjectURL(track.file);
    objectUrlRef.current = url;
    audio.src = url;
    audio.load();
  }, [playlistState.currentTrack]);

  // Sync volume
  useEffect(() => {
    audioRef.current.volume = audioState.isMuted ? 0 : audioState.volume;
  }, [audioState.volume, audioState.isMuted]);

  const play = useCallback(async () => {
    try {
      await audioRef.current.play();
      audioDispatch({ type: 'PLAY' });
    } catch (error) {
      console.error('Play failed:', error);
    }
  }, []);

  const pause = useCallback(() => {
    audioRef.current.pause();
    audioDispatch({ type: 'PAUSE' });
  }, []);

  const togglePlayPause = useCallback(() => {
    if (audioState.isPlaying) {
      pause();
    } else {
      play();
    }
  }, [audioState.isPlaying, play, pause]);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
    audioDispatch({ type: 'SET_CURRENT_TIME', payload: time });
  }, []);

  const setVolume = useCallback((volume) => {
    audioDispatch({ type: 'SET_VOLUME', payload: volume });
  }, []);

  const toggleMute = useCallback(() => {
    audioDispatch({ type: 'TOGGLE_MUTE' });
  }, []);

  const handleNext = useCallback(() => {
    const { tracks, currentIndex } = playlistState;
    const { repeatMode, isShuffled } = audioState;

    if (tracks.length === 0) return;

    if (repeatMode === 'one') {
      seek(0);
      play();
      return;
    }

    let nextIndex;
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * tracks.length);
    } else if (currentIndex < tracks.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (repeatMode === 'all') {
      nextIndex = 0;
    } else {
      audioDispatch({ type: 'PAUSE' });
      return;
    }

    playlistDispatch({ type: 'SET_CURRENT_INDEX', payload: nextIndex });
    setTimeout(() => play(), 100);
  }, [playlistState, audioState.repeatMode, audioState.isShuffled, seek, play]);

  const handlePrevious = useCallback(() => {
    const { tracks, currentIndex } = playlistState;

    if (tracks.length === 0) return;

    // If more than 3 seconds in, restart current track
    if (audioRef.current.currentTime > 3) {
      seek(0);
      return;
    }

    const prevIndex = currentIndex > 0 ? currentIndex - 1 : tracks.length - 1;
    playlistDispatch({ type: 'SET_CURRENT_INDEX', payload: prevIndex });
    setTimeout(() => play(), 100);
  }, [playlistState, seek, play]);

  const cycleRepeatMode = useCallback(() => {
    const modes = ['none', 'all', 'one'];
    const currentModeIndex = modes.indexOf(audioState.repeatMode);
    const nextMode = modes[(currentModeIndex + 1) % modes.length];
    audioDispatch({ type: 'SET_REPEAT_MODE', payload: nextMode });
  }, [audioState.repeatMode]);

  const toggleShuffle = useCallback(() => {
    audioDispatch({ type: 'TOGGLE_SHUFFLE' });
  }, []);

  const playTrackAtIndex = useCallback((index) => {
    playlistDispatch({ type: 'SET_CURRENT_INDEX', payload: index });
    setTimeout(() => play(), 100);
  }, [play]);

  return {
    // State
    isPlaying: audioState.isPlaying,
    currentTime: audioState.currentTime,
    duration: audioState.duration,
    volume: audioState.volume,
    isMuted: audioState.isMuted,
    repeatMode: audioState.repeatMode,
    isShuffled: audioState.isShuffled,
    isLoading: audioState.isLoading,
    currentTrack: playlistState.currentTrack,
    tracks: playlistState.tracks,
    currentIndex: playlistState.currentIndex,

    // Actions
    play,
    pause,
    togglePlayPause,
    seek,
    setVolume,
    toggleMute,
    handleNext,
    handlePrevious,
    cycleRepeatMode,
    toggleShuffle,
    playTrackAtIndex,
  };
}
