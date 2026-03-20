import { ArrowLeft, ExternalLink, Blocks } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Extensions() {
  const navigate = useNavigate();

  const extensions = [
    {
      name: 'Google Workspace',
      description: 'Connect with Docs, Sheets, and Drive to seamlessly import and export your work.',
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Google_Workspace_Logo.svg/512px-Google_Workspace_Logo.svg.png',
      sponsored: true,
    },
    {
      name: 'Google Maps',
      description: 'Get location-based insights and directions directly in your chats.',
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Google_Maps_icon.svg/512px-Google_Maps_icon.svg.png',
      sponsored: true,
    },
    {
      name: 'YouTube',
      description: 'Search for educational videos and summarize content instantly.',
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/512px-YouTube_full-color_icon_%282017%29.svg.png',
      sponsored: true,
    },
    {
      name: 'Google Flights',
      description: 'Find the best travel options and track prices for your next trip.',
      icon: 'https://www.gstatic.com/images/branding/product/2x/flights_64dp.png',
      sponsored: true,
    },
    {
      name: 'Spotify',
      description: 'Discover and play your favorite music and podcasts.',
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Spotify_logo_without_text.svg/512px-Spotify_logo_without_text.svg.png',
      sponsored: false,
    },
    {
      name: 'Notion',
      description: 'Organize your notes, tasks, and projects in one place.',
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Notion_app_logo.png/512px-Notion_app_logo.png',
      sponsored: false,
    },
    {
      name: 'GitHub',
      description: 'Manage your code repositories and collaborate with developers.',
      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/GitHub_Invertocat_Logo.svg/512px-GitHub_Invertocat_Logo.svg.png',
      sponsored: false,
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
            <Blocks size={20} className="text-blue-400" />
            Extensions
          </h1>
        </header>

        <main className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto w-full">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Apps & Integrations</h2>
            <p className="text-gray-400">Enhance your experience with apps related or sponsored by Google.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {extensions.map((ext, idx) => (
              <div key={idx} className="bg-[#1e1f20]/80 backdrop-blur-md p-6 rounded-2xl border border-white/10 flex flex-col h-full hover:bg-[#2f2f2f]/80 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-white rounded-xl p-2 flex items-center justify-center shrink-0">
                    <img src={ext.icon} alt={ext.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                  </div>
                  {ext.sponsored && (
                    <span className="text-xs font-medium bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full border border-blue-500/20">
                      Sponsored by Google
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{ext.name}</h3>
                <p className="text-sm text-gray-400 mb-6 flex-1">{ext.description}</p>
                <button className="w-full py-2 rounded-lg font-medium bg-[#2a2b2c] hover:bg-[#3a3b3c] text-white transition-colors flex items-center justify-center gap-2 mt-auto">
                  Connect <ExternalLink size={16} />
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
