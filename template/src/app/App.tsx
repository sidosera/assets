import React, { useRef, useState, createContext, useContext } from 'react';
import { motion } from 'motion/react';
import { LayoutGrid, Container, Download, Loader2, Video, Sun, Moon } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { toCanvas } from 'html-to-image';
import gifshot from 'gifshot';
import { toast, Toaster } from 'sonner';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const ThemeContext = createContext(false); // false = dark, true = light

// Example palette for the starter composition
const ELASTIC_BLUE = "#0077CC";
const ELASTIC_TEAL = "#00BFB3";
const ELASTIC_PINK = "#E7664C";
const ELASTIC_YELLOW = "#FEC514";
const PROM_ORANGE = "#E6522C";

// Theme constants
const DARK_BG = "#0B0C10"; 
const LIGHT_BG = "#FFFFFF"; // White background for clean exports
const DARK_TEXT = "#8B94A5";
const LIGHT_TEXT = "#475569";

const PARTICLES = [
  { id: 1, track: 0, delay: 0.2, duration: 3.5, width: 24 },
  { id: 2, track: 0, delay: 2.0, duration: 4.0, width: 36 },
  { id: 4, track: 1, delay: 0.8, duration: 3.8, width: 42 },
  { id: 5, track: 1, delay: 2.4, duration: 3.2, width: 28 },
  { id: 7, track: 2, delay: 0.0, duration: 3.0, width: 48 },
  { id: 8, track: 2, delay: 1.5, duration: 3.5, width: 32 },
  { id: 9, track: 2, delay: 2.8, duration: 3.3, width: 40 },
  { id: 11, track: 3, delay: 1.0, duration: 3.7, width: 34 },
  { id: 12, track: 3, delay: 2.5, duration: 3.2, width: 46 },
  { id: 14, track: 4, delay: 0.5, duration: 3.9, width: 38 },
  { id: 15, track: 4, delay: 2.1, duration: 3.4, width: 26 },
];

const TRACK_OFFSETS = [-16, -8, 0, 8, 16];

