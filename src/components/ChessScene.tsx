import { useRef } from 'react';
import type { Group } from 'three';
import { Environment, PerspectiveCamera } from '@react-three/drei';
import { ChessBoard } from './ChessBoard';
import { ChessPiece } from './ChessPiece';
import type { ChessGameState, ChessGameActions } from '../hooks/useChessGame';
import type { Square } from '../types/chess';

interface ChessSceneProps {
  gameState: ChessGameState;
  gameActions: ChessGameActions;
  isVR: boolean;
}

export function ChessScene({ gameState, gameActions, isVR }: ChessSceneProps) {
  const groupRef = useRef<Group>(null);

  const { pieces, selectedSquare, validMoves, lastMove } = gameState;
  const { selectPiece, movePiece, clearSelection } = gameActions;

  const handleSquareClick = (square: Square) => {
    if (selectedSquare && validMoves.some((m) => m.to === square)) {
      // Make a move
      movePiece(selectedSquare, square);
    } else {
      // Clear selection if clicking on empty square
      clearSelection();
    }
  };

  const handlePieceSelect = (square: Square) => {
    selectPiece(square);
  };


  return (
    <group ref={groupRef}>
      {/* Camera for non-VR */}
      {!isVR && (
        <PerspectiveCamera
          makeDefault
          position={[0, 8, 8]}
          fov={50}
          near={0.1}
          far={100}
        />
      )}

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[-5, 5, -5]} intensity={0.3} />

      {/* Environment for reflections */}
      <Environment preset="studio" />

      {/* Chess board */}
      <ChessBoard
        validMoves={validMoves}
        selectedSquare={selectedSquare}
        lastMove={lastMove}
        onSquareClick={handleSquareClick}
      />

      {/* Chess pieces */}
      {pieces.map((piece) => (
        <ChessPiece
          key={piece.square}
          type={piece.type}
          color={piece.color}
          square={piece.square}
          isSelected={selectedSquare === piece.square}
          isDragging={false}
          onSelect={() => handlePieceSelect(piece.square)}
          onDrop={() => {}}
        />
      ))}

      {/* Floor/Table */}
      <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
    </group>
  );
}

export default ChessScene;
