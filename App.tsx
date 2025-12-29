import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, TransactionType, DashboardStats, FinancialInsight, Prediction, Currency } from './types';
import { parseExpensePrompt, generateWealthStrategy, generateFutureSight } from './services/geminiService';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import InputSection from './components/InputSection';
import InsightsSection from './components/InsightsSection';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

type View = 'dashboard' | 'history' | 'reports' | 'settings' | 'support';

const CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
];

const COLORS = ['#FFEA00', '#00E5FF', '#FF2D55', '#34C759', '#5856D6', '#FF9500', '#AF52DE', '#5AC8FA'];

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('spendwise_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });
  const [view, setView] = useState<View>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('spendwise_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [budget, setBudget] = useState<number>(() => {
    const saved = localStorage.getItem('spendwise_budget');
    return saved ? parseFloat(saved) : 2500;
  });
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('spendwise_currency');
    return saved ? JSON.parse(saved) : CURRENCIES[0];
  });
  const [categoryColors, setCategoryColors] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('spendwise_category_colors');
    return saved ? JSON.parse(saved) : {
      'Food': '#FFEA00',
      'Transport': '#34d399',
      'Rent': '#60a5fa',
      'Health': '#f87171',
      'Bike': '#fbbf24',
      'Salary': '#2dd4bf',
      'Entertainment': '#a78bfa'
    };
  });
  const [insights, setInsights] = useState<FinancialInsight[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('spendwise_transactions', JSON.stringify(transactions));
    if (transactions.length > 3) {
      generateFutureSight(transactions).then(setPredictions);
    }
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('spendwise_budget', budget.toString());
  }, [budget]);

  useEffect(() => {
    localStorage.setItem('spendwise_currency', JSON.stringify(currency));
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('spendwise_category_colors', JSON.stringify(categoryColors));
  }, [categoryColors]);

  useEffect(() => {
    localStorage.setItem('spendwise_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const stats = useMemo<DashboardStats>(() => {
    const income = transactions.filter(t => t.type === TransactionType.INCOME).reduce((acc, curr) => acc + curr.amount, 0);
    const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE).reduce((acc, curr) => acc + curr.amount, 0);
    
    const categories: Record<string, number> = {};
    transactions.filter(t => t.type === TransactionType.EXPENSE).forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });

    const dailyMap: Record<string, number> = {};
    transactions.forEach(t => {
      const val = t.type === TransactionType.EXPENSE ? -t.amount : t.amount;
      dailyMap[t.date] = (dailyMap[t.date] || 0) + val;
    });

    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      categoryBreakdown: Object.entries(categories).map(([name, value]) => ({ name, value })),
      dailySpending: Object.entries(dailyMap).sort().map(([date, amount]) => ({ date, amount }))
    };
  }, [transactions]);

  const handleAddTransactions = async (input: string) => {
    setIsProcessing(true);
    try {
      const newItems = await parseExpensePrompt(input);
      const withIds = newItems.map(item => ({
        ...item,
        id: Math.random().toString(36).substr(2, 9),
      })) as Transaction[];
      setTransactions(prev => [...withIds, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRefreshInsights = async () => {
    setIsInsightLoading(true);
    const res = await generateWealthStrategy(transactions);
    setInsights(res);
    setIsInsightLoading(false);
  };

  const renderContent = () => {
    switch(view) {
      case 'dashboard':
        return (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-end space-x-4">
              <h1 className="text-5xl font-black tracking-tighter text-primary">Expense <span className="text-accent">calculator</span></h1>
              <span className="text-[10px] font-black uppercase tracking-hud mb-2 opacity-40">Dashboard v4.0</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-stretch">
              <Dashboard 
                stats={stats} 
                budget={budget} 
                onBudgetChange={setBudget} 
                theme={theme} 
                predictions={predictions} 
                currency={currency}
              />
              <InputSection onAdd={handleAddTransactions} isProcessing={isProcessing} />
              <TransactionList 
                transactions={transactions} 
                onDelete={id => setTransactions(t => t.filter(x => x.id !== id))} 
                categoryColors={categoryColors}
                onUpdateCategoryColor={(cat, col) => setCategoryColors(prev => ({...prev, [cat]: col}))}
                currency={currency}
              />
            </div>
            <div className="max-w-2xl">
              <InsightsSection 
                  insights={insights} 
                  onRefresh={handleRefreshInsights} 
                  isLoading={isInsightLoading} 
                  hasTransactions={transactions.length > 0}
                />
            </div>
          </div>
        );
      case 'history':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <h1 className="text-4xl font-black tracking-tight text-primary uppercase font-hud">Transaction History</h1>
            <div className="glass-card p-10">
              <TransactionList 
                transactions={transactions} 
                onDelete={id => setTransactions(t => t.filter(x => x.id !== id))} 
                categoryColors={categoryColors}
                onUpdateCategoryColor={(cat, col) => setCategoryColors(prev => ({...prev, [cat]: col}))}
                isFullView 
                currency={currency}
              />
            </div>
          </div>
        );
      case 'reports':
        return (
          <div className="space-y-12 animate-in fade-in duration-500 max-w-5xl mx-auto">
             <div className="flex items-end space-x-4">
              <h1 className="text-4xl font-black tracking-tight text-primary uppercase font-hud">Wealth Report</h1>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] mb-2 opacity-40">Financial Forensics</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card p-8 border-l-4 border-accent">
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/40 mb-2">Savings Rate</p>
                <p className="text-3xl font-hud font-bold text-primary">
                  {stats.totalIncome > 0 ? Math.round(((stats.totalIncome - stats.totalExpenses) / stats.totalIncome) * 100) : 0}%
                </p>
              </div>
              <div className="glass-card p-8 border-l-4 border-accent">
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/40 mb-2">Total Outflow</p>
                <p className="text-3xl font-hud font-bold text-red-500">{currency.symbol}{stats.totalExpenses.toLocaleString()}</p>
              </div>
              <div className="glass-card p-8 border-l-4 border-accent">
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/40 mb-2">Net Worth Velocity</p>
                <p className="text-3xl font-hud font-bold text-accent">{currency.symbol}{(stats.totalIncome - stats.totalExpenses).toLocaleString()}</p>
              </div>
            </div>
            
            <div className="glass-card p-10">
              <h3 className="text-sm font-black text-primary uppercase tracking-hud mb-8">Expense Distribution</h3>
              <div className="h-96 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: theme === 'dark' ? '#111' : '#fff', 
                        borderRadius: '16px', 
                        border: 'none',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                        color: theme === 'dark' ? '#fff' : '#000'
                      }} 
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl mx-auto">
            <h1 className="text-4xl font-black tracking-tight text-primary uppercase font-hud">App Settings</h1>
            
            <div className="glass-card p-10 space-y-10">
              <div className="relative">
                <label className="block text-xs font-black text-primary uppercase tracking-[0.3em] mb-4 opacity-60">Base Currency</label>
                <button 
                  onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                  className="w-full flex items-center justify-between bg-element-bg border-2 border-theme-border rounded-2xl px-6 py-5 text-lg font-black text-primary transition-all hover:bg-element-bg/80"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-accent text-2xl font-hud">{currency.symbol}</span>
                    <span>{currency.code} - {currency.name}</span>
                  </div>
                  <i className={`fas fa-chevron-${isCurrencyDropdownOpen ? 'up' : 'down'} text-accent`}></i>
                </button>
                
                {isCurrencyDropdownOpen && (
                  <div className="absolute z-50 mt-2 w-full max-h-60 overflow-y-auto glass-card border-2 border-accent shadow-2xl p-2 animate-in zoom-in-95">
                    {CURRENCIES.map((curr) => (
                      <button
                        key={curr.code}
                        onClick={() => {
                          setCurrency(curr);
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-4 rounded-xl text-left hover:bg-accent hover:text-black transition-all ${currency.code === curr.code ? 'bg-accent/20 border border-accent/30' : ''}`}
                      >
                        <div>
                          <p className="text-sm font-black">{curr.name}</p>
                          <p className="text-[10px] font-bold opacity-60">{curr.code}</p>
                        </div>
                        <span className="text-xl font-hud font-bold">{curr.symbol}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-8 border-t border-theme-border">
                <label className="block text-xs font-black text-primary uppercase tracking-[0.3em] mb-6 opacity-60">Monthly Budget</label>
                <div className="flex items-center space-x-6">
                   <span className="text-3xl font-black text-accent">{currency.symbol}</span>
                   <input 
                    type="number" 
                    value={budget}
                    onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
                    className="flex-1 bg-element-bg border border-theme-border rounded-2xl px-6 py-4 text-xl font-black text-primary outline-none focus:border-accent"
                   />
                </div>
              </div>

              <div className="pt-8 border-t border-theme-border">
                 <button 
                  onClick={() => {
                    if(confirm("Confirm data wipe? This cannot be undone.")) {
                      setTransactions([]);
                      localStorage.removeItem('spendwise_transactions');
                      alert("Core memory cleared.");
                    }
                  }}
                  className="text-red-500 text-[10px] font-black uppercase tracking-widest hover:underline"
                 >
                   Reset All Transaction Data
                 </button>
              </div>
            </div>
          </div>
        );
      case 'support':
        return (
          <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl mx-auto">
            <h1 className="text-4xl font-black tracking-tight text-primary uppercase font-hud">Help & Support</h1>
            <div className="glass-card p-10 space-y-8">
               <div className="p-6 bg-element-bg rounded-3xl border border-theme-border">
                  <h3 className="text-sm font-black text-accent uppercase mb-3">How to add expenses?</h3>
                  <p className="text-xs text-primary/70 leading-relaxed font-bold">Simply type in natural language in the "Add Transaction" box on the dashboard. Examples: "Spent $50 on lunch", "Received $2000 salary", "Bike fuel for $10". Our AI will handle the rest.</p>
               </div>
               <div className="p-6 bg-element-bg rounded-3xl border border-theme-border">
                  <h3 className="text-sm font-black text-accent uppercase mb-3">Currency Changing</h3>
                  <p className="text-xs text-primary/70 leading-relaxed font-bold">Go to Settings > Base Currency and click the currency box to open the dropdown menu.</p>
               </div>
               <div className="p-6 bg-element-bg rounded-3xl border border-theme-border">
                  <h3 className="text-sm font-black text-accent uppercase mb-3">Neural Strategies</h3>
                  <p className="text-xs text-primary/70 leading-relaxed font-bold">Our AI analyzes your spending patterns to predict future expenses and suggests specific cuts when you near your budget threshold.</p>
               </div>
               <div className="pt-8 text-center border-t border-theme-border">
                  <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest mb-6">Need more assistance?</p>
                  <button className="btn-yellow px-10 py-4 rounded-full text-xs">Contact AI Tech Support</button>
               </div>
            </div>
          </div>
        );
      default:
        return <div className="text-primary text-center py-20 uppercase font-black tracking-widest">Sector Restricted</div>;
    }
  };

  return (
    <div className={`min-h-screen pb-20 transition-colors duration-500`}>
      <Header currentView={view} onViewChange={setView} theme={theme} onToggleTheme={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} />
      <main className="max-w-[1500px] mx-auto px-10 py-10">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;