export default function App() {
  const bannerRef = useRef<HTMLDivElement>(null);
  const [exportState, setExportState] = useState<'idle' | 'recording' | 'processing'>('idle');
  const [progress, setProgress] = useState(0);
  const [isLightMode, setIsLightMode] = useState(false);
  
  const activeBg = isLightMode ? LIGHT_BG : DARK_BG;

  const exportAsGif = async () => {
    if (!bannerRef.current) return;
    setExportState('recording');
    setProgress(0);

    const frames: string[] = [];
    const targetFps = 20; // Silky smooth 20 FPS
    const duration = 4; // seconds
    const numFrames = targetFps * duration;
    
    // Using 1.0 scale so the GIF is native 1400px wide
    const exportScale = 1.0; 
    const captureScale = 2; // Capture at 2x resolution

    const width = bannerRef.current.offsetWidth;
    const height = bannerRef.current.offsetHeight;
    
    const targetWidth = Math.round(width * exportScale);
    const targetHeight = Math.round(height * exportScale);

    // Create an offscreen canvas to perform high-quality downscaling
    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = targetWidth;
    offscreenCanvas.height = targetHeight;
    const ctx = offscreenCanvas.getContext('2d', { willReadFrequently: true });
    
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }

    try {
      // Warm up the rendering engine to prevent missing fonts or styles on frame 1
      await toCanvas(bannerRef.current, { pixelRatio: captureScale, skipFonts: true });

      toast.info("Recording HD Animation...", {
        description: "Capturing individual frames. This might take a few moments."
      });

      for (let i = 0; i < numFrames; i++) {
        // 1. Capture at 2x resolution
        const captureCanvas = await toCanvas(bannerRef.current, { 
          pixelRatio: captureScale,
          style: { transform: 'none' }, 
          skipFonts: true, // Prevents layout flashing
          cacheBust: true,
        });
        
        // 2. High-quality scale down to exact target dimensions
        if (ctx) {
          ctx.clearRect(0, 0, targetWidth, targetHeight);
          // Fill background (GIFs don't support partial transparency well)
          ctx.fillStyle = activeBg;
          ctx.fillRect(0, 0, targetWidth, targetHeight);
          
          // Draw the high-res capture onto the smaller target canvas
          ctx.drawImage(captureCanvas, 0, 0, targetWidth, targetHeight);
          
          // 3. Extract exact-sized frame so gifshot performs zero scaling
          frames.push(offscreenCanvas.toDataURL('image/jpeg', 1.0)); // JPEG prevents transparency black-artifacts in gifshot
        }

        setProgress(Math.round(((i + 1) / numFrames) * 50)); 
      }

      setExportState('processing');

      // @ts-ignore - gifshot typings
      gifshot.createGIF({
        images: frames,
        gifWidth: targetWidth,
        gifHeight: targetHeight,
        interval: 1 / targetFps,
        numFrames: numFrames,
        sampleInterval: 1, // '1' is the highest possible quality for color quantization
        progressCallback: (captureProgress: number) => {
          setProgress(50 + Math.round(captureProgress * 50));
        }
      }, (obj: any) => {
        if (!obj.error) {
          const a = document.createElement('a');
          a.href = obj.image;
          a.download = 'figma-maker-template-hd.gif';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          toast.success("GIF Exported Successfully!", {
            description: "Ready for docs, social posts, and demos."
          });
        } else {
          console.error("Gifshot error:", obj.error);
          toast.error("Failed to generate GIF.");
        }
        setExportState('idle');
        setProgress(0);
      });
    } catch (err) {
      console.error("Failed to export GIF", err);
      toast.error("An error occurred during capture.");
      setExportState('idle');
      setProgress(0);
    }
  };

  const exportAsVideo = async () => {
    if (!bannerRef.current) return;
    setExportState('recording');
    setProgress(0);

    const captureScale = 2; // Retina quality WebM
    const fps = 60; // Silky smooth 60 FPS
    const duration = 4; // seconds
    const totalFrames = fps * duration;

    try {
      // Warm up
      await toCanvas(bannerRef.current, { pixelRatio: captureScale, skipFonts: true });

      // Take first frame to setup stream
      const firstFrame = await toCanvas(bannerRef.current, { pixelRatio: captureScale, skipFonts: true });
      const ctx = firstFrame.getContext('2d');
      if (!ctx) return;

      const canvasStream = firstFrame.captureStream(fps);
      const mediaRecorder = new MediaRecorder(canvasStream, { 
        mimeType: 'video/webm;codecs=vp9', 
        videoBitsPerSecond: 25000000 // 25 Mbps for deep colors & lossless quality
      });
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'figma-maker-template-hd.webm';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast.success("WebM Exported Successfully!", {
          description: "Highest quality lossless video output."
        });
        
        setExportState('idle');
        setProgress(0);
      };

      mediaRecorder.start();

      for (let i = 0; i < totalFrames; i++) {
        const frame = await toCanvas(bannerRef.current, { 
          pixelRatio: captureScale, 
          skipFonts: true, 
          cacheBust: true 
        });
        
        ctx.clearRect(0, 0, firstFrame.width, firstFrame.height);
        // Draw bg so transparent parts don't ghost
        ctx.fillStyle = activeBg;
        ctx.fillRect(0, 0, firstFrame.width, firstFrame.height);
        ctx.drawImage(frame, 0, 0);
        
        setProgress(Math.round(((i + 1) / totalFrames) * 100));
        
        // Give browser a tiny breather to encode the frame
        await new Promise(r => setTimeout(r, 16));
      }

      mediaRecorder.stop();
    } catch (err) {
      console.error("Failed to export video", err);
      toast.error("Failed to export video");
      setExportState('idle');
      setProgress(0);
    }
  };

  // The scene below is example content. Replace it when starting a new visual.
  return (
    <ThemeContext.Provider value={isLightMode}>
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 md:p-12 font-sans overflow-hidden transition-colors duration-500" style={{ backgroundColor: activeBg }}>
        <Toaster theme={isLightMode ? "light" : "dark"} position="bottom-right" />
        
        {/* Export Actions */}
        <div className="w-full max-w-[1400px] flex justify-end gap-3 mb-6">
          <button
            onClick={() => setIsLightMode(!isLightMode)}
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 shadow-sm border",
              isLightMode 
                ? "bg-white text-slate-600 border-slate-200 hover:bg-slate-50" 
                : "bg-[#1D1E24] text-[#8B94A5] border-[#343741] hover:bg-[#25262E] hover:text-white"
            )}
            title="Toggle Theme"
          >
            {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            onClick={exportAsVideo}
          disabled={exportState !== 'idle'}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 shadow-sm",
            exportState !== 'idle' 
              ? "bg-[#1D1E24] text-[#8B94A5] cursor-not-allowed border border-[#343741]" 
              : "bg-[#1D1E24] text-[#8B94A5] hover:bg-[#25262E] hover:text-white border border-[#343741] hover:scale-105 active:scale-95"
          )}
        >
          {exportState === 'idle' ? (
            <>
              <Video className="w-4 h-4" />
              <span>Export HD Video (WebM)</span>
            </>
          ) : (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Recording...</span>
            </>
          )}
        </button>

        <button
          onClick={exportAsGif}
          disabled={exportState !== 'idle'}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 shadow-sm",
            exportState !== 'idle' 
              ? "bg-[#1D1E24] text-[#8B94A5] cursor-not-allowed border border-[#343741]" 
              : "bg-gradient-to-r from-[#00BFB3] to-[#0077CC] text-white hover:scale-105 active:scale-95 shadow-[0_4px_16px_rgba(0,191,179,0.25)]"
          )}
        >
          {exportState === 'idle' && (
            <>
              <Download className="w-4 h-4" />
              <span>Export Animated HD GIF</span>
            </>
          )}
          {exportState === 'recording' && (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Capturing... {progress}%</span>
            </>
          )}
          {exportState === 'processing' && (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Encoding GIF... {progress}%</span>
            </>
          )}
        </button>
      </div>

      {/* Main Banner Card */}
      <div 
        ref={bannerRef}
        className={cn(
          "w-full max-w-[1000px] h-[500px] rounded-[24px] relative overflow-hidden flex items-center px-12 md:px-24 shrink-0 transition-colors duration-500",
          !isLightMode && "backdrop-blur-2xl shadow-[0_32px_64px_rgba(0,0,0,0.5)]"
        )}
        style={{ 
          backgroundColor: isLightMode ? '#FFFFFF' : 'rgba(29, 30, 36, 0.6)', 
          border: isLightMode ? '1px solid #E2E8F0' : '1px solid rgba(255, 255, 255, 0.06)',
          boxShadow: isLightMode ? 'none' : 'inset 0 1px 0 rgba(255,255,255,0.05)'
        }}
      >
        
        {/* Ambient Glows and Grid (Hidden in light mode for crisp export) */}
        {!isLightMode && (
          <>
            <div className="absolute top-1/2 left-[25%] -translate-y-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none opacity-15" style={{ backgroundColor: PROM_ORANGE }} />
            <div className="absolute top-1/2 right-[10%] -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none opacity-15" style={{ backgroundColor: ELASTIC_BLUE }} />
            <div 
              className="absolute inset-0 pointer-events-none opacity-[0.8]"
              style={{ backgroundImage: `radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)`, backgroundSize: '32px 32px' }}
            />
          </>
        )}

        {/* Content Flow Container */}
        <div className="w-full flex items-center justify-center relative z-10 mx-auto">
          
          {/* 1. Apps (Left) */}
          <div className="w-14 h-[200px] flex flex-col justify-between relative shrink-0">
            <AppNode icon={LayoutGrid} delay={0} />
            <AppNode icon={Container} delay={0.2} />
            <AppNode icon={LayoutGrid} delay={0.4} />
            <Label>APPLICATIONS</Label>
          </div>

          {/* 2. Connector 1 (Apps -> Torch) */}
          <div className="w-16 h-[200px] shrink-0 relative">
            <svg width="100%" height="100%" viewBox="0 0 64 200" fill="none" className="absolute inset-0 pointer-events-none transition-colors duration-500">
              {/* Only use gradient in dark mode for clean GIF exports in light mode */}
              {!isLightMode && (
                <defs>
                  <linearGradient id="conn1" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.05" />
                    <stop offset="100%" stopColor={PROM_ORANGE} stopOpacity="0.4" />
                  </linearGradient>
                </defs>
              )}
              <path d="M 0 28 C 32 28, 32 100, 64 100" stroke={isLightMode ? "#CBD5E1" : "url(#conn1)"} strokeWidth="1.5" />
              <path d="M 0 100 L 64 100" stroke={isLightMode ? "#CBD5E1" : "url(#conn1)"} strokeWidth="1.5" />
              <path d="M 0 172 C 32 172, 32 100, 64 100" stroke={isLightMode ? "#CBD5E1" : "url(#conn1)"} strokeWidth="1.5" />
              
              {/* Animated dots along paths */}
              <AnimatedPathDot path="M 0 28 C 32 28, 32 100, 64 100" delay={0} color={PROM_ORANGE} />
              <AnimatedPathDot path="M 0 100 L 64 100" delay={1} color={PROM_ORANGE} />
              <AnimatedPathDot path="M 0 172 C 32 172, 32 100, 64 100" delay={0.5} color={PROM_ORANGE} />
            </svg>
          </div>

          {/* 3. Prometheus Torch */}
          <div className="w-20 h-20 shrink-0 relative flex items-center justify-center">
            <div className="w-16 h-16 flex items-center justify-center relative z-10">
              <PrometheusLogo className="w-full h-full" />
            </div>
            <Label>PROMETHEUS</Label>
          </div>

          {/* 4. Stream (Torch -> Gateway) */}
          <div className="w-[120px] shrink-0 h-[200px] relative mx-4">
            <div className="absolute inset-0 flex flex-col justify-center">
              {TRACK_OFFSETS.map((offset, i) => (
                <div 
                  key={`track-${i}`} 
                  className="absolute left-0 right-0 h-[1px] transition-colors duration-500"
                  style={{ 
                    top: `calc(50% + ${offset}px)`,
                    background: isLightMode 
                      ? '#E2E8F0' 
                      : `linear-gradient(90deg, ${PROM_ORANGE}20 0%, ${ELASTIC_PINK}30 40%, ${ELASTIC_BLUE}30 100%)`
                  }}
                />
              ))}
              
              {/* Particles */}
              {PARTICLES.map((p) => (
                <Particle key={p.id} {...p} />
              ))}
            </div>
            
            <Label className="top-[calc(50%+45px)] bottom-auto">REMOTE WRITE</Label>
          </div>

          {/* 5. Gateway & Elastic Cluster (Right) */}
          <div className="w-56 h-[200px] relative shrink-0">
            {/* Gateway Pill */}
            <div 
              className={cn(
                "absolute left-0 top-1/2 -translate-y-1/2 w-2.5 h-24 rounded-full z-30 flex flex-col items-center justify-center gap-2 transition-all duration-500",
                !isLightMode && "backdrop-blur-md shadow-2xl"
              )}
              style={{ 
                backgroundColor: isLightMode ? '#FFFFFF' : 'rgba(37, 38, 46, 0.7)', 
                border: isLightMode ? '1px solid #CBD5E1' : '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
               <motion.div animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="w-1 h-1 rounded-full" style={{ backgroundColor: ELASTIC_TEAL, boxShadow: isLightMode ? 'none' : `0 0 6px ${ELASTIC_TEAL}` }} />
               <motion.div animate={{ opacity: [0.2, 0.7, 0.2] }} transition={{ duration: 2, delay: 1, repeat: Infinity, ease: "easeInOut" }} className="w-1 h-1 rounded-full" style={{ backgroundColor: ELASTIC_BLUE, boxShadow: isLightMode ? 'none' : `0 0 6px ${ELASTIC_BLUE}` }} />
            </div>

            {/* Connecting paths from Gateway to Nodes */}
            <svg width="224" height="200" viewBox="0 0 224 200" fill="none" className="absolute inset-0 pointer-events-none z-10 transition-colors duration-500">
              {!isLightMode && (
                <defs>
                  <linearGradient id="conn2" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={ELASTIC_BLUE} stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
              )}
              <path d="M 12 100 C 60 100, 60 66, 176 66" stroke={isLightMode ? "#CBD5E1" : "url(#conn2)"} strokeWidth="1.5" />
              <path d="M 12 100 L 144 100" stroke={isLightMode ? "#CBD5E1" : "url(#conn2)"} strokeWidth="1.5" />
              <path d="M 12 100 C 60 100, 60 134, 112 134" stroke={isLightMode ? "#CBD5E1" : "url(#conn2)"} strokeWidth="1.5" />
              
              {/* Data bursts hitting nodes */}
              <AnimatedPathDot path="M 12 100 C 60 100, 60 66, 176 66" delay={0.2} color={ELASTIC_TEAL} />
              <AnimatedPathDot path="M 12 100 L 144 100" delay={0.7} color={ELASTIC_BLUE} />
              <AnimatedPathDot path="M 12 100 C 60 100, 60 134, 112 134" delay={0.4} color={ELASTIC_YELLOW} />
            </svg>

            {/* Elastic Nodes Stack */}
            <ElasticNode className="left-[128px] top-[10px] z-10 opacity-80 scale-[0.9]" delay={0} />
            <ElasticNode className="left-[96px] top-[44px] z-20 opacity-90 scale-[0.95]" delay={0.2} />
            <ElasticNode className="left-[64px] top-[78px] z-30" delay={0.4} />

            <Label className="left-[128px]">ELASTICSEARCH</Label>
          </div>

        </div>
      </div>
    </div>
    </ThemeContext.Provider>
  );
}

