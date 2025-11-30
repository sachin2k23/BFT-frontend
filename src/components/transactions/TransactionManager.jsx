import React, { useState, useEffect } from 'react';
import './TransactionManager.css';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/calculations';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Target,
  Search,
  Filter,
  Calendar,
  DollarSign
} from 'lucide-react';
import { createTransaction, getTransactions } from '../../api/transactions';

// CATEGORY → backend ID mapping
const CATEGORY_MAP = {
  investment: {
    "Equipment": 1,
    "Technology": 2,
    "Marketing": 3,
    "Training": 4,
    "Research": 5
  },
  expense: {
    "Office Supplies": 6,
    "Utilities": 7,
    "Travel": 8,
    "Meals": 9,
    "Software": 10,
    "Services": 11
  },
  sale: {
    "Product Sales": 12,
    "Service Revenue": 13,
    "Consulting": 14,
    "Licensing": 15,
    "Other Revenue": 16
  }
};

export const TransactionManager = ({ onNavigate }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('expense');
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    description: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = {
    investment: ['Equipment', 'Technology', 'Marketing', 'Training', 'Research'],
    expense: ['Office Supplies', 'Utilities', 'Travel', 'Meals', 'Software', 'Services'],
    sale: ['Product Sales', 'Service Revenue', 'Consulting', 'Licensing', 'Other Revenue']
  };

  // Load transactions from backend
  useEffect(() => {
    if (user) {
      loadTransactions();
    }
  }, [user]);

  const loadTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (err) {
      console.error("Failed to load transactions:", err);
    }
  };

  useEffect(() => {
    setFormData(prev => ({ ...prev, type: activeTab }));
  }, [activeTab]);


  // Backend submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const categoryId = CATEGORY_MAP[formData.type][formData.category];
    if (!categoryId) {
      alert("Invalid category selected.");
      return;
    }

    const amountNum = Number(formData.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert("Enter a valid amount");
      return;
    }

    try {
      await createTransaction({
        amount: amountNum,
        note: formData.description,
        category_id: categoryId,
        account_id: 1,   // default for now (you can extend later)
        date: formData.date
      });

      await loadTransactions();
      setShowForm(false);

      setFormData({
        type: activeTab,
        amount: "",
        description: "",
        category: "",
        date: new Date().toISOString().split("T")[0]
      });

    } catch (err) {
      console.error(err);
      alert("Failed to create transaction");
    }
  };


  const filteredTransactions = transactions.filter(t => {
    const matchesType = t.category.type === activeTab;
    const matchesCategory = filterCategory === 'all' || t.category.name === filterCategory;
    const matchesSearch =
      t.note?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category.name.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesType && matchesCategory && matchesSearch;
  });

  const todayTransactions = filteredTransactions.filter(t =>
    new Date(t.date).toDateString() === new Date().toDateString()
  );

  const todayTotal = todayTransactions.reduce((sum, t) => sum + t.amount, 0);

  const tabs = [
    { id: 'investment', label: 'Investments', icon: Target, color: 'blue' },
    { id: 'expense', label: 'Expenses', icon: TrendingDown, color: 'red' },
    { id: 'sale', label: 'Sales', icon: TrendingUp, color: 'green' }
  ];

  const currentTab = tabs.find(tab => tab.id === activeTab);

  return (
    <div className="space-y-8">
      
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Daily Finance Tracking</h1>
        <Button onClick={() => setShowForm(true)}>
          <Plus style={{ width: '1rem', height: '1rem', marginRight: '0.5rem' }} />
          Add {currentTab.label.slice(0, -1)}
        </Button>
      </div>

      {/* Summary */}
      <Card>
        <div className="summary-card">
          <div className="summary-card-content">
            <div className="summary-card-info">
              <h3>Today's {currentTab.label}</h3>
              <p>{formatCurrency(todayTotal)}</p>
            </div>
            <div className={`summary-card-icon ${currentTab.color}`}>
              <currentTab.icon style={{ width: '2rem', height: '2rem' }} />
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="tabs-container">
        <nav className="tabs-nav">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              >
                <Icon style={{ width: '1.25rem', height: '1.25rem' }} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative" style={{ flex: 1 }}>
          <Search className="search-icon" />
          <Input
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>

        <Select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          options={[
            { value: 'all', label: 'All Categories' },
            ...categories[activeTab].map(c => ({ value: c, label: c }))
          ]}
          className="sm:w-48"
        />
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="modal-overlay">
          <Card className="modal-content">
            <CardHeader>
              <CardTitle>
                Add New {currentTab.label.slice(0, -1)}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">

                <Input
                  label="Amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  required
                />

                <Input
                  label="Description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  required
                />

                <Select
                  label="Category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  options={categories[activeTab].map(c => ({ value: c, label: c }))}
                  required
                />

                <Input
                  label="Date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  required
                />

                <div className="flex space-x-4" style={{ paddingTop: '1rem' }}>
                  <Button type="submit" style={{ flex: 1 }}>
                    <DollarSign className="mr-2" />
                    Add Transaction
                  </Button>
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle>
            <currentTab.icon className="mr-2" />
            {currentTab.label} History
          </CardTitle>
        </CardHeader>

        <CardContent style={{ padding: 0 }}>
          {filteredTransactions.length > 0 ? (

            <div>
              {filteredTransactions.map(t => (
                <div key={t.id} className="transaction-row">
                  
                  <div style={{ flex: 1 }}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">{t.note}</h3>
                      <p className="text-lg font-semibold">
                        {formatCurrency(t.amount)}
                      </p>
                    </div>

                    <div className="transaction-meta">
                      <span className="flex items-center">
                        <Filter className="meta-icon" />
                        {t.category.name}
                      </span>

                      <span className="flex items-center">
                        <Calendar className="meta-icon" />
                        {new Date(t.date).toLocaleDateString()}
                      </span>
                    </div>

                  </div>

                </div>
              ))}
            </div>

          ) : (
            <div className="empty-state">
              <currentTab.icon className="empty-state-icon" />
              <p className="empty-state-text">
                No {currentTab.label.toLowerCase()} recorded yet
              </p>
              <Button 
                onClick={() => setShowForm(true)}
                variant="outline"
                style={{ marginTop: '1rem' }}
              >
                <Plus />
                Add First {currentTab.label.slice(0, -1)}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
};
