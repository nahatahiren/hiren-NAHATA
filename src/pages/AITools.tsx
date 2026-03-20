import { ArrowLeft, ExternalLink, Brain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AITools() {
  const navigate = useNavigate();

  const tools = [
    { name: 'Claude', url: 'https://claude.ai', description: 'Advanced AI assistant' },
    { name: 'Perplexity', url: 'https://perplexity.ai', description: 'AI-powered search' },
    { name: 'Midjourney', url: 'https://midjourney.com', description: 'AI image generator' },
    { name: 'Hugging Face', url: 'https://huggingface.co', description: 'AI model hub' },
  ];

  return (
    <div className="flex flex-col h-screen bg-[#000000] text-gray-100 font-sans relative">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-0"></div>
      <div className="flex flex-col w-full h-full relative z-10">
        <header className="h-14 flex items-center px-4 border-b border-white/10 shrink-0">
          <button onClick={() => navigate('/')} className="p-2 text-gray-400 hover:text-white hover:bg-[#2f2f2f] rounded-lg transition-colors flex items-center gap-2">
            <ArrowLeft size={20} /> Back to Chat
          </button>
          <h1 className="text-xl font-semibold ml-4 flex items-center gap-2">
            <Brain size={20} className="text-purple-400" /> AI Tools
          </h1>
        </header>

        <main className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto w-full">
          <div className="grid md:grid-cols-2 gap-6">
            {tools.map((tool, idx) => (
              <a key={idx} href={tool.url} target="_blank" rel="noopener noreferrer" className="bg-[#1e1f20]/80 backdrop-blur-md p-6 rounded-2xl border border-white/10 flex flex-col hover:bg-[#2f2f2f]/80 transition-colors">
                <h3 className="text-lg font-semibold text-white mb-2">{tool.name}</h3>
                <p className="text-sm text-gray-400 mb-4 flex-1">{tool.description}</p>
                <span className="text-blue-400 text-sm flex items-center gap-1">Visit <ExternalLink size={14} /></span>
              </a>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
