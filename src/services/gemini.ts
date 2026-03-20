import { GoogleGenAI, ThinkingLevel, Modality } from '@google/genai';

const getAiInstance = () => {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({ apiKey });
};

const MODEL_MAP: Record<string, string> = {
  'pro-chat': 'gemini-3.1-pro-preview',
  'fast-chat': 'gemini-3.1-flash-lite-preview',
  'thinking-chat': 'gemini-3.1-pro-preview',
  'search-chat': 'gemini-3-flash-preview',
  'maps-chat': 'gemini-2.5-flash',
  'video-understand': 'gemini-3.1-pro-preview',
  'audio-transcribe': 'gemini-3-flash-preview',
  'image-gen-pro': 'gemini-3-pro-image-preview',
  'image-gen-v2': 'gemini-2.5-flash-image',
  'video-gen': 'veo-3.1-fast-generate-preview',
  'tts': 'gemini-2.5-flash-preview-tts',
};

export async function* streamChatResponse(
  modelId: string,
  messages: { role: 'user' | 'model'; content: string; userImage?: string; userVideo?: string; userAudio?: string }[],
  systemInstruction?: string,
  useSearch?: boolean,
  userLocation?: { lat: number, lng: number }
) {
  try {
    const ai = getAiInstance();
    const actualModelId = MODEL_MAP[modelId] || 'gemini-3.1-pro-preview';
    const contents = messages.map((m) => {
      const parts: any[] = [];
      if (m.userImage) {
        const match = m.userImage.match(/^data:(image\/\w+);base64,(.*)$/);
        if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
      }
      if (m.userVideo) {
        const match = m.userVideo.match(/^data:(video\/\w+);base64,(.*)$/);
        if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
      }
      if (m.userAudio) {
        const match = m.userAudio.match(/^data:(audio\/\w+);base64,(.*)$/);
        if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
      }
      if (m.content) {
        parts.push({ text: m.content });
      }
      return { role: m.role, parts };
    });

    const config: any = { systemInstruction };

    if (modelId === 'thinking-chat') {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
    }

    if (modelId === 'search-chat' || useSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    if (modelId === 'maps-chat') {
      config.tools = [{ googleMaps: {} }];
      if (userLocation) {
        config.toolConfig = {
          retrievalConfig: {
            latLng: {
              latitude: userLocation.lat,
              longitude: userLocation.lng
            }
          }
        };
      }
    }

    const responseStream = await ai.models.generateContentStream({
      model: actualModelId,
      contents,
      config,
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        yield chunk.text;
      }
      if (chunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        // Append grounding chunks as markdown links
        const chunks = chunk.candidates[0].groundingMetadata.groundingChunks;
        let links = '\n\n---\n### 🌐 Sources\n';
        chunks.forEach((c: any) => {
          if (c.web?.uri && c.web?.title) {
            links += `• [${c.web.title}](${c.web.uri})\n`;
          }
          if (c.maps?.uri && c.maps?.title) {
            links += `• [${c.maps.title}](${c.maps.uri})\n`;
          }
        });
        if (links !== '\n\n---\n### 🌐 Sources\n') yield links;
      }
    }
  } catch (error) {
    console.error('Error streaming chat response:', error);
    throw error;
  }
}

export async function generateImageResponse(
  modelId: string, 
  prompt: string, 
  aspectRatio: string = '1:1', 
  imageSize: string = '1K',
  userImage?: string,
  useSearch?: boolean
): Promise<string> {
  const ai = getAiInstance();
  const actualModelId = MODEL_MAP[modelId] || 'gemini-3.1-flash-image-preview';
  
  const parts: any[] = [];
  if (userImage) {
    const match = userImage.match(/^data:(image\/\w+);base64,(.*)$/);
    if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
  }
  parts.push({ text: prompt });

  const config: any = {};
  if (actualModelId === 'gemini-3.1-flash-image-preview' || actualModelId === 'gemini-3-pro-image-preview') {
    config.imageConfig = {
      aspectRatio,
      imageSize: imageSize
    };
  }

  if (useSearch && (actualModelId === 'gemini-3.1-flash-image-preview' || actualModelId === 'gemini-3-pro-image-preview')) {
    config.tools = [
      {
        googleSearch: {
          searchTypes: {
            webSearch: {},
            imageSearch: {},
          }
        }
      }
    ];
  }

  const response = await ai.models.generateContent({
    model: actualModelId,
    contents: { parts },
    config
  });
  
  console.log("Image generation response:", JSON.stringify(response, null, 2));

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}

export async function generateVideoResponse(prompt: string, aspectRatio: string = '16:9', userImage?: string): Promise<string> {
  const ai = getAiInstance();
  
  const req: any = {
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  };

  if (userImage) {
    const match = userImage.match(/^data:(image\/\w+);base64,(.*)$/);
    if (match) {
      req.image = {
        mimeType: match[1],
        imageBytes: match[2]
      };
    }
  }

  let operation = await ai.models.generateVideos(req);

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({operation: operation});
  }

  const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!uri) throw new Error("No video generated");
  return uri;
}

export async function generateTTSResponse(text: string): Promise<string> {
  const ai = getAiInstance();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated");
  return `data:audio/mp3;base64,${base64Audio}`;
}

export async function generateChatTitle(firstMessage: string): Promise<string> {
  try {
    const ai = getAiInstance();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, concise title (max 5 words) for a chat that starts with this message: "${firstMessage}". Do not use quotes around the title.`,
    });
    return response.text?.trim() || 'New Chat';
  } catch (error) {
    console.error('Error generating title:', error);
    return 'New Chat';
  }
}
