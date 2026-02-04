import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { Vector3 } from 'three';
import type { PieceSymbol, Color, Square } from '../types/chess';
import { squareToPosition, PIECE_HEIGHTS } from '../types/chess';

interface ChessPieceProps {
  type: PieceSymbol;
  color: Color;
  square: Square;
  isSelected: boolean;
  isDragging?: boolean;
  onSelect: () => void;
  onDrop?: (square: Square) => void;
}

// Create geometry based on piece type
function usePieceGeometry(type: PieceSymbol) {
  return useMemo(() => {
    const height = PIECE_HEIGHTS[type];
    const baseRadius = 0.35;

    // Return params for creating the piece shape
    switch (type) {
      case 'p': // Pawn - simple cylinder with sphere on top
        return { type: 'pawn', height, baseRadius: baseRadius * 0.7 };
      case 'r': // Rook - cylinder with notches
        return { type: 'rook', height, baseRadius };
      case 'n': // Knight - unique shape
        return { type: 'knight', height, baseRadius };
      case 'b': // Bishop - tall with pointed top
        return { type: 'bishop', height, baseRadius };
      case 'q': // Queen - tallest with crown
        return { type: 'queen', height, baseRadius };
      case 'k': // King - tall with cross
        return { type: 'king', height, baseRadius };
      default:
        return { type: 'pawn', height: 0.3, baseRadius: 0.3 };
    }
  }, [type]);
}

