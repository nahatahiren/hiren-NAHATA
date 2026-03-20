import { useState } from 'react';
import { ArrowLeft, HelpCircle, Search, Send, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Help() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [solution, setSolution] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setSolution(null);

    // Simulate searching for a solution
    setTimeout(() => {
      setIsSearching(false);
      setSolution(`Here is a suggested solution for "${query}":\n\n1. Check your internet connection.\n2. Ensure you are logged in with the correct account.\n3. Try clearing your browser cache and cookies.\n4. If the issue persists, please contact our support team at support@studentsai.com.`);
    }, 1500);
  };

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
            <HelpCircle size={20} className="text-blue-400" />
            Help Center
          </h1>
        </header>

        <main className="flex-1 overflow-y-auto p-8 max-w-3xl mx-auto w-full">
          <div className="mb-8 text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <HelpCircle size={32} className="text-blue-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">How can we help you?</h2>
            <p className="text-gray-400">Type your problem below and we'll find a solution.</p>
          </div>

          <div className="bg-[#1e1f20]/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 mb-8 shadow-xl">
            <form onSubmit={handleSearch} className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={20} className="text-gray-500" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Describe your issue (e.g., 'Cannot connect to Google Drive')"
                className="w-full bg-[#131314] text-white border border-white/10 rounded-xl pl-12 pr-16 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-gray-500"
              />
              <button
                type="submit"
                disabled={!query.trim() || isSearching}
                className="absolute inset-y-2 right-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {isSearching ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </form>
          </div>

          {solution && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-green-500/20 rounded-full shrink-0">
                  <CheckCircle2 size={24} className="text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Suggested Solution</h3>
                  <div className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {solution}
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-green-500/20 flex items-center justify-between">
                <p className="text-sm text-gray-400">Did this solve your problem?</p>
                <div className="flex gap-3">
                  <button className="px-4 py-2 rounded-lg text-sm font-medium bg-white/5 hover:bg-white/10 text-gray-300 transition-colors">
                    No, I need more help
                  </button>
                  <button className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 hover:bg-green-700 text-white transition-colors">
                    Yes, it worked
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