// Subcomponents

function PrometheusLogo({ className }: { className?: string }) {
  const isLightMode = useContext(ThemeContext);
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <motion.div
        className="w-full h-full origin-center"
        animate={isLightMode ? undefined : { filter: ['drop-shadow(0 4px 12px rgba(230,82,44,0.2))', 'drop-shadow(0 4px 20px rgba(230,82,44,0.5))', 'drop-shadow(0 4px 12px rgba(230,82,44,0.2))'] }}
        transition={isLightMode ? undefined : { duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ filter: isLightMode ? 'none' : undefined }}
      >
        <svg viewBox="0 0 113.333 113.333" className="w-full h-full relative z-10 overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg">
          {!isLightMode && (
            <defs>
              <linearGradient id="flameGrad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="10%" stopColor="#E6522C" />
                <stop offset="90%" stopColor="#FF9A00" />
              </linearGradient>
            </defs>
          )}
          <path 
            d="M56.667 106.055c-8.904 0-16.123-5.948-16.123-13.283H72.79c0 7.334-7.219 13.283-16.123 13.283zm26.63-17.682H30.034v-9.658h53.264v9.658zm-.191-14.629h-52.92c-.176-.203-.356-.403-.526-.609-5.452-6.62-6.736-10.076-7.983-13.598-.021-.116 6.611 1.355 11.314 2.413 0 0 2.42.56 5.958 1.205-3.397-3.982-5.414-9.044-5.414-14.218 0-11.359 8.712-21.285 5.569-29.308 3.059.249 6.331 6.456 6.552 16.161 3.252-4.494 4.613-12.701 4.613-17.733 0-5.21 3.433-11.262 6.867-11.469-3.061 5.045.793 9.37 4.219 20.099 1.285 4.03 1.121 10.812 2.113 15.113.329-8.933 1.865-21.967 7.532-26.467-2.5 5.667.37 12.758 2.333 16.167C76.5 37 78.42 41.167 78.42 49.048c0 5.284-1.951 10.259-5.242 14.148 3.742-.702 6.326-1.335 6.326-1.335l12.152-2.371c.001-.001-1.765 7.261-8.55 14.254z" 
            fill={isLightMode ? "#E6522C" : "url(#flameGrad)"}
          />
        </svg>
      </motion.div>
    </div>
  );
}

function ElasticLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M26 4H12C8.686 4 6 6.686 6 10V11H28V6C28 4.895 27.105 4 26 4Z" fill="#FEC514" />
      <path d="M28 11H12C8.686 11 6 13.686 6 17V18H28V11Z" fill="#E7664C" />
      <path d="M28 18H12C8.686 18 6 20.686 6 24V25H28V18Z" fill="#00BFB3" />
      <path d="M28 25H12C8.686 25 6 27.686 6 31V32H26C27.105 32 28 31.105 28 30V25Z" fill="#0077CC" />
    </svg>
  );
}

function AppNode({ icon: Icon, delay }: { icon: any, delay: number }) {
  const isLightMode = useContext(ThemeContext);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "w-14 h-14 rounded-xl flex items-center justify-center relative z-20 transition-all duration-500",
        !isLightMode && "backdrop-blur-md hover:shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
      )}
      style={{ 
        backgroundColor: isLightMode ? '#FFFFFF' : 'rgba(37, 38, 46, 0.65)', 
        border: isLightMode ? '1px solid #E2E8F0' : '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: isLightMode ? 'none' : '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)' 
      }}
    >
      <Icon className={cn("w-5 h-5 transition-colors duration-500", isLightMode ? "text-slate-500" : "text-[#8B94A5]")} strokeWidth={1.5} />
    </motion.div>
  );
}

