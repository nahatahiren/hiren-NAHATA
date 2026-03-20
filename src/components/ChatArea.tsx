import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types';
import { cn } from '../utils/cn';
import { Sparkles, ThumbsUp, ThumbsDown, FileText } from 'lucide-react';
import { FeedbackModal } from './FeedbackModal';
import { generateChatTitle } from '../services/gemini';

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  userName?: string;
  onSummarize: (summary: string) => void;
}

export function ChatArea({ messages, isLoading, userName, onSummarize }: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [feedback, setFeedback] = useState<{ isOpen: boolean; messageId?: string; type: 'thumbs-up' | 'thumbs-down' | 'feature-request' } | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSummarize = async () => {
    setIsSummarizing(true);
    try {
      const chatHistory = messages.map(m => `${m.role}: ${m.content}`).join('\n');
      const summary = await generateChatTitle(`Summarize this chat history concisely:\n${chatHistory}`);
      onSummarize(summary);
    } catch (error) {
      console.error('Error summarizing:', error);
    } finally {
      setIsSummarizing(false);
    }
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center mt-[-10vh]">
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-4xl md:text-5xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 flex items-center gap-3">
            <Sparkles className="text-blue-400" size={36} />
            Hi {userName ? userName.split(' ')[0] : 'there'}
          </h1>
          <h2 className="text-4xl md:text-5xl font-medium text-gray-300">
            Where should we start?
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto w-full">
      <div className="max-w-3xl mx-auto w-full pb-32 pt-8">
        {messages.length > 3 && (
          <div className="flex justify-center mb-4">
            <button 
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="flex items-center gap-2 px-4 py-2 bg-[#2f2f2f] hover:bg-[#3f3f3f] text-white rounded-full text-sm transition-colors"
            >
              <FileText size={16} /> {isSummarizing ? 'Summarizing...' : 'Summarize Chat'}
            </button>
          </div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'flex gap-4 p-4 md:p-6 w-full group',
              message.role === 'model' ? 'bg-transparent' : 'bg-transparent'
            )}
          >
            <div className="shrink-0 flex flex-col items-center">
              {message.role === 'model' ? (
                <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                  <Sparkles size={18} />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                  {userName ? userName[0].toUpperCase() : 'U'}
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0 prose prose-invert max-w-none">
              {message.role === 'user' ? (
                <div className="flex flex-col gap-3">
                  {message.userImage && (
                    <img src={message.userImage} alt="Uploaded" className="max-w-xs rounded-xl border border-white/10" />
                  )}
                  {message.content && <div className="text-gray-100 whitespace-pre-wrap">{message.content}</div>}
                </div>
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                  {message.imageUrl && (
                    <img src={message.imageUrl} alt="Generated content" className="mt-4 rounded-xl max-w-full h-auto shadow-lg border border-white/10" />
                  )}
                  {message.videoUrl && (
                    <video src={message.videoUrl} controls autoPlay loop className="mt-4 rounded-xl max-w-full h-auto shadow-lg border border-white/10" />
                  )}
                  <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setFeedback({ isOpen: true, messageId: message.id, type: 'thumbs-up' })} className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-[#2f2f2f] rounded-lg transition-colors">
                      <ThumbsUp size={16} />
                    </button>
                    <button onClick={() => setFeedback({ isOpen: true, messageId: message.id, type: 'thumbs-down' })} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-[#2f2f2f] rounded-lg transition-colors">
                      <ThumbsDown size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-4 p-4 md:p-6 w-full">
            <div className="shrink-0">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                <Sparkles size={18} />
              </div>
            </div>
            <div className="flex items-center gap-3 text-gray-400">
              <div className="w-6 h-6 gemini-blob opacity-80"></div>
              <span className="text-sm animate-pulse">Deep thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      {feedback && (
        <FeedbackModal
          isOpen={feedback.isOpen}
          onClose={() => setFeedback(null)}
          messageId={feedback.messageId}
          type={feedback.type}
        />
      )}
    </div>
  );
}
