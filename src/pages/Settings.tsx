import { ArrowLeft, Search, Moon, Bell, Shield, Globe, MonitorSmartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Settings() {
  const navigate = useNavigate();

  const settingsOptions = [
    {
      id: 'deep-research',
      title: 'Deep Research',
      description: 'Allow Students AI to perform extended reasoning and multi-step searches for complex queries.',
      icon: Search,
      color: 'text-blue-400',
      type: 'toggle',
      defaultChecked: true,
    },
    {
      id: 'dark-mode',
      title: 'Dark Mode',
      description: 'Toggle between light and dark themes for a comfortable viewing experience.',
      icon: Moon,
      color: 'text-purple-400',
      type: 'toggle',
      defaultChecked: true,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Receive alerts for new messages, updates, and subscription changes.',
      icon: Bell,
      color: 'text-yellow-400',
      type: 'toggle',
      defaultChecked: false,
    },
    {
      id: 'data-privacy',
      title: 'Data Privacy',
      description: 'Manage how your data is used to train models and improve the service.',
      icon: Shield,
      color: 'text-green-400',
      type: 'toggle',
      defaultChecked: false,
    },
    {
      id: 'language',
      title: 'Language',
      description: 'Select your preferred language for the interface and AI responses.',
      icon: Globe,
      color: 'text-pink-400',
      type: 'select',
      options: ['English', 'Spanish', 'French', 'German', 'Hindi'],
    },
    {
      id: 'device-sync',
      title: 'Device Sync',
      description: 'Synchronize your chats and settings across all your devices.',
      icon: MonitorSmartphone,
      color: 'text-orange-400',
      type: 'toggle',
      defaultChecked: true,
    }
  ];

  return (
    <div 
      className="flex flex-col h-screen bg-[#000000] text-gray-100 font-sans relative"
      style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-0"></div>
      <div className="flex flex-col w-full h-full relative z-10">
        <header className="h-14 flex items-center px-4 border-b border-white/10 shrink-0">
          <button
            onClick={() => navigate('/')}
            className="p-2 text-gray-400 hover:text-white hover:bg-[#2f2f2f] rounded-lg transition-colors flex items-center gap-2"
          >
            <ArrowLeft size={20} />
            <span>Back to Chat</span>
          </button>
          <h1 className="text-xl font-semibold ml-4">Settings</h1>
        </header>

        <main className="flex-1 overflow-y-auto p-8 max-w-3xl mx-auto w-full">
          <div className="space-y-6">
            {settingsOptions.map((option) => {
              const Icon = option.icon;
              return (
                <section key={option.id}>
                  <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                    <Icon size={20} className={option.color} />
                    {option.title}
                  </h2>
                  <div className="bg-[#1e1f20]/80 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="pr-8">
                        <h3 className="text-white font-medium">{option.title}</h3>
                        <p className="text-sm text-gray-400 mt-1">
                          {option.description}
                        </p>
                      </div>
                      
                      {option.type === 'toggle' ? (
                        <label className="relative inline-flex items-center cursor-pointer shrink-0">
                          <input type="checkbox" className="sr-only peer" defaultChecked={option.defaultChecked} />
                          <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                      ) : (
                        <select className="bg-[#131314] text-white border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 shrink-0">
                          {option.options?.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
