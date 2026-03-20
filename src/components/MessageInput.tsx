import { useState, useRef } from 'react';
import { Paperclip, ArrowUp, Mic, Globe, X, Image as ImageIcon, Film, Music, Plus, PenSquare, ImagePlay, Search, Headphones } from 'lucide-react';
import { cn } from '../utils/cn';
import { ModelOption } from '../types';

interface MessageInputProps {
  onSend: (message: string, file?: { type: 'image' | 'video' | 'audio', data: string }, useSearch?: boolean, options?: any) => void;
  disabled: boolean;
  onLiveTalk: () => void;
  selectedModel: ModelOption;
  isChatEmpty?: boolean;
}

export function MessageInput({ onSend, disabled, onLiveTalk, selectedModel, isChatEmpty }: MessageInputProps) {
  const [input, setInput] = useState('');
  const [filePreview, setFilePreview] = useState<{ type: 'image' | 'video' | 'audio', data: string } | null>(null);
  const [useSearch, setUseSearch] = useState(false);
  
  // Generation Options
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [acceptType, setAcceptType] = useState('image/*');

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  const handleFileClick = (type: 'image/*' | 'video/*' | 'audio/*') => {
    setAcceptType(type);
    setTimeout(() => fileInputRef.current?.click(), 0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        let type: 'image' | 'video' | 'audio' = 'image';
        if (file.type.startsWith('video/')) type = 'video';
        if (file.type.startsWith('audio/')) type = 'audio';
        setFilePreview({ type, data: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = () => {
    if ((input.trim() || filePreview) && !disabled) {
      onSend(input.trim(), filePreview || undefined, useSearch, { aspectRatio, imageSize });
      setInput('');
      setFilePreview(null);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isImageGen = selectedModel.type === 'image';
  const isVideoGen = selectedModel.type === 'video';

  const suggestions = [
    { icon: <ImagePlay size={16} />, text: 'Create image' },
    { icon: <Search size={16} />, text: 'Explore cricket' },
    { icon: <Headphones size={16} />, text: 'Create music' },
    { icon: <PenSquare size={16} />, text: 'Write anything' },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-4">
      <div className="relative w-full flex flex-col bg-[#2f2f2f] rounded-[32px] border border-white/10 focus-within:border-white/20 transition-colors shadow-sm">
        
        {/* Generation Controls */}
        {(isImageGen || isVideoGen) && (
          <div className="flex gap-4 p-3 border-b border-white/10 bg-black/20 rounded-t-[32px]">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400">Aspect Ratio</label>
              <select 
                value={aspectRatio} 
                onChange={(e) => setAspectRatio(e.target.value)}
                className="bg-[#424242] text-white text-sm rounded px-2 py-1 outline-none"
              >
                {isVideoGen ? (
                  <>
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Portrait)</option>
                  </>
                ) : (
                  <>
                    <option value="1:1">1:1</option>
                    <option value="2:3">2:3</option>
                    <option value="3:2">3:2</option>
                    <option value="3:4">3:4</option>
                    <option value="4:3">4:3</option>
                    <option value="9:16">9:16</option>
                    <option value="16:9">16:9</option>
                    <option value="21:9">21:9</option>
                  </>
                )}
              </select>
            </div>
            {selectedModel.id === 'image-gen-pro' && (
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-400">Resolution</label>
                <select 
                  value={imageSize} 
                  onChange={(e) => setImageSize(e.target.value)}
                  className="bg-[#424242] text-white text-sm rounded px-2 py-1 outline-none"
                >
                  <option value="1K">1K</option>
                  <option value="2K">2K</option>
                  <option value="4K">4K</option>
                </select>
              </div>
            )}
          </div>
        )}

        {filePreview && (
          <div className="p-3 pb-0">
            <div className="relative inline-block">
              {filePreview.type === 'image' && <img src={filePreview.data} alt="Preview" className="h-20 w-20 object-cover rounded-xl border border-white/10" />}
              {filePreview.type === 'video' && <video src={filePreview.data} className="h-20 w-20 object-cover rounded-xl border border-white/10" />}
              {filePreview.type === 'audio' && <div className="h-20 w-20 flex items-center justify-center bg-[#424242] rounded-xl border border-white/10"><Music size={24} className="text-white" /></div>}
              
              <button
                onClick={() => setFilePreview(null)}
                className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-1 hover:bg-gray-700 border border-white/20"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}
        
        <div className="flex items-center p-2 gap-2">
          <input 
            type="file" 
            accept={acceptType} 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <div className="flex gap-1 shrink-0">
            <button onClick={() => handleFileClick('image/*')} className="p-3 bg-[#424242] text-white rounded-full hover:bg-[#525252] transition-colors" title="Attach file">
              <Plus size={20} />
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask Students AI"
            className="flex-1 max-h-[200px] bg-transparent text-white placeholder-gray-400 resize-none outline-none py-3 px-2 text-base"
            rows={1}
            disabled={disabled}
          />
          
          <button
            onClick={() => setUseSearch(!useSearch)}
            className={cn(
              "p-3 rounded-full transition-colors shrink-0",
              useSearch ? "text-blue-400 bg-blue-400/10" : "text-gray-400 hover:text-white"
            )}
            title="Search grounding"
          >
            <Globe size={20} />
          </button>

          <button
            onClick={onLiveTalk}
            className="p-3 text-gray-400 hover:text-white rounded-full transition-colors shrink-0"
            title="Live Talk"
          >
            <Mic size={20} />
          </button>
          <button
            onClick={handleSend}
            disabled={(!input.trim() && !filePreview) || disabled}
            className={cn(
              'p-3 rounded-full transition-colors shrink-0',
              (input.trim() || filePreview) && !disabled
                ? 'bg-white text-black hover:bg-gray-200'
                : 'bg-[#424242] text-gray-500 cursor-not-allowed'
            )}
          >
            <ArrowUp size={20} strokeWidth={3} />
          </button>
        </div>
      </div>

      {isChatEmpty && (
        <div className="flex flex-wrap justify-center gap-3 mt-2">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => {
                setInput(suggestion.text);
                if (textareaRef.current) textareaRef.current.focus();
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-[#1a1a1a] text-sm text-gray-300 hover:bg-[#2a2a2a] transition-colors"
            >
              <span className="text-blue-400">{suggestion.icon}</span>
              {suggestion.text}
            </button>
          ))}
        </div>
      )}

      <div className="text-center text-xs text-gray-500 mt-2">
        Students AI can make mistakes. Check important info.
      </div>
    </div>
  );
}
