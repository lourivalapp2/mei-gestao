
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import TransactionForm from './components/TransactionForm';
import AIConsultant from './components/AIConsultant';
import ContactsManager from './components/ContactsManager';
import Movimentacoes from './components/Movimentacoes';
import BanksManager from './components/BanksManager';
import ConciliateModal from './components/ConciliateModal';
import SettingsManager from './components/SettingsManager';
import BankStatement from './components/BankStatement';
import BillingReport from './components/BillingReport';
import { CATEGORIES, PAYMENT_METHODS } from './constants';
import { Transaction, User, FinancialSummary, TransactionType, Contact, BankAccount, AppSettings } from './types';

const INITIAL_USER: User = {
  id: 'user_1',
  name: 'Maria Silva',
  email: 'maria@decor.com.br',
  businessName: 'Maria Decor MEI',
};

const INITIAL_BANKS: BankAccount[] = [
  { id: 'b1', name: 'Nubank PJ', bankName: 'Nubank', balance: 6000.50 },
  { id: 'b2', name: 'Caixa Interna', bankName: 'Dinheiro', balance: 250.00 }
];

const INITIAL_CONTACTS: Contact[] = [
  { id: 'c1', name: 'João das Tintas', type: 'SUPPLIER', document: '12.345.678/0001-90' },
  { id: 'c2', name: 'Ana Souza', type: 'CLIENT', document: '123.456.789-00' }
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't_1',
    title: 'Consultoria de Design',
    amount: 1500.00,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    category: 'Prestação de Serviços',
    type: 'INCOME',
    status: 'PAID',
    contactId: 'c2',
    bankAccountId: 'b1',
    paymentMethod: 'PIX',
    description: 'Projeto de identidade visual concluído.'
  },
  {
    id: 't_2',
    title: 'Aluguel Escritório',
    amount: 700.00,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    category: 'Aluguel / Condomínio',
    type: 'EXPENSE',
    status: 'PAID',
    contactId: 'c1',
    bankAccountId: 'b1',
    paymentMethod: 'Boleto Bancário',
    description: 'Parcela ref. ao mês atual.'
  },
  {
    id: 't_3',
    title: 'Venda de Materiais Decor',
    amount: 3000.00,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    category: 'Venda de Produtos',
    type: 'INCOME',
    status: 'PENDING',
    contactId: 'c2',
    bankAccountId: 'b1',
    paymentMethod: 'Cartão de Crédito',
    description: 'Aguardando compensação do adquirente.'
  }
];

