import { Suspense, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { createXRStore, XR, XROrigin } from '@react-three/xr';
import { OrbitControls } from '@react-three/drei';
import { Chess, type Square } from 'chess.js';
import * as THREE from 'three';
import './App.css';

const xrStore = createXRStore({
  hand: {
    rayPointer: {
      rayModel: { 
        maxLength: 2,
      },
      cursorModel: true,
    },
    grabPointer: true,
    touchPointer: true,
  },
  controller: {
    rayPointer: {
      rayModel: { 
        maxLength: 2,
      },
      cursorModel: true,
    },
    grabPointer: true,
  },
});

const SQUARE_SIZE = 0.5;

// Convert col/row to chess notation (e.g., 0,0 -> "a1")
function toSquare(col: number, row: number): Square {
  const file = String.fromCharCode('a'.charCodeAt(0) + col);
  const rank = (row + 1).toString();
  return (file + rank) as Square;
}

// Convert chess notation to col/row
function fromSquare(square: Square): { col: number; row: number } {
  const col = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const row = parseInt(square[1]) - 1;
  return { col, row };
}

// Piece components
function Pawn({ color }: { color: 'white' | 'black' }) {
  const mat = <meshStandardMaterial color={color === 'white' ? '#ffffff' : '#8B4513'} />;
  return (
    <group>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.12, 0.15, 0.04, 16]} />{mat}</mesh>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.08, 0.12, 0.08, 16]} />{mat}</mesh>
      <mesh position={[0, 0.16, 0]}><sphereGeometry args={[0.07, 16, 16]} />{mat}</mesh>
    </group>
  );
}

function Rook({ color }: { color: 'white' | 'black' }) {
  const mat = <meshStandardMaterial color={color === 'white' ? '#ffffff' : '#8B4513'} />;
  return (
    <group>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.14, 0.16, 0.04, 16]} />{mat}</mesh>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.1, 0.12, 0.16, 16]} />{mat}</mesh>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.13, 0.1, 0.04, 16]} />{mat}</mesh>
      <mesh position={[0, 0.26, 0]}><boxGeometry args={[0.22, 0.04, 0.22]} />{mat}</mesh>
    </group>
  );
}

function Knight({ color }: { color: 'white' | 'black' }) {
  const mat = <meshStandardMaterial color={color === 'white' ? '#ffffff' : '#8B4513'} />;
  return (
    <group>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.14, 0.16, 0.04, 16]} />{mat}</mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.08, 0.12, 0.12, 16]} />{mat}</mesh>
      <mesh position={[0, 0.18, 0.02]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.1, 0.14, 0.16]} />{mat}</mesh>
      <mesh position={[0, 0.26, 0.06]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.08, 0.08, 0.12]} />{mat}</mesh>
    </group>
  );
}

function Bishop({ color }: { color: 'white' | 'black' }) {
  const mat = <meshStandardMaterial color={color === 'white' ? '#ffffff' : '#8B4513'} />;
  return (
    <group>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.14, 0.16, 0.04, 16]} />{mat}</mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.06, 0.12, 0.12, 16]} />{mat}</mesh>
      <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.08, 16, 16]} />{mat}</mesh>
      <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.03, 8, 8]} />{mat}</mesh>
    </group>
  );
}

function Queen({ color }: { color: 'white' | 'black' }) {
  const mat = <meshStandardMaterial color={color === 'white' ? '#ffffff' : '#8B4513'} />;
  return (
    <group>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.15, 0.17, 0.04, 16]} />{mat}</mesh>
      <mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.12, 16, 16]} />{mat}</mesh>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.06, 0.1, 0.1, 16]} />{mat}</mesh>
      <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat}</mesh>
      <mesh position={[0, 0.34, 0]}><sphereGeometry args={[0.03, 8, 8]} />{mat}</mesh>
    </group>
  );
}

