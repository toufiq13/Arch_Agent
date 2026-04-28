import { useMemo } from 'react';

/**
 * Convert base64 data URL to blob URL.
 */
function base64ToBlobUrl(dataUrl: string): string {
  if (dataUrl.startsWith('blob:') || dataUrl.startsWith('http')) return dataUrl;

  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return dataUrl;

    const mimeMatch = parts[0].match(/:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'model/gltf-binary';
    const byteString = atob(parts[1]);
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }

    const blob = new Blob([arrayBuffer], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch (e) {
    console.error('[3D] Failed to convert:', e);
    return dataUrl;
  }
}

export const ModelViewer = ({ modelUrl, prompt }: { modelUrl?: string; prompt: string }) => {
  const blobUrl = useMemo(() => {
    if (!modelUrl) return null;
    const url = base64ToBlobUrl(modelUrl);
    console.log('[3D Viewer] Model URL ready');
    return url;
  }, [modelUrl]);

  if (!blobUrl) {
    return (
      <div className="w-full h-full min-h-[500px] bg-neutral-950 rounded-[2rem] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white mb-4"></div>
        <p className="text-white text-sm font-bold uppercase tracking-widest">Awaiting 3D Generate Command...</p>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full min-h-[500px] bg-neutral-950 rounded-[2rem] overflow-hidden relative"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* @ts-ignore — model-viewer is a web component */}
      <model-viewer
        src={blobUrl}
        alt={prompt || "3D Architectural Model"}
        camera-controls
        auto-rotate
        shadow-intensity="1"
        environment-image="neutral"
        exposure="1.0"
        camera-orbit="45deg 55deg 4m"
        min-camera-orbit="auto auto 1m"
        max-camera-orbit="auto auto 20m"
        interaction-prompt="auto"
        style={{
          width: '100%',
          height: '100%',
          minHeight: '500px',
          backgroundColor: '#0a0a0a',
          borderRadius: '2rem',
        }}
      />

      <div className="absolute bottom-4 left-4 right-4 flex justify-center pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md text-white/50 text-[9px] font-bold uppercase tracking-[0.3em] px-4 py-2 rounded-full">
          Drag to rotate • Scroll to zoom • Auto-rotating
        </div>
      </div>
    </div>
  );
};
