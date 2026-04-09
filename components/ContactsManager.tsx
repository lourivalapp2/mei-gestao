
import React, { useState } from 'react';
import { Contact, ContactType } from '../types';

interface ContactsManagerProps {
  type: ContactType;
  contacts: Contact[];
  onAdd: (contact: Omit<Contact, 'id'>) => void;
  onUpdate: (contact: Contact) => void;
  onDelete: (id: string) => void;
}

const ContactsManager: React.FC<ContactsManagerProps> = ({ type, contacts, onAdd, onUpdate, onDelete }) => {
  const [showModal, setShowModal] = useState<{ show: boolean, editing?: Contact }>({ show: false });
  const [formData, setFormData] = useState<Omit<Contact, 'id'>>({
    name: '',
    type: type,
    document: '',
    email: '',
    phone: '',
    address: '',
    responsible: '',
    observations: ''
  });

  const filtered = contacts.filter(c => c.type === type);

  const handleOpenAdd = () => {
    setFormData({ 
      name: '', 
      type: type, 
      document: '', 
      email: '', 
      phone: '', 
      address: '', 
      responsible: '', 
      observations: '' 
    });
    setShowModal({ show: true });
  };

  const handleOpenEdit = (contact: Contact) => {
    setFormData({ 
      name: contact.name, 
      type: contact.type, 
      document: contact.document || '', 
      email: contact.email || '', 
      phone: contact.phone || '',
      address: contact.address || '',
      responsible: contact.responsible || '',
      observations: contact.observations || ''
    });
    setShowModal({ show: true, editing: contact });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showModal.editing) onUpdate({ ...formData, id: showModal.editing.id });
    else onAdd(formData);
    setShowModal({ show: false });
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      {/* Header Profissional */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
           <div className="flex items-center space-x-3">
              <div className={`w-3 h-10 rounded-full ${type === 'CLIENT' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
              <h2 className="text-5xl font-black text-slate-800 tracking-tighter">
                {type === 'CLIENT' ? 'Base de Clientes' : 'Base de Fornecedores'}
              </h2>
           </div>
          <p className="text-slate-400 font-bold text-lg tracking-tight ml-6">
            {type === 'CLIENT' ? 'Gestão completa da sua carteira de faturamento.' : 'Controle estratégico de parceiros e suprimentos.'}
          </p>
        </div>
        
        <button onClick={handleOpenAdd} className={`flex items-center space-x-4 px-10 py-6 rounded-[32px] text-white font-black transition-all shadow-2xl hover:translate-y-[-4px] active:scale-95 uppercase tracking-[0.2em] text-xs h-full ${type === 'CLIENT' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M12 4v16m8-8H4" /></svg>
          <span>Novo {type === 'CLIENT' ? 'Cliente' : 'Fornecedor'}</span>
        </button>
      </div>

      {/* Grid de Cards Estilizados */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filtered.length === 0 ? (
          <div className="lg:col-span-3 py-40 text-center bg-white rounded-[48px] border border-slate-200 border-dashed">
             <div className="w-24 h-24 bg-slate-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
             </div>
            <h4 className="text-2xl font-black text-slate-300 tracking-tighter uppercase tracking-[0.1em]">Nenhum registro encontrado</h4>
          </div>
        ) : (
          filtered.map(contact => (
            <div key={contact.id} className="bg-white rounded-[48px] border border-slate-200 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] hover:shadow-indigo-100 transition-all duration-500 group overflow-hidden flex flex-col">
              <div className="p-10 flex-1">
                <div className="flex justify-between items-start mb-8">
                  <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center font-black text-4xl shadow-inner ${type === 'CLIENT' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {contact.name.charAt(0)}
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-2xl border-2 ${type === 'CLIENT' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
                    {type === 'CLIENT' ? 'Atendimento' : 'Suprimento'}
                  </span>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="font-black text-2xl text-slate-800 tracking-tighter leading-tight mb-1 group-hover:text-indigo-600 transition-colors">{contact.name}</h4>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{contact.document || 'Documento pendente'}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 pt-6 border-t border-slate-50">
                    {contact.responsible && (
                      <div className="flex items-center space-x-3">
                        <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        <span className="text-xs font-bold text-slate-500">{contact.responsible}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-3">
                      <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                      <span className="text-xs font-bold text-slate-600">{contact.phone || 'Sem telefone'}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                      <span className="text-xs font-bold text-slate-600 truncate">{contact.email || 'Sem e-mail'}</span>
                    </div>
                    {contact.address && (
                      <div className="flex items-start space-x-3">
                        <svg className="w-4 h-4 text-slate-300 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        <span className="text-[10px] font-medium text-slate-400 leading-relaxed uppercase tracking-wider">{contact.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50/50 border-t border-slate-50 flex items-center space-x-3">
                 <button onClick={() => handleOpenEdit(contact)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 rounded-3xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all active:scale-95 shadow-sm">Alterar Ficha</button>
                 <button onClick={() => { if(confirm('Deseja excluir permanentemente este registro?')) onDelete(contact.id); }} className="p-4 bg-white border border-slate-200 text-slate-400 rounded-3xl hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 transition-all active:scale-90 shadow-sm">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                 </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de Cadastro Completo */}
      {showModal.show && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
           <form onSubmit={handleSubmit} className="bg-white w-full max-w-4xl rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in slide-in-from-bottom-12 duration-500">
              <div className={`p-12 text-white flex justify-between items-center ${type === 'CLIENT' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                 <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Ficha de Cadastro</span>
                    <h3 className="text-4xl font-black tracking-tighter mt-1">{showModal.editing ? 'Atualizar Dados' : `Novo ${type === 'CLIENT' ? 'Cliente' : 'Fornecedor'}`}</h3>
                 </div>
                 <button type="button" onClick={() => setShowModal({ show: false })} className="p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>

              <div className="p-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 max-h-[60vh] overflow-y-auto custom-scrollbar">
                 {/* Seção 1: Identificação */}
                 <div className="lg:col-span-3">
                    <h5 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] border-b border-slate-100 pb-3 mb-6">Informações de Identificação</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="md:col-span-1">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Razão Social / Nome Completo</label>
                          <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl font-bold text-slate-800 focus:ring-4 focus:ring-indigo-50 outline-none transition-all shadow-inner" placeholder="Ex: FinancePro Soluções Digitais" />
                       </div>
                       <div className="md:col-span-1">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">CNPJ / CPF</label>
                          <input type="text" value={formData.document} onChange={e => setFormData({...formData, document: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl font-bold text-slate-800 focus:ring-4 focus:ring-indigo-50 outline-none transition-all shadow-inner" placeholder="00.000.000/0001-00" />
                       </div>
                    </div>
                 </div>

                 {/* Seção 2: Contato e Responsável */}
                 <div className="md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Pessoa de Contato / Responsável</label>
                    <input type="text" value={formData.responsible} onChange={e => setFormData({...formData, responsible: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl font-bold text-slate-800 shadow-inner" placeholder="Ex: Gerente Comercial" />
                 </div>
                 <div className="md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">WhatsApp / Telefone</label>
                    <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl font-bold text-slate-800 shadow-inner" placeholder="(00) 00000-0000" />
                 </div>
                 <div className="md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">E-mail Corporativo</label>
                    <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl font-bold text-slate-800 shadow-inner" placeholder="contato@empresa.com" />
                 </div>

                 {/* Seção 3: Endereço */}
                 <div className="lg:col-span-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Endereço Completo (Rua, Número, Bairro, Cidade/UF)</label>
                    <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl font-bold text-slate-800 shadow-inner" placeholder="Av. Principal, 1000 - Centro, São Paulo/SP" />
                 </div>

                 {/* Seção 4: Notas */}
                 <div className="lg:col-span-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Observações Estratégicas</label>
                    <textarea value={formData.observations} onChange={e => setFormData({...formData, observations: e.target.value})} className="w-full px-6 py-6 bg-slate-50 border border-slate-200 rounded-[32px] font-medium text-slate-700 h-32 resize-none shadow-inner" placeholder="Detalhes sobre condições de pagamento, preferências ou histórico..." />
                 </div>
              </div>

              <div className="p-12 bg-slate-50 flex space-x-8 border-t border-slate-100">
                 <button type="button" onClick={() => setShowModal({ show: false })} className="flex-1 py-7 text-slate-500 font-black uppercase tracking-[0.2em] text-[10px] hover:text-slate-800 transition-colors">Descartar Alterações</button>
                 <button type="submit" className={`flex-1 py-7 text-white font-black rounded-[32px] shadow-2xl transition-all uppercase tracking-[0.2em] text-xs active:scale-95 ${type === 'CLIENT' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'}`}>Confirmar e Salvar Cadastro</button>
              </div>
           </form>
        </div>
      )}
    </div>
  );
};

export default ContactsManager;
