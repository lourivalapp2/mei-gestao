
import React, { useState } from 'react';

interface SettingsManagerProps {
  categories: { income: string[]; expense: string[] };
  paymentMethods: string[];
  onUpdateCategories: (type: 'income' | 'expense', list: string[]) => void;
  onUpdatePaymentMethods: (list: string[]) => void;
}

const SettingsManager: React.FC<SettingsManagerProps> = ({ categories, paymentMethods, onUpdateCategories, onUpdatePaymentMethods }) => {

  const addItem = (type: 'income' | 'expense' | 'payment', val: string) => {
    if (!val.trim()) return;
    if (type === 'income') onUpdateCategories('income', [...categories.income, val]);
    else if (type === 'expense') onUpdateCategories('expense', [...categories.expense, val]);
    else if (type === 'payment') onUpdatePaymentMethods([...paymentMethods, val]);
  };

  const removeItem = (type: 'income' | 'expense' | 'payment', index: number) => {
    if (type === 'income') onUpdateCategories('income', categories.income.filter((_, i) => i !== index));
    else if (type === 'expense') onUpdateCategories('expense', categories.expense.filter((_, i) => i !== index));
    else if (type === 'payment') onUpdatePaymentMethods(paymentMethods.filter((_, i) => i !== index));
  };

  const editItem = (type: 'income' | 'expense' | 'payment', index: number, newVal: string) => {
    if (!newVal.trim()) return;
    if (type === 'income') {
      const newList = [...categories.income];
      newList[index] = newVal;
      onUpdateCategories('income', newList);
    } else if (type === 'expense') {
      const newList = [...categories.expense];
      newList[index] = newVal;
      onUpdateCategories('expense', newList);
    } else if (type === 'payment') {
      const newList = [...paymentMethods];
      newList[index] = newVal;
      onUpdatePaymentMethods(newList);
    }
  };

  const ListEditor = ({ title, items, type, onAdd, onRemove, onEdit, color }: { title: string, items: string[], type: 'income' | 'expense' | 'payment', onAdd: (v: string) => void, onRemove: (i: number) => void, onEdit: (i: number, v: string) => void, color: string }) => {
    const [localVal, setLocalVal] = useState('');
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editingVal, setEditingVal] = useState('');

    const startEditing = (index: number, currentVal: string) => {
      setEditingIndex(index);
      setEditingVal(currentVal);
    };

    const saveEdit = (index: number) => {
      onEdit(index, editingVal);
      setEditingIndex(null);
    };

    return (
      <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-xl shadow-slate-200/40">
        <h4 className="text-lg font-black text-slate-800 mb-6 flex items-center">
          <span className={`w-2 h-6 ${color} rounded-full mr-3`}></span>
          {title}
        </h4>
        <div className="flex space-x-2 mb-6">
          <input 
            type="text" 
            value={localVal} 
            onChange={e => setLocalVal(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (onAdd(localVal), setLocalVal(''))}
            className="flex-1 px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 transition-all text-sm"
            placeholder="Novo item..."
          />
          <button 
            onClick={() => { onAdd(localVal); setLocalVal(''); }}
            className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {items.map((item, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group border border-transparent hover:border-slate-200 transition-all">
              {editingIndex === i ? (
                <div className="flex-1 flex items-center space-x-2">
                  <input 
                    autoFocus
                    type="text" 
                    value={editingVal} 
                    onChange={e => setEditingVal(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && saveEdit(i)}
                    className="flex-1 px-3 py-1.5 bg-white border border-indigo-200 rounded-xl font-bold outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                  <button onClick={() => saveEdit(i)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                  </button>
                  <button onClick={() => setEditingIndex(null)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ) : (
                <>
                  <span className="text-sm font-bold text-slate-700">{item}</span>
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button 
                      onClick={() => startEditing(i, item)} 
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all"
                      title="Editar"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button 
                      onClick={() => { if(confirm(`Deseja remover "${item}"?`)) onRemove(i); }} 
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-white rounded-xl transition-all"
                      title="Excluir"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
          {items.length === 0 && (
            <p className="text-center py-6 text-slate-300 font-bold text-xs uppercase tracking-widest italic">Nenhum item cadastrado</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter mb-2">Configurações de Lançamentos</h2>
          <p className="text-slate-500 font-medium text-lg tracking-tight">Personalize as categorias e formas de pagamento do seu MEI.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <ListEditor 
          title="Categorias de Receita" 
          items={categories.income} 
          type="income"
          onAdd={v => addItem('income', v)} 
          onRemove={i => removeItem('income', i)} 
          onEdit={(i, v) => editItem('income', i, v)}
          color="bg-emerald-500" 
        />
        <ListEditor 
          title="Categorias de Despesa" 
          items={categories.expense} 
          type="expense"
          onAdd={v => addItem('expense', v)} 
          onRemove={i => removeItem('expense', i)} 
          onEdit={(i, v) => editItem('expense', i, v)}
          color="bg-rose-500" 
        />
        <ListEditor 
          title="Meios de Pagamento" 
          items={paymentMethods} 
          type="payment"
          onAdd={v => addItem('payment', v)} 
          onRemove={i => removeItem('payment', i)} 
          onEdit={(i, v) => editItem('payment', i, v)}
          color="bg-indigo-500" 
        />
      </div>
      
      <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex items-start space-x-4 max-w-2xl">
        <div className="p-2 bg-amber-100 text-amber-600 rounded-xl shrink-0">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <div>
           <h4 className="font-black text-amber-800 mb-1">Dica de Gestão</h4>
           <p className="text-sm text-amber-700 font-medium">As alterações feitas aqui serão aplicadas imediatamente aos novos lançamentos. Lançamentos antigos manterão a categoria que tinham no momento do registro.</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsManager;
