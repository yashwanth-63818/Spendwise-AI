import React from 'react';

interface Props {
  currentView: string;
  onViewChange: (view: any) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const Header: React.FC<Props> = ({ currentView, onViewChange, theme, onToggleTheme }) => {
  return (
    <nav className="h-24 px-8 flex items-center justify-between max-w-[1400px] mx-auto">
      <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => onViewChange('dashboard')}>
        <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg transform group-hover:rotate-12 transition-transform">
           <i className="fas fa-chart-pie text-black text-xl"></i>
        </div>
        <span className="text-2xl font-extrabold text-primary tracking-tighter">SpendWise <span className="text-accent">AI</span></span>
      </div>

      <div className="flex items-center space-x-10">
        <div className="hidden md:flex space-x-8 text-[13px] font-bold uppercase tracking-widest">
          <button 
            onClick={() => onViewChange('dashboard')} 
            className={`${currentView === 'dashboard' ? 'text-accent border-b-2 border-accent pb-1' : 'text-primary opacity-60 hover:opacity-100'} transition-all`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => onViewChange('history')} 
            className={`${currentView === 'history' ? 'text-accent border-b-2 border-accent pb-1' : 'text-primary opacity-60 hover:opacity-100'} transition-all`}
          >
            History
          </button>
          <button 
            onClick={() => onViewChange('reports')} 
            className={`${currentView === 'reports' ? 'text-accent border-b-2 border-accent pb-1' : 'text-primary opacity-60 hover:opacity-100'} transition-all`}
          >
            Reports
          </button>
          <button 
            onClick={() => onViewChange('settings')} 
            className={`${currentView === 'settings' ? 'text-accent border-b-2 border-accent pb-1' : 'text-primary opacity-60 hover:opacity-100'} transition-all`}
          >
            Settings
          </button>
        </div>
        
        <div className="flex items-center space-x-6">
           <button onClick={onToggleTheme} className="w-10 h-10 rounded-full border border-theme flex items-center justify-center text-primary hover:bg-accent hover:text-black transition-all">
              <i className={theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon'}></i>
           </button>
           <button 
            onClick={() => onViewChange('support')}
            className={`hidden sm:block px-6 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-tighter shadow-lg transition-all ${currentView === 'support' ? 'bg-primary text-background' : 'bg-accent text-black hover:brightness-110 active:scale-95'}`}
           >
              Help & Support
           </button>
        </div>
      </div>
    </nav>
  );
};

export default Header;