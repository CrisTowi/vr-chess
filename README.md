# VR Chess

A WebXR chess game designed for Meta Quest 3, built with React Three Fiber and Three.js.

## Features

- **VR Support**: Play chess in immersive VR using Meta Quest 3
- **Hand Tracking**: Grab and move pieces using hand gestures in VR
- **Controller Support**: Use VR controllers with ray-based pointing
- **Mouse Fallback**: Full mouse support for desktop browsers
- **Valid Move Highlighting**: Green indicators show available moves for selected pieces
- **Single Player**: Hot-seat mode where players take turns on the same device

## Tech Stack

- **Runtime**: WebXR (browser API for VR/AR)
- **3D Engine**: Three.js
- **Framework**: React Three Fiber (@react-three/fiber)
- **VR Integration**: @react-three/xr
- **Chess Logic**: chess.js
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## How to Play

### Desktop (Mouse)

1. Click on a piece to select it
2. Green dots will appear showing valid moves
3. Click on a highlighted square to move the piece
4. The game alternates between white and black turns

### VR (Meta Quest 3)

1. Click "Enter VR" button or use the Quest browser's VR mode
2. Point at a piece with your controller or hand
3. Squeeze/grab to pick up a piece
4. Move to a valid square and release to place
5. Green indicators show valid destinations

## Project Structure

```
src/
├── components/
│   ├── ChessBoard.tsx    # 3D chess board with squares
│   ├── ChessPiece.tsx    # Individual 3D chess pieces
│   ├── ChessScene.tsx    # Main scene for desktop mode
│   ├── VRChessScene.tsx  # VR-specific scene with XR support
│   └── GameUI.tsx        # UI overlay (turn indicator, controls)
├── hooks/
│   └── useChessGame.ts   # Chess game state management
├── types/
│   └── chess.ts          # TypeScript types and utilities
├── App.tsx               # Main app with Canvas and XR
└── main.tsx              # Entry point
```

## VR Requirements

- Meta Quest 3 (or other WebXR compatible headset)
- Quest Browser or other WebXR-enabled browser
- HTTPS connection (required for WebXR)

## Development Notes

For local VR testing, you may need to:
1. Use HTTPS (WebXR requires secure context)
2. Enable WebXR flags in your browser if testing locally
3. Use a tool like `ngrok` to create a secure tunnel

## License

MIT
