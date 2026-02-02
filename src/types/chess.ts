import type { Square, PieceSymbol, Color } from 'chess.js';

export type { Square, PieceSymbol, Color };

export interface ChessPieceData {
  square: Square;
  type: PieceSymbol;
  color: Color;
}

export interface ValidMove {
  from: Square;
  to: Square;
  promotion?: PieceSymbol;
}

export interface BoardPosition {
  x: number;
  y: number;
  z: number;
}

// Convert chess square (e.g., 'e4') to 3D position
export function squareToPosition(square: Square): BoardPosition {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0); // 0-7 (a-h)
  const rank = parseInt(square[1]) - 1; // 0-7 (1-8)
  
  // Board is centered at origin, each square is 1 unit
  const boardSize = 8;
  const offset = boardSize / 2 - 0.5;
  
  return {
    x: file - offset,
    y: 0.1, // Slightly above the board
    z: -(rank - offset), // Negative because z goes into screen
  };
}

// Convert 3D position to chess square
export function positionToSquare(x: number, z: number): Square | null {
  const boardSize = 8;
  const offset = boardSize / 2 - 0.5;
  
  const file = Math.round(x + offset);
  const rank = Math.round(-z + offset);
  
  if (file < 0 || file > 7 || rank < 0 || rank > 7) {
    return null;
  }
  
  const fileChar = String.fromCharCode('a'.charCodeAt(0) + file);
  const rankChar = (rank + 1).toString();
  
  return (fileChar + rankChar) as Square;
}

// Piece heights for different chess pieces
export const PIECE_HEIGHTS: Record<PieceSymbol, number> = {
  p: 0.3,  // pawn
  r: 0.4,  // rook
  n: 0.45, // knight
  b: 0.5,  // bishop
  q: 0.6,  // queen
  k: 0.65, // king
};
