import { useState, useEffect, useRef } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { MessageInput } from './components/MessageInput';
import { ModelSelector } from './components/ModelSelector';
import { SubscriptionModal } from './components/SubscriptionModal';
import { LiveTalkModal } from './components/LiveTalkModal';
import { Settings } from './pages/Settings';
import { Extensions } from './pages/Extensions';
import { Activity } from './pages/Activity';
import { Help } from './pages/Help';
import { AITools } from './pages/AITools';
import { AdminDashboard } from './pages/AdminDashboard';
import { Chat, Message, ModelOption, SubscriptionTier, AVAILABLE_MODELS } from './types';
import { streamChatResponse, generateChatTitle, generateImageResponse, generateVideoResponse, generateTTSResponse } from './services/gemini';
import { PanelLeftOpen, LogIn, LogOut } from 'lucide-react';
import { auth, db, signInWithGoogle, logOut } from '@/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, setDoc, onSnapshot, query, orderBy, getDocs, deleteDoc, getDocFromServer, where } from 'firebase/firestore';

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('Free');
  const [selectedModel, setSelectedModel] = useState<ModelOption>(AVAILABLE_MODELS[0]);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isLiveTalkOpen, setIsLiveTalkOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const prevUser = useRef<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | undefined>();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (prevUser.current && prevUser.current.uid !== currentUser?.uid) {
        // User logged out, remove presence
        try {
          await deleteDoc(doc(db, 'presence', prevUser.current.uid));
        } catch (error) {
          console.error("Error removing presence:", error);
        }
      }

      setUser(currentUser);
      prevUser.current = currentUser;
      setIsAuthReady(true);
      if (currentUser) {
        // Create user profile in Firestore
        await setDoc(doc(db, 'users', currentUser.uid), {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
          createdAt: Date.now()
        }, { merge: true });

        // Set presence
        await setDoc(doc(db, 'presence', currentUser.uid), {
          uid: currentUser.uid,
          lastSeen: Date.now()
        });
      } else {
        setChats([]);
        setCurrentChatId(null);
      }
    });

    // Test connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();

    // Get user location for Maps Grounding
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.log("Geolocation error:", error)
      );
    }

    return () => unsubscribe();
  }, []);

  // Load chats from Firestore
  useEffect(() => {
    if (!isAuthReady || !user) return;

    const q = query(collection(db, 'chats'), where('userId', '==', user.uid), orderBy('updatedAt', 'desc'));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const loadedChats: Chat[] = [];
      for (const docSnapshot of snapshot.docs) {
        const chatData = docSnapshot.data() as Chat;
        // Load messages for this chat
        const messagesQ = query(collection(db, `chats/${docSnapshot.id}/messages`), orderBy('timestamp', 'asc'));
        const messagesSnapshot = await getDocs(messagesQ);
        const messages = messagesSnapshot.docs.map(m => m.data() as Message);
        loadedChats.push({ ...chatData, id: docSnapshot.id, messages });
      }
      setChats(loadedChats);
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  const currentChat = chats.find(c => c.id === currentChatId);

  const handleNewChat = () => {
    setCurrentChatId(null);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleSelectChat = (id: string) => {
    setCurrentChatId(id);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const saveChatToFirestore = async (chat: Chat) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'chats', chat.id), {
        id: chat.id,
        userId: user.uid,
        title: chat.title,
        createdAt: chat.createdAt || Date.now(),
        updatedAt: chat.updatedAt || Date.now()
      }, { merge: true });
    } catch (error) {
      console.error("Error saving chat:", error);
    }
  };

  const saveMessageToFirestore = async (chatId: string, message: Message) => {
    if (!user) return;
    try {
      await setDoc(doc(db, `chats/${chatId}/messages`, message.id), message, { merge: true });
    } catch (error) {
      console.error("Error saving message:", error);
    }
  };

  const handleSendMessage = async (content: string, file?: { type: 'image' | 'video' | 'audio', data: string }, useSearch?: boolean, options?: any) => {
    let chatId = currentChatId;
    let newChats = [...chats];
    let chatIndex = newChats.findIndex(c => c.id === chatId);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now(),
      userImage: file?.type === 'image' ? file.data : undefined,
      userVideo: file?.type === 'video' ? file.data : undefined,
      userAudio: file?.type === 'audio' ? file.data : undefined,
    };

    if (!chatId || chatIndex === -1) {
      // Create new chat
      chatId = Date.now().toString();
      const newChat: Chat = {
        id: chatId,
        userId: user?.uid,
        title: 'New Chat',
        messages: [userMessage],
        updatedAt: Date.now(),
      };
      newChats = [newChat, ...newChats];
      setCurrentChatId(chatId);
      setChats(newChats);
      
      if (user) {
        saveChatToFirestore(newChat);
        saveMessageToFirestore(chatId, userMessage);
      }

      // Generate title asynchronously
      generateChatTitle(content).then(title => {
        setChats(prev => prev.map(c => c.id === chatId ? { ...c, title } : c));
        if (user) {
          saveChatToFirestore({ ...newChat, title });
        }
      });
    } else {
      // Update existing chat
      newChats[chatIndex] = {
        ...newChats[chatIndex],
        messages: [...newChats[chatIndex].messages, userMessage],
        updatedAt: Date.now(),
      };
      // Move to top
      const [chat] = newChats.splice(chatIndex, 1);
      newChats.unshift(chat);
      setChats(newChats);
      
      if (user) {
        saveChatToFirestore(chat);
        saveMessageToFirestore(chatId, userMessage);
      }
    }

    setIsLoading(true);

    const modelMessageId = (Date.now() + 1).toString();
    const modelMessage: Message = {
      id: modelMessageId,
      role: 'model',
      content: '',
      timestamp: Date.now(),
    };

    // Add empty model message
    setChats(prev => {
      const updated = [...prev];
      const idx = updated.findIndex(c => c.id === chatId);
      if (idx !== -1) {
        updated[idx] = {
          ...updated[idx],
          messages: [...updated[idx].messages, modelMessage],
        };
      }
      return updated;
    });

    try {
      if (selectedModel.type === 'image') {
        setChats(prev => {
          const updated = [...prev];
          const idx = updated.findIndex(c => c.id === chatId);
          if (idx !== -1) {
            const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
            if (msgIdx !== -1) updated[idx].messages[msgIdx].content = "Generating image...";
          }
          return updated;
        });

        const imageUrl = await generateImageResponse(
          selectedModel.id,
          content,
          options?.aspectRatio,
          options?.imageSize,
          file?.type === 'image' ? file.data : undefined,
          useSearch
        );
        
        setChats(prev => {
          const updated = [...prev];
          const idx = updated.findIndex(c => c.id === chatId);
          if (idx !== -1) {
            const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
            if (msgIdx !== -1) {
              updated[idx].messages[msgIdx].content = "Here is your image:";
              updated[idx].messages[msgIdx].imageUrl = imageUrl;
              if (user) saveMessageToFirestore(chatId!, updated[idx].messages[msgIdx]);
            }
          }
          return updated;
        });

      } else if (selectedModel.type === 'video') {
        // @ts-ignore
        if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
        }

        setChats(prev => {
          const updated = [...prev];
          const idx = updated.findIndex(c => c.id === chatId);
          if (idx !== -1) {
            const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
            if (msgIdx !== -1) updated[idx].messages[msgIdx].content = "Generating video... This may take a few minutes.";
          }
          return updated;
        });

        const videoUrl = await generateVideoResponse(
          content, 
          options?.aspectRatio,
          file?.type === 'image' ? file.data : undefined
        );
        const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
        
        // Fetch the video using the API key to bypass CORS/Auth if needed
        const videoResponse = await fetch(videoUrl, {
          headers: { 'x-goog-api-key': apiKey || '' }
        });
        const videoBlob = await videoResponse.blob();
        const videoObjectUrl = URL.createObjectURL(videoBlob);

        setChats(prev => {
          const updated = [...prev];
          const idx = updated.findIndex(c => c.id === chatId);
          if (idx !== -1) {
            const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
            if (msgIdx !== -1) {
              updated[idx].messages[msgIdx].content = "Here is your video:";
              updated[idx].messages[msgIdx].videoUrl = videoObjectUrl;
              if (user) saveMessageToFirestore(chatId!, updated[idx].messages[msgIdx]);
            }
          }
          return updated;
        });

      } else if (selectedModel.type === 'tts') {
        setChats(prev => {
          const updated = [...prev];
          const idx = updated.findIndex(c => c.id === chatId);
          if (idx !== -1) {
            const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
            if (msgIdx !== -1) updated[idx].messages[msgIdx].content = "Generating speech...";
          }
          return updated;
        });

        const audioUrl = await generateTTSResponse(content);

        setChats(prev => {
          const updated = [...prev];
          const idx = updated.findIndex(c => c.id === chatId);
          if (idx !== -1) {
            const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
            if (msgIdx !== -1) {
              updated[idx].messages[msgIdx].content = "Here is your generated speech:";
              updated[idx].messages[msgIdx].videoUrl = audioUrl; // Reusing videoUrl for audio playback
              if (user) saveMessageToFirestore(chatId!, updated[idx].messages[msgIdx]);
            }
          }
          return updated;
        });
      } else {
        const chatToStream = newChats.find(c => c.id === chatId);
        if (!chatToStream) throw new Error("Chat not found");

        const messagesForApi = chatToStream.messages.map(m => ({
          role: m.role,
          content: m.content,
          userImage: m.userImage
        }));

        const stream = streamChatResponse(selectedModel.id, messagesForApi, undefined, useSearch);
        
        let fullResponse = '';
        for await (const chunk of stream) {
          fullResponse += chunk;
          setChats(prev => {
            const updated = [...prev];
            const idx = updated.findIndex(c => c.id === chatId);
            if (idx !== -1) {
              const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
              if (msgIdx !== -1) {
                updated[idx].messages[msgIdx].content = fullResponse;
              }
            }
            return updated;
          });
        }
        
        if (user) {
          setChats(prev => {
            const chat = prev.find(c => c.id === chatId);
            if (chat) {
              const msg = chat.messages.find(m => m.id === modelMessageId);
              if (msg) saveMessageToFirestore(chatId!, msg);
            }
            return prev;
          });
        }
      }
    } catch (error) {
      console.error("Failed to get response:", error);
      setChats(prev => {
        const updated = [...prev];
        const idx = updated.findIndex(c => c.id === chatId);
        if (idx !== -1) {
          const msgIdx = updated[idx].messages.findIndex(m => m.id === modelMessageId);
          if (msgIdx !== -1) {
            updated[idx].messages[msgIdx].content = "Sorry, I encountered an error processing your request.";
          }
        }
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = (tier: SubscriptionTier) => {
    setSubscriptionTier(tier);
    const tierModel = AVAILABLE_MODELS.find(m => m.requiresTier === tier);
    if (tierModel) setSelectedModel(tierModel);
  };

  return (
    <Routes>
      <Route path="/" element={
        <div 
          className="flex h-screen bg-[#000000] text-gray-100 font-sans overflow-hidden relative"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed'
          }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-0"></div>
          <div className="flex w-full h-full relative z-10">
            <Sidebar
              isOpen={isSidebarOpen}
              toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              chats={chats}
              currentChatId={currentChatId}
              onSelectChat={handleSelectChat}
              onNewChat={handleNewChat}
              subscriptionTier={subscriptionTier}
            onUpgradeClick={() => setIsSubscriptionModalOpen(true)}
            user={user}
            onLogin={signInWithGoogle}
            onLogout={logOut}
          />

          <main className="flex-1 flex flex-col min-w-0 relative">
            <header className="h-14 flex items-center justify-between px-4 shrink-0">
              <div className="flex items-center gap-2">
                {!isSidebarOpen && (
                  <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-2 text-gray-400 hover:text-white hover:bg-[#2f2f2f] rounded-lg transition-colors hidden md:block"
                  >
                    <PanelLeftOpen size={20} />
                  </button>
                )}
                <ModelSelector
                  models={AVAILABLE_MODELS}
                  selectedModel={selectedModel}
                  onSelect={setSelectedModel}
                  subscriptionTier={subscriptionTier}
                  onUpgradeClick={() => setIsSubscriptionModalOpen(true)}
                />
              </div>
            </header>

            <ChatArea
              messages={currentChat?.messages || []}
              isLoading={isLoading}
              userName={user?.displayName || undefined}
              onSummarize={(summary) => handleSendMessage(`Here is a summary of our conversation: ${summary}`)}
            />

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#000000] via-[#000000] to-transparent pt-6 pb-4 px-4 md:px-8">
              <MessageInput 
                onSend={handleSendMessage} 
                disabled={isLoading} 
                onLiveTalk={() => setIsLiveTalkOpen(true)}
                selectedModel={selectedModel}
                isChatEmpty={!currentChat || currentChat.messages.length === 0}
              />
            </div>
          </main>

          <SubscriptionModal
            isOpen={isSubscriptionModalOpen}
            onClose={() => setIsSubscriptionModalOpen(false)}
            currentTier={subscriptionTier}
            onUpgrade={handleUpgrade}
          />

          <LiveTalkModal 
            isOpen={isLiveTalkOpen} 
            onClose={() => setIsLiveTalkOpen(false)} 
          />
        </div>
        </div>
      } />
      <Route path="/settings" element={<Settings />} />
      <Route path="/extensions" element={<Extensions />} />
      <Route path="/activity" element={<Activity />} />
      <Route path="/help" element={<Help />} />
      <Route path="/ai-tools" element={<AITools />} />
      <Route path="/admin" element={<AdminDashboard user={user} />} />
    </Routes>
  );
}
