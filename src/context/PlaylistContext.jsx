import { createContext, useContext, useReducer } from 'react';

const PlaylistContext = createContext(null);

const initialState = {
  tracks: [],
  currentIndex: -1,
  currentTrack: null,
};

function playlistReducer(state, action) {
  switch (action.type) {
    case 'ADD_TRACKS': {
      const newTracks = [...state.tracks, ...action.payload];
      return {
        ...state,
        tracks: newTracks,
        currentIndex: state.currentIndex === -1 ? 0 : state.currentIndex,
        currentTrack: state.currentIndex === -1 ? newTracks[0] : state.currentTrack,
      };
    }
    case 'REMOVE_TRACK': {
      const newTracks = state.tracks.filter((_, i) => i !== action.payload);
      let newIndex = state.currentIndex;
      let newCurrentTrack = state.currentTrack;

      if (action.payload === state.currentIndex) {
        newIndex = Math.min(state.currentIndex, newTracks.length - 1);
        newCurrentTrack = newTracks[newIndex] || null;
      } else if (action.payload < state.currentIndex) {
        newIndex = state.currentIndex - 1;
      }

      return {
        ...state,
        tracks: newTracks,
        currentIndex: newTracks.length === 0 ? -1 : newIndex,
        currentTrack: newCurrentTrack,
      };
    }
    case 'SET_CURRENT_INDEX': {
      const index = action.payload;
      return {
        ...state,
        currentIndex: index,
        currentTrack: state.tracks[index] || null,
      };
    }
    case 'CLEAR_PLAYLIST':
      return initialState;
    default:
      return state;
  }
}

export function PlaylistProvider({ children }) {
  const [state, dispatch] = useReducer(playlistReducer, initialState);

  return (
    <PlaylistContext.Provider value={{ state, dispatch }}>
      {children}
    </PlaylistContext.Provider>
  );
}

export function usePlaylist() {
  const context = useContext(PlaylistContext);
  if (!context) {
    throw new Error('usePlaylist must be used within PlaylistProvider');
  }
  return context;
}
