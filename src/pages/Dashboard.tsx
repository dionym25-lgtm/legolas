import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  Wifi, 
  Settings2, 
  Layers, 
  LogOut, 
  Video, 
  Zap, 
  ShieldCheck,
  AlertCircle,
  Network,
  Globe,
  Server,
  ChevronDown,
  Check,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Film,
  Move,
  ZoomIn,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Play,
  Pause,
  QrCode,
  X
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useNavigate } from 'react-router-dom';
import { PhoneSimulator } from '../components/PhoneSimulator';
import { cn } from '../lib/utils';

interface LogEntry {
  id: string;
  time: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

const SignalBars = ({ strength }: { strength: string }) => {
  const bars = strength === 'Excelente' ? 4 : strength === 'Buena' ? 3 : strength === 'Regular' ? 2 : 1;
  return (
    <div className="flex items-end gap-[2px] h-3">
      {[1, 2, 3, 4].map(bar => (
        <div 
          key={bar} 
          className={cn(
            "w-[3px] rounded-sm",
            bar <= bars ? "bg-emerald-500" : "bg-zinc-700",
            bar === 1 ? "h-1" : bar === 2 ? "h-1.5" : bar === 3 ? "h-2" : "h-3"
          )}
        />
      ))}
    </div>
  );
};

export function Dashboard() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [targetApp, setTargetApp] = useState<string | null>('camera');
  const [opacity, setOpacity] = useState(85);
  const [compression, setCompression] = useState(70);
  const [lowLatency, setLowLatency] = useState(true);
  const [targetIp, setTargetIp] = useState('192.168.1.200');
  const [localIp, setLocalIp] = useState('192.168.1.105');
  const [wifiSsid, setWifiSsid] = useState('Home_Network_5G');
  const [wifiStrength, setWifiStrength] = useState('Excelente');
  const [showWifiDropdown, setShowWifiDropdown] = useState(false);
  const [isConnectingWifi, setIsConnectingWifi] = useState(false);
  const [isScanningWifi, setIsScanningWifi] = useState(false);
  const [availableNetworks, setAvailableNetworks] = useState<{ssid: string, strength: string}[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  const [streamSourceType, setStreamSourceType] = useState<'webcam' | 'file'>('webcam');
  const [mediaFileUrl, setMediaFileUrl] = useState<string | null>(null);
  const [mediaFileType, setMediaFileType] = useState<'image' | 'video' | null>(null);
  
  const [mediaScale, setMediaScale] = useState(1);
  const [mediaOffsetX, setMediaOffsetX] = useState(0);
  const [mediaOffsetY, setMediaOffsetY] = useState(0);
  const [mediaIsPlaying, setMediaIsPlaying] = useState(true);
  
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrTab, setQrTab] = useState<'app' | 'adb'>('app');
  const [adbSsid, setAdbSsid] = useState('');
  const [adbPassword, setAdbPassword] = useState('');

