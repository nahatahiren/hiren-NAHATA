import { useEffect, useState, useRef } from 'react';
import { X, Mic } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

interface LiveTalkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LiveTalkModal({ isOpen, onClose }: LiveTalkModalProps) {
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  // Audio playback queue
  const playbackQueue = useRef<AudioBuffer[]>([]);
  const isPlaying = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      cleanup();
      return;
    }

    startLiveSession();

    return () => {
      cleanup();
    };
  }, [isOpen]);

  const cleanup = () => {
    if (sessionRef.current) {
      try { sessionRef.current.close(); } catch (e) {}
      sessionRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    playbackQueue.current = [];
    isPlaying.current = false;
  };

  const playNextAudio = () => {
    if (playbackQueue.current.length === 0 || !audioContextRef.current) {
      isPlaying.current = false;
      setIsSpeaking(false);
      return;
    }
    
    isPlaying.current = true;
    setIsSpeaking(true);
    const buffer = playbackQueue.current.shift()!;
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.onended = playNextAudio;
    source.start();
  };

  const startLiveSession = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey });
      
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      
      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are a helpful voice assistant.",
        },
        callbacks: {
          onopen: async () => {
            setIsConnecting(false);
            // Start mic
            try {
              streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
              sourceRef.current = audioContextRef.current!.createMediaStreamSource(streamRef.current);
              processorRef.current = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
              
              processorRef.current.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcm16 = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) {
                  let s = Math.max(-1, Math.min(1, inputData[i]));
                  pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
                }
                const buffer = new Uint8Array(pcm16.buffer);
                let binary = '';
                for (let i = 0; i < buffer.byteLength; i++) {
                  binary += String.fromCharCode(buffer[i]);
                }
                const base64 = btoa(binary);
                
                sessionPromise.then(session => {
                  session.sendRealtimeInput({ media: { mimeType: 'audio/pcm;rate=16000', data: base64 } });
                });
              };
              
              sourceRef.current.connect(processorRef.current);
              processorRef.current.connect(audioContextRef.current!.destination);
            } catch (err) {
              setError("Microphone access denied.");
            }
          },
          onmessage: (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              // Decode 24kHz PCM
              const binary = atob(base64Audio);
              const buffer = new ArrayBuffer(binary.length);
              const view = new Uint8Array(buffer);
              for (let i = 0; i < binary.length; i++) {
                view[i] = binary.charCodeAt(i);
              }
              const pcm16 = new Int16Array(buffer);
              const float32 = new Float32Array(pcm16.length);
              for (let i = 0; i < pcm16.length; i++) {
                float32[i] = pcm16[i] / 0x8000;
              }
              const audioBuffer = audioContextRef.current.createBuffer(1, float32.length, 24000);
              audioBuffer.getChannelData(0).set(float32);
              
              playbackQueue.current.push(audioBuffer);
              if (!isPlaying.current) {
                playNextAudio();
              }
            }
            
            if (message.serverContent?.interrupted) {
              playbackQueue.current = [];
              isPlaying.current = false;
              setIsSpeaking(false);
            }
          },
          onerror: (err) => {
            console.error(err);
            setError("Connection error.");
          },
          onclose: () => {
            setIsConnecting(true);
          }
        }
      });
      
      sessionRef.current = await sessionPromise;
      
    } catch (err) {
      console.error(err);
      setError("Failed to start Live Talk.");
      setIsConnecting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md">
      <button onClick={onClose} className="absolute top-6 right-6 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all">
        <X size={24} />
      </button>
      
      <div className="flex flex-col items-center justify-center space-y-12">
        <div className={`relative w-64 h-64 flex items-center justify-center ${isSpeaking ? 'scale-110' : 'scale-100'} transition-transform duration-500`}>
          {/* The Gemini Interference Blob */}
          <div className={`absolute inset-0 gemini-blob ${isSpeaking ? 'opacity-100' : 'opacity-50'}`}></div>
          <div className="relative z-10 w-24 h-24 bg-black/40 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20 shadow-2xl">
            {isConnecting ? (
              <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Mic size={40} className={isSpeaking ? "text-white" : "text-white/70"} />
            )}
          </div>
        </div>
        
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-light text-white tracking-wide">
            {isConnecting ? "Connecting..." : isSpeaking ? "Listening..." : "Speak now"}
          </h2>
          {error && <p className="text-red-400">{error}</p>}
        </div>
      </div>
    </div>
  );
}
