
import React, { useState, useMemo } from 'react';
import { Transaction, BankAccount, Contact } from '../types';

interface BankStatementProps {
  transactions: Transaction[];
  bankAccounts: BankAccount[];
  contacts: Contact[];
}

const BankStatement: React.FC<BankStatementProps> = ({ transactions, bankAccounts, contacts }) => {
  const [selectedBankId, setSelectedBankId] = useState(bankAccounts[0]?.id || '');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const statementData = useMemo(() => {
    if (!selectedBankId) return null;

    const bank = bankAccounts.find(b => b.id === selectedBankId);
    if (!bank) return null;

    // Filtra transações liquidadas deste banco e ordena por data crescente para o running balance
    const bankPaidTransactions = transactions
      .filter(t => t.bankAccountId === selectedBankId && t.status === 'PAID')
      .sort((a, b) => a.date.localeCompare(b.date));

    // Calcula saldo anterior ao período selecionado
    // Como os lançamentos salvam YYYY-MM-DD, a comparação de string funciona bem para datas ISO.
    
    // O saldo atual do banco é o saldo FINAL de hoje (incluindo tudo o que está PAGO).
    // Para reconstruir o extrato, precisamos saber o saldo ANTES de qualquer transação registrada no banco.
    const allPaidIncomes = bankPaidTransactions.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
    const allPaidExpenses = bankPaidTransactions.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);
    const initialHistoryBalance = bank.balance - allPaidIncomes + allPaidExpenses;

    // Saldo Anterior (antes de dateRange.start)
    const transactionsBeforeRange = bankPaidTransactions.filter(t => t.date < dateRange.start);
    const incomeBefore = transactionsBeforeRange.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
    const expenseBefore = transactionsBeforeRange.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);
    const saldoAnterior = initialHistoryBalance + incomeBefore - expenseBefore;

    // Transações no período (Inclusive dateRange.start e dateRange.end)
    const rangeTransactions = bankPaidTransactions.filter(t => {
      return t.date >= dateRange.start && t.date <= dateRange.end;
    });

    // Constrói linhas com running balance
    let currentRunning = saldoAnterior;
    const lines = rangeTransactions.map(t => {
      if (t.type === 'INCOME') currentRunning += t.amount;
      else currentRunning -= t.amount;
      return { ...t, runningBalance: currentRunning };
    });

    const totalPeriodCredit = rangeTransactions.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
    const totalPeriodDebit = rangeTransactions.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);
    const saldoFinal = currentRunning;

    return {
      saldoAnterior,
      lines,
      totalPeriodCredit,
      totalPeriodDebit,
      saldoFinal
    };
  }, [selectedBankId, bankAccounts, transactions, dateRange]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  const getContactName = (id?: string) => contacts.find(c => c.id === id)?.name || 'Consumidor Final';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Barra de Filtros */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-6 items-end">
        <div className="flex-1 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Selecionar Conta</label>
          <select 
            value={selectedBankId}
            onChange={e => setSelectedBankId(e.target.value)}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          >
            {bankAccounts.map(b => <option key={b.id} value={b.id}>{b.name} ({b.bankName})</option>)}
          </select>
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Período Inicial</label>
          <input 
            type="date" 
            value={dateRange.start}
            onChange={e => setDateRange({...dateRange, start: e.target.value})}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500" 
          />
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Período Final</label>
          <input 
            type="date" 
            value={dateRange.end}
            onChange={e => setDateRange({...dateRange, end: e.target.value})}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500" 
          />
        </div>
      </div>

      {statementData ? (
        <>
          {/* Cards de Resumo do Período */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Saldo Anterior</span>
               <span className="text-xl font-black text-slate-700">{formatCurrency(statementData.saldoAnterior)}</span>
            </div>
            <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest block mb-2">(+) Créditos Período</span>
               <span className="text-xl font-black text-emerald-600">{formatCurrency(statementData.totalPeriodCredit)}</span>
            </div>
            <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block mb-2">(-) Débitos Período</span>
               <span className="text-xl font-black text-rose-600">{formatCurrency(statementData.totalPeriodDebit)}</span>
            </div>
            <div className="bg-indigo-600 p-6 rounded-[32px] shadow-xl shadow-indigo-100 text-white hover:scale-[1.02] transition-transform">
               <span className="text-[10px] font-black text-indigo-200 uppercase tracking-widest block mb-2">Saldo Final Período</span>
               <span className="text-xl font-black">{formatCurrency(statementData.saldoFinal)}</span>
            </div>
          </div>

          {/* Tabela do Extrato */}
          <div className="bg-white rounded-[40px] border border-slate-200 shadow-2xl shadow-slate-200/40 overflow-hidden">
             <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left min-w-[900px]">
                   <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                         <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Data</th>
                         <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Descrição do Lançamento</th>
                         <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-right">Crédito (+)</th>
                         <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-right">Débito (-)</th>
                         <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-right">Saldo Atual</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50">
                      {statementData.lines.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-10 py-32 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                             <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                               <svg className="w-8 h-8 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                             </div>
                             Nenhuma movimentação neste período.
                          </td>
                        </tr>
                      ) : (
                        statementData.lines.map((line) => (
                          <tr key={line.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-10 py-6 font-bold text-slate-800">{new Date(line.date + 'T12:00:00').toLocaleDateString('pt-BR')}</td>
                            <td className="px-10 py-6">
                               <p className="font-black text-slate-900 text-sm leading-none mb-1">{line.title}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{getContactName(line.contactId)}</p>
                            </td>
                            <td className="px-10 py-6 text-right font-black text-emerald-600">
                               {line.type === 'INCOME' ? formatCurrency(line.amount) : '-'}
                            </td>
                            <td className="px-10 py-6 text-right font-black text-rose-600">
                               {line.type === 'EXPENSE' ? formatCurrency(line.amount) : '-'}
                            </td>
                            <td className="px-10 py-6 text-right font-black text-slate-800">
                               {formatCurrency(line.runningBalance)}
                            </td>
                          </tr>
                        ))
                      )}
                   </tbody>
                </table>
             </div>
             <div className="p-10 bg-slate-50/50 flex flex-col md:flex-row md:justify-between md:items-center border-t border-slate-100 gap-6">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fechamento do Período</span>
                <div className="flex flex-wrap justify-end gap-8 md:gap-12">
                   <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Saldo Anterior + Entradas</p>
                      <p className="text-lg font-black text-emerald-600">{formatCurrency(statementData.saldoAnterior + statementData.totalPeriodCredit)}</p>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">(-) Total Saídas</p>
                      <p className="text-lg font-black text-rose-600">{formatCurrency(statementData.totalPeriodDebit)}</p>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Saldo Final</p>
                      <p className="text-2xl font-black text-indigo-600">{formatCurrency(statementData.saldoFinal)}</p>
                   </div>
                </div>
             </div>
          </div>
        </>
      ) : (
        <div className="p-20 text-center bg-white rounded-[40px] border border-slate-100">
           <p className="text-slate-400 font-black uppercase tracking-widest animate-pulse">Carregando dados bancários...</p>
        </div>
      )}
    </div>
  );
};

export default BankStatement;
