import React, { useState } from 'react';

interface Props {
  onAdd: (input: string) => void;
  isProcessing: boolean;
}

const InputSection: React.FC<Props> = ({ onAdd, isProcessing }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    onAdd(input);
    setInput('');
  };

  return (
    <div className={`glass-card p-10 h-full flex flex-col transition-all duration-500 ${isProcessing ? 'neural-active' : ''}`}>
      <div className="flex items-center space-x-4 mb-10">
        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-black shadow-lg">
          <i className={`fas ${isProcessing ? 'fa-spinner fa-spin' : 'fa-plus'}`}></i>
        </div>
        <div>
          <h3 className="text-xs font-black text-primary tracking-[0.3em] uppercase opacity-60">Add Transaction</h3>
          <p className="text-lg font-bold text-primary">Enter details</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-8">
        <div className="flex-1 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your expense (e.g., 'Spent $50 on food today')..."
            className="w-full h-full p-8 bg-black/10 dark:bg-white/5 text-primary rounded-3xl border border-white/10 focus:border-accent outline-none transition-all resize-none font-hud font-bold text-lg placeholder:text-primary/20 shadow-inner"
            disabled={isProcessing}
          />
          {isProcessing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] rounded-3xl">
              <div className="text-center">
                 <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                 <p className="text-[10px] font-black text-accent uppercase tracking-widest">Processing...</p>
              </div>
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={isProcessing || !input.trim()}
          className="w-full btn-yellow py-6 rounded-3xl text-xl flex items-center justify-center group"
        >
          <span className="group-hover:mr-4 transition-all">{isProcessing ? 'ADDING...' : 'ADD EXPENSE'}</span>
          <i className={`fas fa-arrow-right opacity-0 group-hover:opacity-100 transition-all text-sm`}></i>
        </button>
      </form>
    </div>
  );
};

export default InputSection;