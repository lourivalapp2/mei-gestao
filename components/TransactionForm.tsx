
import React, { useState } from 'react';
import { Transaction, TransactionType, TransactionStatus, Contact, BankAccount, AppSettings } from '../types';

interface TransactionFormProps {
  type: TransactionType;
  initialData?: Transaction;
  contacts: Contact[];
  bankAccounts: BankAccount[];
  settings: AppSettings;
  onSubmit: (transaction: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ type, initialData, contacts, bankAccounts, settings, onSubmit, onCancel }) => {
  const currentCategories = type === 'INCOME' ? settings.categories.income : settings.categories.expense;
  
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    amount: initialData?.amount || 0,
    date: initialData?.date || new Date().toISOString().split('T')[0],
    dueDate: initialData?.dueDate || new Date().toISOString().split('T')[0],
    category: initialData?.category || currentCategories[0] || 'Outros',
    status: initialData?.status || ('PENDING' as TransactionStatus),
    description: initialData?.description || '',
    paymentMethod: initialData?.paymentMethod || settings.paymentMethods[0] || 'Dinheiro',
    contactId: initialData?.contactId || '',
    bankAccountId: initialData?.bankAccountId || (bankAccounts[0]?.id || '')
  });

  const filteredContacts = contacts.filter(c => 
    type === 'INCOME' ? c.type === 'CLIENT' : c.type === 'SUPPLIER'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.bankAccountId) {
      alert("Por favor, selecione ou cadastre uma conta bancária primeiro.");
      return;
    }
    onSubmit({ ...formData, type });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <form 
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-3xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in slide-in-from-bottom-8 duration-300"
      >
        <div className={`p-10 text-white ${type === 'INCOME' ? 'bg-indigo-600' : 'bg-rose-600'}`}>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Módulo Financeiro</span>
              <h3 className="text-3xl font-black tracking-tighter">
                {initialData ? 'Editar Lançamento' : (type === 'INCOME' ? 'Lançar Receita' : 'Lançar Despesa')}
              </h3>
            </div>
            <button type="button" onClick={onCancel} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[65vh] overflow-y-auto custom-scrollbar">
          <div className="md:col-span-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Título do Lançamento</label>
            <input
              required
              type="text"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all font-bold text-slate-800 text-lg shadow-inner"
              placeholder="Ex: Venda de Consultoria / Aluguel Mensal"
            />
          </div>

          <div className="md:col-span-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Valor (R$)</label>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl">R$</span>
              <input
                required
                type="number"
                step="0.01"
                value={formData.amount || ''}
                onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                className="w-full pl-16 pr-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-black text-2xl text-indigo-600 shadow-inner"
                placeholder="0,00"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Situação Atual</label>
            <select
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value as TransactionStatus })}
              className={`w-full px-6 py-4.5 border rounded-3xl outline-none font-black appearance-none transition-all shadow-inner ${formData.status === 'PAID' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}
            >
              <option value="PENDING">Em Aberto (Pendente)</option>
              <option value="PAID">Já Liquidado (Pago/Recebido)</option>
              <option value="CANCELED">Cancelado</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">{type === 'INCOME' ? 'Cliente' : 'Fornecedor'}</label>
            <select
              required
              value={formData.contactId}
              onChange={e => setFormData({ ...formData, contactId: e.target.value })}
              className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-bold text-slate-700 shadow-inner"
            >
              <option value="">Selecione o contato...</option>
              {filteredContacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Conta / Banco</label>
            <select
              required
              value={formData.bankAccountId}
              onChange={e => setFormData({ ...formData, bankAccountId: e.target.value })}
              className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-bold text-slate-700 shadow-inner"
            >
              <option value="">Escolha a conta...</option>
              {bankAccounts.map(b => <option key={b.id} value={b.id}>{b.name} ({b.bankName})</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Categoria</label>
            <select
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-bold shadow-inner"
            >
              {currentCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              {currentCategories.length === 0 && <option value="Geral">Geral</option>}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Forma de Pagto</label>
            <select
              value={formData.paymentMethod}
              onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })}
              className="w-full px-6 py-4.5 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-bold shadow-inner"
            >
              {settings.paymentMethods.map(m => <option key={m} value={m}>{m}</option>)}
              {settings.paymentMethods.length === 0 && <option value="Outros">Outros</option>}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Data Competência</label>
            <input
              type="date"
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-bold shadow-inner"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Vencimento</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-bold shadow-inner"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Observações Adicionais</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl outline-none h-32 resize-none font-medium shadow-inner"
              placeholder="Notas internas importantes..."
            />
          </div>
        </div>

        <div className="p-10 bg-slate-50 flex space-x-6 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="flex-1 px-8 py-5 text-slate-500 font-bold rounded-3xl hover:bg-slate-200 transition-all uppercase tracking-widest text-[10px]">Cancelar</button>
          <button type="submit" className={`flex-1 px-8 py-5 text-white font-black rounded-3xl transition-all shadow-2xl active:scale-95 uppercase tracking-widest text-xs ${type === 'INCOME' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'}`}>
            {initialData ? 'Atualizar Dados' : 'Efetuar Lançamento'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TransactionForm;
