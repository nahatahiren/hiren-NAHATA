export type Role = 'user' | 'model';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  imageUrl?: string;
  videoUrl?: string;
  userImage?: string;
  userVideo?: string;
  userAudio?: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt?: number;
  updatedAt: number;
  userId?: string;
}

export type SubscriptionTier = 'Free' | 'Beta' | 'Gamma';

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  requiresTier: SubscriptionTier;
  type: 'text' | 'image' | 'video' | 'audio' | 'tts';
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'pro-chat',
    name: 'Pro Chat',
    description: 'Advanced reasoning for complex tasks (Gemini 3.1 Pro)',
    requiresTier: 'Beta',
    type: 'text',
  },
  {
    id: 'fast-chat',
    name: 'Fast Chat',
    description: 'Low-latency responses (Gemini 3.1 Flash Lite)',
    requiresTier: 'Free',
    type: 'text',
  },
  {
    id: 'thinking-chat',
    name: 'Thinking Chat',
    description: 'Deep thinking for complex queries (Gemini 3.1 Pro)',
    requiresTier: 'Gamma',
    type: 'text',
  },
  {
    id: 'search-chat',
    name: 'Search Chat',
    description: 'Up-to-date info with Google Search (Gemini 3 Flash)',
    requiresTier: 'Free',
    type: 'text',
  },
  {
    id: 'maps-chat',
    name: 'Maps Chat',
    description: 'Location info with Google Maps (Gemini 2.5 Flash)',
    requiresTier: 'Free',
    type: 'text',
  },
  {
    id: 'image-gen-pro',
    name: 'Nano Banana Pro',
    description: 'High-quality image generation (1K/2K/4K)',
    requiresTier: 'Gamma',
    type: 'image',
  },
  {
    id: 'image-gen-v2',
    name: 'Nano Banana 2',
    description: 'Create images with web/image search integration',
    requiresTier: 'Free',
    type: 'image',
  },
  {
    id: 'video-gen',
    name: 'Veo Video Generator',
    description: 'Generate videos from text or images',
    requiresTier: 'Gamma',
    type: 'video',
  },
  {
    id: 'video-understand',
    name: 'Video Understanding',
    description: 'Analyze videos for key information',
    requiresTier: 'Beta',
    type: 'text',
  },
  {
    id: 'audio-transcribe',
    name: 'Audio Transcription',
    description: 'Transcribe audio files',
    requiresTier: 'Free',
    type: 'text',
  },
  {
    id: 'tts',
    name: 'Text-to-Speech',
    description: 'Generate speech from text',
    requiresTier: 'Free',
    type: 'tts',
  }
];