const INITIAL_SETTINGS: AppSettings = {
  categories: {
    income: CATEGORIES.INCOME,
    expense: CATEGORIES.EXPENSE
  },
  paymentMethods: PAYMENT_METHODS
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(INITIAL_BANKS);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  
  const [showForm, setShowForm] = useState<{ show: boolean, type: TransactionType, editing?: Transaction }>({ show: false, type: 'INCOME' });
  const [showConciliate, setShowConciliate] = useState<{ show: boolean, transaction?: Transaction }>({ show: false });

  // Persistence
  useEffect(() => {
    const savedT = localStorage.getItem('fp_transactions');
    const savedC = localStorage.getItem('fp_contacts');
    const savedB = localStorage.getItem('fp_banks');
    const savedS = localStorage.getItem('fp_settings');
    
    if (savedT) setTransactions(JSON.parse(savedT));
    else setTransactions(INITIAL_TRANSACTIONS);
    
    if (savedC) setContacts(JSON.parse(savedC));
    if (savedB) setBankAccounts(JSON.parse(savedB));
    if (savedS) setSettings(JSON.parse(savedS));
  }, []);

  useEffect(() => {
    localStorage.setItem('fp_transactions', JSON.stringify(transactions));
    localStorage.setItem('fp_contacts', JSON.stringify(contacts));
    localStorage.setItem('fp_banks', JSON.stringify(bankAccounts));
    localStorage.setItem('fp_settings', JSON.stringify(settings));
  }, [transactions, contacts, bankAccounts, settings]);

  const summary = useMemo((): FinancialSummary => {
    const paidInc = transactions.filter(t => t.type === 'INCOME' && t.status === 'PAID').reduce((a, b) => a + b.amount, 0);
    const paidExp = transactions.filter(t => t.type === 'EXPENSE' && t.status === 'PAID').reduce((a, b) => a + b.amount, 0);
    const pendInc = transactions.filter(t => t.type === 'INCOME' && t.status === 'PENDING').reduce((a, b) => a + b.amount, 0);
    const pendExp = transactions.filter(t => t.type === 'EXPENSE' && t.status === 'PENDING').reduce((a, b) => a + b.amount, 0);
    const totalBankBalance = bankAccounts.reduce((a, b) => a + b.balance, 0);

    return {
      totalBalance: totalBankBalance,
      totalPayable: pendExp,
      totalReceivable: pendInc,
      monthlyCashFlow: paidInc - paidExp
    };
  }, [transactions, bankAccounts]);

  const handleSaveTransaction = (data: Omit<Transaction, 'id'>) => {
    if (showForm.editing) {
      const oldT = showForm.editing;
      // Reverter efeito no banco se estava PAGO
      if (oldT.status === 'PAID') {
        updateBankBalance(oldT.bankAccountId, oldT.type === 'INCOME' ? -oldT.amount : oldT.amount);
      }
      // Aplicar novo efeito no banco se novo status é PAGO
      if (data.status === 'PAID') {
        updateBankBalance(data.bankAccountId, data.type === 'INCOME' ? data.amount : -data.amount);
      }
      setTransactions(prev => prev.map(t => t.id === oldT.id ? { ...data, id: oldT.id } : t));
    } else {
      const newT: Transaction = { ...data, id: 't_' + Date.now() };
      setTransactions(prev => [newT, ...prev]);
      if (newT.status === 'PAID') {
        updateBankBalance(newT.bankAccountId, newT.type === 'INCOME' ? newT.amount : -newT.amount);
      }
    }
    setShowForm({ show: false, type: 'INCOME' });
  };

  const updateBankBalance = (bankId: string, diff: number) => {
    setBankAccounts(prev => prev.map(b => b.id === bankId ? { ...b, balance: b.balance + diff } : b));
  };

  const handleDeleteTransaction = (id: string) => {
    const t = transactions.find(t => t.id === id);
    if (t && t.status === 'PAID') {
      updateBankBalance(t.bankAccountId, t.type === 'INCOME' ? -t.amount : t.amount);
    }
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleConciliate = (date: string, bankId: string) => {
    const t = showConciliate.transaction;
    if (!t) return;
    setTransactions(prev => prev.map(item => 
      item.id === t.id ? { ...item, status: 'PAID', date, bankAccountId: bankId } : item
    ));
    updateBankBalance(bankId, t.type === 'INCOME' ? t.amount : -t.amount);
    setShowConciliate({ show: false });
  };

  const updateCategories = (type: 'income' | 'expense', list: string[]) => {
    setSettings(prev => ({ ...prev, categories: { ...prev.categories, [type]: list } }));
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={INITIAL_USER}>
      {activeTab === 'dashboard' && <Dashboard transactions={transactions} summary={summary} />}
      
      {(activeTab === 'receivables' || activeTab === 'payables') && (
        <TransactionList 
          type={activeTab === 'receivables' ? 'INCOME' : 'EXPENSE'} 
          transactions={transactions} 
          contacts={contacts} 
          bankAccounts={bankAccounts}
          onAdd={() => setShowForm({ show: true, type: activeTab === 'receivables' ? 'INCOME' : 'EXPENSE' })}
          onEdit={(t) => setShowForm({ show: true, type: t.type, editing: t })}
          onConciliate={(t) => setShowConciliate({ show: true, transaction: t })}
          onUpdateStatus={() => {}} 
          onDelete={handleDeleteTransaction}
        />
      )}

      {activeTab === 'banking' && (
        <Movimentacoes 
          transactions={transactions} 
          contacts={contacts} 
          onEdit={(t) => setShowForm({ show: true, type: t.type, editing: t })}
          onDelete={handleDeleteTransaction}
        />
      )}

      {activeTab === 'statement' && (
        <BankStatement 
          transactions={transactions} 
          bankAccounts={bankAccounts} 
          contacts={contacts} 
        />
      )}

      {activeTab === 'billing' && (
        <BillingReport transactions={transactions} />
      )}
      
      {activeTab === 'banks' && (
        <BanksManager 
          bankAccounts={bankAccounts} 
          onAdd={(b) => setBankAccounts(p => [...p, { ...b, id: 'b_' + Date.now() }])} 
          onUpdate={(b) => setBankAccounts(p => p.map(item => item.id === b.id ? b : item))}
          onDelete={(id) => setBankAccounts(p => p.filter(b => b.id !== id))} 
        />
      )}

      {activeTab === 'clients' && (
        <ContactsManager 
          type="CLIENT"
          contacts={contacts} 
          onAdd={(c) => setContacts(p => [...p, { ...c, id: 'c_' + Date.now() }])} 
          onUpdate={(c) => setContacts(p => p.map(item => item.id === c.id ? c : item))}
          onDelete={(id) => setContacts(p => p.filter(c => c.id !== id))} 
        />
      )}

      {activeTab === 'suppliers' && (
        <ContactsManager 
          type="SUPPLIER"
          contacts={contacts} 
          onAdd={(c) => setContacts(p => [...p, { ...c, id: 'c_' + Date.now() }])} 
          onUpdate={(c) => setContacts(p => p.map(item => item.id === c.id ? c : item))}
          onDelete={(id) => setContacts(p => p.filter(c => c.id !== id))} 
        />
      )}

      {activeTab === 'settings' && (
        <SettingsManager 
          categories={settings.categories} 
          paymentMethods={settings.paymentMethods}
          onUpdateCategories={updateCategories}
          onUpdatePaymentMethods={list => setSettings(prev => ({ ...prev, paymentMethods: list }))}
        />
      )}

      {activeTab === 'ai' && <AIConsultant transactions={transactions} />}

      {showForm.show && (
        <TransactionForm 
          type={showForm.type} 
          initialData={showForm.editing}
          contacts={contacts} 
          bankAccounts={bankAccounts}
          settings={settings}
          onSubmit={handleSaveTransaction} 
          onCancel={() => setShowForm({ show: false, type: 'INCOME' })} 
        />
      )}

      {showConciliate.show && showConciliate.transaction && (
        <ConciliateModal 
          transaction={showConciliate.transaction}
          bankAccounts={bankAccounts}
          onConfirm={handleConciliate}
          onCancel={() => setShowConciliate({ show: false })}
        />
      )}
    </Layout>
  );
};

export default App;
