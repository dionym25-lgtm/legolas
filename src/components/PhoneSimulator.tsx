import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Camera, Map, MessageSquare, Phone, Settings, Video } from 'lucide-react';
import { cn } from '../lib/utils';

interface PhoneSimulatorProps {
  targetApp: string | null;
  isStreaming: boolean;
  opacity: number;
  streamSourceType?: 'webcam' | 'file';
  mediaFileUrl?: string | null;
  mediaFileType?: 'image' | 'video' | null;
  mediaScale?: number;
  mediaOffsetX?: number;
  mediaOffsetY?: number;
  mediaIsPlaying?: boolean;
}

const apps = [
  { id: 'camera', name: 'Cámara', icon: Camera, color: 'bg-zinc-900', content: 'Visor de Cámara' },
  { id: 'maps', name: 'Mapas', icon: Map, color: 'bg-emerald-100', content: 'Vista de Mapa' },
  { id: 'messages', name: 'Mensajes', icon: MessageSquare, color: 'bg-blue-100', content: 'Lista de Chats' },
  { id: 'settings', name: 'Ajustes', icon: Settings, color: 'bg-gray-100', content: 'Ajustes del Sistema' },
];

export function PhoneSimulator({ 
  targetApp, 
  isStreaming, 
  opacity,
  streamSourceType = 'webcam',
  mediaFileUrl = null,
  mediaFileType = null,
  mediaScale = 1,
  mediaOffsetX = 0,
  mediaOffsetY = 0,
  mediaIsPlaying = true
}: PhoneSimulatorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (fileVideoRef.current) {
      if (mediaIsPlaying) {
        fileVideoRef.current.play().catch(e => console.error("Error playing video:", e));
      } else {
        fileVideoRef.current.pause();
      }
    }
  }, [mediaIsPlaying, mediaFileUrl]);

  useEffect(() => {
    if (isStreaming && streamSourceType === 'webcam' && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.error("Error accessing webcam:", err);
        });
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [isStreaming, streamSourceType]);

  const activeApp = apps.find(a => a.id === targetApp);

  return (
    <div className="relative w-[320px] h-[650px] bg-black rounded-[3rem] border-[8px] border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
      {/* Notch */}
      <div className="absolute top-0 inset-x-0 h-6 flex justify-center z-50">
        <div className="w-32 h-6 bg-zinc-800 rounded-b-3xl"></div>
      </div>

      {/* Screen Content */}
      <div className="flex-1 relative bg-zinc-950 flex flex-col">
        {/* Status Bar */}
        <div className="h-12 w-full flex items-end justify-between px-6 pb-2 text-xs text-white z-40">
          <span>9:41</span>
          <div className="flex items-center gap-1">
            <div className="w-4 h-3 bg-white rounded-sm"></div>
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
        </div>

        {/* Active App or Home Screen */}
        <div className="flex-1 relative">
          {activeApp ? (
            <div className={cn("absolute inset-0 flex items-center justify-center", activeApp.color)}>
              <div className="text-center text-zinc-800">
                <activeApp.icon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h2 className="text-2xl font-semibold opacity-50">{activeApp.content}</h2>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 p-6 grid grid-cols-4 gap-4 content-start pt-12">
              {apps.map(app => (
                <div key={app.id} className="flex flex-col items-center gap-1">
                  <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center text-white">
                    <app.icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] text-zinc-400">{app.name}</span>
                </div>
              ))}
            </div>
          )}

          {/* Video Overlay */}
          {isStreaming && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: opacity / 100, scale: 1 }}
              className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center bg-black/80 backdrop-blur-sm overflow-hidden"
            >
              {streamSourceType === 'webcam' ? (
                <video 
                  ref={videoRef}
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover opacity-90"
                />
              ) : streamSourceType === 'file' && mediaFileUrl ? (
                mediaFileType === 'video' ? (
                  <video 
                    ref={fileVideoRef}
                    src={mediaFileUrl}
                    autoPlay={mediaIsPlaying}
                    playsInline 
                    loop
                    muted 
                    className="w-full h-full object-cover opacity-90"
                    style={{ transform: `translate(${mediaOffsetX}px, ${mediaOffsetY}px) scale(${mediaScale})`, transition: 'transform 0.1s ease-out' }}
                  />
                ) : (
                  <img 
                    src={mediaFileUrl}
                    alt="Stream overlay"
                    className="w-full h-full object-cover opacity-90"
                    style={{ transform: `translate(${mediaOffsetX}px, ${mediaOffsetY}px) scale(${mediaScale})`, transition: 'transform 0.1s ease-out' }}
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900/80 text-zinc-500 text-xs text-center px-4">
                  Esperando archivo...
                </div>
              )}
              <div className="absolute top-16 right-4 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full animate-pulse flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                EN VIVO
              </div>
            </motion.div>
          )}
        </div>

        {/* Home Indicator */}
        <div className="h-8 w-full flex items-center justify-center z-40">
          <div className="w-1/3 h-1 bg-white/50 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
