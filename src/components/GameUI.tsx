import type { ChessGameState, ChessGameActions } from '../hooks/useChessGame';

interface GameUIProps {
  gameState: ChessGameState;
  gameActions: ChessGameActions;
  isVRSupported: boolean;
  onEnterVR: () => void;
}

export function GameUI({
  gameState,
  gameActions,
  isVRSupported,
  onEnterVR,
}: GameUIProps) {
  const {
    currentTurn,
    isGameOver,
    isCheck,
    isCheckmate,
    isDraw,
    winner,
    moveHistory,
  } = gameState;

  const { resetGame, undoMove } = gameActions;

  const turnText = currentTurn === 'w' ? 'White' : 'Black';
  const turnColor = currentTurn === 'w' ? '#f5f5f0' : '#2d2d2d';

  return (
    <div className="game-ui">
      {/* Header */}
      <div className="game-header">
        <h1>VR Chess</h1>
        {isVRSupported && (
          <button className="vr-button" onClick={onEnterVR}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z" />
              <path d="M7 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
              <path d="M17 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
              <path d="M10 12h4" />
            </svg>
            Enter VR
          </button>
        )}
      </div>

      {/* Game Status */}
      <div className="game-status">
        {isGameOver ? (
          <div className="game-over">
            {isCheckmate && (
              <>
                <span className="status-label">Checkmate!</span>
                <span
                  className="winner"
                  style={{ color: winner === 'w' ? '#f5f5f0' : '#2d2d2d' }}
                >
                  {winner === 'w' ? 'White' : 'Black'} wins!
                </span>
              </>
            )}
            {isDraw && <span className="status-label">Draw!</span>}
          </div>
        ) : (
          <div className="turn-indicator">
            <span className="turn-label">Current Turn:</span>
            <div className="turn-piece" style={{ backgroundColor: turnColor }}>
              {turnText}
            </div>
            {isCheck && <span className="check-warning">Check!</span>}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="game-controls">
        <button onClick={resetGame} className="control-button">
          New Game
        </button>
        <button
          onClick={undoMove}
          className="control-button"
          disabled={moveHistory.length === 0}
        >
          Undo
        </button>
      </div>

      {/* Move History */}
      <div className="move-history">
        <h3>Moves</h3>
        <div className="moves-list">
          {moveHistory.length === 0 ? (
            <span className="no-moves">No moves yet</span>
          ) : (
            <div className="moves-grid">
              {Array.from(
                { length: Math.ceil(moveHistory.length / 2) },
                (_, i) => (
                  <div key={i} className="move-row">
                    <span className="move-number">{i + 1}.</span>
                    <span className="move white-move">
                      {moveHistory[i * 2] || ''}
                    </span>
                    <span className="move black-move">
                      {moveHistory[i * 2 + 1] || ''}
                    </span>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="instructions">
        <h3>How to Play</h3>
        <ul>
          <li>Click a piece to select it</li>
          <li>Green dots show valid moves</li>
          <li>Click a valid square to move</li>
          <li>In VR: Point at pieces and squeeze to grab</li>
        </ul>
      </div>
    </div>
  );
}

export default GameUI;
