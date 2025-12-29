import React, { useState, useMemo } from 'react';
import { DashboardStats, Prediction, Currency } from '../types';
import { LineChart, Line, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  stats: DashboardStats;
  budget: number;
  onBudgetChange: (val: number) => void;
  theme: 'light' | 'dark';
  predictions: Prediction[];
  currency: Currency;
}

const Dashboard: React.FC<Props> = ({ stats, budget, onBudgetChange, theme, predictions, currency }) => {
  const [isAlertDismissed, setIsAlertDismissed] = useState(false);
  const spendingRatio = stats.totalExpenses / budget;
  const threshold = 0.8; // 80% threshold

  const showThresholdAlert = spendingRatio >= threshold && !isAlertDismissed;

  const topPredictedExpense = useMemo(() => {
    if (!predictions || predictions.length === 0) return null;
    return [...predictions].sort((a, b) => b.expectedAmount - a.expectedAmount)[0];
  }, [predictions]);

  const tooltipContentStyle = {
    backgroundColor: theme === 'dark' ? 'rgba(28, 28, 28, 0.9)' : 'rgba(255, 255, 255, 0.9)',
    borderRadius: '16px',
    color: theme === 'dark' ? '#ffffff' : '#000000',
    backdropFilter: 'blur(8px)',
    border: '1px solid var(--border-color)',
    fontSize: '12px',
    fontWeight: '800',
    padding: '12px'
  };

  const format = (val: number) => `${currency.symbol}${val.toLocaleString()}`;

  return (
    <div className="glass-card p-10 h-full flex flex-col justify-between relative hud-scan">
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-10">
          <div>
            <h3 className="text-[11px] font-black text-primary uppercase tracking-hud mb-2 opacity-60">Financial Overview</h3>
            <p className="text-3xl font-extrabold text-primary tracking-tighter">Total Balance: <span className="text-accent">{format(stats.balance)}</span></p>
          </div>
          <div className="text-right">
             <div className="inline-block px-4 py-1.5 rounded-full bg-accent text-black text-[9px] font-black uppercase tracking-widest shadow-lg">
                Active Tracking
             </div>
          </div>
        </div>

        {showThresholdAlert && (
          <div className="mb-8 animate-in slide-in-from-top-4 fade-in duration-500">
            <div className="relative p-6 bg-red-500/10 border border-red-500/30 rounded-3xl overflow-hidden group">
              <div className="absolute top-0 right-0 p-3">
                <button 
                  onClick={() => setIsAlertDismissed(true)}
                  className="text-primary/40 hover:text-red-500 transition-colors"
                >
                  <i className="fas fa-times-circle"></i>
                </button>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 shrink-0">
                  <i className="fas fa-triangle-exclamation"></i>
                </div>
                <div>
                  <h4 className="text-xs font-black text-red-500 uppercase tracking-widest mb-1">Budget Threshold Reached</h4>
                  <p className="text-sm font-bold text-primary mb-3">You have utilized {Math.round(spendingRatio * 100)}% of your limit.</p>
                  
                  {topPredictedExpense && (
                    <div className="mt-2 p-3 bg-element-bg rounded-2xl border border-theme-border">
                      <div className="flex items-center space-x-2 mb-1">
                        <i className="fas fa-brain text-accent text-[10px]"></i>
                        <span className="text-[9px] font-black text-accent uppercase tracking-widest">Neural Strategy</span>
                      </div>
                      <p className="text-xs font-medium text-primary/80 italic">
                        "High probability of {format(topPredictedExpense.expectedAmount)} expense in '{topPredictedExpense.category}' soon. Consider deferring this to preserve liquidity."
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6 mb-12">
           <div className="bg-element-bg p-6 rounded-3xl border border-theme-border shadow-inner">
              <span className="text-[9px] font-black text-primary uppercase tracking-widest opacity-50 mb-2 block">Monthly Expense</span>
              <span className={`text-2xl font-hud font-bold ${spendingRatio >= 1 ? 'text-red-500' : 'text-primary'}`}>{format(stats.totalExpenses)}</span>
           </div>
           <div className="bg-element-bg p-6 rounded-3xl border border-theme-border shadow-inner">
              <span className="text-[9px] font-black text-primary uppercase tracking-widest opacity-50 mb-2 block">Total Savings</span>
              <span className="text-2xl font-hud font-bold text-accent">{format(Math.max(0, stats.totalIncome - stats.totalExpenses))}</span>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-primary uppercase tracking-widest opacity-50">Spending Trend</h4>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.dailySpending}>
                  <Line 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#FFEA00" 
                    strokeWidth={4} 
                    dot={false}
                  />
                  <Tooltip contentStyle={tooltipContentStyle} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-primary uppercase tracking-widest opacity-50">Future Predictions</h4>
            <div className="space-y-3">
              {predictions.length > 0 ? predictions.map((p, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-element-bg rounded-2xl border border-theme-border group hover:border-accent transition-all">
                  <div>
                    <p className="text-[10px] font-bold text-primary uppercase">{p.category}</p>
                    <p className="text-[8px] text-accent font-black tracking-widest uppercase">{p.reason.slice(0, 30)}...</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-hud font-bold text-primary">{format(p.expectedAmount)}</p>
                    <p className="text-[8px] text-primary/40 font-black">{Math.round(p.confidence * 100)}% Match</p>
                  </div>
                </div>
              )) : (
                <div className="h-full flex items-center justify-center p-8 border-2 border-dashed border-theme-border rounded-3xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-primary/30">Analyzing History...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 space-y-4">
         <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
            <span className="text-primary/60">Budget Utilization</span>
            <span className={spendingRatio > 0.9 ? 'text-red-500' : 'text-accent'}>{Math.round(spendingRatio * 100)}% Capacity</span>
         </div>
         <div className="h-3 bg-element-bg rounded-full overflow-hidden border border-theme-border p-0.5">
            <div 
              className={`h-full transition-all duration-1000 rounded-full ${spendingRatio > 1 ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-accent shadow-[0_0_15px_rgba(255,234,0,0.5)]'}`}
              style={{ width: `${Math.min(spendingRatio * 100, 100)}%` }}
            ></div>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;