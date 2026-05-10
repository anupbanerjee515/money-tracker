import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, LineChart, Line, AreaChart, Area, CartesianGrid
} from 'recharts';
import {
  Home, History as HistoryIcon, Target, Settings, BarChart3,
  Plus, X, Trash2, ChevronLeft, ChevronRight, Download, Search,
  TrendingUp, TrendingDown, ArrowDown, ArrowUp, ArrowUpRight, ArrowDownRight,
  Utensils, ShoppingCart, ShoppingBag, Shirt, Car, Plane,
  CreditCard, Music, Smartphone, Scissors, Heart, Gift, MoreHorizontal,
  Wallet, Filter, SlidersHorizontal, Calendar, Sparkles, Check
} from 'lucide-react';

// ============================================================
// CATEGORIES
// ============================================================
const CATEGORIES = [
  { id: 'rent',         name: 'Rent',           icon: Home,           tone: 'sky',     hex: '#0284C7' },
  { id: 'emi',          name: 'EMI / Loan',     icon: CreditCard,     tone: 'rose',    hex: '#E11D48' },
  { id: 'groceries',    name: 'Groceries',      icon: ShoppingCart,   tone: 'lime',    hex: '#65A30D' },
  { id: 'food',         name: 'Food & Dining',  icon: Utensils,       tone: 'amber',   hex: '#D97706' },
  { id: 'commute',      name: 'Commute',        icon: Car,            tone: 'stone',   hex: '#78716C' },
  { id: 'travel',       name: 'Travel & Trips', icon: Plane,          tone: 'cyan',    hex: '#0891B2' },
  { id: 'clothes',      name: 'Clothes',        icon: Shirt,          tone: 'pink',    hex: '#DB2777' },
  { id: 'shopping',     name: 'Shopping',       icon: ShoppingBag,    tone: 'violet',  hex: '#7C3AED' },
  { id: 'outing',       name: 'Outing',         icon: Music,          tone: 'fuchsia', hex: '#C026D3' },
  { id: 'subscription', name: 'Subscriptions',  icon: Smartphone,     tone: 'indigo',  hex: '#4F46E5' },
  { id: 'personal',     name: 'Personal Care',  icon: Scissors,       tone: 'teal',    hex: '#0D9488' },
  { id: 'health',       name: 'Health',         icon: Heart,          tone: 'red',     hex: '#DC2626' },
  { id: 'gifts',        name: 'Gifts & Family', icon: Gift,           tone: 'orange',  hex: '#EA580C' },
  { id: 'investment',   name: 'Savings/Invest', icon: TrendingUp,     tone: 'emerald', hex: '#059669' },
  { id: 'prepay',       name: 'Loan Prepay',    icon: ArrowDown,      tone: 'green',   hex: '#16A34A' },
  { id: 'other',        name: 'Other',          icon: MoreHorizontal, tone: 'stone',   hex: '#57534E' },
];

const TONE_BG = {
  sky: 'bg-sky-100', rose: 'bg-rose-100', lime: 'bg-lime-100', amber: 'bg-amber-100',
  stone: 'bg-stone-200', cyan: 'bg-cyan-100', pink: 'bg-pink-100', violet: 'bg-violet-100',
  fuchsia: 'bg-fuchsia-100', indigo: 'bg-indigo-100', teal: 'bg-teal-100', red: 'bg-red-100',
  orange: 'bg-orange-100', emerald: 'bg-emerald-100', green: 'bg-green-100',
};
const TONE_TEXT = {
  sky: 'text-sky-700', rose: 'text-rose-700', lime: 'text-lime-700', amber: 'text-amber-700',
  stone: 'text-stone-700', cyan: 'text-cyan-700', pink: 'text-pink-700', violet: 'text-violet-700',
  fuchsia: 'text-fuchsia-700', indigo: 'text-indigo-700', teal: 'text-teal-700', red: 'text-red-700',
  orange: 'text-orange-700', emerald: 'text-emerald-700', green: 'text-green-700',
};

const QUICK_ADDS = [
  { catId: 'rent',         amount: 16000, note: 'Monthly rent' },
  { catId: 'emi',          amount: 17155, note: 'Education loan EMI' },
  { catId: 'groceries',    amount: 3000,  note: 'Ration' },
  { catId: 'groceries',    amount: 3000,  note: 'Fruits & veg' },
  { catId: 'groceries',    amount: 3000,  note: 'Dairy' },
  { catId: 'subscription', amount: 700,   note: 'OTT + mobile' },
];

const STORAGE_KEY = 'expense-tracker-v3';

