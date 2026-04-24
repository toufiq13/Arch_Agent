import React, { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, PerspectiveCamera, useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';

class ErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div className="text-red-400 text-xs font-bold whitespace-nowrap bg-black/50 p-2 rounded">
            Error loading 3D mesh. Please try regenerating.
          </div>
        </Html>
      );
    }
    return this.props.children;
  }
}

const GltfModel = ({ url }: { url: string }) => {
    const { scene } = useGLTF(url);
    return <primitive object={scene} />;
};

export const ModelViewer = ({ modelUrl, prompt }: { modelUrl?: string; prompt: string }) => {
  return (
    <div className="w-full h-full min-h-[500px] bg-neutral-950 rounded-[2rem] overflow-hidden flex items-center justify-center relative">
      {!modelUrl && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white mb-4"></div>
              <p className="text-white text-sm font-bold uppercase tracking-widest">Awaiting 3D Generate Command...</p>
          </div>
      )}
      <Canvas dpr={[1, 2]} shadows camera={{ fov: 45 }}>
        <PerspectiveCamera makeDefault position={[0, 2, 6]} />
        <ambientLight intensity={0.6} />
        <spotLight position={[5, 10, 5]} angle={0.3} penumbra={1} intensity={1} castShadow />
        
        <ErrorBoundary>
            <Suspense fallback={<Html center><div className="text-white text-xs whitespace-nowrap bg-black/50 p-2 rounded">Loading 3D mesh...</div></Html>}>
                {modelUrl && (
                    <Stage environment="studio" intensity={0.8} shadows={true} adjustCamera={1.2}>
                        <GltfModel url={modelUrl} />
                    </Stage>
                )}
            </Suspense>
        </ErrorBoundary>
        
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
};
