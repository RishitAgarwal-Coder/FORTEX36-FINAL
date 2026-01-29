import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from "@google/genai";
import {
  ArrowLeft,
  Bot,
  Send,
  User as UserIcon,
  Loader2,
  AlertCircle,
  ImagePlus,
  Mic,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { User, UserRole } from '../types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text?: string;
  imageUrl?: string;
  audioUrl?: string; // For AI's spoken response
  isTranscribing?: boolean; // For user's audio input
  isLoading?: boolean; // For AI text/image response
  error?: string; // For AI response errors
  timestamp: Date;
}

interface AIChatbotProps {
  user: User;
  onBackToDashboard: () => void;
}

// Utility functions for audio encoding/decoding, as specified in guidelines
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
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

function createBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}


const AIChatbot: React.FC<AIChatbotProps> = ({ user, onBackToDashboard }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [errorAI, setErrorAI] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatMessagesRef = useRef<HTMLDivElement>(null);

  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  // Live API states
  const aiLiveSessionRef = useRef<Promise<LiveSession> | null>(null);
  const nextAudioPlayTimeRef = useRef(0);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const currentAudioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Initialize AudioContexts and Live Session
  useEffect(() => {
    // Fix: Cast window to any to access webkitAudioContext, as per guidelines.
    outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

    return () => {
      // Clean up on component unmount
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
      }
      if (audioSourceRef.current) {
        audioSourceRef.current.disconnect();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (aiLiveSessionRef.current) {
        aiLiveSessionRef.current.then(session => session.close());
      }
      if (outputAudioContextRef.current) {
        outputAudioContextRef.current.close();
      }
      currentAudioSourcesRef.current.forEach(source => source.stop());
      currentAudioSourcesRef.current.clear();
    };
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!inputText.trim() && !selectedImage) || loadingAI) return;

    setErrorAI(null);
    setLoadingAI(true);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: inputText.trim(),
      timestamp: new Date(),
    };
    if (selectedImage) {
      userMessage.imageUrl = URL.createObjectURL(selectedImage);
    }
    setMessages((prev) => [...prev, userMessage]);

    // Add a placeholder for AI response immediately
    const aiResponsePlaceholderId = `ai-temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: aiResponsePlaceholderId,
        sender: 'ai',
        isLoading: true,
        timestamp: new Date(),
      },
    ]);

    setInputText('');
    setSelectedImage(null); // Clear selected image
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Clear file input
    }

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("API Key not found.");
      const ai = new GoogleGenAI({ apiKey });

      const contentsParts: any[] = [];
      if (userMessage.text) {
        contentsParts.push({ text: userMessage.text });
      }
      if (userMessage.imageUrl && selectedImage) {
        const reader = new FileReader();
        const promise = new Promise<string>((resolve, reject) => {
          reader.onload = (e) => {
            if (e.target?.result) resolve(e.target.result as string);
            else reject(new Error("Failed to read image file"));
          }
          reader.onerror = reject;
        });
        reader.readAsDataURL(selectedImage);
        const base64Url = await promise;
        const parts = base64Url.split(',');
        const mimeType = parts[0].match(/:(.*?);/)?.[1];
        const base64Data = parts[1];

        if (base64Data && mimeType) {
          contentsParts.push({
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          });
        }
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview", // Model for chatbot, image analysis, complex queries
        contents: { parts: contentsParts },
        config: {
          thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget for gemini-3-pro-preview
          temperature: 0.7, // More creative responses
        },
      });

      const responseText = response.text || "No response generated.";
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiResponsePlaceholderId
            ? { ...msg, text: responseText, isLoading: false }
            : msg
        )
      );
    } catch (err) {
      console.error("AI Chatbot Error:", err);
      const errorMessage = err instanceof Error ? err.message : String(err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiResponsePlaceholderId
            ? { ...msg, text: `Error: ${errorMessage}`, error: errorMessage, isLoading: false }
            : msg
        )
      );
      setErrorAI("Failed to get AI response. Please try again.");
    } finally {
      setLoadingAI(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
    }
  };

  const startRecording = async () => {
    setErrorAI(null); // Clear previous errors
    setIsTranscribing(false); // Reset transcription status

    if (!outputAudioContextRef.current) {
      // Fix: Cast window to any to access webkitAudioContext, as per guidelines.
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("API Key not found.");
      const ai = new GoogleGenAI({ apiKey });

      // Clean up previous session if exists
      if (aiLiveSessionRef.current) {
        aiLiveSessionRef.current.then(session => session.close());
      }
      currentAudioSourcesRef.current.forEach(source => source.stop());
      currentAudioSourcesRef.current.clear();
      nextAudioPlayTimeRef.current = 0;


      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025', // Model for live audio
        callbacks: {
          onopen: () => {
            console.debug('Live session opened');
            setIsRecording(true);
            setIsTranscribing(true); // Indicate that transcription is active
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle transcription of user input
            if (message.serverContent?.inputTranscription) {
              const transcribedText = message.serverContent.inputTranscription.text;
              setMessages((prev) => {
                const lastUserMessage = prev[prev.length - 1];
                if (lastUserMessage?.sender === 'user' && lastUserMessage?.isTranscribing) {
                  return prev.map(msg => msg.id === lastUserMessage.id ? { ...msg, text: transcribedText } : msg);
                } else {
                  return [...prev, {
                    id: `user-live-${Date.now()}`,
                    sender: 'user',
                    text: transcribedText,
                    isTranscribing: true,
                    timestamp: new Date()
                  }];
                }
              });
            }

            // Handle model's audio output
            const base64EncodedAudioString = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64EncodedAudioString && outputAudioContextRef.current) {
              const audioContext = outputAudioContextRef.current;
              nextAudioPlayTimeRef.current = Math.max(
                nextAudioPlayTimeRef.current,
                audioContext.currentTime,
              );
              const audioBuffer = await decodeAudioData(
                decode(base64EncodedAudioString),
                audioContext,
                24000,
                1,
              );
              const source = audioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioContext.destination);
              source.addEventListener('ended', () => {
                currentAudioSourcesRef.current.delete(source);
                // If this was the last audio chunk, and transcription is done, mark as not transcribing
                if (currentAudioSourcesRef.current.size === 0 && !isRecording) {
                  setIsTranscribing(false);
                  setLoadingAI(false); // End loading state after all audio is played
                }
              });

              source.start(nextAudioPlayTimeRef.current);
              nextAudioPlayTimeRef.current = nextAudioPlayTimeRef.current + audioBuffer.duration;
              currentAudioSourcesRef.current.add(source);

              // Update the AI's response message with audio URL if it's new
              setMessages((prevMessages) => {
                const lastAiMessage = prevMessages[prevMessages.length - 1];
                if (lastAiMessage?.sender === 'ai' && !lastAiMessage.text) {
                   // This is an ongoing AI response, append audio or create new
                   const tempAudioUrl = URL.createObjectURL(new Blob([decode(base64EncodedAudioString).buffer], {type: 'audio/pcm'}));
                   return prevMessages.map(msg => msg.id === lastAiMessage.id ? {
                      ...msg,
                      audioUrl: tempAudioUrl, // Note: This will only play the last chunk, for full stream, might need to concatenate
                      isLoading: false,
                   } : msg);
                } else {
                   // Create a new AI message for this audio chunk
                   const tempAudioUrl = URL.createObjectURL(new Blob([decode(base64EncodedAudioString).buffer], {type: 'audio/pcm'}));
                   return [...prevMessages, {
                      id: `ai-live-audio-${Date.now()}`,
                      sender: 'ai',
                      audioUrl: tempAudioUrl,
                      isLoading: false,
                      timestamp: new Date(),
                   }];
                }
              });
            }
            
            // Handle model's text output alongside audio
            if (message.serverContent?.outputTranscription) {
              const aiText = message.serverContent.outputTranscription.text;
              setMessages((prevMessages) => {
                const lastAiMessage = prevMessages[prevMessages.length - 1];
                if (lastAiMessage?.sender === 'ai' && !lastAiMessage.isLoading && !lastAiMessage.text) {
                  // This is likely the text for the current audio
                  return prevMessages.map(msg => msg.id === lastAiMessage.id ? { ...msg, text: aiText, isLoading: false } : msg);
                } else if (lastAiMessage?.sender === 'ai' && !lastAiMessage.isLoading && lastAiMessage.text && lastAiMessage.audioUrl) {
                  // Append to existing text if it's a streaming text response
                  return prevMessages.map(msg => msg.id === lastAiMessage.id ? { ...msg, text: (msg.text || '') + aiText, isLoading: false } : msg);
                }
                else {
                  // Create a new message if it's the first part or a new turn
                  return [...prevMessages, {
                    id: `ai-live-text-${Date.now()}`,
                    sender: 'ai',
                    text: aiText,
                    isLoading: false,
                    timestamp: new Date(),
                  }];
                }
              });
            }


            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
              currentAudioSourcesRef.current.forEach(source => source.stop());
              currentAudioSourcesRef.current.clear();
              nextAudioPlayTimeRef.current = 0;
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error('Live session error:', e);
            setErrorAI("Live audio error. Please try again or check microphone permissions.");
            stopRecording();
          },
          onclose: (e: CloseEvent) => {
            console.debug('Live session closed');
            setIsRecording(false);
            setIsTranscribing(false); // Ensure transcription status is off
            setLoadingAI(false); // Ensure loading state is off
          },
        },
        config: {
          responseModalities: [Modality.AUDIO], // MUST be AUDIO for live API
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }, // Zephyr for a natural voice
          },
          systemInstruction: 'You are a helpful legal AI assistant for Vakil Setu. Keep responses concise and informative.',
          inputAudioTranscription: {}, // Enable transcription for user audio
          outputAudioTranscription: {}, // Enable transcription for model audio
        },
      });

      aiLiveSessionRef.current = sessionPromise;

      const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Fix: Cast window to any to access webkitAudioContext, as per guidelines.
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioSourceRef.current = audioContextRef.current.createMediaStreamSource(mediaStream);
      scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

      scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData);
        sessionPromise.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob });
        });
      };

      audioSourceRef.current.connect(scriptProcessorRef.current);
      scriptProcessorRef.current.connect(audioContextRef.current.destination);

    } catch (err) {
      console.error("Microphone or Live API setup error:", err);
      setErrorAI("Failed to start microphone. Please ensure permissions are granted.");
      setIsRecording(false);
      setIsTranscribing(false);
      setLoadingAI(false);
    }
  };

  const stopRecording = () => {
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (audioSourceRef.current) {
      audioSourceRef.current.disconnect();
      audioSourceRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (aiLiveSessionRef.current) {
      aiLiveSessionRef.current.then(session => session.close());
      aiLiveSessionRef.current = null;
    }

    setIsRecording(false);
    // Keep isTranscribing true until final audio from AI is played/received
    setLoadingAI(true); // Indicate that AI is still processing/sending final audio
  };

  // Function to play AI's audio response
  const playAudio = async (audioUrl: string) => {
    if (!outputAudioContextRef.current) return;

    try {
      const response = await fetch(audioUrl);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await outputAudioContextRef.current.decodeAudioData(arrayBuffer);

      const source = outputAudioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputAudioContextRef.current.destination);
      source.start();
    } catch (error) {
      console.error("Error playing audio:", error);
    }
  };


  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-80px)]">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Bot className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold">AI Assistant</h2>
          </div>
          <button
            onClick={onBackToDashboard}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium flex items-center transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>
        </div>

        {/* Chat Messages Area */}
        <div ref={chatMessagesRef} className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50">
          {messages.length === 0 && (
            <div className="text-center text-slate-500 text-sm py-10">
              Ask me anything about legal matters, upload a document, or speak your query!
            </div>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] p-3 rounded-xl shadow-sm relative ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-slate-200 text-slate-800 rounded-bl-none'
                }`}
              >
                <div className="flex items-center mb-1">
                  <span className="font-semibold text-xs opacity-80 mr-2">
                    {msg.sender === 'user' ? user.name : 'Vakil Setu AI'}
                  </span>
                  {msg.sender === 'user' ? (
                    <UserIcon className="w-4 h-4 text-blue-200" />
                  ) : (
                    <Bot className="w-4 h-4 text-slate-600" />
                  )}
                </div>
                {msg.imageUrl && (
                  <img src={msg.imageUrl} alt="User Upload" className="max-w-full h-auto rounded-lg mb-2" />
                )}
                {msg.text && (
                  <p className="text-sm">{msg.text}</p>
                )}
                {msg.isTranscribing && ( // Show pulsing mic when user is speaking
                  <span className="absolute -bottom-1 -right-1 p-1 bg-red-500 rounded-full animate-pulse flex items-center justify-center">
                    <Mic className="w-3 h-3 text-white" />
                  </span>
                )}
                {msg.isLoading && (
                  <Loader2 className="w-4 h-4 animate-spin mt-2" />
                )}
                {msg.error && (
                  <div className="flex items-center text-red-500 text-xs mt-2">
                    <AlertCircle className="w-3 h-3 mr-1" /> Error
                  </div>
                )}
                {msg.audioUrl && (
                  <button
                    onClick={() => playAudio(msg.audioUrl!)}
                    className={`mt-2 flex items-center px-3 py-1 rounded-full text-xs font-medium ${msg.sender === 'ai' ? 'bg-slate-300 text-slate-800' : 'bg-blue-500 text-white'}`}
                  >
                    <Volume2 className="w-3 h-3 mr-1" /> Play AI Voice
                  </button>
                )}
                <span className={`block text-[10px] mt-1 ${msg.sender === 'user' ? 'text-blue-200' : 'text-slate-500'} text-right`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}

          {(loadingAI || isTranscribing) && !messages.some(msg => msg.isLoading || msg.isTranscribing) && (
            <div className="flex justify-start">
              <div className="max-w-[70%] p-3 rounded-xl shadow-sm bg-slate-200 text-slate-800 rounded-bl-none flex items-center">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                {isTranscribing ? "Listening..." : "AI is thinking..."}
              </div>
            </div>
          )}

          {errorAI && (
            <div className="flex items-center p-4 bg-red-50 text-red-700 rounded-lg text-sm my-4">
              <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
              {errorAI}
            </div>
          )}
        </div>

        {/* Input Area */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex items-center space-x-3">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageChange}
            disabled={loadingAI || isRecording}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 text-slate-600 rounded-lg transition-colors"
            title="Upload Image"
            disabled={loadingAI || isRecording}
            aria-label="Upload Image"
          >
            <ImagePlus className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-3 ${isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-purple-600 hover:bg-purple-700'} disabled:bg-slate-300 text-white rounded-lg transition-colors relative`}
            title={isRecording ? "Stop Recording" : "Start Recording"}
            disabled={loadingAI || isTranscribing}
            aria-label={isRecording ? "Stop Recording" : "Start Recording"}
          >
            {isRecording ? (
              <>
                <Square className="w-5 h-5" />
                <span className="absolute top-0 left-0 w-full h-full bg-red-500 rounded-lg animate-ping opacity-75"></span>
              </>
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 p-3 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent resize-none text-sm h-12 overflow-hidden bg-white text-slate-800"
            placeholder={selectedImage ? "Add a question about the image..." : "Type your message..."}
            rows={1}
            disabled={loadingAI || isRecording || isTranscribing}
          />
          <button
            type="submit"
            disabled={(!inputText.trim() && !selectedImage) || loadingAI || isRecording || isTranscribing}
            className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg transition-colors"
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIChatbot;