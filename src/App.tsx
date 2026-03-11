import { Music, Guitar, Activity } from 'lucide-react';
import { useAudio } from './hooks/useAudio';
import { Keyboard } from './components/Keyboard';

function App() {
  const { instrument, setInstrument, playNoteDown, playNoteUp, isLoaded, initAudio, audioStarted } = useAudio();

  return (
    <>
      {(!audioStarted || !isLoaded) && (
        <div className="loading-overlay" onClick={initAudio} style={{ cursor: audioStarted ? 'wait' : 'pointer' }}>
          {audioStarted ? (
            <>
              <div className="loader"></div>
              <p>Loading precise premium samples...</p>
            </>
          ) : (
            <>
              <Music size={64} color="var(--accent)" />
              <p>Click anywhere to initialize simulator</p>
            </>
          )}
        </div>
      )}

      <main className="simulator-container">
        <header className="header">
          <h1 className="title">Virtuoso</h1>
          <p className="subtitle">Premium Instrument Simulator</p>
        </header>

        <section className="controls-panel">
          <button
            className={`instrument-btn ${instrument === 'piano' ? 'active' : ''}`}
            onClick={() => setInstrument('piano')}
          >
            <Music size={18} /> Piano
          </button>
          <button
            className={`instrument-btn ${instrument === 'harmonium' ? 'active' : ''}`}
            onClick={() => setInstrument('harmonium')}
          >
            <Activity size={18} /> Harmonium
          </button>
          <button
            className={`instrument-btn ${instrument === 'guitar' ? 'active' : ''}`}
            onClick={() => setInstrument('guitar')}
          >
            <Guitar size={18} /> Guitar
          </button>
        </section>

        <Keyboard playNoteDown={playNoteDown} playNoteUp={playNoteUp} isLoaded={isLoaded} />
      </main>
    </>
  );
}

export default App;
