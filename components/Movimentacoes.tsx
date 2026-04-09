
import React, { useState, useMemo } from 'react';
import { Transaction, Contact } from '../types';

interface MovimentacoesProps {
  transactions: Transaction[];
  contacts: Contact[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

const Movimentacoes: React.FC<MovimentacoesProps> = ({ transactions, contacts, onEdit, onDelete }) => {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const handleShortcut = (type: 'current' | 'last' | '30days') => {
    const today = new Date();
    let start = new Date();
    let end = new Date();
    if (type === 'current') { start = new Date(today.getFullYear(), today.getMonth(), 1); end = today; }
    else if (type === 'last') { start = new Date(today.getFullYear(), today.getMonth() - 1, 1); end = new Date(today.getFullYear(), today.getMonth(), 0); }
    else if (type === '30days') { start = new Date(); start.setDate(today.getDate() - 30); end = today; }
    setDateRange({ start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] });
  };

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => t.status === 'PAID' && t.date >= dateRange.start && t.date <= dateRange.end)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, dateRange]);

  const summary = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === 'INCOME').reduce((acc, t) => acc + t.amount, 0);
    const expense = filteredTransactions.filter(t => t.type === 'EXPENSE').reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, total: income - expense };
  }, [filteredTransactions]);

  const getContactName = (id?: string) => contacts.find(c => c.id === id)?.name || 'Consumidor Final';
  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-6 items-end">
        <div className="flex-1 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Atalhos Rápidos</label>
          <div className="flex space-x-2">
            {['current', 'last', '30days'].map((type) => (
              <button key={type} onClick={() => handleShortcut(type as any)} className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                {type === 'current' ? 'Mês Atual' : type === 'last' ? 'Mês Passado' : '30 Dias'}
              </button>
            ))}
          </div>
        </div>
        <div className="w-full lg:w-48 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Inicial</label>
          <input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="w-full lg:w-48 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Final</label>
          <input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-xl shadow-slate-200/40">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Entradas Realizadas</p>
           <h3 className="text-4xl font-black text-emerald-600">{formatCurrency(summary.income)}</h3>
        </div>
        <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-xl shadow-slate-200/40">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Saídas Realizadas</p>
           <h3 className="text-4xl font-black text-rose-600">{formatCurrency(summary.expense)}</h3>
        </div>
        <div className="bg-indigo-600 p-10 rounded-[48px] shadow-2xl shadow-indigo-100 text-white">
           <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-3">Fluxo Líquido</p>
           <h3 className="text-4xl font-black">{formatCurrency(summary.total)}</h3>
        </div>
      </div>

      <div className="bg-white rounded-[48px] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Data da Operação</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Descrição / Entidade</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-right">Valor Líquido</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTransactions.length === 0 ? (
                <tr><td colSpan={4} className="px-10 py-32 text-center text-slate-300 font-black uppercase text-[10px] tracking-widest">Nenhuma movimentação neste período</td></tr>
              ) : (
                filteredTransactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-all duration-300">
                    <td className="px-10 py-7 font-black text-slate-800">{new Date(t.date + 'T12:00:00').toLocaleDateString('pt-BR')}</td>
                    <td className="px-10 py-7">
                       <p className="font-bold text-slate-900 leading-tight">{t.title}</p>
                       <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{getContactName(t.contactId)} • {t.paymentMethod}</p>
                    </td>
                    <td className={`px-10 py-7 text-right font-black text-xl ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                       {t.type === 'INCOME' ? '+' : '-'} {formatCurrency(t.amount)}
                    </td>
                    <td className="px-10 py-7">
                       <div className="flex items-center justify-center space-x-2">
                          <button onClick={() => onEdit(t)} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">Alterar</button>
                          <button onClick={() => { if(confirm('Excluir?')) onDelete(t.id); }} className="p-2 text-rose-400 hover:text-rose-600 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                       </div>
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

export default Movimentacoes;
