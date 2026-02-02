import { useState, useCallback, useMemo } from 'react';
import { Chess } from 'chess.js';
import type { Move } from 'chess.js';
import type { Square, ChessPieceData, ValidMove } from '../types/chess';

export interface ChessGameState {
  pieces: ChessPieceData[];
  selectedSquare: Square | null;
  validMoves: ValidMove[];
  currentTurn: 'w' | 'b';
  isGameOver: boolean;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  winner: 'w' | 'b' | null;
  lastMove: Move | null;
  moveHistory: string[];
}

export interface ChessGameActions {
  selectPiece: (square: Square) => void;
  movePiece: (from: Square, to: Square) => boolean;
  clearSelection: () => void;
  resetGame: () => void;
  undoMove: () => void;
}

export function useChessGame(): [ChessGameState, ChessGameActions] {
  const [game] = useState(() => new Chess());
  const [, forceUpdate] = useState(0);

  const refresh = useCallback(() => {
    forceUpdate((n) => n + 1);
  }, []);

  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);

  // Get all pieces on the board
  const pieces = useMemo((): ChessPieceData[] => {
    const board = game.board();
    const result: ChessPieceData[] = [];

    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const piece = board[rank][file];
        if (piece) {
          const fileChar = String.fromCharCode('a'.charCodeAt(0) + file);
          const rankNum = 8 - rank;
          const square = `${fileChar}${rankNum}` as Square;
          result.push({
            square,
            type: piece.type,
            color: piece.color,
          });
        }
      }
    }

    return result;
  }, [game, forceUpdate]);

  // Get valid moves for selected piece
  const validMoves = useMemo((): ValidMove[] => {
    if (!selectedSquare) return [];

    const moves = game.moves({ square: selectedSquare, verbose: true });
    return moves.map((move) => ({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    }));
  }, [game, selectedSquare, forceUpdate]);

  // Game state
  const currentTurn = game.turn();
  const isGameOver = game.isGameOver();
  const isCheck = game.isCheck();
  const isCheckmate = game.isCheckmate();
  const isDraw = game.isDraw();
  const winner = isCheckmate ? (currentTurn === 'w' ? 'b' : 'w') : null;
  const history = game.history();
  const lastMove = history.length > 0 ? game.history({ verbose: true }).slice(-1)[0] : null;

  // Actions
  const selectPiece = useCallback(
    (square: Square) => {
      const piece = game.get(square);
      
      // If clicking on a valid move destination, make the move
      if (selectedSquare && validMoves.some((m) => m.to === square)) {
        const move = game.move({
          from: selectedSquare,
          to: square,
          promotion: 'q', // Auto-promote to queen for simplicity
        });
        
        if (move) {
          setSelectedSquare(null);
          refresh();
          return;
        }
      }

      // If clicking on own piece, select it
      if (piece && piece.color === currentTurn) {
        setSelectedSquare(square);
      } else if (selectedSquare) {
        // Clicking elsewhere clears selection
        setSelectedSquare(null);
      }
    },
    [game, selectedSquare, validMoves, currentTurn, refresh]
  );

  const movePiece = useCallback(
    (from: Square, to: Square): boolean => {
      try {
        const move = game.move({
          from,
          to,
          promotion: 'q', // Auto-promote to queen
        });
        
        if (move) {
          setSelectedSquare(null);
          refresh();
          return true;
        }
      } catch {
        // Invalid move
      }
      return false;
    },
    [game, refresh]
  );

  const clearSelection = useCallback(() => {
    setSelectedSquare(null);
  }, []);

  const resetGame = useCallback(() => {
    game.reset();
    setSelectedSquare(null);
    refresh();
  }, [game, refresh]);

  const undoMove = useCallback(() => {
    game.undo();
    setSelectedSquare(null);
    refresh();
  }, [game, refresh]);

  const state: ChessGameState = {
    pieces,
    selectedSquare,
    validMoves,
    currentTurn,
    isGameOver,
    isCheck,
    isCheckmate,
    isDraw,
    winner,
    lastMove,
    moveHistory: history,
  };

  const actions: ChessGameActions = {
    selectPiece,
    movePiece,
    clearSelection,
    resetGame,
    undoMove,
  };

  return [state, actions];
}