function ElasticNode({ className, delay }: { className?: string, delay: number }) {
  const isLightMode = useContext(ThemeContext);
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "absolute w-24 h-28 rounded-xl flex flex-col items-center justify-center gap-3 transition-all duration-500 hover:-translate-y-1",
        !isLightMode && "backdrop-blur-xl",
        className
      )}
      style={{ 
        backgroundColor: isLightMode ? '#FFFFFF' : 'rgba(37, 38, 46, 0.65)', 
        border: isLightMode ? '1px solid #E2E8F0' : '1px solid rgba(255, 255, 255, 0.08)', 
        boxShadow: isLightMode ? 'none' : '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)' 
      }}
    >
      <div className="w-10 h-10 rounded-[8px] flex items-center justify-center shadow-inner transition-colors duration-500" style={{ backgroundColor: isLightMode ? '#F8FAFC' : 'rgba(0,0,0,0.2)', border: isLightMode ? '1px solid #E2E8F0' : '1px solid rgba(255,255,255,0.05)' }}>
        <ElasticLogo className={cn("w-5 h-5 transition-all duration-500", !isLightMode && "drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]")} />
      </div>
      <div className="flex flex-col gap-1.5 w-12">
        <div className="h-[2px] w-full rounded-full overflow-hidden transition-colors duration-500" style={{ backgroundColor: isLightMode ? '#E2E8F0' : 'rgba(255,255,255,0.05)' }}>
          <motion.div 
            animate={{ x: ["-100%", "200%"] }} 
            transition={{ duration: 2.5, delay: delay + 0, repeat: Infinity, ease: "linear" }}
            className={cn("h-full w-1/2 transition-shadow duration-500", !isLightMode && "shadow-[0_0_8px_rgba(0,191,179,0.8)]")}
            style={{ backgroundColor: ELASTIC_TEAL }}
          />
        </div>
        <div className="h-[2px] w-[80%] rounded-full overflow-hidden transition-colors duration-500" style={{ backgroundColor: isLightMode ? '#E2E8F0' : 'rgba(255,255,255,0.05)' }}>
          <motion.div 
            animate={{ x: ["-100%", "200%"] }} 
            transition={{ duration: 3.0, delay: delay + 0.5, repeat: Infinity, ease: "linear" }}
            className={cn("h-full w-1/2 transition-shadow duration-500", !isLightMode && "shadow-[0_0_8px_rgba(0,119,204,0.8)]")}
            style={{ backgroundColor: ELASTIC_BLUE }}
          />
        </div>
        <div className="h-[2px] w-[95%] rounded-full overflow-hidden transition-colors duration-500" style={{ backgroundColor: isLightMode ? '#E2E8F0' : 'rgba(255,255,255,0.05)' }}>
           <motion.div 
            animate={{ x: ["-100%", "200%"] }} 
            transition={{ duration: 2.2, delay: delay + 1, repeat: Infinity, ease: "linear" }}
            className={cn("h-full w-1/2 transition-shadow duration-500", !isLightMode && "shadow-[0_0_8px_rgba(254,197,20,0.8)]")}
            style={{ backgroundColor: ELASTIC_YELLOW }}
          />
        </div>
      </div>
    </motion.div>
  );
}

