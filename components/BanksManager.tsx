
import React, { useState } from 'react';
import { BankAccount } from '../types';
import { COMMON_BANKS } from '../constants';

interface BanksManagerProps {
  bankAccounts: BankAccount[];
  onAdd: (bank: Omit<BankAccount, 'id'>) => void;
  onUpdate: (bank: BankAccount) => void;
  onDelete: (id: string) => void;
}

const BanksManager: React.FC<BanksManagerProps> = ({ bankAccounts, onAdd, onUpdate, onDelete }) => {
  const [modal, setModal] = useState<{ show: boolean, editing?: BankAccount }>({ show: false });
  const [formData, setFormData] = useState({ name: '', bankName: COMMON_BANKS[0], balance: 0 });

  const openAdd = () => {
    setFormData({ name: '', bankName: COMMON_BANKS[0], balance: 0 });
    setModal({ show: true });
  };

  const openEdit = (bank: BankAccount) => {
    setFormData({ name: bank.name, bankName: bank.bankName, balance: bank.balance });
    setModal({ show: true, editing: bank });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modal.editing) {
      onUpdate({ ...formData, id: modal.editing.id });
    } else {
      onAdd(formData);
    }
    setModal({ show: false });
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tighter">Cofres e Bancos</h2>
            <p className="text-slate-500 font-medium">Onde seu dinheiro está guardado.</p>
         </div>
         <button onClick={openAdd} className="bg-indigo-600 text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-indigo-100 active:scale-95 uppercase text-[10px] tracking-widest transition-all hover:bg-indigo-700">
            Adicionar Banco
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         {bankAccounts.map(bank => (
            <div key={bank.id} className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-xl shadow-slate-200/40 relative overflow-hidden group hover:shadow-indigo-100 transition-all">
               <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500"></div>
               <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-black text-slate-800">{bank.name}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{bank.bankName}</p>
                  </div>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                    <button onClick={() => openEdit(bank)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => { if(confirm('Excluir esta conta bancária?')) onDelete(bank.id); }} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
               </div>
               <div className="bg-slate-50 p-6 rounded-[24px] border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Saldo em Conta</span>
                  <span className="text-2xl font-black text-indigo-600 tracking-tighter">{formatCurrency(bank.balance)}</span>
               </div>
            </div>
         ))}
      </div>

      {modal.show && (
         <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white w-full max-w-md rounded-[48px] shadow-2xl overflow-hidden p-10 animate-in zoom-in duration-300">
               <h3 className="text-3xl font-black text-slate-800 mb-2 tracking-tighter">
                 {modal.editing ? 'Editar Conta' : 'Nova Conta'}
               </h3>
               <p className="text-slate-500 text-sm font-medium mb-8">Configure os dados bancários para o seu MEI.</p>
               
               <div className="space-y-6">
                  <div>
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Apelido da Conta</label>
                     <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl font-bold shadow-inner" placeholder="Ex: Nubank PJ / Cofre" />
                  </div>
                  <div>
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Instituição Financeira</label>
                     <select value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl font-bold appearance-none shadow-inner">
                        {COMMON_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                     </select>
                  </div>
                  <div>
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Saldo {modal.editing ? 'Atual' : 'Inicial'} (R$)</label>
                     <input required type="number" step="0.01" value={formData.balance || ''} onChange={e => setFormData({...formData, balance: parseFloat(e.target.value)})} className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl font-black text-indigo-600 text-2xl shadow-inner" placeholder="0,00" />
                  </div>
                  
                  <div className="flex space-x-6 pt-6">
                     <button type="button" onClick={() => setModal({ show: false })} className="flex-1 py-5 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Cancelar</button>
                     <button type="submit" className="flex-1 py-5 bg-indigo-600 text-white font-black rounded-[24px] shadow-2xl shadow-indigo-100 uppercase tracking-widest text-[10px] hover:bg-indigo-700 transition-all active:scale-95">
                        Salvar Conta
                     </button>
                  </div>
               </div>
            </form>
         </div>
      )}
    </div>
  );
};

export default BanksManager;
