import { useRef, useState } from 'react';
import type { Group } from 'three';
import { Vector3 } from 'three';
import { useFrame } from '@react-three/fiber';
import { XROrigin, useXRInputSourceState } from '@react-three/xr';
import { ChessBoard } from './ChessBoard';
import type { ChessGameState, ChessGameActions } from '../hooks/useChessGame';
import type { Square, PieceSymbol, Color } from '../types/chess';
import { positionToSquare, squareToPosition, PIECE_HEIGHTS } from '../types/chess';
import { Environment } from '@react-three/drei';

interface VRChessSceneProps {
  gameState: ChessGameState;
  gameActions: ChessGameActions;
}

// VR Draggable Piece Component
function VRDraggablePiece({
  type,
  color,
  square,
  isSelected,
  onSelect,
  onMove,
}: {
  type: PieceSymbol;
  color: Color;
  square: Square;
  isSelected: boolean;
  onSelect: () => void;
  onMove: (toSquare: Square) => void;
}) {
  const groupRef = useRef<Group>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dragStartPos = useRef(new Vector3());
  const currentDragPos = useRef(new Vector3());
  
  const leftController = useXRInputSourceState('controller', 'left');
  const rightController = useXRInputSourceState('controller', 'right');
  const leftHand = useXRInputSourceState('hand', 'left');
  const rightHand = useXRInputSourceState('hand', 'right');

  const basePosition = squareToPosition(square);
  const height = PIECE_HEIGHTS[type];

  // Handle dragging with controllers or hands
  useFrame(() => {
    if (!groupRef.current) return;

    if (isDragging) {
      // Get controller/hand position for dragging
      const controller = rightController || leftController;
      const hand = rightHand || leftHand;
      const inputSource = controller || hand;
      
      if (inputSource?.inputSource?.gripSpace) {
        // Follow the controller/hand position
        groupRef.current.position.y = basePosition.y + 0.5; // Lift while dragging
      }
    } else {
      // Smoothly return to base position
      const targetY = basePosition.y + (isSelected ? 0.3 : 0) + (hovered ? 0.1 : 0);
      groupRef.current.position.x += (basePosition.x - groupRef.current.position.x) * 0.15;
      groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.15;
      groupRef.current.position.z += (basePosition.z - groupRef.current.position.z) * 0.15;
    }

    // Rotation when selected
    if (isSelected && !isDragging) {
      groupRef.current.rotation.y += 0.02;
    }
  });

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    setIsDragging(true);
    onSelect();
    if (groupRef.current) {
      dragStartPos.current.copy(groupRef.current.position);
    }
  };

  const handlePointerUp = (e: any) => {
    e.stopPropagation();
    if (isDragging && groupRef.current) {
      // Calculate which square we're over
      const toSquare = positionToSquare(
        groupRef.current.position.x,
        groupRef.current.position.z
      );
      if (toSquare && toSquare !== square) {
        onMove(toSquare);
      }
    }
    setIsDragging(false);
  };

  const handlePointerMove = (e: any) => {
    if (isDragging && groupRef.current) {
      // Update position based on pointer
      const point = e.point as Vector3;
      groupRef.current.position.x = point.x;
      groupRef.current.position.z = point.z;
      currentDragPos.current.set(point.x, groupRef.current.position.y, point.z);
    }
  };

  // Material colors
  const baseColor = color === 'w' ? '#ffffff' : '#111111';
  const emissiveColor = isSelected || isDragging
    ? '#4ade80'
    : hovered
    ? '#60a5fa'
    : '#000000';
  const emissiveIntensity = isSelected || isDragging ? 0.6 : hovered ? 0.3 : 0;

  return (
    <group
      ref={groupRef}
      position={[basePosition.x, basePosition.y, basePosition.z]}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Piece geometry */}
      <PieceModel type={type} height={height} baseColor={baseColor} emissiveColor={emissiveColor} emissiveIntensity={emissiveIntensity} pieceColor={color} />
      
      {/* Larger invisible hitbox for easier grabbing in VR */}
      <mesh visible={false}>
        <boxGeometry args={[0.8, height + 0.3, 0.8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
}

// Piece 3D Model
function PieceModel({
  type,
  height,
  baseColor,
  emissiveColor,
  emissiveIntensity,
  pieceColor,
}: {
  type: PieceSymbol;
  height: number;
  baseColor: string;
  emissiveColor: string;
  emissiveIntensity: number;
  pieceColor: Color;
}) {
  const radius = 0.35;
  
  const material = (
    <meshStandardMaterial
      color={baseColor}
      emissive={emissiveColor}
      emissiveIntensity={emissiveIntensity}
      metalness={pieceColor === 'w' ? 0.1 : 0.3}
      roughness={pieceColor === 'w' ? 0.3 : 0.7}
    />
  );

  switch (type) {
    case 'p': // Pawn
      return (
        <group>
          <mesh position={[0, height * 0.15, 0]} castShadow>{/* Base */}
            <cylinderGeometry args={[radius * 0.7, radius * 0.85, height * 0.3, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.5, 0]} castShadow>{/* Body */}
            <sphereGeometry args={[radius * 0.45, 16, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.8, 0]} castShadow>{/* Head */}
            <sphereGeometry args={[radius * 0.32, 16, 16]} />
            {material}
          </mesh>
        </group>
      );

    case 'r': // Rook
      return (
        <group>
          <mesh position={[0, height * 0.1, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.85, radius, height * 0.2, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.45, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.55, radius * 0.65, height * 0.5, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.8, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.75, radius * 0.55, height * 0.2, 16]} />
            {material}
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i * Math.PI) / 2) * radius * 0.45,
                height * 0.95,
                Math.sin((i * Math.PI) / 2) * radius * 0.45,
              ]}
              castShadow
            >
              <boxGeometry args={[radius * 0.28, height * 0.15, radius * 0.28]} />
              {material}
            </mesh>
          ))}
        </group>
      );

    case 'n': // Knight
      return (
        <group>
          <mesh position={[0, height * 0.1, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.75, radius * 0.9, height * 0.2, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.4, 0]} rotation={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[radius * 0.55, height * 0.45, radius * 0.75]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.72, radius * 0.12]} rotation={[0.5, 0, 0]} castShadow>
            <boxGeometry args={[radius * 0.45, height * 0.22, radius * 0.55]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.88, -radius * 0.08]} rotation={[-0.3, 0, 0]} castShadow>
            <coneGeometry args={[radius * 0.12, height * 0.12, 4]} />
            {material}
          </mesh>
        </group>
      );

    case 'b': // Bishop
      return (
        <group>
          <mesh position={[0, height * 0.1, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.75, radius * 0.9, height * 0.2, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.4, 0]} castShadow>
            <sphereGeometry args={[radius * 0.5, 16, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.72, 0]} castShadow>
            <coneGeometry args={[radius * 0.38, height * 0.38, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.98, 0]} castShadow>
            <sphereGeometry args={[radius * 0.1, 8, 8]} />
            {material}
          </mesh>
        </group>
      );

    case 'q': // Queen
      return (
        <group>
          <mesh position={[0, height * 0.08, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.8, radius * 0.95, height * 0.15, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.28, 0]} castShadow>
            <sphereGeometry args={[radius * 0.55, 16, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.52, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.32, radius * 0.45, height * 0.28, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.75, 0]} castShadow>
            <sphereGeometry args={[radius * 0.38, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            {material}
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i * Math.PI) / 3) * radius * 0.28,
                height * 0.88,
                Math.sin((i * Math.PI) / 3) * radius * 0.28,
              ]}
              castShadow
            >
              <sphereGeometry args={[radius * 0.07, 8, 8]} />
              {material}
            </mesh>
          ))}
        </group>
      );

    case 'k': // King
      return (
        <group>
          <mesh position={[0, height * 0.08, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.8, radius * 0.95, height * 0.15, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.26, 0]} castShadow>
            <sphereGeometry args={[radius * 0.55, 16, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.48, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.32, radius * 0.45, height * 0.23, 16]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.66, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.38, radius * 0.32, height * 0.14, 16]} />
            {material}
          </mesh>
          {/* Cross */}
          <mesh position={[0, height * 0.85, 0]} castShadow>
            <boxGeometry args={[radius * 0.1, height * 0.22, radius * 0.1]} />
            {material}
          </mesh>
          <mesh position={[0, height * 0.9, 0]} castShadow>
            <boxGeometry args={[radius * 0.32, radius * 0.08, radius * 0.08]} />
            {material}
          </mesh>
        </group>
      );

    default:
      return (
        <mesh castShadow>
          <sphereGeometry args={[radius, 16, 16]} />
          {material}
        </mesh>
      );
  }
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

  const handlePieceMove = (fromSquare: Square, toSquare: Square) => {
    if (validMoves.some((m) => m.from === fromSquare && m.to === toSquare)) {
      movePiece(fromSquare, toSquare);
    } else {
      clearSelection();
    }
  };

  // Position the board at a comfortable height for VR
  const boardPosition: [number, number, number] = [0, 0.8, -0.5];

  return (
    <XROrigin position={[0, 0, 2]}>
      <group ref={groupRef} position={boardPosition}>
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[5, 10, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-5, 5, -5]} intensity={0.4} />
        <pointLight position={[0, 4, 0]} intensity={0.3} />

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
          <VRDraggablePiece
            key={piece.square}
            type={piece.type}
            color={piece.color}
            square={piece.square}
            isSelected={selectedSquare === piece.square}
            onSelect={() => handlePieceSelect(piece.square)}
            onMove={(toSquare) => handlePieceMove(piece.square, toSquare)}
          />
        ))}

        {/* Table surface */}
        <mesh position={[0, -0.15, 0]} receiveShadow>
          <boxGeometry args={[12, 0.1, 12]} />
          <meshStandardMaterial color="#3d3d3d" />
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
