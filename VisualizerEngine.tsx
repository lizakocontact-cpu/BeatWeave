
import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { VisualizerMode, TextOverlayConfig, VisualizerHandle } from '../types';

interface VisualizerEngineProps {
  audioFile: File | null;
  imageFile: File | null;
  isPlaying: boolean;
  mode: VisualizerMode;
  textConfig: TextOverlayConfig;
  onTimeUpdate: (currentTime: number, duration: number) => void;
  onEnded: () => void;
}

const VisualizerEngine = forwardRef<VisualizerHandle, VisualizerEngineProps>(({
  audioFile,
  imageFile,
  isPlaying,
  mode,
  textConfig,
  onTimeUpdate,
  onEnded
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const monitorGainNodeRef = useRef<GainNode | null>(null); // For speakers
  const recordingGainNodeRef = useRef<GainNode | null>(null); // For recording
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  
  // Visuals Refs
  const animationFrameRef = useRef<number>(0);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  
  // State Refs for specific modes
  const ropeParticlesRef = useRef<{x: number, y: number, vx: number, vy: number, alpha: number, size: number, color?: string}[]>([]); 
  
  // Recording Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const destNodeRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const isAutoRenderingRef = useRef<boolean>(false); // Ref to track UI state
  const isExportingRef = useRef<boolean>(false); // Ref to force HD resolution

  // Callback Ref to prevent stale closures
  const onEndedRef = useRef(onEnded);
  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  // Initialize Audio
  useEffect(() => {
    if (!audioFile) return;

    const url = URL.createObjectURL(audioFile);
    const audio = new Audio(url);
    audioElRef.current = audio;
    audio.crossOrigin = "anonymous"; // Essential for recording

    audio.addEventListener('timeupdate', () => {
      onTimeUpdate(audio.currentTime, audio.duration || 0);
    });

    // CRITICAL FIX: Use the ref to call the LATEST version of the callback
    audio.addEventListener('ended', () => {
        if (onEndedRef.current) {
            onEndedRef.current();
        }
    });

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    audioContextRef.current = ctx;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048; 
    // Adjusted smoothing for better "Beat" feel (not too jittery, not too slow)
    analyser.smoothingTimeConstant = 0.5; 
    analyserRef.current = analyser;

    const source = ctx.createMediaElementSource(audio);
    sourceNodeRef.current = source;
    
    // Monitor Gain (Speakers) - Controls what you hear
    const monitorGain = ctx.createGain();
    monitorGainNodeRef.current = monitorGain;

    // Recording Gain (Internal) - Ensures volume is 100% for the video file
    const recordingGain = ctx.createGain();
    recordingGain.gain.value = 1.0; 
    recordingGainNodeRef.current = recordingGain;

    // Recording Destination (Internal Record) - Controls what is saved
    const dest = ctx.createMediaStreamDestination();
    destNodeRef.current = dest;

    // --- AUDIO ROUTING (INDEPENDENT PARALLEL PATHS) ---
    // This ensures that muting the speakers (monitor) DOES NOT mute the recording.
    
    // Path 1: Analysis (Visuals)
    source.connect(analyser);

    // Path 2: Monitoring (Speakers)
    source.connect(monitorGain);
    monitorGain.connect(ctx.destination);

    // Path 3: Recording (File) - Fixed Routing
    source.connect(recordingGain);
    recordingGain.connect(dest);

    return () => {
      audio.pause();
      audio.src = '';
      if (ctx.state !== 'closed') ctx.close();
      URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioFile]);

  // Initialize Image
  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    const img = new Image();
    img.src = url;
    img.onload = () => {
      bgImageRef.current = img;
    };
    return () => {
      URL.revokeObjectURL(url);
      bgImageRef.current = null;
    };
  }, [imageFile]);

  // Handle Recording Control
  useImperativeHandle(ref, () => ({
    seek: (time: number) => {
        if (audioElRef.current) {
            audioElRef.current.currentTime = time;
        }
    },
    setMonitorVolume: (volume: number) => {
        // Only affects the Monitor path, not the Recording path
        if (monitorGainNodeRef.current) {
            monitorGainNodeRef.current.gain.setValueAtTime(volume, audioContextRef.current?.currentTime || 0);
        }
    },
    setIsExporting: (exporting: boolean) => {
        isExportingRef.current = exporting;
    },
    startRecording: () => {
      if (!audioContextRef.current || !destNodeRef.current || !canvasRef.current) {
        console.error("Cannot start recording: references missing");
        return;
      }

      // CRITICAL: Resume context if suspended (browser autoplay policy)
      // This is the #1 reason downloads fail on hosted sites
      if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().then(() => {
              console.log("Audio Context Resumed for Recording");
          });
      }

      // --- AUDIO WAKEUP ---
      // Force the audio destination to be active by playing a silent split-second tone.
      // This fixes "No Audio" in exported videos on some browsers.
      try {
        const osc = audioContextRef.current.createOscillator();
        const silentGain = audioContextRef.current.createGain();
        silentGain.gain.value = 0.001; // Nearly silent but active
        osc.connect(silentGain);
        silentGain.connect(destNodeRef.current);
        osc.start();
        osc.stop(audioContextRef.current.currentTime + 0.1);
      } catch (e) {
        console.warn("Could not wake up audio context", e);
      }
      
      const canvas = canvasRef.current;

      // FORCE HD RESOLUTION IF EXPORTING
      if (isExportingRef.current) {
          canvas.width = 1920;
          canvas.height = 1080;
      }

      // OPTIMIZATION: Use 30 FPS instead of 60 FPS for Export
      // This solves the "Hanging" and "Lagging" issue on most devices
      const canvasStream = canvas.captureStream(30); 
      
      const audioStream = destNodeRef.current.stream;
      
      // Merge streams
      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...audioStream.getAudioTracks()
      ]);

      // Optimized bitrate (3.5 Mbps video is excellent for vector art, 128 kbps audio)
      // Lower bitrate prevents RAM exhaustion (Crashing) on phones/laptops
      const videoBitsPerSecond = 3500000; 
      const audioBitsPerSecond = 128000;
      
      const options = {
          videoBitsPerSecond,
          audioBitsPerSecond
      };

      let recorder;
      try {
        // Try MP4 (AVC/H.264) - Best compatibility
        recorder = new MediaRecorder(combinedStream, { mimeType: 'video/mp4', ...options });
        console.log("Using video/mp4");
      } catch (e) {
         try {
            // Fallback to WebM (VP9) - High quality
            recorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm;codecs=vp9,opus', ...options });
            console.log("Using video/webm vp9");
         } catch (e2) {
             try {
                 // Fallback to standard WebM
                recorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm', ...options });
                console.log("Using video/webm");
             } catch (e3) {
                 console.error("MediaRecorder not supported", e3);
                 return;
             }
         }
      }

      if (!recorder) return;

      recordedChunksRef.current = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onerror = (e) => {
          console.error("MediaRecorder Error:", e);
      };

      // Start with 1s timeslice to flush data to chunks array regularly
      // This prevents holding the entire video in RAM buffers.
      recorder.start(1000); 
      mediaRecorderRef.current = recorder;
    },
    stopRecording: async () => {
        return new Promise((resolve) => {
            const recorder = mediaRecorderRef.current;
            if (!recorder || recorder.state === 'inactive') {
                console.warn("Recorder was inactive or missing");
                // If we have chunks anyway, try to save them
                if (recordedChunksRef.current.length > 0) {
                     const type = recorder?.mimeType || 'video/webm';
                     const blob = new Blob(recordedChunksRef.current, { type });
                     recordedChunksRef.current = [];
                     resolve(blob);
                } else {
                    resolve(new Blob([]));
                }
                return;
            }

            recorder.onstop = () => {
                const type = recorder.mimeType || 'video/webm';
                const blob = new Blob(recordedChunksRef.current, { type });
                recordedChunksRef.current = [];
                resolve(blob);
            };
            
            try {
                recorder.stop();
            } catch (e) {
                console.error("Error stopping recorder:", e);
                // Fallback resolution
                const type = recorder.mimeType || 'video/webm';
                const blob = new Blob(recordedChunksRef.current, { type });
                recordedChunksRef.current = [];
                resolve(blob);
            }
        });
    }
  }));

  // Handle Playback State
  useEffect(() => {
    if (audioElRef.current) {
      if (isPlaying) {
        audioContextRef.current?.resume();
        audioElRef.current.play().catch(e => console.error("Playback error", e));
      } else {
        audioElRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Main Render Loop
  useEffect(() => {
    if (!canvasRef.current || !analyserRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      if (!canvas || !ctx) return;
      
      // Use audio time instead of Date.now() for seeking sync
      const time = audioElRef.current ? audioElRef.current.currentTime : 0; 

      analyser.getByteFrequencyData(dataArray);

      // --- Multi-Band Analysis (TUNED FOR PUNCHY BEATS) ---
      
      // 1. Bass / Kick / Snare Body (40Hz - 170Hz)
      // Ignoring bin 0 & 1 (Deep Rumble/DC Offset) to catch the actual 'Hit'
      let bassSum = 0;
      let bassCount = 0;
      for (let i = 2; i < 8; i++) {
        bassSum += dataArray[i];
        bassCount++;
      }
      // Added a 1.2x boost factor to make visuals pop more
      const bassRaw = (bassSum / (bassCount * 255)) * 1.2;
      const bass = Math.min(1.0, bassRaw); // Clamp to 0-1

      // 2. Mids / Vocals (250Hz - 2kHz)
      let midSum = 0;
      let midCount = 0;
      for (let i = 12; i < 60; i++) {
        midSum += dataArray[i];
        midCount++;
      }
      const midsRaw = (midSum / (midCount * 255)) * 1.1;
      const mids = Math.min(1.0, midsRaw);

      // 3. Highs / Hats (4kHz+)
      let highSum = 0;
      let highCount = 0;
      for (let i = 100; i < 200; i++) {
        highSum += dataArray[i];
        highCount++;
      }
      const highs = highSum / (highCount * 255);

      // --- DYNAMIC RESOLUTION HANDLING ---
      // If exporting, force 1080p. If previewing, use container size.
      const desiredWidth = isExportingRef.current ? 1920 : canvas.offsetWidth;
      const desiredHeight = isExportingRef.current ? 1080 : canvas.offsetHeight;

      if (canvas.width !== desiredWidth || canvas.height !== desiredHeight) {
          canvas.width = desiredWidth;
          canvas.height = desiredHeight;
      }
      
      const width = canvas.width;
      const height = canvas.height;

      // 1. Background Image Handling (Pulse & Shake)
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, width, height);

      if (bgImageRef.current) {
        ctx.save();
        // Dynamic Pulse based on Bass
        const pulse = 1 + (bass * 0.12); // Slightly reduced pulse scale for cleaner look
        
        // Exponential shake for cleaner drops
        const shakeIntensity = Math.pow(bass, 3) * (isExportingRef.current ? 60 : 35); 
        const shakeX = (Math.random() - 0.5) * shakeIntensity;
        const shakeY = (Math.random() - 0.5) * shakeIntensity;

        ctx.translate(width / 2 + shakeX, height / 2 + shakeY);
        ctx.scale(pulse, pulse);
        
        // Draw Image Cover
        const img = bgImageRef.current;
        const imgRatio = img.width / img.height;
        const canvasRatio = width / height;
        let dw, dh;
        
        if (canvasRatio > imgRatio) {
          dw = width;
          dh = width / imgRatio;
        } else {
          dh = height;
          dw = height * imgRatio;
        }
        
        ctx.drawImage(img, -dw/2, -dh/2, dw, dh);
        
        // Darken overlay for better contrast
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(-dw/2, -dh/2, dw, dh);
        
        ctx.restore();
      }

      // 2. Visualization Modes
      ctx.globalCompositeOperation = 'source-over';

      switch(mode) {
          case VisualizerMode.HEART:
              drawHeart(ctx, width, height, time, bass, mids, highs);
              break;
          case VisualizerMode.LIGHTNING:
              drawLightning(ctx, width, height, bass);
              break;
          case VisualizerMode.BARS:
              drawBars(ctx, width, height, dataArray);
              break;
          case VisualizerMode.ORB:
              drawOrb(ctx, width, height, time, bass, mids, highs);
              break;
          case VisualizerMode.MOON:
              drawMoon(ctx, width, height, dataArray, bass);
              break;
          case VisualizerMode.ROPE:
              drawRope(ctx, width, height, dataArray, time, bass, highs, ropeParticlesRef);
              break;
          case VisualizerMode.ROPE_2:
              drawRope2(ctx, width, height, dataArray, time, bass, ropeParticlesRef);
              break;
          case VisualizerMode.ROPE_3:
              drawRope3(ctx, width, height, dataArray, time, bass, ropeParticlesRef);
              break;
          case VisualizerMode.CUBE:
              drawCube(ctx, width, height, time, bass, mids);
              break;
          case VisualizerMode.PLANET:
              drawPlanet(ctx, width, height, time, bass, dataArray);
              break;
          case VisualizerMode.RADIAL_BARS:
              drawRadialBars(ctx, width, height, time, bass, dataArray);
              break;
      }

      // 3. Render Text Overlay
      if (textConfig.text) {
          ctx.globalCompositeOperation = 'source-over';
          drawText(ctx, width, height, textConfig);
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying, mode, textConfig]); 

  // ---------------- DRAWING FUNCTIONS ----------------

  const drawHeart = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, bass: number, mids: number, highs: number) => {
      const cx = width / 2;
      const cy = height / 2;
      const scaleBase = width < 1000 ? 10 : 15;
      const pulse = bass * 0.5;
      
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for(let i=0; i<3; i++) {
        ctx.beginPath();
        const layerScale = scaleBase + (i * 2) + (pulse * 5);
        ctx.strokeStyle = `rgba(255, ${100 - (i*30)}, ${100 - (i*30)}, ${1 - (i*0.2)})`;
        ctx.lineWidth = 3 - i;
        ctx.shadowBlur = 20 + (bass * 20);
        ctx.shadowColor = '#ff0055';

        for (let t = 0; t <= Math.PI * 2; t += 0.05) {
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            const jitter = i === 0 ? 0 : (Math.random() - 0.5) * (highs * 5);
            ctx.lineTo(cx + (x * layerScale) + jitter, cy + (y * layerScale) + jitter);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(255, 0, 50, ${bass * 0.3})`;
      ctx.fill();
  };

  const drawLightning = (ctx: CanvasRenderingContext2D, width: number, height: number, bass: number) => {
      if (bass < 0.2) return;
      const drawBolt = (x1: number, y1: number, x2: number, y2: number, thickness: number) => {
        ctx.strokeStyle = '#a5f3fc';
        ctx.lineWidth = thickness;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#fff';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const steps = dist / 10;
        let cx = x1;
        let cy = y1;
        for (let i = 0; i < steps; i++) {
            const progress = i / steps;
            const targetX = x1 + (x2 - x1) * progress;
            const targetY = y1 + (y2 - y1) * progress;
            const jitter = (Math.random() - 0.5) * 20;
            cx = targetX + jitter;
            cy = targetY + jitter;
            ctx.lineTo(cx, cy);
            if (Math.random() < 0.1 && thickness > 1) {
                const angle = Math.atan2(y2 - y1, x2 - x1) + (Math.random() - 0.5);
                const len = (dist - (i * 10)) * 0.5;
                drawBolt(cx, cy, cx + Math.cos(angle) * len, cy + Math.sin(angle) * len, thickness * 0.5);
                ctx.beginPath();
                ctx.moveTo(cx, cy);
            }
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      const startX = Math.random() * width;
      drawBolt(startX, 0, width/2 + (Math.random()-0.5)*width, height, 4 + bass * 4);
      ctx.fillStyle = `rgba(255, 255, 255, ${bass * 0.1})`;
      ctx.fillRect(0,0,width,height);
  };

  const drawBars = (ctx: CanvasRenderingContext2D, width: number, height: number, dataArray: Uint8Array) => {
      const barCount = 64;
      const barWidth = (width / barCount) * 0.6;
      const spacing = (width / barCount) * 0.4;
      let x = spacing / 2;
      const gradient = ctx.createLinearGradient(0, height, 0, height/2);
      gradient.addColorStop(0, '#6366f1');
      gradient.addColorStop(0.5, '#a855f7');
      gradient.addColorStop(1, '#ec4899');
      ctx.fillStyle = gradient;
      for(let i=0; i<barCount; i++) {
          const value = dataArray[i];
          const percent = value / 255;
          const barHeight = percent * (height * 0.6);
          const y = height - barHeight;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 5);
          ctx.fill();
          ctx.save();
          ctx.scale(1, -1);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.translate(0, -height*2 + 10);
          ctx.fillRect(x, height - barHeight * 0.3, barWidth, barHeight * 0.3);
          ctx.restore();
          x += barWidth + spacing;
      }
  };

  const drawOrb = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, bass: number, mids: number, highs: number) => {
      const cx = width / 2;
      const cy = height / 2;
      const radius = width < 1000 ? 100 : 180;
      ctx.shadowBlur = 30 + (bass * 30);
      ctx.shadowColor = '#3b82f6';
      ctx.strokeStyle = `rgba(100, 200, 255, 0.8)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for(let r=0; r<3; r++) {
         const ringRadius = radius * (0.5 + r * 0.25);
         for(let i=0; i<=60; i++) {
             const angle = (i / 60) * Math.PI * 2;
             const distortion = Math.sin(angle * 5 + time * 3) * (bass * 20) + Math.cos(angle * 3 - time) * (mids * 15);
             const finalR = ringRadius + distortion;
             const x = cx + Math.cos(angle) * finalR;
             const y = cy + Math.sin(angle) * finalR;
             if (i===0) ctx.moveTo(x, y);
             else ctx.lineTo(x, y);
         }
         ctx.closePath();
      }
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.2 * (1 + bass), 0, Math.PI * 2);
      ctx.fill();
  };

  const drawMoon = (ctx: CanvasRenderingContext2D, width: number, height: number, dataArray: Uint8Array, bass: number) => {
      const cx = width / 2;
      const cy = height / 2;
      const radius = width < 1000 ? 120 : 200;
      ctx.shadowBlur = 50 + (bass * 50);
      ctx.shadowColor = '#ffffff';
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2 + (bass * 5);
      ctx.stroke();
      ctx.shadowBlur = 0;
      const rayCount = 120;
      const step = (Math.PI * 2) / rayCount;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + bass * 0.7})`;
      ctx.lineWidth = 2;
      for(let i=0; i<rayCount; i++) {
          const bin = Math.floor(i / rayCount * 60);
          const val = dataArray[bin];
          const len = (val / 255) * (radius * 0.5);
          const angle = i * step - (Math.PI/2);
          const rStart = radius + 5;
          const rEnd = radius + 5 + len;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * rStart, cy + Math.sin(angle) * rStart);
          ctx.lineTo(cx + Math.cos(angle) * rEnd, cy + Math.sin(angle) * rEnd);
          ctx.stroke();
      }
  };

  const drawRope = (ctx: CanvasRenderingContext2D, width: number, height: number, dataArray: Uint8Array, time: number, bass: number, highs: number, particlesRef: React.MutableRefObject<any[]>) => {
    const yBase = height * 0.96; 
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4 + (bass * 3); 
    ctx.shadowBlur = 10 + (bass * 15);
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const points = [];
    const segments = 128;
    const step = width / segments;
    const center = width / 2;
    const pulseWidth = width * (0.12 + (bass * 0.05));
    const amplitude = Math.pow(bass, 2.5) * (height * 0.35); 
    for (let i = 0; i <= segments; i++) {
        const x = i * step;
        const dist = x - center;
        const gaussian = Math.exp(-Math.pow(dist, 2) / (2 * Math.pow(pulseWidth, 2)));
        const y = yBase - (gaussian * amplitude);
        points.push({x, y});
        if (y < yBase - 2 && Math.random() < (bass * 1.0)) {
             particlesRef.current.push({
                 x: x + (Math.random() - 0.5) * 4,
                 y: y,
                 vx: (Math.random() - 0.5) * 4,
                 vy: (Math.random() * 3) + 3,
                 alpha: Math.random() * 0.5 + 0.5,
                 size: Math.random() * 1.2 + 0.3, 
                 color: '#ffffff'
             });
        }
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
        const midX = (points[i].x + points[i + 1].x) / 2;
        const midY = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }
    ctx.lineTo(points[points.length-1].x, points[points.length-1].y);
    ctx.stroke();
    drawParticles(ctx, particlesRef);
  };

  const drawRope2 = (ctx: CanvasRenderingContext2D, width: number, height: number, dataArray: Uint8Array, time: number, bass: number, particlesRef: React.MutableRefObject<any[]>) => {
    const yBase = height * 0.9;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 + (bass * 2);
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'rgba(100, 200, 255, 0.6)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const segments = 32;
    const step = width / segments;
    const pointsA = [];
    const pointsB = [];
    for (let i = 0; i <= segments; i++) {
        const x = i * step;
        const bin = Math.floor(i * (40 / segments)); 
        const val = dataArray[bin] / 255.0;
        const distanceFromCenter = Math.abs(i - segments / 2);
        const centerWeight = 1 - Math.pow(distanceFromCenter / (segments / 2), 2); 
        const dynamicAmplitude = Math.pow(bass, 2.0) * (height * 0.35);
        const rippleA = Math.sin((i * 0.5) - (time * 5)) * (bass * 15);
        const rippleB = Math.cos((i * 0.5) - (time * 5)) * (bass * 15);
        const lift = val * dynamicAmplitude; 
        const yA = yBase - (lift * centerWeight) - (rippleA * 2);
        const yB = yBase - (lift * centerWeight * 0.8) + (rippleB * 2);
        pointsA.push({ x, y: yA });
        pointsB.push({ x, y: yB });
        if (Math.random() < bass) {
             particlesRef.current.push({
                 x: x + (Math.random() - 0.5) * 5,
                 y: Math.random() > 0.5 ? yA : yB,
                 vx: (Math.random() - 0.5) * 2,
                 vy: (Math.random() * 2) + 2,
                 alpha: Math.random() * 0.5 + 0.5,
                 size: Math.random() * 1.0 + 0.3,
                 color: '#a5f3fc'
             });
        }
    }
    ctx.beginPath();
    ctx.moveTo(pointsA[0].x, pointsA[0].y);
    for (let i = 0; i < pointsA.length - 1; i++) {
        const midX = (pointsA[i].x + pointsA[i + 1].x) / 2;
        const midY = (pointsA[i].y + pointsA[i + 1].y) / 2;
        ctx.quadraticCurveTo(pointsA[i].x, pointsA[i].y, midX, midY);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pointsB[0].x, pointsB[0].y);
    for (let i = 0; i < pointsB.length - 1; i++) {
        const midX = (pointsB[i].x + pointsB[i + 1].x) / 2;
        const midY = (pointsB[i].y + pointsB[i + 1].y) / 2;
        ctx.quadraticCurveTo(pointsB[i].x, pointsB[i].y, midX, midY);
    }
    ctx.stroke();
    drawParticles(ctx, particlesRef);
  };

  const drawRope3 = (ctx: CanvasRenderingContext2D, width: number, height: number, dataArray: Uint8Array, time: number, bass: number, particlesRef: React.MutableRefObject<any[]>) => {
    const yBase = height * 0.92; 
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.shadowBlur = 15; 
    ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const points = [];
    const segments = 40; 
    const step = width / segments;
    for (let i = 0; i <= segments; i++) {
        const x = i * step;
        const bin = Math.floor(i * (40 / segments)); 
        const val = dataArray[bin] / 255.0;
        const distanceFromCenter = Math.abs(i - segments / 2);
        const centerWeight = 1 - Math.pow(distanceFromCenter / (segments / 2), 2); 
        const dynamicAmplitude = Math.pow(bass, 2.0) * (height * 0.45);
        const ripple = Math.sin((i * 0.3) - (time * 6)) * (bass * 10);
        const lift = val * dynamicAmplitude;
        const y = yBase - (lift * centerWeight) + ripple;
        points.push({x, y});
        if (Math.random() < bass) {
             particlesRef.current.push({
                 x: x + (Math.random() - 0.5) * 5,
                 y: y,
                 vx: (Math.random() - 0.5) * 2,
                 vy: (Math.random() * 2) + 2,
                 alpha: Math.random() * 0.5 + 0.5,
                 size: Math.random() * 1.0 + 0.3,
                 color: '#a5f3fc'
             });
        }
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
        const midX = (points[i].x + points[i + 1].x) / 2;
        const midY = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }
    ctx.lineTo(points[points.length-1].x, points[points.length-1].y);
    ctx.stroke();
    drawParticles(ctx, particlesRef);
  };
  
  const drawParticles = (ctx: CanvasRenderingContext2D, particlesRef: React.MutableRefObject<any[]>) => {
    // PERFORMANCE FIX: Limit max particles to prevent "Hanging"
    if (particlesRef.current.length > 300) {
        particlesRef.current.splice(0, particlesRef.current.length - 300);
    }
    
    const activeParticles = [];
    for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2; 
        p.alpha -= 0.02; 
        if (p.alpha > 0 && p.y < ctx.canvas.height) {
            const color = p.color || '#a5f3fc';
            ctx.shadowBlur = 3;
            ctx.shadowColor = color;
            ctx.fillStyle = color; 
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            activeParticles.push(p);
        }
    }
    ctx.globalAlpha = 1.0;
    ctx.shadowBlur = 0;
    particlesRef.current = activeParticles;
  };
  
  const drawCube = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, bass: number, mids: number) => {
    const cx = width / 2;
    const cy = height / 2;
    const baseSize = width < 1000 ? 100 : 200;
    const size = baseSize * (1 + bass * 0.5);
    const vertices = [
        {x: -1, y: -1, z: -1}, {x: 1, y: -1, z: -1}, {x: 1, y: 1, z: -1}, {x: -1, y: 1, z: -1},
        {x: -1, y: -1, z: 1}, {x: 1, y: -1, z: 1}, {x: 1, y: 1, z: 1}, {x: -1, y: 1, z: 1}
    ];
    const edges = [
        [0,1], [1,2], [2,3], [3,0],
        [4,5], [5,6], [6,7], [7,4],
        [0,4], [1,5], [2,6], [3,7]
    ];
    const angleX = time * 0.5 + (bass * 2);
    const angleY = time * 0.7;
    const projected = vertices.map(v => {
        let y = v.y * Math.cos(angleX) - v.z * Math.sin(angleX);
        let z = v.y * Math.sin(angleX) + v.z * Math.cos(angleX);
        let x = v.x;
        let x2 = x * Math.cos(angleY) - z * Math.sin(angleY);
        let z2 = x * Math.sin(angleY) + z * Math.cos(angleY);
        const scale = 500 / (500 + (z2 * size * 0.01)); 
        return {
            x: cx + x2 * size * scale,
            y: cy + y * size * scale
        };
    });
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 4 + (mids * 5);
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00ffcc';
    ctx.lineCap = 'round';
    ctx.beginPath();
    edges.forEach(edge => {
        const p1 = projected[edge[0]];
        const p2 = projected[edge[1]];
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
    });
    ctx.stroke();
    ctx.fillStyle = `rgba(0, 255, 204, ${bass * 0.3})`;
    ctx.beginPath();
    projected.forEach((p, i) => {
        if(i===0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });
    ctx.fill();
  };

  const drawPlanet = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, bass: number, dataArray: Uint8Array) => {
    const cx = width / 2;
    const cy = height / 2;
    const r = 100;
    
    // Planet Body
    const grad = ctx.createRadialGradient(cx-30, cy-30, 0, cx, cy, r);
    grad.addColorStop(0, '#4f46e5');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI*2);
    ctx.fill();
    
    // Rings
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 6); // Tilt
    ctx.scale(1, 0.3); // Flatten
    
    const rings = 20;
    for(let i=0; i<rings; i++) {
       const bin = i * 2;
       const val = dataArray[bin] / 255.0;
       const radius = r + 20 + (i * 5) + (val * 30 * bass);
       
       ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 + val})`;
       ctx.beginPath();
       ctx.arc(0, 0, radius, 0, Math.PI*2);
       ctx.stroke();
    }
    ctx.restore();
  };

  const drawRadialBars = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, bass: number, dataArray: Uint8Array) => {
      const cx = width / 2;
      const cy = height / 2;
      const bars = 60;
      const step = (Math.PI * 2) / bars;
      const rInner = 100;
      
      for(let i=0; i<bars; i++) {
          const bin = i;
          const val = dataArray[bin] / 255.0;
          const h = 50 + val * 200 * (1 + bass);
          
          const angle = i * step + time;
          
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          
          ctx.fillStyle = `hsl(${i * 6}, 100%, 50%)`;
          ctx.shadowBlur = 15;
          ctx.shadowColor = ctx.fillStyle;
          
          ctx.fillRect(rInner, -2, h, 4);
          ctx.restore();
      }
  };

  const drawText = (ctx: CanvasRenderingContext2D, width: number, height: number, config: TextOverlayConfig) => {
      ctx.save();
      const x = (config.positionX / 100) * width;
      const y = (config.positionY / 100) * height;

      // Adjust font size relative to canvas width so 1080p looks same as preview
      // Assume preview is approx 800px wide. 
      const scaleFactor = width / 800; 
      const adjustedFontSize = config.fontSize * scaleFactor;

      ctx.font = `${config.isBold ? 'bold' : ''} ${adjustedFontSize}px "${config.fontFamily}"`;
      ctx.fillStyle = config.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      if (config.shadow) {
          ctx.shadowColor = 'rgba(0,0,0,0.8)';
          ctx.shadowBlur = 10 * scaleFactor;
          ctx.shadowOffsetX = 4 * scaleFactor;
          ctx.shadowOffsetY = 4 * scaleFactor;
      }

      ctx.fillText(config.text, x, y);
      ctx.restore();
  };

  return (
    <div ref={containerRef} className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-gray-800 group">
      <canvas 
        ref={canvasRef}
        className="w-full h-full block"
      />
      {/* Recording Indicator */}
      {isAutoRenderingRef.current && (
         <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-600/90 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
             <div className="w-2 h-2 bg-white rounded-full" />
             REC
         </div>
      )}
    </div>
  );
});

export default VisualizerEngine;
