
import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface BillingReportProps {
  transactions: Transaction[];
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const MEI_LIMIT = 81000;

const BillingReport: React.FC<BillingReportProps> = ({ transactions }) => {
  const currentYear = new Date().getFullYear();
  const [filterType, setFilterType] = useState<'current' | 'previous' | 'custom'>('current');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredData = useMemo(() => {
    let start: Date;
    let end: Date;

    if (filterType === 'current') {
      start = new Date(currentYear, 0, 1);
      end = new Date(currentYear, 11, 31, 23, 59, 59, 999);
    } else if (filterType === 'previous') {
      start = new Date(currentYear - 1, 0, 1);
      end = new Date(currentYear - 1, 11, 31, 23, 59, 59, 999);
    } else {
      if (startDate) {
        const [y, m, d] = startDate.split('-').map(Number);
        start = new Date(y, m - 1, d);
      } else {
        start = new Date(0);
      }
      
      if (endDate) {
        const [y, m, d] = endDate.split('-').map(Number);
        end = new Date(y, m - 1, d, 23, 59, 59, 999);
      } else {
        end = new Date();
        end.setHours(23, 59, 59, 999);
      }
    }

    const incomeTransactions = transactions.filter(t => {
      if (t.type !== 'INCOME' || t.status !== 'PAID') return false;
      const [ty, tm, td] = t.date.split('-').map(Number);
      const tDate = new Date(ty, tm - 1, td);
      return tDate >= start && tDate <= end;
    });

    const monthlyTotals = Array(12).fill(0).map((_, i) => ({
      month: MONTHS[i],
      monthIndex: i,
      total: 0,
      count: 0
    }));

    const yearTotals: Record<number, number> = {};

    incomeTransactions.forEach(t => {
      const d = new Date(t.date);
      const m = d.getMonth();
      const y = d.getFullYear();
      monthlyTotals[m].total += t.amount;
      monthlyTotals[m].count += 1;
      yearTotals[y] = (yearTotals[y] || 0) + t.amount;
    });

    // MEI Specific calculation (always based on current year for the alert)
    const currentYearIncome = transactions.filter(t => {
      if (t.type !== 'INCOME' || t.status !== 'PAID') return false;
      const [ty] = t.date.split('-').map(Number);
      return ty === currentYear;
    }).reduce((acc, t) => acc + t.amount, 0);

    const meiProgress = (currentYearIncome / MEI_LIMIT) * 100;
    const remainingMei = Math.max(0, MEI_LIMIT - currentYearIncome);

    return {
      monthly: monthlyTotals.filter(m => m.total > 0 || filterType !== 'custom'),
      yearly: Object.entries(yearTotals).map(([year, total]) => ({ year: Number(year), total })),
      grandTotal: Object.values(yearTotals).reduce((a, b) => a + b, 0),
      currentYearIncome,
      meiProgress,
      remainingMei
    };
  }, [transactions, filterType, startDate, endDate, currentYear]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* MEI Alert Card */}
      <div className={`p-6 rounded-3xl border shadow-sm transition-all duration-500 ${filteredData.meiProgress > 90 ? 'bg-rose-50 border-rose-200' : filteredData.meiProgress > 70 ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full animate-pulse ${filteredData.meiProgress > 90 ? 'bg-rose-500' : filteredData.meiProgress > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
              <h3 className={`text-sm font-black uppercase tracking-widest ${filteredData.meiProgress > 90 ? 'text-rose-600' : filteredData.meiProgress > 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
                Limite de Faturamento MEI {currentYear}
              </h3>
            </div>
            <p className="text-slate-600 text-sm font-medium max-w-md">
              O limite anual do MEI é de <span className="font-bold">{formatCurrency(MEI_LIMIT)}</span>. 
              {filteredData.remainingMei > 0 
                ? ` Você ainda pode faturar ${formatCurrency(filteredData.remainingMei)} este ano.`
                : " Você atingiu ou ultrapassou o limite anual do MEI!"}
            </p>
          </div>

          <div className="flex flex-col items-end space-y-2 min-w-[200px]">
            <div className="flex justify-between w-full text-[10px] font-black uppercase text-slate-400">
              <span>Progresso</span>
              <span>{filteredData.meiProgress.toFixed(1)}%</span>
            </div>
            <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-slate-100">
              <div 
                className={`h-full transition-all duration-1000 ease-out ${filteredData.meiProgress > 90 ? 'bg-rose-500' : filteredData.meiProgress > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, filteredData.meiProgress)}%` }}
              ></div>
            </div>
            <p className={`text-xl font-black tracking-tighter ${filteredData.meiProgress > 90 ? 'text-rose-600' : filteredData.meiProgress > 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
              Falta: {formatCurrency(filteredData.remainingMei)}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Período do Relatório</h3>
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setFilterType('current')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'current' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Ano Atual ({currentYear})
              </button>
              <button 
                onClick={() => setFilterType('previous')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'previous' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Ano Anterior ({currentYear - 1})
              </button>
              <button 
                onClick={() => setFilterType('custom')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterType === 'custom' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Personalizado
              </button>
            </div>
          </div>

          {filterType === 'custom' && (
            <div className="flex flex-col md:flex-row gap-4 animate-in slide-in-from-top-2 duration-300">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Data Inicial</label>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Data Final</label>
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
            </div>
          )}

          <div className="bg-indigo-50 px-6 py-4 rounded-2xl border border-indigo-100 text-right min-w-[200px]">
            <p className="text-[10px] font-black text-indigo-400 uppercase">Faturamento no Período</p>
            <p className="text-2xl font-black text-indigo-600 tracking-tighter">{formatCurrency(filteredData.grandTotal)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-slate-800 tracking-tight">Evolução Mensal</h3>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-indigo-600 rounded-full"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Faturamento (R$)</span>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredData.monthly} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                  tickFormatter={(value) => `R$ ${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  formatter={(value: number) => [formatCurrency(value), 'Faturamento']}
                />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} barSize={32}>
                  {filteredData.monthly.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.total > 0 ? '#4f46e5' : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Table Summary */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-lg font-black text-slate-800 tracking-tight mb-6">Resumo por Mês</h3>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-slate-100">
                  <th className="pb-3 text-[10px] font-black text-slate-400 uppercase">Mês</th>
                  <th className="pb-3 text-[10px] font-black text-slate-400 uppercase text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredData.monthly.map((m, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50 transition-colors">
                    <td className="py-3.5">
                      <p className="text-sm font-bold text-slate-700">{m.month}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{m.count} transações</p>
                    </td>
                    <td className="py-3.5 text-right">
                      <p className={`text-sm font-black ${m.total > 0 ? 'text-slate-800' : 'text-slate-300'}`}>
                        {formatCurrency(m.total)}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-slate-400 uppercase">Totais por Ano</h4>
              {filteredData.yearly.map((y, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl">
                  <span className="text-sm font-bold text-slate-600">{y.year}</span>
                  <span className="text-sm font-black text-indigo-600">{formatCurrency(y.total)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingReport;