function King({ color }: { color: 'white' | 'black' }) {
  const mat = <meshStandardMaterial color={color === 'white' ? '#ffffff' : '#8B4513'} />;
  return (
    <group>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.15, 0.17, 0.04, 16]} />{mat}</mesh>
      <mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.12, 16, 16]} />{mat}</mesh>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.07, 0.1, 0.1, 16]} />{mat}</mesh>
      <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.09, 0.07, 0.06, 16]} />{mat}</mesh>
      {/* Cross */}
      <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.03, 0.1, 0.03]} />{mat}</mesh>
      <mesh position={[0, 0.38, 0]}><boxGeometry args={[0.1, 0.03, 0.03]} />{mat}</mesh>
    </group>
  );
}

const PIECE_COMPONENTS = {
  p: Pawn, r: Rook, n: Knight, b: Bishop, q: Queen, k: King
};

type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';

type PieceData = { 
  square: Square;
  type: PieceType; 
  color: 'w' | 'b';
};

type CapturedPiece = {
  type: PieceType;
  color: 'w' | 'b';
  index: number;
};

// Piece component - just renders the piece with hover state
function Piece({ 
  piece, 
  isSelected,
  isSelectable,
  onSelect,
}: { 
  piece: PieceData; 
  isSelected: boolean;
  isSelectable: boolean;
  onSelect: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const PieceComponent = PIECE_COMPONENTS[piece.type];
  const { col, row } = fromSquare(piece.square);
  const x = (col - 3.5) * SQUARE_SIZE;
  const z = (row - 3.5) * SQUARE_SIZE;
  const color = piece.color === 'w' ? 'white' : 'black';

  return (
    <group 
      position={[x, isSelected ? 0.15 : 0.02, z]}
      onPointerOver={(e) => { e.stopPropagation(); setIsHovered(true); }}
      onPointerOut={() => setIsHovered(false)}
      onClick={(e) => { e.stopPropagation(); if (isSelectable) onSelect(); }}
    >
      <PieceComponent color={color} />
      {/* Hitbox for easier selection */}
      <mesh visible={false}>
        <boxGeometry args={[0.35, 0.5, 0.35]} />
        <meshBasicMaterial />
      </mesh>
      {/* Hover/selected highlight */}
      {(isHovered && isSelectable) || isSelected ? (
        <>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.15, 0.22, 32]} />
            <meshBasicMaterial color={isSelected ? '#22c55e' : '#60a5fa'} transparent opacity={0.8} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.35, 16, 1, true]} />
            <meshBasicMaterial color={isSelected ? '#22c55e' : '#60a5fa'} transparent opacity={0.3} side={THREE.DoubleSide} />
          </mesh>
        </>
      ) : null}
      {/* Show non-selectable state (opponent's piece, not your turn) */}
      {isHovered && !isSelectable && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.15, 0.22, 32]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}

// Captured piece displayed off the board
function CapturedPieceDisplay({ piece, index }: { piece: CapturedPiece; index: number }) {
  const PieceComponent = PIECE_COMPONENTS[piece.type];
  const color = piece.color === 'w' ? 'white' : 'black';
  
  // Place captured pieces on the side of the board
  const side = piece.color === 'w' ? -1 : 1; // White captured on left, black on right
  const x = side * 2.8;
  const z = (index % 8 - 3.5) * 0.3;
  const y = Math.floor(index / 8) * 0.4;

  return (
    <group position={[x, y + 0.02, z]} scale={0.7}>
      <PieceComponent color={color} />
    </group>
  );
}

function ChessPieces({ 
  pieces, 
  selectedSquare,
  currentTurn,
  onSelectPiece,
}: { 
  pieces: PieceData[]; 
  selectedSquare: Square | null;
  currentTurn: 'w' | 'b';
  onSelectPiece: (square: Square) => void;
}) {
  return (
    <group>
      {pieces.map((piece) => (
        <Piece 
          key={piece.square} 
          piece={piece} 
          isSelected={selectedSquare === piece.square}
          isSelectable={piece.color === currentTurn}
          onSelect={() => onSelectPiece(piece.square)}
        />
      ))}
    </group>
  );
}

