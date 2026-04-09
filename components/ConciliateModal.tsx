
import React, { useState } from 'react';
import { Transaction, BankAccount } from '../types';

interface ConciliateModalProps {
  transaction: Transaction;
  bankAccounts: BankAccount[];
  onConfirm: (date: string, bankId: string) => void;
  onCancel: () => void;
}

const ConciliateModal: React.FC<ConciliateModalProps> = ({ transaction, bankAccounts, onConfirm, onCancel }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [bankId, setBankId] = useState(transaction.bankAccountId);

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-[110] p-4">
      <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className={`p-8 text-white ${transaction.type === 'INCOME' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          <h3 className="text-2xl font-black">{transaction.type === 'INCOME' ? 'Confirmar Recebimento' : 'Confirmar Pagamento'}</h3>
          <p className="text-sm opacity-80 mt-1">Informe os detalhes da baixa financeira.</p>
        </div>
        
        <div className="p-8 space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Data da Operação</label>
            <input 
              type="date" 
              value={date} 
              onChange={e => setDate(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Conta / Banco</label>
            <select 
              value={bankId} 
              onChange={e => setBankId(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800"
            >
              {bankAccounts.map(b => (
                <option key={b.id} value={b.id}>{b.name} ({b.bankName})</option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200">
             <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400 uppercase">Valor do Lançamento</span>
                <span className="text-xl font-black text-slate-800">
                   {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(transaction.amount)}
                </span>
             </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex space-x-4">
          <button onClick={onCancel} className="flex-1 py-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Cancelar</button>
          <button 
            onClick={() => onConfirm(date, bankId)} 
            className={`flex-1 py-4 text-white font-black rounded-2xl shadow-xl uppercase tracking-widest text-[10px] ${transaction.type === 'INCOME' ? 'bg-emerald-600 shadow-emerald-100' : 'bg-rose-600 shadow-rose-100'}`}
          >
            Confirmar Baixa
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConciliateModal;
