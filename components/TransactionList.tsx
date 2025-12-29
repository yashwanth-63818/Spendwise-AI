import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, Currency } from '../types';

interface Props {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onUpdate?: (id: string, updates: Partial<Transaction>) => void;
  categoryColors: Record<string, string>;
  onUpdateCategoryColor: (category: string, color: string) => void;
  isFullView?: boolean;
  currency: Currency;
}

const ICON_MAP: Record<string, string> = {
  bike: 'fas fa-motorcycle',
  motorcycle: 'fas fa-motorcycle',
  cycling: 'fas fa-bicycle',
  fuel: 'fas fa-gas-pump',
  gas: 'fas fa-gas-pump',
  snack: 'fas fa-cookie-bite',
  food: 'fas fa-utensils',
  restaurant: 'fas fa-utensils',
  dining: 'fas fa-utensils',
  grocery: 'fas fa-shopping-basket',
  transport: 'fas fa-car',
  commute: 'fas fa-bus',
  travel: 'fas fa-plane',
  flight: 'fas fa-plane',
  salary: 'fas fa-money-bill-wave',
  income: 'fas fa-money-bill-trend-up',
  bonus: 'fas fa-hand-holding-dollar',
  rent: 'fas fa-home',
  housing: 'fas fa-home',
  health: 'fas fa-heartbeat',
  medical: 'fas fa-stethoscope',
  pharmacy: 'fas fa-pills',
  utility: 'fas fa-bolt',
  bills: 'fas fa-file-invoice-dollar',
  electricity: 'fas fa-lightbulb',
  water: 'fas fa-faucet',
  education: 'fas fa-graduation-cap',
  tuition: 'fas fa-book',
  fitness: 'fas fa-dumbbell',
  gym: 'fas fa-running',
  entertainment: 'fas fa-film',
  movie: 'fas fa-ticket-alt',
  game: 'fas fa-gamepad',
  shopping: 'fas fa-shopping-bag',
  clothes: 'fas fa-tshirt',
  tech: 'fas fa-laptop',
  subscription: 'fas fa-calendar-check',
  insurance: 'fas fa-shield-halved',
  gift: 'fas fa-gift',
  charity: 'fas fa-heart',
};

const PRESET_COLORS = ['#FFEA00', '#FFB700', '#FF7F00', '#FF4B4B', '#FF4BD8', '#A24BFF', '#4B63FF', '#4BD8FF', '#4BFFB7', '#8EFF4B'];

const getCategoryIcon = (category: string) => {
  const c = category.toLowerCase();
  const foundKey = Object.keys(ICON_MAP).find(key => c.includes(key));
  return foundKey ? ICON_MAP[foundKey] : 'fas fa-tag';
};

