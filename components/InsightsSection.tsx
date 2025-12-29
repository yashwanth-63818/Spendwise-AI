import React from 'react';
import { FinancialInsight } from '../types';

interface Props {
  insights: FinancialInsight[];
  onRefresh: () => void;
  isLoading: boolean;
  hasTransactions: boolean;
}

const InsightsSection: React.FC<Props> = ({ insights, onRefresh, isLoading, hasTransactions }) => {
  return (
    <div className="glass-card p-8 relative overflow-hidden mt-12">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center space-x-3">
          <i className="fas fa-lightbulb text-accent text-xl"></i>
          <h3 className="text-sm font-black text-primary uppercase tracking-[0.2em]">AI Financial Insights</h3>
        </div>
        <button 
          onClick={onRefresh}
          disabled={isLoading || !hasTransactions}
          className="btn-yellow px-8 py-3 rounded-full text-[10px] disabled:opacity-40"
        >
          {isLoading ? <i className="fas fa-circle-notch fa-spin"></i> : 'Update Analysis'}
        </button>
      </div>

      <div className="space-y-6 relative z-10">
        {insights.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-theme-border rounded-2xl">
            <p className="text-primary text-[10px] font-black uppercase tracking-widest">Ready to generate insights</p>
          </div>
        ) : (
          insights.map((insight, idx) => (
            <div key={idx} className="border-l-4 border-accent bg-accent/5 p-6 rounded-r-2xl border border-theme-border transition-all hover:bg-accent/10">
              <div className="flex items-start justify-between mb-3">
                <span className="text-sm font-extrabold text-primary uppercase tracking-tighter">{insight.title}</span>
                <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                  insight.severity === 'high' ? 'bg-red-600 text-white' : 'bg-black text-accent'
                }`}>
                  {insight.severity} Priority
                </span>
              </div>
              <p className="text-xs text-primary leading-relaxed font-bold">
                {insight.advice}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-accent/5 rounded-full blur-3xl pointer-events-none"></div>
    </div>
  );
};

export default InsightsSection;