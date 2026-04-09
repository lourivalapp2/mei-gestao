
import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Transaction, FinancialSummary } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  summary: FinancialSummary;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, summary }) => {
  // Estado para o período do filtro no Dashboard
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  // Atalhos de data idênticos aos outros módulos
  const handleShortcut = (type: 'current' | 'last' | '30days') => {
    const today = new Date();
    let start = new Date();
    let end = new Date();

    if (type === 'current') {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = today;
    } else if (type === 'last') {
      start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      end = new Date(today.getFullYear(), today.getMonth(), 0);
    } else if (type === '30days') {
      start = new Date();
      start.setDate(today.getDate() - 30);
      end = today;
    }

    setDateRange({
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0]
    });
  };

  // Filtra transações pelo período para os cards de estatísticas
  const periodData = useMemo(() => {
    const filtered = transactions.filter(t => t.date >= dateRange.start && t.date <= dateRange.end);
    
    const paidInc = filtered.filter(t => t.type === 'INCOME' && t.status === 'PAID').reduce((a, b) => a + b.amount, 0);
    const paidExp = filtered.filter(t => t.type === 'EXPENSE' && t.status === 'PAID').reduce((a, b) => a + b.amount, 0);
    const pendInc = filtered.filter(t => t.type === 'INCOME' && t.status === 'PENDING').reduce((a, b) => a + b.amount, 0);
    const pendExp = filtered.filter(t => t.type === 'EXPENSE' && t.status === 'PENDING').reduce((a, b) => a + b.amount, 0);

    return {
      receivable: pendInc,
      payable: pendExp,
      cashFlow: paidInc - paidExp,
      activities: filtered.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
    };
  }, [transactions, dateRange]);

  const chartData = [
    { name: 'Jan', entrada: 4000, saida: 2400 },
    { name: 'Fev', entrada: 3000, saida: 1398 },
    { name: 'Mar', entrada: 2000, saida: 9800 },
    { name: 'Abr', entrada: 2780, saida: 3908 },
    { name: 'Mai', entrada: 1890, saida: 4800 },
    { name: 'Jun', entrada: 2390, saida: 3800 },
  ];

  const pieData = [
    { name: 'Receitas', value: periodData.receivable || 1, color: '#10b981' },
    { name: 'Despesas', value: periodData.payable || 1, color: '#f43f5e' },
  ];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Barra de Filtros de Período do Dashboard */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-6 items-end">
        <div className="flex-1 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Atalhos Rápidos</label>
          <div className="flex space-x-2">
            <button 
              onClick={() => handleShortcut('current')}
              className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all"
            >
              Mês Atual
            </button>
            <button 
              onClick={() => handleShortcut('last')}
              className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all"
            >
              Mês Passado
            </button>
            <button 
              onClick={() => handleShortcut('30days')}
              className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all"
            >
              30 Dias
            </button>
          </div>
        </div>
        <div className="w-full lg:w-48 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Período Inicial</label>
          <input 
            type="date" 
            value={dateRange.start}
            onChange={e => setDateRange({...dateRange, start: e.target.value})}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all" 
          />
        </div>
        <div className="w-full lg:w-48 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Período Final</label>
          <input 
            type="date" 
            value={dateRange.end}
            onChange={e => setDateRange({...dateRange, end: e.target.value})}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all" 
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-slate-400">Total Atual</span>
          </div>
          <p className="text-sm font-medium text-slate-500">Saldo Geral</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(summary.totalBalance)}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-emerald-600">No Período</span>
          </div>
          <p className="text-sm font-medium text-slate-500">A Receber</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(periodData.receivable)}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-rose-600">No Período</span>
          </div>
          <p className="text-sm font-medium text-slate-500">A Pagar</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(periodData.payable)}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-amber-600">Líquido Período</span>
          </div>
          <p className="text-sm font-medium text-slate-500">Fluxo Realizado</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(periodData.cashFlow)}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cash Flow Chart */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className="text-2xl font-black text-slate-800 tracking-tighter">Fluxo de Caixa Mensal</h4>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Desempenho consolidado dos últimos meses</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEntrada" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#cbd5e1' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#cbd5e1' }} tickFormatter={(value) => `R$ ${value}`} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#fff', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '16px' }}
                   formatter={(value: number) => [formatCurrency(value), '']}
                />
                <Area type="monotone" dataKey="entrada" stroke="#10b981" fillOpacity={1} fill="url(#colorEntrada)" strokeWidth={3} />
                <Area type="monotone" dataKey="saida" stroke="#f43f5e" fillOpacity={0} strokeWidth={3} strokeDasharray="6 6" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories / Distribution */}
        <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm flex flex-col">
          <h4 className="text-xl font-black text-slate-800 tracking-tighter mb-6">Pendente no Período</h4>
          <div className="h-56 w-full flex-1">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={10}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
             </ResponsiveContainer>
          </div>
          <div className="mt-8 space-y-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full shadow-lg" style={{ backgroundColor: item.color, boxShadow: `0 4px 12px ${item.color}44` }} />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{item.name}</span>
                </div>
                <span className="text-sm font-black text-slate-800">{formatCurrency(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
          <div>
            <h4 className="text-xl font-black text-slate-800 tracking-tighter">Atividades no Período</h4>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Últimos lançamentos registrados</p>
          </div>
          <button className="text-xs font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest px-6 py-3 bg-indigo-50 rounded-2xl transition-all">Ver Fluxo Completo</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white border-b border-slate-50">
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Descrição</th>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Categoria</th>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Data</th>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Valor</th>
                <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {periodData.activities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-20 text-center text-slate-300 font-bold uppercase text-[10px] tracking-[0.2em]">Nenhuma atividade neste intervalo</td>
                </tr>
              ) : (
                periodData.activities.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-10 py-6">
                      <p className="text-sm font-bold text-slate-900 leading-none mb-1 group-hover:text-indigo-600 transition-colors">{t.title}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{t.description || 'Sem observações'}</p>
                    </td>
                    <td className="px-10 py-6">
                      <span className="text-[10px] font-black px-3 py-1 bg-slate-100 text-slate-500 rounded-lg uppercase tracking-widest">{t.category}</span>
                    </td>
                    <td className="px-10 py-6 text-xs font-bold text-slate-600">{new Date(t.date + 'T12:00:00').toLocaleDateString('pt-BR')}</td>
                    <td className={`px-10 py-6 text-sm font-black text-right ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {t.type === 'INCOME' ? '+' : '-'} {formatCurrency(t.amount)}
                    </td>
                    <td className="px-10 py-6 text-center">
                      <span className={`text-[10px] uppercase font-black px-4 py-2 rounded-2xl border ${
                        t.status === 'PAID' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 
                        t.status === 'PENDING' ? 'bg-amber-50 border-amber-100 text-amber-700' : 
                        'bg-slate-50 border-slate-100 text-slate-700'
                      }`}>
                        {t.status === 'PAID' ? 'Pago' : t.status === 'PENDING' ? 'Pendente' : 'Cancelado'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