function ChessBoardSquares({ 
  validMoves,
  onSquareClick 
}: { 
  validMoves: Square[];
  onSquareClick: (square: Square) => void;
}) {
  const [hoveredSquare, setHoveredSquare] = useState<string | null>(null);
  const squareHeight = 0.02;
  
  const validMoveSet = useMemo(() => new Set(validMoves), [validMoves]);
  
  const squares = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = toSquare(col, row);
      const isLight = (col + row) % 2 === 1;
      const x = (col - 3.5) * SQUARE_SIZE;
      const z = (row - 3.5) * SQUARE_SIZE;
      const isValidMove = validMoveSet.has(square);
      const isHovered = hoveredSquare === square;
      
      let color = isLight ? '#f0d9b5' : '#b58863';
      if (isValidMove) {
        color = isHovered ? '#22c55e' : (isLight ? '#86efac' : '#4ade80');
      }
      
      squares.push(
        <group key={square}>
          <mesh 
            position={[x, squareHeight / 2, z]}
            onPointerOver={(e) => { e.stopPropagation(); setHoveredSquare(square); }}
            onPointerOut={() => setHoveredSquare(null)}
            onClick={(e) => { e.stopPropagation(); onSquareClick(square); }}
          >
            <boxGeometry args={[SQUARE_SIZE, squareHeight, SQUARE_SIZE]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* Valid move indicator dot */}
          {isValidMove && (
            <mesh position={[x, squareHeight + 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.08, 16]} />
              <meshBasicMaterial color="#166534" transparent opacity={0.8} />
            </mesh>
          )}
        </group>
      );
    }
  }

  return (
    <group>
      {/* Board frame/base - sits below the squares */}
      <mesh position={[0, -0.03, 0]}>
        <boxGeometry args={[4.4, 0.06, 4.4]} />
        <meshStandardMaterial color="#5a3d2b" />
      </mesh>
      {/* Squares sit on top */}
      {squares}
    </group>
  );
}

function ChessBoard({ 
  game, 
  onMove,
  capturedPieces,
}: { 
  game: Chess; 
  onMove: (from: Square, to: Square) => void;
  capturedPieces: CapturedPiece[];
}) {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);

  // Get pieces from the current board state
  const pieces = useMemo(() => {
    const result: PieceData[] = [];
    const board = game.board();
    
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[7 - row][col]; // chess.js board is from rank 8 to 1
        if (piece) {
          result.push({
            square: toSquare(col, row),
            type: piece.type as PieceType,
            color: piece.color,
          });
        }
      }
    }
    return result;
  }, [game]);

  // Get valid moves for selected piece
  const validMoves = useMemo(() => {
    if (!selectedSquare) return [];
    const moves = game.moves({ square: selectedSquare, verbose: true });
    return moves.map(m => m.to as Square);
  }, [game, selectedSquare]);

  const currentTurn = game.turn();

  const handleSquareClick = (square: Square) => {
    if (selectedSquare && validMoves.includes(square)) {
      // Make the move
      onMove(selectedSquare, square);
      setSelectedSquare(null);
    } else {
      setSelectedSquare(null);
    }
  };

  const handleSelectPiece = (square: Square) => {
    if (selectedSquare === square) {
      setSelectedSquare(null);
    } else {
      // Check if this piece belongs to current player
      const piece = game.get(square);
      if (piece && piece.color === currentTurn) {
        setSelectedSquare(square);
      }
    }
  };

  return (
    <group>
      <ChessBoardSquares 
        validMoves={validMoves}
        onSquareClick={handleSquareClick} 
      />
      <ChessPieces 
        pieces={pieces} 
        selectedSquare={selectedSquare}
        currentTurn={currentTurn}
        onSelectPiece={handleSelectPiece}
      />
      {/* Captured pieces */}
      {capturedPieces.map((piece, i) => (
        <CapturedPieceDisplay key={`captured-${i}`} piece={piece} index={piece.index} />
      ))}
    </group>
  );
}