const TransactionList: React.FC<Props> = ({ transactions, onDelete, onUpdate, categoryColors, onUpdateCategoryColor, isFullView, currency }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [activeColorPicker, setActiveColorPicker] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const categories = useMemo(() => {
    const cats = new Set(transactions.map(t => t.category));
    return ['All', ...Array.from(cats)].sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchCat = categoryFilter === 'All' || t.category === categoryFilter;
      const matchType = typeFilter === 'All' || t.type === typeFilter;
      const matchStart = !startDate || t.date >= startDate;
      const matchEnd = !endDate || t.date <= endDate;
      return matchCat && matchType && matchStart && matchEnd;
    });
  }, [transactions, categoryFilter, typeFilter, startDate, endDate]);

  const displayedTransactions = isFullView ? filteredTransactions : filteredTransactions.slice(0, 4);

  const startEditing = (transaction: Transaction) => {
    setEditingId(transaction.id);
    setEditValue(transaction.amount.toString());
  };

  const handleSaveEdit = (id: string) => {
    const numValue = parseFloat(editValue);
    if (!isNaN(numValue) && onUpdate) {
      onUpdate(id, { amount: numValue });
    }
    setEditingId(null);
  };

  const getCatColor = (category: string) => categoryColors[category] || '#FFEA00';

  const resetFilters = () => {
    setCategoryFilter('All');
    setTypeFilter('All');
    setStartDate('');
    setEndDate('');
  };

  const format = (val: number) => `${currency.symbol}${val.toLocaleString()}`;

  return (
    <div className={`${isFullView ? '' : 'glass-card'} p-8 h-full overflow-hidden flex flex-col`}>
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-extrabold text-primary tracking-tighter">
          {isFullView ? 'All Transactions' : 'Recent Transactions'}
        </h3>
        <span className="text-[10px] font-black text-black bg-accent px-4 py-1.5 rounded-full uppercase tracking-widest shadow-md">Verified</span>
      </div>

      <div className="mb-8 p-6 bg-element-bg rounded-3xl border border-theme-border space-y-4">
        <div className="flex items-center space-x-2 mb-2">
          <i className="fas fa-filter text-accent text-xs"></i>
          <span className="text-[10px] font-black text-primary uppercase tracking-widest">Filters</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-primary tracking-widest ml-1 opacity-60">Category</label>
            <select 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-app-bg border border-theme-border rounded-xl px-3 py-2 text-xs font-bold text-primary outline-none focus:border-accent"
            >
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-primary tracking-widest ml-1 opacity-60">Type</label>
            <select 
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-app-bg border border-theme-border rounded-xl px-3 py-2 text-xs font-bold text-primary outline-none focus:border-accent"
            >
              <option value="All">All Types</option>
              <option value={TransactionType.INCOME}>Income</option>
              <option value={TransactionType.EXPENSE}>Expense</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-primary tracking-widest ml-1 opacity-60">Start Date</label>
            <input 
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-app-bg border border-theme-border rounded-xl px-3 py-2 text-xs font-bold text-primary outline-none focus:border-accent"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-primary tracking-widest ml-1 opacity-60">End Date</label>
            <input 
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-app-bg border border-theme-border rounded-xl px-3 py-2 text-xs font-bold text-primary outline-none focus:border-accent"
            />
          </div>
        </div>
        {(categoryFilter !== 'All' || typeFilter !== 'All' || startDate || endDate) && (
          <button 
            onClick={resetFilters}
            className="text-[9px] font-black text-accent uppercase tracking-widest hover:underline pt-2"
          >
            Clear Active Filters
          </button>
        )}
      </div>

      <div className="space-y-5 flex-1 overflow-y-auto pr-2">
        {displayedTransactions.length === 0 ? (
          <div className="text-center py-20">
            <i className="fas fa-search text-6xl mb-6 text-primary opacity-20"></i>
            <p className="font-black text-primary text-sm tracking-[0.2em] opacity-50 uppercase">No data located</p>
          </div>
        ) : (
          displayedTransactions.map((t) => (
            <div key={t.id} className="bg-element-bg p-6 rounded-2xl flex items-center group transition-all border border-theme-border shadow-sm relative">
              <div 
                className="w-14 h-14 flex items-center justify-center rounded-xl mr-5 transition-all cursor-pointer border-2 border-black/10 shadow-sm"
                style={{ backgroundColor: getCatColor(t.category) }}
                onClick={() => isFullView && setActiveColorPicker(activeColorPicker === t.id ? null : t.id)}
              >
                <i className={`${getCategoryIcon(t.category)} text-black text-xl`}></i>
              </div>

              {activeColorPicker === t.id && (
                <div className="absolute left-16 top-16 z-50 glass-card border-2 border-accent p-4 shadow-2xl animate-in zoom-in-95 duration-200">
                  <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-3">Map Color: {t.category}</p>
                  <div className="grid grid-cols-5 gap-2">
                    {PRESET_COLORS.map(color => (
                      <button 
                        key={color} 
                        className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-125 ${categoryColors[t.category] === color ? 'border-accent' : 'border-transparent'}`}
                        style={{ backgroundColor: color }}
                        onClick={() => {
                          onUpdateCategoryColor(t.category, color);
                          setActiveColorPicker(null);
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-hidden">
                <h4 className="font-extrabold text-primary text-sm uppercase tracking-tight truncate mb-1">
                  {t.description}
                </h4>
                <div className="flex items-center space-x-2">
                  <p className="text-[10px] font-black text-primary uppercase tracking-widest opacity-60">{t.category}</p>
                  <span className="w-1 h-1 bg-primary/20 rounded-full"></span>
                  <p className="text-[10px] font-black text-primary uppercase tracking-widest opacity-60">{t.date}</p>
                </div>
              </div>
              
              <div className="text-right flex items-center gap-5">
                 {editingId === t.id ? (
                   <div className="flex items-center gap-3">
                     <input 
                      autoFocus
                      type="number" 
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-24 bg-app-bg border-2 border-accent rounded-xl px-3 py-2 text-sm font-extrabold text-primary outline-none"
                     />
                     <button onClick={() => handleSaveEdit(t.id)} className="text-accent text-lg hover:scale-125 transition-transform">
                       <i className="fas fa-check-circle"></i>
                     </button>
                   </div>
                 ) : (
                   <>
                    <span className={`text-lg font-extrabold whitespace-nowrap ${t.type === TransactionType.INCOME ? 'text-accent' : 'text-primary'}`}>
                        {t.type === TransactionType.INCOME ? '+' : ''}{format(t.amount)}
                    </span>
                    {isFullView && (
                      <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                          onClick={() => startEditing(t)} 
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-accent text-black hover:brightness-110 transition-all shadow-sm"
                         >
                           <i className="fas fa-edit text-xs"></i>
                         </button>
                         <button 
                          onClick={() => onDelete(t.id)} 
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-600 text-white hover:brightness-110 transition-all shadow-sm"
                         >
                           <i className="fas fa-trash-alt text-xs"></i>
                         </button>
                      </div>
                    )}
                   </>
                 )}
              </div>
            </div>
          ))
        )}
      </div>

      {!isFullView && transactions.length > 4 && (
        <div className="mt-10 text-center border-t border-theme-border pt-6">
           <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] opacity-40">Showing {transactions.length - 4} more transactions</p>
        </div>
      )}
    </div>
  );
};

export default TransactionList;