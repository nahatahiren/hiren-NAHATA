import { Plus, MessageSquare, Settings, Crown, LogOut, PanelLeftClose, PanelLeftOpen, LogIn, HelpCircle, Activity, Blocks, Brain } from 'lucide-react';
import { Chat, SubscriptionTier } from '../types';
import { cn } from '../utils/cn';
import { User } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { FeedbackModal } from './FeedbackModal';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  chats: Chat[];
  currentChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  subscriptionTier: SubscriptionTier;
  onUpgradeClick: () => void;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
}

export function Sidebar({
  isOpen,
  toggleSidebar,
  chats,
  currentChatId,
  onSelectChat,
  onNewChat,
  subscriptionTier,
  onUpgradeClick,
  user,
  onLogin,
  onLogout
}: SidebarProps) {
  const navigate = useNavigate();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#1e1f20]/80 backdrop-blur-md text-white transition-transform duration-300 ease-in-out md:relative md:translate-x-0',
          !isOpen && '-translate-x-full md:w-0 md:overflow-hidden'
        )}
      >
        <div className="flex h-full flex-col p-3">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onNewChat}
              className="flex-1 flex items-center gap-2 rounded-full bg-[#131314] hover:bg-[#2f2f2f] p-3 text-sm font-medium transition-colors border border-white/10"
            >
              <Plus size={16} />
              New chat
            </button>
            <button
              onClick={toggleSidebar}
              className="ml-2 p-2 hover:bg-[#2f2f2f] rounded-full transition-colors hidden md:block"
            >
              <PanelLeftClose size={16} />
            </button>
          </div>

          <div className="flex flex-col gap-1 mb-4 px-2">
            <button onClick={() => navigate('/help')} className="flex items-center gap-3 text-sm text-gray-300 hover:bg-[#2f2f2f] p-2 rounded-lg transition-colors">
              <HelpCircle size={18} /> Help
            </button>
            <button onClick={() => navigate('/activity')} className="flex items-center gap-3 text-sm text-gray-300 hover:bg-[#2f2f2f] p-2 rounded-lg transition-colors">
              <Activity size={18} /> Activity
            </button>
            <button onClick={() => navigate('/extensions')} className="flex items-center gap-3 text-sm text-gray-300 hover:bg-[#2f2f2f] p-2 rounded-lg transition-colors">
              <Blocks size={18} /> Extensions
            </button>
            <button onClick={() => navigate('/ai-tools')} className="flex items-center gap-3 text-sm text-gray-300 hover:bg-[#2f2f2f] p-2 rounded-lg transition-colors">
              <Brain size={18} /> AI Tools
            </button>
            {user?.email === 'nahatahiren@gmail.com' && (
              <button onClick={() => navigate('/admin')} className="flex items-center gap-3 text-sm text-gray-300 hover:bg-[#2f2f2f] p-2 rounded-lg transition-colors">
                <Settings size={18} /> Admin Dashboard
              </button>
            )}
            <button onClick={() => setFeedbackOpen(true)} className="flex items-center gap-3 text-sm text-gray-300 hover:bg-[#2f2f2f] p-2 rounded-lg transition-colors">
              <MessageSquare size={18} /> Send Feedback
            </button>
          </div>

          <div className="text-xs font-semibold text-gray-500 px-2 mb-2 uppercase tracking-wider">Recent</div>
          <div className="flex-1 overflow-y-auto space-y-1">
            {chats.length === 0 ? (
              <div className="text-xs text-gray-500 p-2">No chats yet</div>
            ) : (
              chats.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  className={cn(
                    'w-full flex items-center gap-2 rounded-lg p-2 text-sm text-left truncate transition-colors',
                    currentChatId === chat.id
                      ? 'bg-[#2f2f2f] text-white'
                      : 'text-gray-300 hover:bg-[#2f2f2f]'
                  )}
                >
                  <MessageSquare size={16} className="shrink-0" />
                  <span className="truncate">{chat.title}</span>
                </button>
              ))
            )}
          </div>

          <div className="mt-auto pt-4 border-t border-white/10 space-y-1">
            <button
              onClick={onUpgradeClick}
              className="w-full flex items-center gap-2 rounded-lg p-2 text-sm text-left hover:bg-[#2f2f2f] transition-colors"
            >
              <div className="bg-blue-500/20 text-blue-400 p-1 rounded-full">
                <Crown size={14} />
              </div>
              <div className="flex flex-col">
                <span className="font-medium">
                  {subscriptionTier === 'Free' ? 'Upgrade plan' : `${subscriptionTier} Plan`}
                </span>
                <span className="text-xs text-gray-400">
                  {subscriptionTier === 'Free' ? 'Get Beta & Gamma' : 'Manage your subscription'}
                </span>
              </div>
            </button>
            <button 
              onClick={() => navigate('/settings')}
              className="w-full flex items-center gap-2 rounded-lg p-2 text-sm text-left hover:bg-[#2f2f2f] transition-colors text-gray-300"
            >
              <Settings size={16} />
              Settings
            </button>
            {user ? (
              <div className="flex items-center justify-between w-full rounded-lg p-2 text-sm text-left hover:bg-[#2f2f2f] transition-colors text-gray-300">
                <div className="flex items-center gap-2 overflow-hidden">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white">
                      {user.email?.[0].toUpperCase()}
                    </div>
                  )}
                  <span className="truncate">{user.displayName || user.email}</span>
                </div>
                <button onClick={onLogout} className="p-1 hover:text-white transition-colors" title="Log Out">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button onClick={onLogin} className="w-full flex items-center gap-2 rounded-lg p-2 text-sm text-left hover:bg-[#2f2f2f] transition-colors text-gray-300">
                <LogIn size={16} />
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Floating toggle button for mobile or when closed on desktop */}
      {!isOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed top-3 left-3 z-40 p-2 text-gray-400 hover:text-white hover:bg-[#2f2f2f] rounded-full transition-colors bg-[#131314] border border-white/10"
        >
          <PanelLeftOpen size={20} />
        </button>
      )}
      {feedbackOpen && (
        <FeedbackModal
          isOpen={feedbackOpen}
          onClose={() => setFeedbackOpen(false)}
          type="feature-request"
        />
      )}
    </>
  );
}