export function ChessPiece({
  type,
  color,
  square,
  isSelected,
  onSelect,
}: ChessPieceProps) {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const position = useMemo(() => {
    const pos = squareToPosition(square);
    return new Vector3(pos.x, pos.y, pos.z);
  }, [square]);

  const geometry = usePieceGeometry(type);

  // Hover and selection animation
  useFrame(() => {
    if (!meshRef.current) return;

    const targetY = position.y + (isSelected ? 0.3 : 0) + (hovered ? 0.05 : 0);
    meshRef.current.position.y +=
      (targetY - meshRef.current.position.y) * 0.1;

    // Gentle rotation when selected
    if (isSelected) {
      meshRef.current.rotation.y += 0.02;
    }
  });

  // Material colors - distinct white and black
  const baseColor = color === 'w' ? '#ffffff' : '#111111';
  const emissiveColor = isSelected
    ? '#4ade80'
    : hovered
    ? '#60a5fa'
    : '#000000';
  const emissiveIntensity = isSelected ? 0.5 : hovered ? 0.3 : 0;

  return (
    <group position={[position.x, 0, position.z]}>
      <mesh
        ref={meshRef}
        position={[0, position.y, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
        castShadow
        receiveShadow
      >
        {/* Piece geometry based on type */}
        <PieceGeometry geometryType={geometry.type} height={geometry.height} radius={geometry.baseRadius} />
        <meshStandardMaterial
          color={baseColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          metalness={color === 'w' ? 0.1 : 0.3}
          roughness={color === 'w' ? 0.3 : 0.7}
        />
      </mesh>
    </group>
  );
}

// Separate component for piece geometry
function PieceGeometry({
  geometryType,
  height,
  radius,
}: {
  geometryType: string;
  height: number;
  radius: number;
}) {
  switch (geometryType) {
    case 'pawn':
      return (
        <group>
          {/* Base */}
          <mesh position={[0, height * 0.15, 0]}>
            <cylinderGeometry args={[radius * 0.8, radius, height * 0.3, 16]} />
          </mesh>
          {/* Body */}
          <mesh position={[0, height * 0.5, 0]}>
            <sphereGeometry args={[radius * 0.5, 16, 16]} />
          </mesh>
          {/* Head */}
          <mesh position={[0, height * 0.8, 0]}>
            <sphereGeometry args={[radius * 0.35, 16, 16]} />
          </mesh>
        </group>
      );

    case 'rook':
      return (
        <group>
          {/* Base */}
          <mesh position={[0, height * 0.1, 0]}>
            <cylinderGeometry args={[radius * 0.9, radius, height * 0.2, 16]} />
          </mesh>
          {/* Body */}
          <mesh position={[0, height * 0.45, 0]}>
            <cylinderGeometry args={[radius * 0.6, radius * 0.7, height * 0.5, 16]} />
          </mesh>
          {/* Top */}
          <mesh position={[0, height * 0.8, 0]}>
            <cylinderGeometry args={[radius * 0.8, radius * 0.6, height * 0.2, 16]} />
          </mesh>
          {/* Battlements */}
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i * Math.PI) / 2) * radius * 0.5,
                height * 0.95,
                Math.sin((i * Math.PI) / 2) * radius * 0.5,
              ]}
            >
              <boxGeometry args={[radius * 0.3, height * 0.15, radius * 0.3]} />
            </mesh>
          ))}
        </group>
      );

    case 'knight':
      return (
        <group>
          {/* Base */}
          <mesh position={[0, height * 0.1, 0]}>
            <cylinderGeometry args={[radius * 0.8, radius, height * 0.2, 16]} />
          </mesh>
          {/* Body - tilted */}
          <mesh position={[0, height * 0.4, 0]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[radius * 0.6, height * 0.5, radius * 0.8]} />
          </mesh>
          {/* Head */}
          <mesh position={[0, height * 0.75, radius * 0.15]} rotation={[0.5, 0, 0]}>
            <boxGeometry args={[radius * 0.5, height * 0.25, radius * 0.6]} />
          </mesh>
          {/* Ears */}
          <mesh position={[0, height * 0.9, -radius * 0.1]} rotation={[-0.3, 0, 0]}>
            <coneGeometry args={[radius * 0.15, height * 0.15, 4]} />
          </mesh>
        </group>
      );

    case 'bishop':
      return (
        <group>
          {/* Base */}
          <mesh position={[0, height * 0.1, 0]}>
            <cylinderGeometry args={[radius * 0.8, radius, height * 0.2, 16]} />
          </mesh>
          {/* Body */}
          <mesh position={[0, height * 0.45, 0]}>
            <sphereGeometry args={[radius * 0.55, 16, 16]} />
          </mesh>
          {/* Mitre (top) */}
          <mesh position={[0, height * 0.75, 0]}>
            <coneGeometry args={[radius * 0.4, height * 0.4, 16]} />
          </mesh>
          {/* Ball on top */}
          <mesh position={[0, height, 0]}>
            <sphereGeometry args={[radius * 0.12, 8, 8]} />
          </mesh>
        </group>
      );

    case 'queen':
      return (
        <group>
          {/* Base */}
          <mesh position={[0, height * 0.08, 0]}>
            <cylinderGeometry args={[radius * 0.85, radius, height * 0.15, 16]} />
          </mesh>
          {/* Lower body */}
          <mesh position={[0, height * 0.3, 0]}>
            <sphereGeometry args={[radius * 0.6, 16, 16]} />
          </mesh>
          {/* Upper body */}
          <mesh position={[0, height * 0.55, 0]}>
            <cylinderGeometry args={[radius * 0.35, radius * 0.5, height * 0.3, 16]} />
          </mesh>
          {/* Crown */}
          <mesh position={[0, height * 0.8, 0]}>
            <sphereGeometry args={[radius * 0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {/* Crown points */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i * Math.PI) / 3) * radius * 0.3,
                height * 0.9,
                Math.sin((i * Math.PI) / 3) * radius * 0.3,
              ]}
            >
              <sphereGeometry args={[radius * 0.08, 8, 8]} />
            </mesh>
          ))}
        </group>
      );

    case 'king':
      return (
        <group>
          {/* Base */}
          <mesh position={[0, height * 0.08, 0]}>
            <cylinderGeometry args={[radius * 0.85, radius, height * 0.15, 16]} />
          </mesh>
          {/* Lower body */}
          <mesh position={[0, height * 0.28, 0]}>
            <sphereGeometry args={[radius * 0.6, 16, 16]} />
          </mesh>
          {/* Upper body */}
          <mesh position={[0, height * 0.5, 0]}>
            <cylinderGeometry args={[radius * 0.35, radius * 0.5, height * 0.25, 16]} />
          </mesh>
          {/* Crown base */}
          <mesh position={[0, height * 0.7, 0]}>
            <cylinderGeometry args={[radius * 0.4, radius * 0.35, height * 0.15, 16]} />
          </mesh>
          {/* Cross vertical */}
          <mesh position={[0, height * 0.9, 0]}>
            <boxGeometry args={[radius * 0.12, height * 0.25, radius * 0.12]} />
          </mesh>
          {/* Cross horizontal */}
          <mesh position={[0, height * 0.95, 0]}>
            <boxGeometry args={[radius * 0.35, radius * 0.1, radius * 0.1]} />
          </mesh>
        </group>
      );

    default:
      return <sphereGeometry args={[radius, 16, 16]} />;
  }
}

export default ChessPiece;
