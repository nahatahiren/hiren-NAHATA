import { ArrowLeft, Activity as ActivityIcon, CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Activity() {
  const navigate = useNavigate();

  const activities = [
    {
      id: 1,
      type: 'chat',
      title: 'Discussed Quantum Computing',
      time: '2 hours ago',
      icon: MessageSquare,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10'
    },
    {
      id: 2,
      type: 'task',
      title: 'Generated Python Script for Data Analysis',
      time: '5 hours ago',
      icon: CheckCircle2,
      color: 'text-green-400',
      bg: 'bg-green-400/10'
    },
    {
      id: 3,
      type: 'chat',
      title: 'Analyzed Financial Report PDF',
      time: 'Yesterday',
      icon: MessageSquare,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10'
    },
    {
      id: 4,
      type: 'task',
      title: 'Created UI Mockup for Dashboard',
      time: 'Yesterday',
      icon: CheckCircle2,
      color: 'text-green-400',
      bg: 'bg-green-400/10'
    },
    {
      id: 5,
      type: 'system',
      title: 'Upgraded to Beta Plan',
      time: '3 days ago',
      icon: Clock,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10'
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
          <h1 className="text-xl font-semibold ml-4 flex items-center gap-2">
            <ActivityIcon size={20} className="text-green-400" />
            Your Activity
          </h1>
        </header>

        <main className="flex-1 overflow-y-auto p-8 max-w-3xl mx-auto w-full">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Recent Activity</h2>
            <p className="text-gray-400">A timeline of your recent tasks and conversations.</p>
          </div>

          <div className="bg-[#1e1f20]/80 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden">
            <div className="divide-y divide-white/10">
              {activities.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="p-4 sm:p-6 hover:bg-white/5 transition-colors flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${activity.bg} shrink-0`}>
                      <Icon size={20} className={activity.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium truncate">{activity.title}</h3>
                      <p className="text-sm text-gray-400 mt-1">{activity.time}</p>
                    </div>
                    <button className="text-sm text-blue-400 hover:text-blue-300 font-medium shrink-0">
                      View
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
