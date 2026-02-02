import { useState, useEffect, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { createXRStore, XR } from '@react-three/xr';
import { useChessGame } from './hooks/useChessGame';
import { ChessScene } from './components/ChessScene';
import { VRChessScene } from './components/VRChessScene';
import { GameUI } from './components/GameUI';
import './App.css';

// Create XR store for VR session management
const xrStore = createXRStore({
  hand: {
    teleportPointer: false,
    rayPointer: { rayModel: { maxLength: 1 } },
    touchPointer: true,
    grabPointer: true,
  },
  controller: {
    teleportPointer: false,
    rayPointer: true,
    grabPointer: true,
  },
});

function App() {
  const [gameState, gameActions] = useChessGame();
  const [isVRSupported, setIsVRSupported] = useState(false);
  const [isInVR, setIsInVR] = useState(false);

  // Check for WebXR support
  useEffect(() => {
    async function checkVR() {
      if ('xr' in navigator) {
        try {
          const supported = await navigator.xr?.isSessionSupported('immersive-vr');
          setIsVRSupported(supported || false);
        } catch {
          setIsVRSupported(false);
        }
      }
    }
    checkVR();
  }, []);

  // Track VR session state
  useEffect(() => {
    const unsubscribe = xrStore.subscribe((state) => {
      setIsInVR(state.session !== null);
    });
    return unsubscribe;
  }, []);

  const handleEnterVR = useCallback(async () => {
    try {
      await xrStore.enterVR();
    } catch (error) {
      console.error('Failed to enter VR:', error);
    }
  }, []);

  return (
    <div className="app">
      {/* 3D Canvas */}
      <div className="canvas-container">
        <Canvas
          shadows
          gl={{ antialias: true, alpha: false }}
          camera={{ position: [0, 8, 8], fov: 50 }}
        >
          <XR store={xrStore}>
            <Suspense fallback={null}>
              {isInVR ? (
                <VRChessScene gameState={gameState} gameActions={gameActions} />
              ) : (
                <>
                  <ChessScene
                    gameState={gameState}
                    gameActions={gameActions}
                    isVR={false}
                  />
                  <OrbitControls
                    target={[0, 0, 0]}
                    minDistance={5}
                    maxDistance={20}
                    minPolarAngle={Math.PI / 6}
                    maxPolarAngle={Math.PI / 2.5}
                    enablePan={false}
                  />
                </>
              )}
            </Suspense>
          </XR>
        </Canvas>
      </div>

      {/* UI Overlay (hidden in VR) */}
      {!isInVR && (
        <GameUI
          gameState={gameState}
          gameActions={gameActions}
          isVRSupported={isVRSupported}
          onEnterVR={handleEnterVR}
        />
      )}
    </div>
  );
}

export default App;
