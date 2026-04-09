
import React, { useState, useRef, useEffect } from 'react';

interface ActionMenuProps {
  onEdit?: () => void;
  onDelete?: () => void;
  onConciliate?: () => void;
  status: 'PENDING' | 'PAID' | 'CANCELED';
  type: 'INCOME' | 'EXPENSE';
}

const ActionMenu: React.FC<ActionMenuProps> = ({ onEdit, onDelete, onConciliate, status, type }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`w-11 h-11 rounded-2xl transition-all duration-300 flex items-center justify-center border-2 ${
          isOpen 
            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100 scale-90' 
            : 'bg-white border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-50 active:scale-95'
        }`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
        </svg>
      </button>

      {isOpen && (
        <div 
          className="absolute z-[100] right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl border border-white/50 rounded-[28px] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.15)] py-3 animate-in fade-in zoom-in duration-200 origin-top-right ring-1 ring-slate-200/50"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-5 py-2 mb-2 border-b border-slate-50">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Gerenciar Lançamento</span>
          </div>

          <div className="px-2 space-y-1">
            {status === 'PENDING' && onConciliate && (
              <button
                onClick={() => { onConciliate(); setIsOpen(false); }}
                className="w-full flex items-center px-4 py-3.5 text-sm text-emerald-600 font-black hover:bg-emerald-50 rounded-2xl transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-100/50 flex items-center justify-center mr-3 group-hover:bg-emerald-100 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                {type === 'INCOME' ? 'Baixar Recebimento' : 'Baixar Pagamento'}
              </button>
            )}
            
            <button
              onClick={() => { onEdit?.(); setIsOpen(false); }}
              className="w-full flex items-center px-4 py-3.5 text-sm text-slate-700 font-bold hover:bg-slate-50 rounded-2xl transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center mr-3 group-hover:bg-white transition-colors">
                <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </div>
              Editar Dados
            </button>

            <button
              onClick={() => { if(confirm('Excluir lançamento?')) onDelete?.(); setIsOpen(false); }}
              className="w-full flex items-center px-4 py-3.5 text-sm text-rose-600 font-black hover:bg-rose-50 rounded-2xl transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-100/50 flex items-center justify-center mr-3 group-hover:bg-rose-100 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </div>
              Remover Lançamento
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionMenu;
