import { AudioProvider } from './context/AudioContext';
import { PlaylistProvider } from './context/PlaylistContext';
import { Turntable } from './components/Turntable/Turntable';
import { PlayerControls } from './components/Controls/PlayerControls';
import { Playlist } from './components/Playlist/Playlist';
import './styles/variables.css';
import './App.css';

function App() {
  return (
    <AudioProvider>
      <PlaylistProvider>
        <div className="app">
          <header className="app-header">
            <h1>Vinyl</h1>
          </header>

          <main className="app-main">
            <div className="player-section">
              <div className="turntable-wrapper">
                <Turntable />
              </div>
              <div className="controls-wrapper">
                <PlayerControls />
              </div>
            </div>

            <aside className="playlist-section">
              <Playlist />
            </aside>
          </main>
        </div>
      </PlaylistProvider>
    </AudioProvider>
  );
}

export default App;