  const navigate = useNavigate();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setMediaFileUrl(url);
    setMediaFileType(file.type.startsWith('video/') ? 'video' : 'image');
    setMediaIsPlaying(true);
    addLog(`Archivo cargado: ${file.name}`, 'info');
  };

  const fetchWifiNetworks = async () => {
    setIsScanningWifi(true);
    addLog('Escaneando redes Wi-Fi disponibles (Simulación de API de hardware)...', 'info');
    
    try {
      // In a real hardware integration, this would be an actual API call:
      // const response = await fetch('http://localhost:8080/api/wifi/scan');
      // const data = await response.json();
      
      // Simulating hardware scan latency
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulated response from hardware
      const mockHardwareResponse = [
        { ssid: 'Home_Network_5G', strength: 'Excelente' },
        { ssid: 'Guest_WiFi', strength: 'Buena' },
        { ssid: 'Office_Net', strength: 'Regular' },
        { ssid: 'Starbucks_WiFi', strength: 'Pobre' },
      ];
      
      setAvailableNetworks(mockHardwareResponse);
      addLog(`Escaneo de hardware completo. Se encontraron ${mockHardwareResponse.length} redes.`, 'success');
    } catch (error) {
      addLog('Error en el escaneo de hardware.', 'error');
    } finally {
      setIsScanningWifi(false);
    }
  };

  const toggleWifiDropdown = () => {
    const willOpen = !showWifiDropdown;
    setShowWifiDropdown(willOpen);
    if (willOpen && availableNetworks.length === 0) {
      fetchWifiNetworks();
    }
  };

  const addLog = (message: string, type: LogEntry['type']) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substring(7),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      message,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 10));
  };

  useEffect(() => {
    addLog('Sistema inicializado. Listo para recibir transmisión.', 'info');
  }, []);

  const handleConnect = async () => {
    if (isConnected) {
      setIsConnected(false);
      addLog('Transmisión desconectada por el usuario.', 'warning');
      return;
    }

    setIsConnecting(true);
    const maxRetries = 3;
    let attempt = 1;
    let success = false;

    while (attempt <= maxRetries && !success) {
      addLog(`Intentando conexión a ${targetIp} (Intento ${attempt}/${maxRetries})...`, 'info');
      
      // Simulate connection delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Simulate network unreliability (fails 50% of the time, but always succeeds on 3rd try for UX)
      const isSuccess = attempt === maxRetries ? true : Math.random() > 0.5;

      if (isSuccess) {
        success = true;
        setIsConnecting(false);
        setIsConnected(true);
        addLog('Conexión establecida exitosamente. Recibiendo transmisión de video.', 'success');
      } else {
        addLog(`Intento de conexión ${attempt} fallido.`, 'error');
        if (attempt < maxRetries) {
          addLog(`Reintentando en 2 segundos...`, 'warning');
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        attempt++;
      }
    }

    if (!success) {
      setIsConnecting(false);
      addLog(`Fallo al conectar después de ${maxRetries} intentos. Por favor verifique la dirección IP.`, 'error');
    }
  };

  const handleLogout = () => {
    navigate('/');
  };

  const handleConnectWifi = (network: {ssid: string, strength: string}) => {
    setShowWifiDropdown(false);
    if (network.ssid === wifiSsid) return;
    
    setIsConnectingWifi(true);
    addLog(`Conectando a la red Wi-Fi: ${network.ssid}...`, 'info');
    
    setTimeout(() => {
      setWifiSsid(network.ssid);
      setWifiStrength(network.strength);
      setIsConnectingWifi(false);
      addLog(`Conectado exitosamente a ${network.ssid}`, 'success');
      
      // Simulate IP change upon new network connection
      setLocalIp(`192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 200) + 20}`);
    }, 2500);
  };

  const handleDisconnectWifi = () => {
    setShowWifiDropdown(false);
    if (!wifiSsid) return;
    
    setIsConnectingWifi(true);
    addLog('Desconectando del Wi-Fi...', 'info');
    
    setTimeout(() => {
      setWifiSsid('');
      setWifiStrength('');
      setLocalIp('No asignada');
      setIsConnectingWifi(false);
      addLog('Desconectado de la red Wi-Fi', 'warning');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 flex flex-col font-sans">
      {/* Header */}
      <header className="h-16 border-b border-zinc-800/50 bg-zinc-900/50 flex items-center justify-between px-6 sticky top-0 z-10 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/20">
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <h1 className="font-semibold text-white tracking-tight">Control de Superposición de Transmisión</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsQrModalOpen(true)}
            className="flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20"
          >
            <QrCode className="w-4 h-4" />
            Vincular Dispositivo
          </button>
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="text-zinc-400">Conexión Segura</span>
          </div>
          <div className="h-4 w-px bg-zinc-800"></div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Desconectar
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-[1600px] mx-auto w-full">
        
        {/* QR Modal */}
        {isQrModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-emerald-500" />
                  Vincular Dispositivo
                </h3>
                <button 
                  onClick={() => setIsQrModalOpen(false)}
                  className="text-zinc-400 hover:text-white transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex border-b border-zinc-800">
                <button
                  onClick={() => setQrTab('app')}
                  className={cn(
                    "flex-1 py-3 text-sm font-medium transition-colors",
                    qrTab === 'app' ? "text-emerald-400 border-b-2 border-emerald-500" : "text-zinc-400 hover:text-zinc-300"
                  )}
                >
                  Abrir App Web
                </button>
                <button
                  onClick={() => setQrTab('adb')}
                  className={cn(
                    "flex-1 py-3 text-sm font-medium transition-colors",
                    qrTab === 'adb' ? "text-emerald-400 border-b-2 border-emerald-500" : "text-zinc-400 hover:text-zinc-300"
                  )}
                >
                  Depuración ADB
                </button>
              </div>

              <div className="p-6 flex flex-col items-center">
                {qrTab === 'app' ? (
                  <>
                    <div className="bg-white p-4 rounded-xl mb-4">
                      <QRCodeSVG 
                        value={window.location.href} 
                        size={200}
                        level="H"
                        includeMargin={false}
                      />
                    </div>
                    <p className="text-sm text-zinc-400 text-center">
                      Escanea este código con la cámara de tu teléfono para abrir esta aplicación web en tu dispositivo.
                    </p>
                  </>
                ) : (
                  <div className="w-full flex flex-col">
                    <div className="space-y-4 mb-6">
                      <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre de Red (SSID)</label>
                        <input 
                          type="text" 
                          value={adbSsid}
                          onChange={(e) => setAdbSsid(e.target.value)}
                          placeholder="Ej: MiRedWiFi"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1">Contraseña de Red</label>
                        <input 
                          type="password" 
                          value={adbPassword}
                          onChange={(e) => setAdbPassword(e.target.value)}
                          placeholder="Contraseña del Wi-Fi"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-center">
                      <div className="bg-white p-4 rounded-xl mb-4">
                        <QRCodeSVG 
                          value={`WIFI:T:ADB;S:${adbSsid};P:${adbPassword};;`} 
                          size={200}
                          level="H"
                          includeMargin={false}
                        />
                      </div>
                    </div>
                    <p className="text-sm text-zinc-400 text-center">
                      Ve a <strong>Opciones de desarrollador &gt; Depuración inalámbrica</strong> en tu Android 11+ y selecciona "Vincular dispositivo con código QR".
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* Left Column - Network */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6">
          
          {/* Network Information Card */}
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5">
            <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
              <Network className="w-4 h-4 text-zinc-400" />
              Diagnóstico de Red
            </h2>
            
            <div className="space-y-3">
              <div className="relative">
                <button 
                  onClick={toggleWifiDropdown}
                  disabled={isConnectingWifi}
                  className="w-full flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800/50 hover:bg-zinc-900 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Wifi className={cn("w-4 h-4", isConnectingWifi ? "text-amber-500 animate-pulse" : wifiSsid ? "text-emerald-500" : "text-zinc-600")} />
                      <span className={cn(
                        "absolute -bottom-1 -right-1 w-2 h-2 rounded-full border border-zinc-950",
                        isConnectingWifi ? "bg-amber-500" : wifiSsid ? "bg-emerald-500" : "bg-zinc-500"
                      )} />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-medium text-zinc-300">
                        {isConnectingWifi ? 'Conectando...' : wifiSsid ? 'Red Conectada' : 'Desconectado'}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-zinc-500">{wifiSsid || 'Sin red'}</span>
                        {!isConnectingWifi && wifiSsid && <SignalBars strength={wifiStrength} />}
                      </div>
                    </div>
                  </div>
                  <ChevronDown className={cn("w-4 h-4 text-zinc-500 transition-transform", showWifiDropdown && "rotate-180")} />
                </button>

                {showWifiDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-2 flex items-center justify-between border-b border-zinc-800/50">
                      <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
                        Redes Disponibles
                      </span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); fetchWifiNetworks(); }}
                        disabled={isScanningWifi}
                        className="text-[10px] text-emerald-500 hover:text-emerald-400 disabled:opacity-50 flex items-center gap-1"
                      >
                        <RefreshCw className={cn("w-3 h-3", isScanningWifi && "animate-spin")} />
                        Escanear
                      </button>
                    </div>
                    <div className="max-h-48 overflow-y-auto custom-scrollbar">
                      {isScanningWifi ? (
                        <div className="p-6 flex flex-col items-center justify-center text-zinc-500 gap-3">
                          <RefreshCw className="w-5 h-5 animate-spin text-emerald-500" />
                          <span className="text-xs">Escaneando entorno...</span>
                        </div>
                      ) : availableNetworks.length > 0 ? (
                        <>
                          {availableNetworks.map(net => (
                            <button
                              key={net.ssid}
                              onClick={() => handleConnectWifi(net)}
                              className="w-full flex items-center justify-between p-3 hover:bg-zinc-800/50 transition-colors text-left"
                            >
                              <div className="flex items-center gap-2">
                                {net.ssid === wifiSsid ? (
                                  <Check className="w-3 h-3 text-emerald-500" />
                                ) : (
                                  <div className="w-3 h-3" />
                                )}
                                <span className={cn("text-xs", net.ssid === wifiSsid ? "text-emerald-400 font-medium" : "text-zinc-300")}>
                                  {net.ssid}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-zinc-500">{net.strength}</span>
                                <SignalBars strength={net.strength} />
                              </div>
                            </button>
                          ))}
                          {wifiSsid && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDisconnectWifi();
                              }}
                              className="w-full flex items-center justify-between p-3 hover:bg-zinc-800/50 transition-colors text-left border-t border-zinc-800/50"
                            >
                              <span className="text-xs text-red-400">Desconectar</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <div className="p-4 text-center text-xs text-zinc-500">
                          No se encontraron redes.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800/50">
                <div className="flex items-center gap-3">
                  <Server className="w-4 h-4 text-blue-500" />
                  <div>
                    <div className="text-xs font-medium text-zinc-300">Dirección IP del Dispositivo</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{localIp}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column - Preview & Configuration */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-6">
          
          {/* Live Preview Section - AT THE TOP */}
          <div className="bg-zinc-900/20 border border-zinc-800/30 rounded-3xl p-8 relative overflow-hidden flex flex-col items-center">
            {/* Background decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="mb-8 text-center relative z-10">
              <h2 className="text-xl font-bold text-white mb-1">Vista Previa en Vivo</h2>
              <p className="text-sm text-zinc-500">Simulando superposición en dispositivo móvil</p>
            </div>

            <div className="relative z-10">
              <PhoneSimulator 
                targetApp={targetApp} 
                isStreaming={isConnected} 
                opacity={opacity}
                streamSourceType={streamSourceType}
                mediaFileUrl={mediaFileUrl}
                mediaFileType={mediaFileType}
                mediaScale={mediaScale}
                mediaOffsetX={mediaOffsetX}
                mediaOffsetY={mediaOffsetY}
                mediaIsPlaying={mediaIsPlaying}
              />
            </div>
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Connection Status Card */}
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6">
              <h2 className="text-base font-medium text-white mb-6 flex items-center gap-2">
                <Wifi className="w-5 h-5 text-emerald-500" />
                Estado de Conexión
              </h2>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-2">IP del Transmisor</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-4 w-4 text-zinc-500" />
                      </div>
                      <input
                        type="text"
                        value={targetIp}
                        onChange={(e) => setTargetIp(e.target.value)}
                        disabled={isConnected || isConnecting}
                        className="block w-full pl-9 pr-3 py-2 border border-zinc-800 rounded-xl bg-zinc-950 text-white text-sm placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors disabled:opacity-50"
                        placeholder="e.g., 192.168.1.200:8080"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-2">Fuente</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setStreamSourceType('webcam')}
                        disabled={isConnected || isConnecting}
                        className={cn(
                          "flex-1 py-2 px-3 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center gap-2",
                          streamSourceType === 'webcam' ? "bg-zinc-800 border-zinc-700 text-white" : "bg-zinc-950 border-zinc-800/50 text-zinc-500"
                        )}
                      >
                        <Video className="w-3.5 h-3.5" />
                        Cámara
                      </button>
                      <button
                        onClick={() => setStreamSourceType('file')}
                        disabled={isConnected || isConnecting}
                        className={cn(
                          "flex-1 py-2 px-3 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center gap-2",
                          streamSourceType === 'file' ? "bg-zinc-800 border-zinc-700 text-white" : "bg-zinc-950 border-zinc-800/50 text-zinc-500"
                        )}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Archivo
                      </button>
                    </div>
                  </div>
                </div>

                {streamSourceType === 'file' && (
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*,video/mp4"
                      onChange={handleFileUpload}
                      disabled={isConnected || isConnecting}
                      className="block w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-zinc-800 file:text-white hover:file:bg-zinc-700 transition-colors cursor-pointer border border-zinc-800/50 rounded-xl bg-zinc-950 p-1 disabled:opacity-50"
                    />
                    {mediaFileUrl && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400 bg-emerald-400/10 p-2 rounded-lg border border-emerald-400/20">
                        {mediaFileType === 'video' ? <Film className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
                        <span className="truncate">Archivo listo para transmitir</span>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800/50">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-3 h-3 rounded-full transition-colors duration-500",
                      isConnected ? "bg-emerald-500" : isConnecting ? "bg-amber-500 animate-pulse" : "bg-zinc-600"
                    )}></div>
                    <span className="text-sm font-medium text-white">
                      {isConnected ? 'Conectado' : isConnecting ? 'Conectando...' : 'Desconectado'}
                    </span>
                  </div>
                  {isConnected && <span className="text-xs font-mono text-emerald-400">1080p / 60fps</span>}
                </div>

                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className={cn(
                    "w-full py-2.5 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2",
                    isConnected ? "bg-red-500/10 text-red-500 border border-red-500/20" : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                  )}
                >
                  {isConnecting ? <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" /> : isConnected ? 'Detener Recepción' : 'Iniciar Recepción'}
                </button>
              </div>
            </div>

            {/* Overlay Settings Card */}
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6">
              <h2 className="text-sm font-medium text-white mb-6 flex items-center gap-2">
                <Layers className="w-4 h-4 text-zinc-400" />
                Configuración de Superposición
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label className="flex justify-between text-xs font-medium text-zinc-400 mb-2">
                    <span>Aplicación Destino</span>
                  </label>
                  <div className="relative">
                    <select
                      value={targetApp || ''}
                      onChange={(e) => setTargetApp(e.target.value)}
                      className="block w-full pl-3 pr-10 py-2.5 border border-zinc-800 rounded-xl bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors appearance-none cursor-pointer"
                    >
                      <option value="camera">Cámara</option>
                      <option value="maps">Mapas</option>
                      <option value="messages">Mensajes</option>
                      <option value="settings">Ajustes</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <ChevronDown className="h-4 w-4 text-zinc-500" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="flex justify-between text-xs font-medium text-zinc-400 mb-2">
                    <span>Opacidad de Superposición</span>
                    <span className="text-white">{opacity}%</span>
                  </label>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    value={opacity}
                    onChange={(e) => setOpacity(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                <div className="pt-4 border-t border-zinc-800/50">
                  <h3 className="text-xs font-medium text-zinc-400 mb-4 uppercase tracking-wider">Optimización</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="flex justify-between text-xs font-medium text-zinc-400 mb-2">
                        <span>Compresión</span>
                        <span className="text-white">{compression}%</span>
                      </label>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={compression}
                        onChange={(e) => setCompression(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800/50">
                      <div className="flex items-center gap-2">
                        <Zap className={cn("w-4 h-4", lowLatency ? "text-amber-500" : "text-zinc-600")} />
                        <span className="text-xs font-medium text-zinc-300">Baja Latencia</span>
                      </div>
                      <button 
                        onClick={() => setLowLatency(!lowLatency)}
                        className={cn("w-8 h-4 rounded-full relative cursor-pointer transition-colors", lowLatency ? "bg-emerald-500" : "bg-zinc-700")}
                      >
                        <div className={cn("absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all", lowLatency ? "right-0.5" : "left-0.5")}></div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Media Control Console */}
          {streamSourceType === 'file' && (
            <motion.div 
              drag
              dragMomentum={false}
              className="fixed z-50 bg-zinc-900/30 backdrop-blur-2xl border border-zinc-700/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              style={{ 
                minWidth: '280px', 
                top: '100px',
                right: '40px',
              }}
            >
              <div className="p-4 border-b border-zinc-700/30 flex items-center gap-2 cursor-grab active:cursor-grabbing bg-zinc-800/20">
                <Move className="w-4 h-4 text-emerald-500" />
                <h2 className="text-sm font-medium text-white select-none">Consola de Medios</h2>
              </div>
              
              <div className="p-5 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
                {/* Playback Controls */}
                {mediaFileType === 'video' && (
                  <div>
                    <label className="flex justify-between text-xs font-medium text-zinc-400 mb-2">
                      <span>Reproducción</span>
                    </label>
                    <button 
                      onClick={() => setMediaIsPlaying(!mediaIsPlaying)}
                      className="w-full py-2.5 bg-zinc-800/40 hover:bg-zinc-700/60 rounded-xl flex items-center justify-center gap-2 text-white transition-colors text-sm font-medium border border-zinc-700/30"
                    >
                      {mediaIsPlaying ? (
                        <><Pause className="w-4 h-4" /> Pausar Video</>
                      ) : (
                        <><Play className="w-4 h-4" /> Reproducir Video</>
                      )}
                    </button>
                  </div>
                )}

                {/* Zoom */}
                <div>
                  <label className="flex justify-between text-xs font-medium text-zinc-400 mb-2">
                    <span className="flex items-center gap-1"><ZoomIn className="w-3.5 h-3.5" /> Zoom</span>
                    <span className="text-white">{Math.round(mediaScale * 100)}%</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.1" 
                    max="3" 
                    step="0.1"
                    value={mediaScale}
                    onChange={(e) => setMediaScale(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800/50 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                {/* D-Pad */}
                <div>
                  <label className="flex justify-between text-xs font-medium text-zinc-400 mb-2">
                    <span>Posición</span>
                    <button 
                      onClick={() => { setMediaOffsetX(0); setMediaOffsetY(0); setMediaScale(1); }}
                      className="text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reiniciar
                    </button>
                  </label>
                  <div className="flex flex-col items-center gap-2 mt-4">
                    <button 
                      onClick={() => setMediaOffsetY(y => y - 20)}
                      className="w-10 h-10 bg-zinc-800/40 hover:bg-zinc-700/60 border border-zinc-700/30 rounded-xl flex items-center justify-center text-white transition-colors"
                    >
                      <ChevronUp className="w-5 h-5" />
                    </button>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setMediaOffsetX(x => x - 20)}
                        className="w-10 h-10 bg-zinc-800/40 hover:bg-zinc-700/60 border border-zinc-700/30 rounded-xl flex items-center justify-center text-white transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <div className="w-10 h-10 bg-zinc-950/40 border border-zinc-800/30 rounded-xl flex items-center justify-center">
                        <Move className="w-4 h-4 text-zinc-500" />
                      </div>
                      <button 
                        onClick={() => setMediaOffsetX(x => x + 20)}
                        className="w-10 h-10 bg-zinc-800/40 hover:bg-zinc-700/60 border border-zinc-700/30 rounded-xl flex items-center justify-center text-white transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                    <button 
                      onClick={() => setMediaOffsetY(y => y + 20)}
                      className="w-10 h-10 bg-zinc-800/40 hover:bg-zinc-700/60 border border-zinc-700/30 rounded-xl flex items-center justify-center text-white transition-colors"
                    >
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* System Logs Section - AT THE BOTTOM */}
        <div className="lg:col-span-12">
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 flex flex-col h-[300px]">
            <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-emerald-500" />
              Registros del Sistema
            </h2>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              {logs.map((log) => (
                <motion.div 
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/50 text-xs flex items-center gap-4"
                >
                  <span className="text-zinc-600 font-mono whitespace-nowrap">{log.time}</span>
                  <span className={cn(
                    "font-bold min-w-[70px]",
                    log.type === 'info' ? 'text-blue-400' :
                    log.type === 'success' ? 'text-emerald-400' :
                    log.type === 'warning' ? 'text-amber-400' :
                    'text-red-400'
                  )}>
                    [{log.type.toUpperCase()}]
                  </span>
                  <p className="text-zinc-400 truncate">{log.message}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