function Label({ children, className }: { className?: string, children: React.ReactNode }) {
  const isLightMode = useContext(ThemeContext);
  return (
    <div className={cn(
      "absolute -bottom-12 left-1/2 -translate-x-1/2 text-[10px] font-medium tracking-[0.2em] whitespace-nowrap transition-colors duration-500",
      className
    )} style={{ color: isLightMode ? LIGHT_TEXT : DARK_TEXT }}>
      {children}
    </div>
  );
}

function Particle({ track, delay, duration, width }: { track: number, delay: number, duration: number, width: number }) {
  const yOffset = TRACK_OFFSETS[track];
  const isLightMode = useContext(ThemeContext);
  
  // Make the tail longer and speed up the particle to show "warp speed" efficiency
  const laserWidth = width * 2.5; 
  
  return (
    <motion.div
      className="absolute h-[2px] rounded-full z-20 pointer-events-none transition-colors duration-500"
      style={{ 
        top: `calc(50% + ${yOffset}px)`,
        width: isLightMode ? width : laserWidth,
        background: isLightMode 
          ? ELASTIC_BLUE // Strictly solid color in Light Mode to avoid GIF gradient dithering
          : `linear-gradient(90deg, transparent, rgba(0,191,179,0.4), rgba(255,255,255,1))`,
        boxShadow: isLightMode ? 'none' : `10px 0 12px 2px rgba(0,191,179,0.8)`,
        marginTop: '-1px'
      }}
      initial={{ left: '-10%', opacity: 0 }}
      animate={{ left: '110%', opacity: [0, 1, 1, 0] }}
      transition={{ 
        duration: duration * 0.6, // 40% faster overall
        delay, 
        repeat: Infinity, 
        ease: [0.5, 0, 1, 1] // Ease-in: Starts normal, then accelerates rapidly into the Elastic cluster!
      }}
    />
  );
}

function AnimatedPathDot({ path, delay, color }: { path: string, delay: number, color: string }) {
  const isLightMode = useContext(ThemeContext);
  return (
    <motion.path
      d={path}
      fill="none"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeDasharray="4 150"
      initial={{ strokeDashoffset: 0, opacity: 0 }}
      animate={{ 
        strokeDashoffset: [0, -150],
        opacity: [0, 1, 1, 0] 
      }}
      transition={{
        duration: 4,
        delay: delay,
        repeat: Infinity,
        ease: "linear",
        times: [0, 0.2, 0.8, 1]
      }}
      style={{ filter: isLightMode ? 'none' : `drop-shadow(0 0 4px ${color})` }}
    />
  );
}
