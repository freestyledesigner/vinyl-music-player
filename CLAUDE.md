# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Quick Start

```bash
npm install      # Install dependencies (first time only)
npm run dev      # Start dev server → http://localhost:5173
```

## Commands

```bash
npm run dev      # Start development server (Vite with HMR)
npm run build    # Production build to dist/
npm run lint     # Run ESLint
npm run preview  # Preview production build locally
```

## Architecture

This is a React music player with a visual turntable/vinyl record interface. Users upload local audio files which play with animated turntable visuals.

### State Management

Two React Contexts manage global state:

- **AudioContext** (`src/context/AudioContext.jsx`): Playback state (isPlaying, currentTime, duration, volume, repeatMode, isShuffled). Contains the `audioRef` to the HTMLAudioElement.
- **PlaylistContext** (`src/context/PlaylistContext.jsx`): Track list and current track index.

### Core Hook

**useAudioPlayer** (`src/hooks/useAudioPlayer.js`): Central hook that wires everything together. Handles HTMLAudioElement events, track loading via `URL.createObjectURL()`, and exposes all playback controls (play, pause, seek, volume, next/previous, shuffle, repeat).

### Component Structure

```
App
├── Turntable/
│   ├── Turntable.jsx      # Container with wood texture
│   ├── VinylDisc.jsx      # Spinning record (CSS animation at 33 RPM)
│   └── ToneArm.jsx        # Pivoting arm that tracks playback progress
├── Controls/
│   ├── PlayerControls.jsx # Main controls container
│   ├── ProgressBar.jsx    # Clickable seek bar
│   └── [other buttons]    # Play/pause, volume, nav, repeat, shuffle
└── Playlist/
    ├── Playlist.jsx       # Track list display
    ├── FileUploader.jsx   # Drag-and-drop audio file input
    └── PlaylistItem.jsx   # Individual track row
```

### Animation System

Turntable animations are CSS-based:
- Vinyl disc spins using `animation: spin 1.8s linear infinite` (paused when not playing)
- Tonearm rotation is controlled via CSS custom property `--arm-angle`, calculated from playback progress (0° at start → 25° at end)
- Arm pivots from top-right corner, moves from outer edge toward center as song progresses
