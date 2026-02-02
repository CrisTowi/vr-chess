import { useRef, useState, useCallback } from 'react';
import type { Group } from 'three';
import { Vector3 } from 'three';
import { XROrigin } from '@react-three/xr';
import { ChessBoard } from './ChessBoard';
import { ChessPiece } from './ChessPiece';
import type { ChessGameState, ChessGameActions } from '../hooks/useChessGame';
import type { Square } from '../types/chess';
import { positionToSquare } from '../types/chess';
import { Environment } from '@react-three/drei';

interface VRChessSceneProps {
  gameState: ChessGameState;
  gameActions: ChessGameActions;
}

// Grabbable piece wrapper for VR
function GrabbablePiece({
  piece,
  isSelected,
  onSelect,
  onGrab,
  onRelease,
}: {
  piece: { square: Square; type: any; color: any };
  isSelected: boolean;
  onSelect: () => void;
  onGrab: () => void;
  onRelease: (position: Vector3) => void;
}) {
  const [isGrabbed, setIsGrabbed] = useState(false);
  const pieceRef = useRef<Group>(null);

  const handlePointerDown = useCallback(() => {
    setIsGrabbed(true);
    onGrab();
  }, [onGrab]);

  const handlePointerUp = useCallback(() => {
    if (pieceRef.current) {
      setIsGrabbed(false);
      onRelease(pieceRef.current.position);
    }
  }, [onRelease]);

  return (
    <group 
      ref={pieceRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <ChessPiece
        type={piece.type}
        color={piece.color}
        square={piece.square}
        isSelected={isSelected || isGrabbed}
        isDragging={isGrabbed}
        onSelect={onSelect}
      />
    </group>
  );
}

export function VRChessScene({ gameState, gameActions }: VRChessSceneProps) {
  const groupRef = useRef<Group>(null);

  const { pieces, selectedSquare, validMoves, lastMove } = gameState;
  const { selectPiece, movePiece, clearSelection } = gameActions;

  const handleSquareClick = (square: Square) => {
    if (selectedSquare && validMoves.some((m) => m.to === square)) {
      movePiece(selectedSquare, square);
    } else {
      clearSelection();
    }
  };

  const handlePieceSelect = (square: Square) => {
    selectPiece(square);
  };

  const handlePieceGrab = (square: Square) => {
    selectPiece(square);
  };

  const handlePieceRelease = (fromSquare: Square, position: Vector3) => {
    const toSquare = positionToSquare(position.x, position.z);
    
    if (toSquare && validMoves.some((m) => m.to === toSquare)) {
      movePiece(fromSquare, toSquare);
    }
    
    clearSelection();
  };

  // Position the board at a comfortable height for VR
  const boardPosition: [number, number, number] = [0, 0.8, -0.5];

  return (
    <XROrigin position={[0, 0, 2]}>
      <group ref={groupRef} position={boardPosition}>
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[5, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-5, 5, -5]} intensity={0.3} />
        <pointLight position={[0, 3, 0]} intensity={0.2} />

        {/* Environment */}
        <Environment preset="apartment" />

        {/* Chess board */}
        <ChessBoard
          validMoves={validMoves}
          selectedSquare={selectedSquare}
          lastMove={lastMove}
          onSquareClick={handleSquareClick}
        />

        {/* Chess pieces */}
        {pieces.map((piece) => (
          <GrabbablePiece
            key={piece.square}
            piece={piece}
            isSelected={selectedSquare === piece.square}
            onSelect={() => handlePieceSelect(piece.square)}
            onGrab={() => handlePieceGrab(piece.square)}
            onRelease={(pos) => handlePieceRelease(piece.square, pos)}
          />
        ))}

        {/* Table surface */}
        <mesh position={[0, -0.15, 0]} receiveShadow>
          <boxGeometry args={[12, 0.1, 12]} />
          <meshStandardMaterial color="#4a3728" />
        </mesh>

        {/* VR Room environment */}
        <mesh position={[0, 5, 0]}>
          <boxGeometry args={[20, 10, 20]} />
          <meshStandardMaterial color="#1a1a2e" side={1} />
        </mesh>

        {/* Floor */}
        <mesh position={[0, -0.8, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#2d2d3d" />
        </mesh>
      </group>
    </XROrigin>
  );
}

export default VRChessScene;