function Environment() {
  return (
    <>
      {/* Floor */}
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      
      {/* Sky dome */}
      <mesh>
        <sphereGeometry args={[25, 32, 32]} />
        <meshBasicMaterial color="#0a0a12" side={1} />
      </mesh>
    </>
  );
}

function TurnIndicator({ turn }: { turn: 'w' | 'b' }) {
  const groupRef = useRef<THREE.Group>(null);
  const color = turn === 'w' ? '#ffffff' : '#8B4513';
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });
  
  return (
    <group ref={groupRef} position={[0, 0.8, 0]}>
      {/* Sphere showing whose turn */}
      <mesh>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
      </mesh>
      {/* Small arrow pointing down */}
      <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.06, 0.1, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

// Animated CHECK! popup - using simple 3D shapes (VR-safe)
function CheckPopup({ turn }: { turn: 'w' | 'b' }) {
  const groupRef = useRef<THREE.Group>(null);
  const baseY = 1.0;
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = baseY + Math.sin(state.clock.elapsedTime * 3) * 0.1;
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  const kingColor = turn === 'w' ? '#ffffff' : '#8B4513';

  return (
    <group ref={groupRef} position={[0, baseY, 0]}>
      {/* Red warning sphere */}
      <mesh>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
      </mesh>
      
      {/* Exclamation mark */}
      <mesh position={[0, 0.05, 0.25]}>
        <boxGeometry args={[0.08, 0.25, 0.08]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, -0.15, 0.25]}>
        <boxGeometry args={[0.08, 0.08, 0.08]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      
      {/* Pulsing ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.45, 0.03, 16, 32]} />
        <meshStandardMaterial color="#fca5a5" emissive="#ef4444" emissiveIntensity={0.3} />
      </mesh>
      
      {/* Small crown indicating which king */}
      <group position={[0, 0.5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.12, 0.08, 16]} />
          <meshStandardMaterial color={kingColor} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos(i * Math.PI * 0.4) * 0.08, 0.08, Math.sin(i * Math.PI * 0.4) * 0.08]}>
            <coneGeometry args={[0.025, 0.06, 4]} />
            <meshStandardMaterial color={kingColor} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// Victory celebration - VR-safe version
function VictoryCelebration({ winner }: { winner: 'w' | 'b' }) {
  const groupRef = useRef<THREE.Group>(null);
  const confettiRef = useRef<THREE.Group>(null);
  const baseY = 1.2;
  
  const winnerColor = winner === 'w' ? '#ffffff' : '#8B4513';
  const confettiColors = ['#fbbf24', '#f472b6', '#60a5fa', '#34d399', '#a78bfa', '#fb923c'];

  // Animate
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = baseY + Math.sin(state.clock.elapsedTime * 1.5) * 0.1;
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
    if (confettiRef.current) {
      confettiRef.current.children.forEach((child) => {
        child.position.y -= 0.015;
        child.rotation.x += 0.05;
        child.rotation.z += 0.03;
        // Reset when too low
        if (child.position.y < -0.5) {
          child.position.y = 2.5 + Math.random();
        }
      });
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Confetti - simple falling boxes - centered above board */}
      <group ref={confettiRef}>
        {Array.from({ length: 50 }).map((_, i) => (
          <mesh 
            key={i} 
            position={[
              (Math.random() - 0.5) * 3,
              1 + Math.random() * 2,
              (Math.random() - 0.5) * 3
            ]}
          >
            <boxGeometry args={[0.05, 0.05, 0.01]} />
            <meshBasicMaterial color={confettiColors[i % confettiColors.length]} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      
      {/* Trophy and winner indicator */}
      <group ref={groupRef} position={[0, baseY, 0]}>
        {/* Golden trophy cup */}
        <group position={[0, 0.3, 0]}>
          {/* Cup body */}
          <mesh>
            <cylinderGeometry args={[0.2, 0.15, 0.4, 16]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Cup top rim */}
          <mesh position={[0, 0.22, 0]}>
            <torusGeometry args={[0.2, 0.03, 8, 32]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Handles */}
          <mesh position={[-0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.1, 0.025, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.28, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.1, 0.025, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Base */}
          <mesh position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 0.15, 16]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <boxGeometry args={[0.3, 0.05, 0.2]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>

        {/* Winner color indicator - large sphere */}
        <mesh position={[0, -0.3, 0]}>
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshStandardMaterial 
            color={winnerColor} 
            emissive={winnerColor} 
            emissiveIntensity={0.3}
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>

        {/* Crown on winner sphere */}
        <group position={[0, -0.05, 0]}>
          <mesh>
            <cylinderGeometry args={[0.15, 0.18, 0.1, 16]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.3} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[Math.cos(i * Math.PI * 0.4) * 0.12, 0.1, Math.sin(i * Math.PI * 0.4) * 0.12]}>
              <coneGeometry args={[0.04, 0.12, 4]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
        </group>

        {/* Orbiting stars */}
        {[0, 1, 2].map((i) => (
          <mesh 
            key={i} 
            position={[
              Math.cos(i * Math.PI * 0.67) * 0.6,
              0.5,
              Math.sin(i * Math.PI * 0.67) * 0.6
            ]}
          >
            <octahedronGeometry args={[0.08]} />
            <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.8} />
          </mesh>
        ))}
      </group>

      {/* Celebration lights */}
      <pointLight position={[1, 2, 1]} intensity={3} color="#fbbf24" />
      <pointLight position={[-1, 2, -1]} intensity={3} color="#a78bfa" />
      <pointLight position={[0, 3, 0]} intensity={2} color="#ffffff" />
    </group>
  );
}

function Scene({ 
  isVR, 
  game, 
  onMove,
  capturedPieces,
}: { 
  isVR: boolean; 
  game: Chess; 
  onMove: (from: Square, to: Square) => void;
  capturedPieces: CapturedPiece[];
}) {
  const isCheck = game.isCheck();
  const isCheckmate = game.isCheckmate();
  const turn = game.turn();
  // Winner is the opposite of whose turn it is (they can't move because they're checkmated)
  const winner = isCheckmate ? (turn === 'w' ? 'b' : 'w') : null;

  const content = (
    <>
      <ChessBoard game={game} onMove={onMove} capturedPieces={capturedPieces} />
      {!isCheckmate && <TurnIndicator turn={turn} />}
      {isCheck && !isCheckmate && <CheckPopup turn={turn} />}
      {isCheckmate && winner && <VictoryCelebration winner={winner} />}
      <Environment />
    </>
  );

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1} />
      
      {isVR ? (
        // Position user at the white side of the board, looking at it
        <XROrigin position={[0, 0, 3]} rotation={[0, 0, 0]}>
          {content}
        </XROrigin>
      ) : (
        <>
          {content}
          <OrbitControls 
            target={[0, 0, 0]}
            minDistance={4}
            maxDistance={20}
            minPolarAngle={0.1}
            maxPolarAngle={Math.PI / 2.2}
            enablePan={false}
          />
        </>
      )}
    </>
  );
}

function App() {
  const [isVRSupported, setIsVRSupported] = useState(false);
  const [isInVR, setIsInVR] = useState(false);
  const [game, setGame] = useState(() => new Chess());
  const [capturedPieces, setCapturedPieces] = useState<CapturedPiece[]>([]);
  const [gameKey, setGameKey] = useState(0); // Force re-render on game change

  useEffect(() => {
    if ('xr' in navigator) {
      navigator.xr?.isSessionSupported('immersive-vr').then(setIsVRSupported).catch(() => {});
    }
  }, []);

  useEffect(() => {
    return xrStore.subscribe((state) => setIsInVR(state.session !== null));
  }, []);

  const enterVR = useCallback(() => xrStore.enterVR(), []);

  const handleMove = useCallback((from: Square, to: Square) => {
    const newGame = new Chess(game.fen());
    
    try {
      const move = newGame.move({ from, to, promotion: 'q' }); // Auto-promote to queen
      
      if (move) {
        // If a piece was captured, add it to captured pieces
        if (move.captured) {
          setCapturedPieces(prev => {
            const color = move.color === 'w' ? 'b' : 'w'; // Captured piece is opponent's color
            const whiteCaptured = prev.filter(p => p.color === 'w').length;
            const blackCaptured = prev.filter(p => p.color === 'b').length;
            const index = color === 'w' ? whiteCaptured : blackCaptured;
            
            return [...prev, {
              type: move.captured as PieceType,
              color: color,
              index,
            }];
          });
        }
        
        setGame(newGame);
        setGameKey(k => k + 1);
      }
    } catch (e) {
      console.log('Invalid move');
    }
  }, [game]);

  const resetGame = useCallback(() => {
    setGame(new Chess());
    setCapturedPieces([]);
    setGameKey(k => k + 1);
  }, []);

  const currentTurn = game.turn();
  const isCheck = game.isCheck();
  const isCheckmate = game.isCheckmate();
  const isStalemate = game.isStalemate();
  const isDraw = game.isDraw();

  return (
    <div className="app">
      <Canvas camera={{ position: [0, 8, 8], fov: 65 }}>
        <XR store={xrStore}>
          <Suspense fallback={null}>
            <Scene 
              key={gameKey}
              isVR={isInVR} 
              game={game} 
              onMove={handleMove}
              capturedPieces={capturedPieces}
            />
          </Suspense>
        </XR>
      </Canvas>

      {!isInVR && (
        <>
          {/* Check alert overlay */}
          {isCheck && !isCheckmate && (
            <div className="check-overlay">
              <div className="check-alert">
                <span className="check-icon">⚠</span>
                <span>CHECK!</span>
              </div>
            </div>
          )}
          
          {/* Checkmate/Victory overlay */}
          {isCheckmate && (
            <div className="victory-overlay">
              <div className="victory-content">
                <div className="trophy">🏆</div>
                <div className="victory-title">CHECKMATE!</div>
                <div className={`winner-text ${currentTurn === 'w' ? 'black-wins' : 'white-wins'}`}>
                  {currentTurn === 'w' ? 'Black' : 'White'} Wins!
                </div>
                <button onClick={resetGame} className="play-again-btn">Play Again</button>
              </div>
            </div>
          )}
          
          {/* Stalemate/Draw overlay */}
          {(isStalemate || isDraw) && !isCheckmate && (
            <div className="victory-overlay draw-overlay">
              <div className="victory-content">
                <div className="trophy">🤝</div>
                <div className="victory-title">{isStalemate ? 'STALEMATE!' : 'DRAW!'}</div>
                <div className="winner-text">Game Over</div>
                <button onClick={resetGame} className="play-again-btn">Play Again</button>
              </div>
            </div>
          )}
          
          {/* Regular UI */}
          <div className="ui">
            <div className={`game-status ${isCheck ? 'in-check' : ''}`}>
              <div className="turn-display">
                <div className={`turn-color ${currentTurn === 'w' ? 'white-turn' : 'black-turn'}`}></div>
                <span className="turn-text">
                  {currentTurn === 'w' ? 'White' : 'Black'}'s turn
                </span>
              </div>
            </div>
            <div className="buttons">
              {isVRSupported && <button onClick={enterVR}>Enter VR</button>}
              <button onClick={resetGame} className="reset-btn">Reset Game</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
