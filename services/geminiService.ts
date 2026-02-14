import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

// Standard client for non-Veo/non-Imagen 4 tasks
// ALWAYS use process.env.API_KEY directly as per guidelines.
export const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  /**
   * Basic Text Generation with Gemini 3 Flash
   */
  async generateText(prompt: string, systemInstruction?: string) {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction || "You are a helpful assistant.",
        temperature: 0.7
      }
    });
    return response.text;
  },

  /**
   * Advanced Chat with history
   */
  createChat(model: string = 'gemini-3-pro-preview', systemInstruction?: string) {
    const ai = getClient();
    return ai.chats.create({
      model,
      config: {
        systemInstruction,
        thinkingConfig: model.includes('pro') ? { thinkingBudget: 32768 } : undefined
      }
    });
  },

  /**
   * AI Code Analysis for GitHub Sync
   */
  async analyzeCode(code: string, fileName: string) {
    const ai = getClient();
    const prompt = `Perform a deep technical analysis of this code from file '${fileName}'. 
    1. Explain its primary function in the Madio ERP context.
    2. Identify any potential optimizations or security concerns.
    3. Suggest how this logic could be integrated into the existing 'Platinum' UI modules.
    
    Code Content:
    ${code}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a world-class senior software architect and ERP specialist."
      }
    });
    return response.text;
  },

  /**
   * Image Generation with Gemini 2.5 Flash Image
   */
  async generateImage(prompt: string, aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1") {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: { aspectRatio }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data received from API");
  },

  /**
   * Video Generation with Veo 3.1 Fast
   */
  async generateVideo(prompt: string, onProgress?: (msg: string) => void) {
    const ai = getClient();
    onProgress?.("Initiating video generation...");
    
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      onProgress?.("Rendering video frames... (this may take a few minutes)");
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed: No URI returned.");

    const res = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }
};

/**
 * Audio Helpers for Live API
 */
export const audioUtils = {
  encode(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  },
  decode(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  },
  async decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }
};