// ============================================================
// HELPERS
// ============================================================
const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const fmtCompact = (n) => {
  const abs = Math.abs(n);
  if (abs >= 10000000) return '₹' + (n / 10000000).toFixed(1) + 'Cr';
  if (abs >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (abs >= 1000) return '₹' + (n / 1000).toFixed(1) + 'K';
  return '₹' + Math.round(n);
};
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const monthOf = (s) => s.slice(0, 7);
const monthLabel = (yyyymm) => {
  const [y, m] = yyyymm.split('-');
  return new Date(parseInt(y), parseInt(m) - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};
const monthShort = (yyyymm) => {
  const [y, m] = yyyymm.split('-');
  return new Date(parseInt(y), parseInt(m) - 1).toLocaleDateString('en-IN', { month: 'short' });
};
const cat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
const daysInMonth = (yyyymm) => {
  const [y, m] = yyyymm.split('-').map(Number);
  return new Date(y, m, 0).getDate();
};
const prevMonth = (yyyymm) => {
  const [y, m] = yyyymm.split('-').map(Number);
  const d = new Date(y, m - 2);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function ExpenseTracker() {
  const [tab, setTab] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState({ emergencyFund: 200000, loanPrepayment: 300000 });
  const [showAdd, setShowAdd] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(todayStr().slice(0, 7));
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setTransactions(data.transactions || []);
        if (data.goals) setGoals(data.goals);
      }
    } catch (e) { /* no data yet */ }
    setLoading(false);
  }

  function persist(nextTxns, nextGoals) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        transactions: nextTxns ?? transactions,
        goals: nextGoals ?? goals,
      }));
    } catch (e) { console.error('Save failed', e); }
  }

  function addTransaction(t) {
    const newT = { ...t, id: Date.now() + '-' + Math.random().toString(36).slice(2, 8) };
    const next = [...transactions, newT];
    setTransactions(next);
    persist(next, null);
  }
  function deleteTransaction(id) {
    const next = transactions.filter(t => t.id !== id);
    setTransactions(next);
    persist(next, null);
  }
  function updateGoals(newGoals) {
    setGoals(newGoals);
    persist(null, newGoals);
  }

  const monthTxns = useMemo(
    () => transactions.filter(t => monthOf(t.date) === currentMonth),
    [transactions, currentMonth]
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5EE' }}>
        <div className="flex flex-col items-center gap-3">
          <Wallet size={28} className="text-stone-400 animate-pulse" />
          <span className="text-xs text-stone-500 tracking-wider uppercase">Loading</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#F8F5EE', fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght@9..144,0,400;9..144,0,500;9..144,0,600;9..144,1,500&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; }
        .font-mono { font-family: 'Geist Mono', ui-monospace, monospace; }
        .scroll-area::-webkit-scrollbar { display: none; }
        .scroll-area { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { transform: scale(0.96); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .anim-slide { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .anim-fade { animation: fadeIn 0.3s ease-out; }
        .anim-scale { animation: scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
        .stagger-1 { animation-delay: 0.05s; opacity: 0; animation-fill-mode: forwards; }
        .stagger-2 { animation-delay: 0.1s; opacity: 0; animation-fill-mode: forwards; }
        .stagger-3 { animation-delay: 0.15s; opacity: 0; animation-fill-mode: forwards; }
        .stagger-4 { animation-delay: 0.2s; opacity: 0; animation-fill-mode: forwards; }
        .recharts-tooltip-wrapper { outline: none !important; }
        .recharts-default-tooltip { background: #1A1614 !important; border: none !important; border-radius: 12px !important; padding: 8px 12px !important; }
        .recharts-tooltip-label { color: #A8A29E !important; font-size: 11px !important; margin-bottom: 4px !important; }
        .recharts-tooltip-item { color: #FAFAF9 !important; font-size: 13px !important; padding: 0 !important; }
        .recharts-tooltip-item-name { color: #A8A29E !important; }
      `}} />

      <div className="max-w-md mx-auto pb-28 relative">
        {/* Header */}
        <header className="sticky top-0 z-10 px-5 pt-5 pb-3" style={{ backgroundColor: '#F8F5EE' }}>
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl text-stone-900" style={{ fontWeight: 500 }}>
              Money <span className="italic" style={{ color: '#0F766E' }}>tracker</span>
            </h1>
            {(tab === 'dashboard' || tab === 'transactions') && (
              <span className="text-xs text-stone-500 font-mono">{monthLabel(currentMonth)}</span>
            )}
          </div>
          {(tab === 'dashboard' || tab === 'transactions' || tab === 'analytics') && (
            <MonthNav month={currentMonth} onChange={setCurrentMonth} hideLabel />
          )}
        </header>

        <main className="px-5 pt-2 anim-fade" key={tab}>
          {tab === 'dashboard' && <Dashboard transactions={transactions} monthTxns={monthTxns} currentMonth={currentMonth} goals={goals} />}
          {tab === 'transactions' && <TransactionsView txns={monthTxns} onDelete={deleteTransaction} />}
          {tab === 'analytics' && <AnalyticsView transactions={transactions} currentMonth={currentMonth} />}
          {tab === 'goals' && <GoalsView goals={goals} transactions={transactions} onUpdate={updateGoals} />}
          {tab === 'settings' && <SettingsView transactions={transactions} />}
        </main>
      </div>

      {/* FAB */}
      <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
        <div className="max-w-md mx-auto px-5 pb-24 flex justify-end">
          <button
            onClick={() => setShowAdd(true)}
            className="pointer-events-auto w-14 h-14 rounded-full text-white flex items-center justify-center active:scale-95 transition-transform"
            style={{ backgroundColor: '#0F766E', boxShadow: '0 8px 20px -4px rgba(15, 118, 110, 0.4), 0 4px 8px -2px rgba(15, 118, 110, 0.2)' }}
            aria-label="Add transaction"
          >
            <Plus size={26} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-stone-200" style={{ backgroundColor: 'rgba(248, 245, 238, 0.92)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-md mx-auto grid grid-cols-5">
          <TabButton icon={Home} label="Home" active={tab === 'dashboard'} onClick={() => setTab('dashboard')} />
          <TabButton icon={HistoryIcon} label="History" active={tab === 'transactions'} onClick={() => setTab('transactions')} />
          <TabButton icon={BarChart3} label="Charts" active={tab === 'analytics'} onClick={() => setTab('analytics')} />
          <TabButton icon={Target} label="Goals" active={tab === 'goals'} onClick={() => setTab('goals')} />
          <TabButton icon={Settings} label="More" active={tab === 'settings'} onClick={() => setTab('settings')} />
        </div>
      </nav>

      {showAdd && (
        <AddModal
          onClose={() => setShowAdd(false)}
          onAdd={(t) => { addTransaction(t); setShowAdd(false); }}
        />
      )}
    </div>
  );
}

// ============================================================
// SHARED COMPONENTS
// ============================================================
function MonthNav({ month, onChange, hideLabel }) {
  function shift(delta) {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m - 1 + delta);
    onChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return (
    <div className="flex items-center justify-between mt-3">
      <button onClick={() => shift(-1)} className="px-3 py-1.5 -ml-3 text-stone-500 hover:text-stone-900 active:scale-95 transition-transform flex items-center gap-1 text-xs">
        <ChevronLeft size={14} /> Prev
      </button>
      <button onClick={() => onChange(todayStr().slice(0, 7))} className="text-xs px-3 py-1 bg-stone-100 hover:bg-stone-200 rounded-full text-stone-600 transition-colors">
        Today
      </button>
      <button onClick={() => shift(1)} className="px-3 py-1.5 -mr-3 text-stone-500 hover:text-stone-900 active:scale-95 transition-transform flex items-center gap-1 text-xs">
        Next <ChevronRight size={14} />
      </button>
    </div>
  );
}

function TabButton({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-0.5 py-3 transition-all active:scale-95"
      style={{ color: active ? '#0F766E' : '#A8A29E' }}
    >
      <Icon size={20} strokeWidth={active ? 2.2 : 1.7} />
      <span className="text-xs" style={{ fontSize: '10px', fontWeight: active ? 500 : 400 }}>{label}</span>
    </button>
  );
}

// ============================================================
// DASHBOARD
// ============================================================
function Dashboard({ transactions, monthTxns, currentMonth, goals }) {
  const stats = useMemo(() => {
    const income = monthTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const allExp = monthTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const saved = monthTxns.filter(t => t.type === 'expense' && (t.category === 'investment' || t.category === 'prepay')).reduce((s, t) => s + t.amount, 0);
    return { income, expense: allExp - saved, saved, surplus: income - allExp };
  }, [monthTxns]);

  // Compare to previous month
  const prevMonthStats = useMemo(() => {
    const pm = prevMonth(currentMonth);
    const pmTxns = transactions.filter(t => monthOf(t.date) === pm);
    const allExp = pmTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const saved = pmTxns.filter(t => t.type === 'expense' && (t.category === 'investment' || t.category === 'prepay')).reduce((s, t) => s + t.amount, 0);
    return { expense: allExp - saved };
  }, [transactions, currentMonth]);

  const expenseTrend = prevMonthStats.expense > 0
    ? ((stats.expense - prevMonthStats.expense) / prevMonthStats.expense) * 100
    : null;

  const breakdown = useMemo(() => {
    const map = {};
    monthTxns.filter(t => t.type === 'expense' && t.category !== 'investment' && t.category !== 'prepay').forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    const total = Object.values(map).reduce((a, b) => a + b, 0);
    return Object.entries(map).map(([id, amt]) => ({ id, amt, pct: total > 0 ? (amt / total) * 100 : 0 }))
      .sort((a, b) => b.amt - a.amt);
  }, [monthTxns]);

  // Insights
  const insights = useMemo(() => {
    const expTxns = monthTxns.filter(t => t.type === 'expense' && t.category !== 'investment' && t.category !== 'prepay');
    const result = [];
    if (expTxns.length === 0) return result;

    // Daily average + projection
    const today = new Date();
    const [cy, cm] = currentMonth.split('-').map(Number);
    const isCurrent = today.getFullYear() === cy && (today.getMonth() + 1) === cm;
    const daysElapsed = isCurrent ? today.getDate() : daysInMonth(currentMonth);
    const dailyAvg = stats.expense / daysElapsed;
    const dim = daysInMonth(currentMonth);
    if (isCurrent && dailyAvg > 0) {
      const projected = Math.round(dailyAvg * dim);
      result.push({ icon: TrendingUp, label: 'Projected month-end spend', value: fmt(projected), tone: 'amber' });
    }
    result.push({ icon: Calendar, label: 'Daily average', value: fmt(dailyAvg), tone: 'stone' });

    // Top category
    if (breakdown.length > 0) {
      const top = breakdown[0];
      const c = cat(top.id);
      result.push({ icon: c.icon, label: 'Top category', value: `${c.name} · ${top.pct.toFixed(0)}%`, tone: c.tone });
    }

    // Biggest single transaction
    if (expTxns.length > 0) {
      const biggest = expTxns.reduce((a, b) => a.amount > b.amount ? a : b);
      result.push({ icon: ArrowUpRight, label: 'Biggest expense', value: fmt(biggest.amount), tone: 'rose' });
    }

    return result;
  }, [monthTxns, stats, currentMonth, breakdown]);

  const surplusPositive = stats.surplus >= 0;
  const totalSavings = transactions.filter(t => t.category === 'investment').reduce((s, t) => s + t.amount, 0);
  const totalPrepay = transactions.filter(t => t.category === 'prepay').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-4">
      {/* Hero */}
      <div className="rounded-3xl p-6 text-white relative overflow-hidden anim-slide stagger-1" style={{ backgroundColor: '#1A1614' }}>
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10" style={{ backgroundColor: surplusPositive ? '#5EEAD4' : '#FCA5A5' }} />
        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-stone-400" style={{ fontWeight: 500 }}>
              Net surplus
            </p>
            {expenseTrend !== null && (
              <div className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: expenseTrend > 0 ? '#FCA5A5' : '#86EFAC' }}>
                {expenseTrend > 0 ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
                {Math.abs(expenseTrend).toFixed(0)}% spend vs last month
              </div>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-display text-4xl" style={{ fontWeight: 500, color: surplusPositive ? '#5EEAD4' : '#FCA5A5' }}>
              {surplusPositive ? '' : '−'}{fmt(Math.abs(stats.surplus))}
            </span>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            {surplusPositive ? 'You have leftover cash this month' : 'You overspent this month'}
          </p>

          <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-stone-700">
            <div>
              <p className="text-xs text-stone-400">Income</p>
              <p className="font-mono text-base mt-0.5" style={{ fontWeight: 500, color: '#86EFAC' }}>{fmtCompact(stats.income)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-400">Spent</p>
              <p className="font-mono text-base mt-0.5" style={{ fontWeight: 500, color: '#FDA4AF' }}>{fmtCompact(stats.expense)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-400">Saved</p>
              <p className="font-mono text-base mt-0.5" style={{ fontWeight: 500, color: '#5EEAD4' }}>{fmtCompact(stats.saved)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="anim-slide stagger-2">
          <div className="flex items-center gap-2 mb-3 px-1">
            <Sparkles size={14} className="text-stone-500" />
            <span className="text-xs uppercase tracking-wider text-stone-500" style={{ fontWeight: 500 }}>Insights</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {insights.slice(0, 4).map((ins, i) => {
              const Icon = ins.icon;
              return (
                <div key={i} className="bg-white rounded-2xl p-4 border border-stone-200">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center mb-2 ${TONE_BG[ins.tone]}`}>
                    <Icon size={13} className={TONE_TEXT[ins.tone]} />
                  </div>
                  <p className="text-xs text-stone-500" style={{ fontSize: '11px' }}>{ins.label}</p>
                  <p className="text-sm text-stone-900 mt-0.5 truncate" style={{ fontWeight: 500 }}>{ins.value}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Donut chart */}
      {breakdown.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-stone-200 anim-slide stagger-3">
          <h2 className="text-sm text-stone-900 mb-4" style={{ fontWeight: 500 }}>Spend by category</h2>
          <div className="flex items-center gap-4">
            <div className="relative" style={{ width: 140, height: 140 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown.slice(0, 6)}
                    dataKey="amt"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={64}
                    paddingAngle={2}
                    cornerRadius={3}
                  >
                    {breakdown.slice(0, 6).map((entry, i) => (
                      <Cell key={i} fill={cat(entry.id).hex} stroke="none" />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-xs text-stone-500" style={{ fontSize: '10px' }}>Total</p>
                <p className="font-display text-base text-stone-900" style={{ fontWeight: 500 }}>{fmtCompact(stats.expense)}</p>
              </div>
            </div>
            <div className="flex-1 space-y-1.5">
              {breakdown.slice(0, 5).map((b) => {
                const c = cat(b.id);
                return (
                  <div key={b.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: c.hex }} />
                      <span className="text-stone-700 truncate">{c.name}</span>
                    </div>
                    <span className="font-mono text-stone-900 ml-2" style={{ fontWeight: 500 }}>{b.pct.toFixed(0)}%</span>
                  </div>
                );
              })}
              {breakdown.length > 5 && (
                <p className="text-xs text-stone-400">+{breakdown.length - 5} more</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Goals */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200 anim-slide stagger-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm text-stone-900" style={{ fontWeight: 500 }}>Goal progress</h2>
          <Target size={14} className="text-stone-400" />
        </div>
        <GoalBar label="Emergency Fund" current={totalSavings} target={goals.emergencyFund} accent="#0F766E" />
        <div className="mt-4">
          <GoalBar label="Loan prepay (by Aug 2027)" current={totalPrepay} target={goals.loanPrepayment} accent="#15803D" />
        </div>
      </div>

      {breakdown.length === 0 && (
        <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 anim-slide stagger-3">
          <Wallet size={28} className="mx-auto text-stone-300 mb-3" />
          <p className="text-sm text-stone-600" style={{ fontWeight: 500 }}>Start tracking</p>
          <p className="text-xs text-stone-400 mt-1">Tap + to log your first transaction</p>
        </div>
      )}
    </div>
  );
}

function GoalBar({ label, current, target, accent }) {
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-sm text-stone-700">{label}</span>
        <span className="text-xs font-mono text-stone-500">{fmtCompact(current)} / {fmtCompact(target)}</span>
      </div>
      <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: accent }} />
      </div>
      <p className="text-xs text-stone-400 mt-1">{pct.toFixed(0)}% complete</p>
    </div>
  );
}

// ============================================================
// TRANSACTIONS WITH FILTERS
// ============================================================
function TransactionsView({ txns, onDelete }) {
  const [filterType, setFilterType] = useState('all'); // all / income / expense / savings
  const [selectedCats, setSelectedCats] = useState([]);
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('date'); // date / amount

  const filtered = useMemo(() => {
    let f = [...txns];
    if (filterType === 'income') f = f.filter(t => t.type === 'income');
    if (filterType === 'expense') f = f.filter(t => t.type === 'expense' && t.category !== 'investment' && t.category !== 'prepay');
    if (filterType === 'savings') f = f.filter(t => t.category === 'investment' || t.category === 'prepay');
    if (selectedCats.length > 0) f = f.filter(t => selectedCats.includes(t.category));
    if (search.trim()) {
      const s = search.toLowerCase();
      f = f.filter(t => (t.note || '').toLowerCase().includes(s) || cat(t.category).name.toLowerCase().includes(s));
    }
    if (sortBy === 'amount') {
      f.sort((a, b) => b.amount - a.amount);
    } else {
      f.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    }
    return f;
  }, [txns, filterType, selectedCats, search, sortBy]);

  const totals = useMemo(() => {
    const exp = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const inc = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    return { exp, inc, count: filtered.length };
  }, [filtered]);

  const grouped = useMemo(() => {
    if (sortBy !== 'date') return null;
    const groups = {};
    filtered.forEach(t => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });
    return groups;
  }, [filtered, sortBy]);

  const hasFilters = filterType !== 'all' || selectedCats.length > 0 || search.trim();

  return (
    <div className="space-y-3 anim-fade">
      {/* Search + filter button */}
      <div className="flex gap-2 items-center">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes or categories"
            className="w-full pl-10 pr-3 py-2.5 bg-white border border-stone-200 rounded-2xl text-sm focus:outline-none focus:border-stone-400"
          />
        </div>
        <button
          onClick={() => setShowFilters(true)}
          className="relative p-2.5 bg-white border border-stone-200 rounded-2xl active:scale-95 transition-transform"
        >
          <SlidersHorizontal size={16} className="text-stone-700" />
          {hasFilters && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full" style={{ backgroundColor: '#0F766E' }} />
          )}
        </button>
      </div>

      {/* Type filter chips */}
      <div className="flex gap-2 overflow-x-auto scroll-area pb-1">
        {[
          { id: 'all', label: 'All', count: txns.length },
          { id: 'expense', label: 'Spent', count: txns.filter(t => t.type === 'expense' && t.category !== 'investment' && t.category !== 'prepay').length },
          { id: 'income', label: 'Income', count: txns.filter(t => t.type === 'income').length },
          { id: 'savings', label: 'Savings/Prepay', count: txns.filter(t => t.category === 'investment' || t.category === 'prepay').length },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilterType(f.id)}
            className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs transition-all border"
            style={{
              fontWeight: 500,
              backgroundColor: filterType === f.id ? '#1A1614' : 'white',
              color: filterType === f.id ? 'white' : '#57534E',
              borderColor: filterType === f.id ? '#1A1614' : '#E7E5E4'
            }}
          >
            {f.label} <span className="opacity-60 ml-1">{f.count}</span>
          </button>
        ))}
      </div>

      {/* Active filter chips */}
      {(selectedCats.length > 0 || search.trim()) && (
        <div className="flex flex-wrap gap-2 items-center">
          {selectedCats.map(catId => {
            const c = cat(catId);
            return (
              <button
                key={catId}
                onClick={() => setSelectedCats(prev => prev.filter(x => x !== catId))}
                className="flex items-center gap-1 px-2.5 py-1 bg-stone-100 rounded-full text-xs"
              >
                {c.name} <X size={12} />
              </button>
            );
          })}
          {(selectedCats.length > 0 || search.trim()) && (
            <button onClick={() => { setSelectedCats([]); setSearch(''); }} className="text-xs text-stone-500 underline">
              Clear
            </button>
          )}
        </div>
      )}

      {/* Sort + summary */}
      <div className="flex items-center justify-between text-xs px-1">
        <button
          onClick={() => setSortBy(sortBy === 'date' ? 'amount' : 'date')}
          className="text-stone-500 hover:text-stone-900 flex items-center gap-1"
        >
          Sort: <span style={{ fontWeight: 500 }}>{sortBy === 'date' ? 'Date' : 'Amount'}</span>
        </button>
        <span className="text-stone-500">
          {totals.count} {totals.count === 1 ? 'item' : 'items'}
          {totals.exp > 0 && <span> · spent <span className="font-mono text-stone-700" style={{ fontWeight: 500 }}>{fmtCompact(totals.exp)}</span></span>}
        </span>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
          <Wallet size={28} className="mx-auto text-stone-300 mb-3" />
          <p className="text-sm text-stone-600" style={{ fontWeight: 500 }}>
            {hasFilters ? 'No matches' : 'No transactions yet'}
          </p>
          <p className="text-xs text-stone-400 mt-1">
            {hasFilters ? 'Try changing your filters' : 'Tap + to add one'}
          </p>
        </div>
      ) : sortBy === 'date' && grouped ? (
        <div className="space-y-3">
          {Object.entries(grouped).map(([date, list]) => {
            const dayTotal = list.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
            return (
              <div key={date} className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                <div className="px-4 py-2.5 flex justify-between items-center border-b border-stone-100 bg-stone-50">
                  <span className="text-xs text-stone-600" style={{ fontWeight: 500 }}>
                    {new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                  {dayTotal > 0 && (
                    <span className="text-xs text-stone-500 font-mono">{fmtCompact(dayTotal)}</span>
                  )}
                </div>
                <div>
                  {list.map(t => (
                    <TransactionItem key={t.id} txn={t} onDelete={onDelete} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          {filtered.map(t => <TransactionItem key={t.id} txn={t} onDelete={onDelete} showDate />)}
        </div>
      )}

      {showFilters && (
        <FilterModal
          selectedCats={selectedCats}
          onSelectedCatsChange={setSelectedCats}
          onClose={() => setShowFilters(false)}
        />
      )}
    </div>
  );
}

function TransactionItem({ txn, onDelete, showDate }) {
  const [confirming, setConfirming] = useState(false);
  const isIncome = txn.type === 'income';
  const c = cat(txn.category);
  const Icon = c.icon;

  return (
    <div className="px-4 py-3 flex items-center gap-3 border-t border-stone-100 first:border-t-0">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isIncome ? 'bg-emerald-100' : TONE_BG[c.tone]}`}>
        <Icon size={17} className={isIncome ? 'text-emerald-700' : TONE_TEXT[c.tone]} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-stone-900 truncate" style={{ fontWeight: 500 }}>
          {isIncome ? 'Income' : c.name}
        </p>
        <p className="text-xs text-stone-500 truncate">
          {showDate && new Date(txn.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          {showDate && txn.note ? ' · ' : ''}
          {txn.note}
        </p>
      </div>
      {confirming ? (
        <div className="flex gap-1.5">
          <button onClick={() => onDelete(txn.id)} className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-md text-xs" style={{ fontWeight: 500 }}>Delete</button>
          <button onClick={() => setConfirming(false)} className="px-2.5 py-1 text-stone-500 rounded-md text-xs">Cancel</button>
        </div>
      ) : (
        <>
          <p className="font-mono text-sm" style={{ fontWeight: 500, color: isIncome ? '#047857' : '#1F1B16' }}>
            {isIncome ? '+' : '−'}{fmtCompact(txn.amount)}
          </p>
          <button onClick={() => setConfirming(true)} className="p-1.5 text-stone-300 hover:text-rose-600">
            <Trash2 size={15} />
          </button>
        </>
      )}
    </div>
  );
}

function FilterModal({ selectedCats, onSelectedCatsChange, onClose }) {
  const [local, setLocal] = useState(selectedCats);

  function toggle(id) {
    setLocal(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }
  function apply() { onSelectedCatsChange(local); onClose(); }

  return (
    <div className="fixed inset-0 z-30">
      <div className="absolute inset-0 bg-black/50 anim-fade" onClick={onClose}></div>
      <div className="absolute bottom-0 left-0 right-0 flex justify-center anim-slide">
        <div className="w-full max-w-md bg-white rounded-t-3xl overflow-hidden" style={{ maxHeight: '85vh' }}>
          <div className="overflow-y-auto scroll-area" style={{ maxHeight: '85vh' }}>
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-stone-300 rounded-full" />
            </div>
            <div className="px-5 pb-5">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-display text-xl text-stone-900" style={{ fontWeight: 500 }}>Filter by category</h2>
                <button onClick={onClose} className="p-2 -mr-2 text-stone-500"><X size={22} /></button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map(c => {
                  const Icon = c.icon;
                  const selected = local.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggle(c.id)}
                      className="flex items-center gap-2.5 p-3 rounded-xl border transition-all text-left"
                      style={{
                        borderColor: selected ? '#0F766E' : '#E7E5E4',
                        backgroundColor: selected ? '#F0FDFA' : 'white'
                      }}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${TONE_BG[c.tone]}`}>
                        <Icon size={14} className={TONE_TEXT[c.tone]} />
                      </div>
                      <span className="text-xs text-stone-800 truncate" style={{ fontWeight: 500 }}>{c.name}</span>
                      {selected && <Check size={14} className="ml-auto" style={{ color: '#0F766E' }} />}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 mt-5">
                <button onClick={() => setLocal([])} className="py-3 rounded-2xl border border-stone-200 text-sm text-stone-700">
                  Clear all
                </button>
                <button onClick={apply} className="py-3 rounded-2xl text-white text-sm" style={{ fontWeight: 500, backgroundColor: '#0F766E' }}>
                  Apply ({local.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ANALYTICS / CHARTS
// ============================================================
function AnalyticsView({ transactions, currentMonth }) {
  // Monthly comparison (last 6 months)
  const monthly = useMemo(() => {
    const months = [];
    let m = currentMonth;
    for (let i = 0; i < 6; i++) {
      months.unshift(m);
      m = prevMonth(m);
    }
    return months.map(mo => {
      const txns = transactions.filter(t => monthOf(t.date) === mo);
      const income = txns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const allExp = txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      const saved = txns.filter(t => t.type === 'expense' && (t.category === 'investment' || t.category === 'prepay')).reduce((s, t) => s + t.amount, 0);
      return { month: monthShort(mo), income, expense: allExp - saved, saved, surplus: income - allExp };
    });
  }, [transactions, currentMonth]);

  // Daily cumulative spending this month
  const dailyTrend = useMemo(() => {
    const dim = daysInMonth(currentMonth);
    const days = [];
    let cum = 0;
    for (let d = 1; d <= dim; d++) {
      const dateStr = `${currentMonth}-${String(d).padStart(2, '0')}`;
      const dayExp = transactions
        .filter(t => t.date === dateStr && t.type === 'expense' && t.category !== 'investment' && t.category !== 'prepay')
        .reduce((s, t) => s + t.amount, 0);
      cum += dayExp;
      days.push({ day: d, daily: dayExp, cumulative: cum });
    }
    return days;
  }, [transactions, currentMonth]);

  // Top 5 biggest single transactions this month
  const biggestTxns = useMemo(() => {
    return transactions
      .filter(t => monthOf(t.date) === currentMonth && t.type === 'expense' && t.category !== 'investment' && t.category !== 'prepay')
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [transactions, currentMonth]);

  // Category trends (last 3 months avg vs current)
  const categoryTrends = useMemo(() => {
    const result = [];
    const last3 = [currentMonth, prevMonth(currentMonth), prevMonth(prevMonth(currentMonth))];
    CATEGORIES.filter(c => c.id !== 'investment' && c.id !== 'prepay').forEach(c => {
      const cur = transactions.filter(t => t.category === c.id && monthOf(t.date) === currentMonth).reduce((s, t) => s + t.amount, 0);
      const prev3 = last3.slice(1).map(mo => transactions.filter(t => t.category === c.id && monthOf(t.date) === mo).reduce((s, t) => s + t.amount, 0));
      const avg = prev3.reduce((s, x) => s + x, 0) / 2;
      if (cur === 0 && avg === 0) return;
      result.push({ cat: c, current: cur, avg, change: avg > 0 ? ((cur - avg) / avg) * 100 : null });
    });
    return result.sort((a, b) => b.current - a.current);
  }, [transactions, currentMonth]);

  const hasData = transactions.length > 0;

  if (!hasData) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 anim-fade mt-2">
        <BarChart3 size={28} className="mx-auto text-stone-300 mb-3" />
        <p className="text-sm text-stone-600" style={{ fontWeight: 500 }}>Charts unlock as you log</p>
        <p className="text-xs text-stone-400 mt-1">Add a few transactions and come back here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 anim-fade">
      {/* Monthly bars */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200 anim-slide stagger-1">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm text-stone-900" style={{ fontWeight: 500 }}>Last 6 months</h2>
          <span className="text-xs text-stone-500">Income vs spent</span>
        </div>
        <div style={{ width: '100%', height: 200 }}>
          <ResponsiveContainer>
            <BarChart data={monthly} margin={{ top: 16, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1EFE8" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716C' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={fmtCompact} tick={{ fontSize: 10, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={50} />
              <Tooltip
                formatter={(v) => fmt(v)}
                labelFormatter={(l) => l}
                cursor={{ fill: 'rgba(245, 245, 244, 0.5)' }}
              />
              <Bar dataKey="income" fill="#86EFAC" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#FDA4AF" radius={[4, 4, 0, 0]} />
              <Bar dataKey="saved" fill="#5EEAD4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
          <Legend color="#86EFAC" label="Income" />
          <Legend color="#FDA4AF" label="Spent" />
          <Legend color="#5EEAD4" label="Saved" />
        </div>
      </div>

      {/* Daily trend */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200 anim-slide stagger-2">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm text-stone-900" style={{ fontWeight: 500 }}>Daily spending pace</h2>
          <span className="text-xs text-stone-500">{monthLabel(currentMonth)}</span>
        </div>
        <div style={{ width: '100%', height: 180 }}>
          <ResponsiveContainer>
            <AreaChart data={dailyTrend} margin={{ top: 16, right: 0, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1EFE8" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={fmtCompact} tick={{ fontSize: 10, fill: '#A8A29E' }} axisLine={false} tickLine={false} width={50} />
              <Tooltip
                formatter={(v, k) => [fmt(v), k === 'cumulative' ? 'Cumulative' : 'Daily']}
                labelFormatter={(l) => `Day ${l}`}
                cursor={{ stroke: '#A8A29E', strokeWidth: 1, strokeDasharray: '3 3' }}
              />
              <Area type="monotone" dataKey="cumulative" stroke="#0F766E" strokeWidth={2} fill="url(#trendGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Biggest expenses */}
      {biggestTxns.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-stone-200 anim-slide stagger-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm text-stone-900" style={{ fontWeight: 500 }}>Biggest expenses</h2>
            <span className="text-xs text-stone-500">This month</span>
          </div>
          <div className="space-y-2.5">
            {biggestTxns.map((t, i) => {
              const c = cat(t.category);
              const Icon = c.icon;
              return (
                <div key={t.id} className="flex items-center gap-3">
                  <span className="font-mono text-xs text-stone-400 w-4">{i + 1}</span>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${TONE_BG[c.tone]}`}>
                    <Icon size={15} className={TONE_TEXT[c.tone]} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-stone-900 truncate" style={{ fontWeight: 500 }}>{t.note || c.name}</p>
                    <p className="text-xs text-stone-500">{new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {c.name}</p>
                  </div>
                  <p className="font-mono text-sm text-stone-900" style={{ fontWeight: 500 }}>{fmtCompact(t.amount)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category trends */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200 anim-slide stagger-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm text-stone-900" style={{ fontWeight: 500 }}>Category trends</h2>
          <span className="text-xs text-stone-500">vs 2-month avg</span>
        </div>
        {categoryTrends.length === 0 ? (
          <p className="text-xs text-stone-500 text-center py-4">Need at least 2 prior months for trends</p>
        ) : (
          <div className="space-y-2">
            {categoryTrends.slice(0, 8).map(({ cat: c, current, change }) => {
              const Icon = c.icon;
              const up = change !== null && change > 5;
              const down = change !== null && change < -5;
              return (
                <div key={c.id} className="flex items-center gap-3 py-1.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${TONE_BG[c.tone]}`}>
                    <Icon size={13} className={TONE_TEXT[c.tone]} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-stone-800 truncate">{c.name}</p>
                  </div>
                  <p className="font-mono text-sm text-stone-900" style={{ fontWeight: 500 }}>{fmtCompact(current)}</p>
                  {change !== null ? (
                    <div className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-md" style={{
                      backgroundColor: up ? '#FEF2F2' : (down ? '#F0FDF4' : '#F5F5F4'),
                      color: up ? '#B91C1C' : (down ? '#15803D' : '#78716C')
                    }}>
                      {up && <ArrowUp size={10} />}
                      {down && <ArrowDown size={10} />}
                      {Math.abs(Math.round(change))}%
                    </div>
                  ) : (
                    <span className="text-xs text-stone-400">new</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
      <span className="text-xs text-stone-600">{label}</span>
    </div>
  );
}

// ============================================================
// GOALS
// ============================================================
function GoalsView({ goals, transactions, onUpdate }) {
  const [efTarget, setEfTarget] = useState(goals.emergencyFund);
  const [lpTarget, setLpTarget] = useState(goals.loanPrepayment);

  const totalSavings = useMemo(
    () => transactions.filter(t => t.category === 'investment').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const totalPrepay = useMemo(
    () => transactions.filter(t => t.category === 'prepay').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  // Cumulative goal progress (last 6 months)
  const efTrend = useMemo(() => buildCumulative(transactions, 'investment'), [transactions]);
  const lpTrend = useMemo(() => buildCumulative(transactions, 'prepay'), [transactions]);

  function commitEf() {
    const v = parseInt(efTarget) || 0;
    if (v !== goals.emergencyFund) onUpdate({ ...goals, emergencyFund: v });
  }
  function commitLp() {
    const v = parseInt(lpTarget) || 0;
    if (v !== goals.loanPrepayment) onUpdate({ ...goals, loanPrepayment: v });
  }

  return (
    <div className="space-y-4 pt-2 anim-fade">
      <GoalCard
        icon={TrendingUp}
        iconBg="bg-emerald-100"
        iconColor="text-emerald-700"
        title="Emergency Fund"
        subtitle="3-6 months of essential expenses"
        current={totalSavings}
        target={goals.emergencyFund}
        accent="#0F766E"
        accentLight="#10B981"
        targetValue={efTarget}
        onTargetChange={setEfTarget}
        onCommit={commitEf}
        tagText="Savings/Invest"
        tagBg="bg-emerald-100"
        tagColor="text-emerald-700"
        trend={efTrend}
      />
      <GoalCard
        icon={ArrowDown}
        iconBg="bg-green-100"
        iconColor="text-green-700"
        title="Extra Loan Prepayment"
        subtitle="Before compound interest hits (Aug 2027)"
        current={totalPrepay}
        target={goals.loanPrepayment}
        accent="#15803D"
        accentLight="#22C55E"
        targetValue={lpTarget}
        onTargetChange={setLpTarget}
        onCommit={commitLp}
        tagText="Loan Prepay"
        tagBg="bg-green-100"
        tagColor="text-green-700"
        trend={lpTrend}
      />
      <p className="text-xs text-stone-500 text-center">Edit targets, then tap outside to save</p>
    </div>
  );
}

function buildCumulative(transactions, categoryId) {
  const months = [];
  let m = todayStr().slice(0, 7);
  for (let i = 0; i < 6; i++) {
    months.unshift(m);
    m = prevMonth(m);
  }
  let cum = 0;
  return months.map(mo => {
    const monthSum = transactions.filter(t => t.category === categoryId && monthOf(t.date) === mo).reduce((s, t) => s + t.amount, 0);
    cum += monthSum;
    return { month: monthShort(mo), value: cum };
  });
}

function GoalCard({ icon: Icon, iconBg, iconColor, title, subtitle, current, target, accent, accentLight, targetValue, onTargetChange, onCommit, tagText, tagBg, tagColor, trend }) {
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
  return (
    <div className="bg-white rounded-3xl p-5 border border-stone-200">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconBg}`}>
          <Icon size={18} className={iconColor} />
        </div>
        <div className="flex-1">
          <h2 className="text-base text-stone-900" style={{ fontWeight: 500 }}>{title}</h2>
          <p className="text-xs text-stone-500">{subtitle}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-stone-50 rounded-2xl p-4 mb-3">
        <div className="flex justify-between items-baseline mb-2">
          <span className="font-display text-2xl text-stone-900" style={{ fontWeight: 500 }}>{fmt(current)}</span>
          <span className="text-xs text-stone-500 font-mono">of {fmtCompact(target)}</span>
        </div>
        <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: accent }} />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-stone-500">{pct.toFixed(0)}% complete</span>
          <span className="text-xs text-stone-500">{fmtCompact(Math.max(0, target - current))} to go</span>
        </div>
      </div>

      {/* Mini trend chart */}
      {trend.some(d => d.value > 0) && (
        <div className="mb-3" style={{ height: 60 }}>
          <ResponsiveContainer>
            <AreaChart data={trend} margin={{ top: 5, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`g-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={accentLight} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={accentLight} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="value" stroke={accent} strokeWidth={2} fill={`url(#g-${title})`} />
              <Tooltip
                formatter={(v) => fmt(v)}
                cursor={{ stroke: '#A8A29E', strokeWidth: 1, strokeDasharray: '3 3' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div>
        <label className="text-xs text-stone-500 uppercase tracking-wider">Target (₹)</label>
        <input
          type="number"
          inputMode="numeric"
          value={targetValue}
          onChange={(e) => onTargetChange(e.target.value)}
          onBlur={onCommit}
          className="w-full mt-1.5 px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-stone-400 bg-white"
        />
      </div>
      <p className="text-xs text-stone-500 mt-3">
        Counts: tag transactions as <span className={`px-1.5 py-0.5 ${tagBg} ${tagColor} rounded text-xs`}>{tagText}</span>
      </p>
    </div>
  );
}

// ============================================================
// SETTINGS
// ============================================================
function SettingsView({ transactions }) {
  function exportCSV() {
    const header = 'Date,Type,Category,Amount,Note\n';
    const rows = transactions.map(t => {
      const cName = cat(t.category).name;
      const note = (t.note || '').replace(/"/g, '""');
      return `${t.date},${t.type},"${cName}",${t.amount},"${note}"`;
    }).join('\n');
    download(header + rows, `transactions-${todayStr()}.csv`, 'text/csv');
  }
  function exportJSON() {
    download(JSON.stringify(transactions, null, 2), `transactions-${todayStr()}.json`, 'application/json');
  }
  function download(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const oldest = transactions.length > 0
    ? new Date(transactions.map(t => t.date).sort()[0]).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    : '—';
  const totalSpent = transactions.filter(t => t.type === 'expense' && t.category !== 'investment' && t.category !== 'prepay').reduce((s, t) => s + t.amount, 0);
  const totalSaved = transactions.filter(t => t.category === 'investment' || t.category === 'prepay').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-4 pt-2 anim-fade">
      <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="text-base text-stone-900" style={{ fontWeight: 500 }}>Lifetime stats</h2>
        </div>
        <div className="px-5 py-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-stone-500 uppercase tracking-wider">Transactions</p>
            <p className="font-display text-2xl text-stone-900 mt-1" style={{ fontWeight: 500 }}>{transactions.length}</p>
          </div>
          <div>
            <p className="text-xs text-stone-500 uppercase tracking-wider">Tracking since</p>
            <p className="font-display text-2xl text-stone-900 mt-1" style={{ fontWeight: 500 }}>{oldest}</p>
          </div>
          <div>
            <p className="text-xs text-stone-500 uppercase tracking-wider">Total spent</p>
            <p className="font-mono text-base text-rose-700 mt-1" style={{ fontWeight: 500 }}>{fmt(totalSpent)}</p>
          </div>
          <div>
            <p className="text-xs text-stone-500 uppercase tracking-wider">Total saved</p>
            <p className="font-mono text-base text-emerald-700 mt-1" style={{ fontWeight: 500 }}>{fmt(totalSaved)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="text-base text-stone-900" style={{ fontWeight: 500 }}>Backup</h2>
          <p className="text-xs text-stone-500 mt-1">Export your data; do this every couple of weeks</p>
        </div>
        <button onClick={exportCSV} className="w-full px-5 py-4 flex items-center justify-between border-b border-stone-100 hover:bg-stone-50 active:bg-stone-100 transition-colors">
          <div className="text-left">
            <p className="text-sm text-stone-900">Export as CSV</p>
            <p className="text-xs text-stone-500">Opens in Excel / Google Sheets</p>
          </div>
          <Download size={18} className="text-stone-400" />
        </button>
        <button onClick={exportJSON} className="w-full px-5 py-4 flex items-center justify-between hover:bg-stone-50 active:bg-stone-100 transition-colors">
          <div className="text-left">
            <p className="text-sm text-stone-900">Export as JSON</p>
            <p className="text-xs text-stone-500">For developers / re-import later</p>
          </div>
          <Download size={18} className="text-stone-400" />
        </button>
      </div>

      <div className="rounded-3xl p-5 border border-stone-200" style={{ backgroundColor: '#1A1614' }}>
        <h3 className="text-sm text-stone-100 mb-2 font-display italic" style={{ fontWeight: 500 }}>About</h3>
        <p className="text-xs text-stone-400 leading-relaxed">
          Your data lives locally and persists across sessions on the same Claude account. Nothing is sent anywhere. Export regularly as backup.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// ADD MODAL
// ============================================================
function AddModal({ onClose, onAdd }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState('');

  function submit() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    onAdd({
      type,
      amount: amt,
      category: type === 'income' ? 'investment' : category,
      date,
      note: note.trim()
    });
  }

  function quickAdd(q) {
    onAdd({ type: 'expense', amount: q.amount, category: q.catId, date: todayStr(), note: q.note });
  }

  const canSubmit = amount && parseFloat(amount) > 0;

  return (
    <div className="fixed inset-0 z-30">
      <div className="absolute inset-0 bg-black/50 anim-fade" onClick={onClose}></div>
      <div className="absolute bottom-0 left-0 right-0 flex justify-center anim-slide">
        <div className="w-full max-w-md bg-white rounded-t-3xl shadow-2xl overflow-hidden" style={{ maxHeight: '92vh' }}>
          <div className="overflow-y-auto scroll-area" style={{ maxHeight: '92vh' }}>
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 bg-stone-300 rounded-full" />
            </div>
            <div className="px-5 pb-5">
              <div className="flex justify-between items-center mb-5">
                <h2 className="font-display text-xl text-stone-900" style={{ fontWeight: 500 }}>New transaction</h2>
                <button onClick={onClose} className="p-2 -mr-2 text-stone-500" aria-label="Close">
                  <X size={22} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 mb-5 p-1 bg-stone-100 rounded-2xl">
                <button
                  onClick={() => setType('expense')}
                  className="py-2.5 rounded-xl text-sm transition-all"
                  style={{
                    fontWeight: 500,
                    backgroundColor: type === 'expense' ? 'white' : 'transparent',
                    color: type === 'expense' ? '#9F1239' : '#78716C',
                    boxShadow: type === 'expense' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none'
                  }}
                >Expense</button>
                <button
                  onClick={() => setType('income')}
                  className="py-2.5 rounded-xl text-sm transition-all"
                  style={{
                    fontWeight: 500,
                    backgroundColor: type === 'income' ? 'white' : 'transparent',
                    color: type === 'income' ? '#047857' : '#78716C',
                    boxShadow: type === 'income' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none'
                  }}
                >Income</button>
              </div>

              <div className="mb-5">
                <label className="text-xs text-stone-500 uppercase tracking-wider">Amount</label>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <span className="font-display text-3xl text-stone-400" style={{ fontWeight: 400 }}>₹</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="flex-1 font-display text-4xl text-stone-900 focus:outline-none bg-transparent"
                    style={{ fontWeight: 500 }}
                    autoFocus
                  />
                </div>
                <div className="h-px bg-stone-200 mt-1" />
              </div>

              {type === 'expense' && (
                <div className="mb-5">
                  <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Category</label>
                  <div className="grid grid-cols-4 gap-2">
                    {CATEGORIES.map(c => {
                      const Icon = c.icon;
                      const selected = category === c.id;
                      return (
                        <button
                          key={c.id}
                          onClick={() => setCategory(c.id)}
                          className="flex flex-col items-center gap-1 p-2 rounded-xl border transition-all active:scale-95"
                          style={{
                            borderColor: selected ? '#0F766E' : '#E7E5E4',
                            backgroundColor: selected ? '#F0FDFA' : 'white'
                          }}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${TONE_BG[c.tone]}`}>
                            <Icon size={15} className={TONE_TEXT[c.tone]} />
                          </div>
                          <span className="text-xs text-stone-700 leading-tight text-center" style={{ fontSize: '11px' }}>
                            {c.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mb-4">
                <label className="text-xs text-stone-500 uppercase tracking-wider">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full mt-1.5 px-4 py-3 border border-stone-200 rounded-xl text-sm bg-stone-50 focus:outline-none focus:border-stone-400"
                />
              </div>

              <div className="mb-5">
                <label className="text-xs text-stone-500 uppercase tracking-wider">Note (optional)</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Lunch at the new biryani place"
                  className="w-full mt-1.5 px-4 py-3 border border-stone-200 rounded-xl text-sm bg-stone-50 focus:outline-none focus:border-stone-400"
                />
              </div>

              <button
                onClick={submit}
                disabled={!canSubmit}
                className="w-full py-3.5 text-white rounded-2xl text-sm transition-all disabled:opacity-40 active:scale-[0.99]"
                style={{ fontWeight: 500, backgroundColor: '#0F766E' }}
              >
                Save transaction
              </button>

              {type === 'expense' && (
                <div className="mt-6 pt-5 border-t border-stone-200">
                  <p className="text-xs text-stone-500 uppercase tracking-wider mb-3">Quick add (one tap)</p>
                  <div className="grid grid-cols-2 gap-2">
                    {QUICK_ADDS.map((q, i) => {
                      const c = cat(q.catId);
                      const Icon = c.icon;
                      return (
                        <button
                          key={i}
                          onClick={() => quickAdd(q)}
                          className="flex items-center gap-2 p-2.5 border border-stone-200 rounded-xl text-left active:bg-stone-50 active:scale-95 transition-all"
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${TONE_BG[c.tone]}`}>
                            <Icon size={14} className={TONE_TEXT[c.tone]} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-stone-900 truncate" style={{ fontWeight: 500 }}>{q.note}</p>
                            <p className="text-xs text-stone-500 font-mono">{fmtCompact(q.amount)}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
