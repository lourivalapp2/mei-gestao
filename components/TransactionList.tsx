
import React from 'react';
import { Transaction, TransactionType, Contact, BankAccount } from '../types';

interface TransactionListProps {
  type: TransactionType;
  transactions: Transaction[];
  contacts: Contact[];
  bankAccounts: BankAccount[];
  onAdd: () => void;
  onEdit: (transaction: Transaction) => void;
  onConciliate: (transaction: Transaction) => void;
  onUpdateStatus: (id: string, status: any) => void;
  onDelete: (id: string) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ type, transactions, contacts, bankAccounts, onAdd, onEdit, onConciliate, onUpdateStatus, onDelete }) => {
  const filtered = transactions.filter(t => t.type === type);
  const total = filtered.reduce((acc, curr) => acc + curr.amount, 0);

  const getContactName = (id?: string) => contacts.find(c => c.id === id)?.name || 'Consumidor Final';
  const getBankName = (id: string) => bankAccounts.find(b => b.id === id)?.name || 'Conta Indefinida';

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
           <div className="flex items-center space-x-3">
              <div className={`w-3 h-10 rounded-full ${type === 'INCOME' ? 'bg-indigo-600' : 'bg-rose-600'}`}></div>
              <h2 className="text-5xl font-black text-slate-800 tracking-tighter">
                {type === 'INCOME' ? 'Gestão de Recebíveis' : 'Gestão de Pagamentos'}
              </h2>
           </div>
          <p className="text-slate-400 font-bold text-lg tracking-tight ml-6">Visualize e gerencie o fluxo de {type === 'INCOME' ? 'faturamento' : 'custos'} operacional.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="bg-white border border-slate-200 p-6 rounded-[32px] shadow-2xl shadow-slate-100 flex items-center space-x-6 min-w-[280px]">
             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${type === 'INCOME' ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'}`}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
             <div>
                <span className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] block mb-1">Previsão da Visão</span>
                <span className={`text-3xl font-black ${type === 'INCOME' ? 'text-indigo-600' : 'text-rose-600'}`}>
                   {formatCurrency(total)}
                </span>
             </div>
          </div>
          <button onClick={onAdd} className={`flex items-center space-x-4 px-10 py-6 rounded-[32px] text-white font-black transition-all shadow-2xl hover:translate-y-[-4px] active:scale-95 uppercase tracking-[0.2em] text-xs h-full ${type === 'INCOME' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M12 4v16m8-8H4" /></svg>
            <span>Novo Lançamento</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[48px] border border-slate-200 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1100px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Vencimento / Banco</th>
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Descrição / Entidade / Meio</th>
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-right">Valor</th>
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">Status</th>
                <th className="px-12 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-40 text-center text-slate-300 font-black uppercase text-[10px] tracking-widest">Nenhum lançamento nesta visão</td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                    <td className="px-10 py-8">
                      <p className="text-lg font-black text-slate-800 tracking-tight">{new Date(t.dueDate + 'T12:00:00').toLocaleDateString('pt-BR')}</p>
                      <p className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.15em] mt-2">{getBankName(t.bankAccountId)}</p>
                    </td>
                    <td className="px-10 py-8">
                      <p className="text-base font-bold text-slate-900 leading-tight mb-1">{t.title}</p>
                      <div className="flex items-center space-x-2">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em]">{getContactName(t.contactId)}</p>
                        <span className="text-[9px] text-slate-300 font-bold uppercase tracking-[0.15em]">• {t.paymentMethod}</span>
                      </div>
                    </td>
                    <td className="px-10 py-8 text-right font-black text-2xl">
                      <span className={type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}>{formatCurrency(t.amount)}</span>
                    </td>
                    <td className="px-10 py-8 text-center">
                      <span className={`text-[9px] uppercase font-black px-5 py-2.5 rounded-[20px] border-2 ${t.status === 'PAID' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-amber-50 border-amber-100 text-amber-600'}`}>
                        {t.status === 'PAID' ? 'Liquidado' : 'Em Aberto'}
                      </span>
                    </td>
                    <td className="px-12 py-8">
                       <div className="flex items-center justify-center space-x-2">
                          {t.status === 'PENDING' && (
                            <button onClick={() => onConciliate(t)} className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-95">
                              <span>Baixar</span>
                            </button>
                          )}
                          <button onClick={() => onEdit(t)} className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100 transition-all active:scale-95">
                            <span>Alterar</span>
                          </button>
                          <button onClick={() => { if(confirm('Excluir lançamento?')) onDelete(t.id); }} className="p-2.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-90">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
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

export default TransactionList;
