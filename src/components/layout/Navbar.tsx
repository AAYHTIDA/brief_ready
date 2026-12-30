import { FileText, Plus, Bell, FolderOpen, Info } from 'lucide-react';

interface NavbarProps {
  currentPage: 'dashboard' | 'saved' | 'about';
  onNavigate: (page: 'dashboard' | 'saved' | 'about') => void;
  onNewBrief: () => void;
}

export function Navbar({ currentPage, onNavigate, onNewBrief }: NavbarProps) {
  return (
    <nav className="bg-[#0d1b2e] border-b border-white/10 h-14 flex items-center px-6 gap-6 sticky top-0 z-50">
      {/* Logo */}
      <button
        onClick={() => onNavigate('dashboard')}
        className="flex items-center gap-2.5 shrink-0 hover:opacity-90 transition-opacity"
      >
        <div className="bg-blue-600 p-1.5 rounded-md">
          <FileText className="w-4 h-4 text-white" />
        </div>
        <span className="text-white font-bold text-base tracking-tight">BriefReady</span>
        <span className="bg-blue-600/20 text-blue-400 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-blue-500/30">
          v2.1
        </span>
      </button>

      {/* Nav links */}
      <div className="flex items-center gap-1 ml-2">
        {[
          { key: 'dashboard', label: 'Dashboard' },
          { key: 'saved', label: 'Briefs Library' },
          { key: 'about', label: 'About' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => onNavigate(key as any)}
            className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-all ${
              currentPage === key
                ? 'bg-white/10 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right side */}
      <div className="flex items-center gap-3">
        <button
          onClick={onNewBrief}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          New Project Brief
        </button>
        <button className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Bell className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 cursor-pointer hover:bg-white/10 transition-colors">
          <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">A</div>
          <span className="text-sm text-gray-300 font-medium">Acme Studio</span>
        </div>
      </div>
    </nav>
  );
}
