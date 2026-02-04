import { useMemo } from 'react';
import type { Square } from '../types/chess';
import { squareToPosition } from '../types/chess';

interface ChessBoardProps {
  validMoves: { to: Square }[];
  selectedSquare: Square | null;
  lastMove: { from: Square; to: Square } | null;
  onSquareClick: (square: Square) => void;
}

export function ChessBoard({
  validMoves,
  selectedSquare,
  lastMove,
  onSquareClick,
}: ChessBoardProps) {
  const squares = useMemo(() => {
    const result: { square: Square; isLight: boolean; position: [number, number, number] }[] = [];

    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const fileChar = String.fromCharCode('a'.charCodeAt(0) + file);
        const rankNum = rank + 1;
        const square = `${fileChar}${rankNum}` as Square;
        const isLight = (file + rank) % 2 === 1;
        const pos = squareToPosition(square);

        result.push({
          square,
          isLight,
          position: [pos.x, 0, pos.z],
        });
      }
    }

    return result;
  }, []);

  const validMoveSquares = useMemo(
    () => new Set(validMoves.map((m) => m.to)),
    [validMoves]
  );

  const lastMoveSquares = useMemo(
    () => (lastMove ? new Set([lastMove.from, lastMove.to]) : new Set()),
    [lastMove]
  );

  return (
    <group>
      {/* Board base */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[9, 0.2, 9]} />
        <meshStandardMaterial color="#5a3d2b" />
      </mesh>

      {/* Board frame - slightly raised to frame the squares */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[8.2, 0.04, 8.2]} />
        <meshStandardMaterial color="#3d2817" />
      </mesh>

      {/* Squares */}
      {squares.map(({ square, isLight, position }) => {
        const isValidMove = validMoveSquares.has(square);
        const isSelected = selectedSquare === square;
        const isLastMove = lastMoveSquares.has(square);

        let color = isLight ? '#ffffff' : '#222222'; // White and black squares
        
        if (isSelected) {
          color = '#4ade80'; // Green for selected
        } else if (isLastMove) {
          color = isLight ? '#bef264' : '#65a30d'; // Green tint for last move
        }

        return (
          <group key={square}>
            {/* Square */}
            <mesh
              position={position}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSquareClick(square);
              }}
              receiveShadow
            >
              <planeGeometry args={[1, 1]} />
              <meshStandardMaterial color={color} />
            </mesh>

            {/* Valid move indicator */}
            {isValidMove && (
              <ValidMoveIndicator position={position} />
            )}
          </group>
        );
      })}

      {/* Board labels */}
      <BoardLabels />
    </group>
  );
}

function ValidMoveIndicator({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={[position[0], 0.02, position[2]]}>
      <cylinderGeometry args={[0.15, 0.15, 0.02, 32]} />
      <meshStandardMaterial
        color="#4ade80"
        transparent
        opacity={0.8}
        emissive="#4ade80"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}

function BoardLabels() {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['1', '2', '3', '4', '5', '6', '7', '8'];

  return (
    <group>
      {/* File labels (a-h) */}
      {files.map((file, i) => {
        const x = i - 3.5;
        return (
          <group key={`file-${file}`}>
            {/* Front */}
            <mesh position={[x, 0, 4.3]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.4, 0.4]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
            {/* Back */}
            <mesh position={[x, 0, -4.3]} rotation={[-Math.PI / 2, 0, Math.PI]}>
              <planeGeometry args={[0.4, 0.4]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
          </group>
        );
      })}

      {/* Rank labels (1-8) */}
      {ranks.map((rank, i) => {
        const z = -(i - 3.5);
        return (
          <group key={`rank-${rank}`}>
            {/* Left */}
            <mesh position={[-4.3, 0, z]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
              <planeGeometry args={[0.4, 0.4]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
            {/* Right */}
            <mesh position={[4.3, 0, z]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
              <planeGeometry args={[0.4, 0.4]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default ChessBoard;
