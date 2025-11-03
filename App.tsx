import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/dashboard/Dashboard';
import Inventory from './components/inventory/Inventory';
import Customers from './components/customers/Customers';
import Suppliers from './components/suppliers/Suppliers';
import CashMemo from './components/cashmemo/CashMemo';
import Transactions from './components/transactions/Transactions';
import Cashbook from './components/cashbook/Cashbook';
import Profitability from './components/profitability/Profitability';
import Settings from './components/settings/Settings';
import Login from './components/auth/Login';
import { mockFabrics, mockCustomers, mockSuppliers, mockTransactions, mockCashbookEntries, mockSettings, mockPurchases } from './data';
import type { Fabric, Customer, Supplier, Transaction, CashbookEntry, AppSettings, FabricBatch, ColorStock, Purchase } from './types';
import CustomerPage from './components/customers/CustomerPage';
import FabricDetail from './components/inventory/FabricDetail';
import GeminiChat from './components/gemini/GeminiChat';
import SupplierPage from './components/suppliers/SupplierPage';


type View = 'dashboard' | 'inventory' | 'inventoryDetail' | 'customers' | 'customerDetail' | 'suppliers' | 'supplierDetail' | 'cashmemo' | 'transactions' | 'cashbook' | 'profitability' | 'settings';
type Theme = 'light' | 'dark';

const App: React.FC = () => {
    // Authentication
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    
    // UI State
    const [view, setView] = useState<View>('dashboard');
    const [theme, setTheme] = useState<Theme>('light');
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
    const [selectedFabricId, setSelectedFabricId] = useState<string | null>(null);
    const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);

    useEffect(() => {
        document.documentElement.classList.add(theme);
    }, []);


    // Centralized Application Data State
    const [fabrics, setFabrics] = useState<Fabric[]>(mockFabrics);
    const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
    const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
    const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
    const [purchases, setPurchases] = useState<Purchase[]>(mockPurchases);
    const [cashbookEntries, setCashbookEntries] = useState<CashbookEntry[]>(mockCashbookEntries);
    const [appSettings, setAppSettings] = useState<AppSettings>(mockSettings);


    const toggleTheme = () => {
        setTheme(prevTheme => {
            const newTheme = prevTheme === 'light' ? 'dark' : 'light';
            document.documentElement.classList.remove(prevTheme);
            document.documentElement.classList.add(newTheme);
            return newTheme;
        });
    };
    
    const handleLogin = () => {
        setIsAuthenticated(true);
    };
    
    const handleLogout = () => {
        setIsAuthenticated(false);
    };
    
    const handleViewCustomer = (customerId: string) => {
        setSelectedCustomerId(customerId);
        setView('customerDetail');
    };

    const handleViewSupplier = (supplierId: string) => {
        setSelectedSupplierId(supplierId);
        setView('supplierDetail');
    };
    
    const handleViewFabric = (fabricId: string) => {
        setSelectedFabricId(fabricId);
        setView('inventoryDetail');
    };
    
    // NOTE: This function only handles inventory deduction. A real-world app
    // would need more complex logic to handle inventory adjustments for edited
    // or deleted transactions.
    const updateInventoryForTransaction = (transaction: Transaction) => {
        const updatedFabrics = JSON.parse(JSON.stringify(fabrics)); 

        transaction.items.forEach(soldItem => {
            const fabricToUpdate: Fabric | undefined = updatedFabrics.find((f: Fabric) => f.id === soldItem.fabricId);
            if (!fabricToUpdate) return;

            let quantityToDeduct = soldItem.quantity;

            fabricToUpdate.batches.sort((a: FabricBatch, b: FabricBatch) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());

            for (const batch of fabricToUpdate.batches) {
                if (quantityToDeduct === 0) break;
                const colorStock: ColorStock | undefined = batch.items.find((item: ColorStock) => item.colorName.toLowerCase() === soldItem.color.toLowerCase());

                if (colorStock && colorStock.quantity > 0) {
                    const availableInBatch = colorStock.quantity;
                    const deductAmount = Math.min(quantityToDeduct, availableInBatch);
                    
                    colorStock.quantity -= deductAmount;
                    quantityToDeduct -= deductAmount;
                }
            }
        });
        setFabrics(updatedFabrics);
    }

    const handleCreateTransaction = (newTransaction: Transaction) => {
        setTransactions(prev => [newTransaction, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        updateInventoryForTransaction(newTransaction);
    };
    
    const handleSaveTransaction = (transactionToSave: Transaction) => {
        const isEditing = transactions.some(t => t.id === transactionToSave.id);
        if (isEditing) {
            setTransactions(prev => prev.map(t => t.id === transactionToSave.id ? transactionToSave : t).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            // Note: Inventory adjustment for edits is complex and not implemented here.
            // A real app would reverse the original transaction's stock impact and apply the new one.
        } else {
            handleCreateTransaction(transactionToSave);
        }
    };

    const handleDeleteTransaction = (transactionId: string) => {
         if (window.confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
            setTransactions(prev => prev.filter(t => t.id !== transactionId));
            // Note: Inventory restoration for deleted transactions is not implemented.
         }
    };

    const handleSavePurchase = (purchaseToSave: Purchase) => {
        const isEditing = purchases.some(p => p.id === purchaseToSave.id);
        if (isEditing) {
            setPurchases(prev => prev.map(p => p.id === purchaseToSave.id ? purchaseToSave : p).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        } else {
            setPurchases(prev => [purchaseToSave, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        }
        // Here you might want to add logic to update inventory based on the purchase
    };

    const handleDeletePurchase = (purchaseId: string) => {
        if (window.confirm('Are you sure you want to delete this purchase record?')) {
            setPurchases(prev => prev.filter(p => p.id !== purchaseId));
        }
    };

    const handleRestoreData = (data: any) => {
        // Add validation here in a real app
        if (data.fabrics && data.customers && data.suppliers && data.transactions && data.cashbookEntries && data.settings) {
            setFabrics(data.fabrics);
            setCustomers(data.customers);
            setSuppliers(data.suppliers);
            setTransactions(data.transactions);
            setPurchases(data.purchases || []); // Handle missing purchases in old backups
            setCashbookEntries(data.cashbookEntries);
            setAppSettings(data.settings);
            alert('Data restored successfully!');
        } else {
            alert('Invalid backup file format.');
        }
    };
    
    const allData = {
        fabrics,
        customers,
        suppliers,
        transactions,
        purchases,
        cashbookEntries,
        settings: appSettings,
    };

    if (!isAuthenticated) {
        return <Login onLoginSuccess={handleLogin} />;
    }

    const renderView = () => {
        switch (view) {
            case 'dashboard':
                return <Dashboard transactions={transactions} customers={customers} fabrics={fabrics} />;
            case 'inventory':
                return <Inventory fabrics={fabrics} setFabrics={setFabrics} onViewFabric={handleViewFabric} />;
            case 'inventoryDetail': {
                 const fabric = fabrics.find(f => f.id === selectedFabricId);
                 if (!fabric) {
                     setView('inventory');
                     return null;
                 }
                 return <FabricDetail fabric={fabric} onBack={() => setView('inventory')} />;
            }
            case 'customers':
                return <Customers customers={customers} setCustomers={setCustomers} transactions={transactions} onViewCustomer={handleViewCustomer} />;
            case 'customerDetail': {
                const customer = customers.find(c => c.id === selectedCustomerId);
                if (!customer) {
                    setView('customers'); // safety check
                    return null;
                }
                const customerTransactions = transactions.filter(t => t.customerId === selectedCustomerId);
                return (
                    <CustomerPage 
                        customer={customer}
                        transactions={customerTransactions}
                        fabrics={fabrics}
                        onBack={() => setView('customers')}
                        onSaveTransaction={handleSaveTransaction}
                        onDeleteTransaction={handleDeleteTransaction}
                    />
                );
            }
            case 'suppliers':
                return <Suppliers suppliers={suppliers} setSuppliers={setSuppliers} purchases={purchases} onViewSupplier={handleViewSupplier} />;
            case 'supplierDetail': {
                const supplier = suppliers.find(s => s.id === selectedSupplierId);
                if (!supplier) {
                    setView('suppliers');
                    return null;
                }
                const supplierPurchases = purchases.filter(p => p.supplierId === selectedSupplierId);
                return (
                    <SupplierPage
                        supplier={supplier}
                        purchases={supplierPurchases}
                        onBack={() => setView('suppliers')}
                        onSavePurchase={handleSavePurchase}
                        onDeletePurchase={handleDeletePurchase}
                    />
                );
            }
            case 'cashmemo':
                return <CashMemo fabrics={fabrics} customers={customers} onCreateTransaction={handleCreateTransaction}/>;
            case 'transactions':
                return <Transactions transactions={transactions} />;
            case 'cashbook':
                return <Cashbook entries={cashbookEntries} setEntries={setCashbookEntries} />;
            case 'profitability':
                return <Profitability transactions={transactions} />;
            case 'settings':
                return <Settings settings={appSettings} setSettings={setAppSettings} theme={theme} toggleTheme={toggleTheme} allData={allData} onRestore={handleRestoreData} />;
            default:
                return <Dashboard transactions={transactions} customers={customers} fabrics={fabrics} />;
        }
    };

    const viewTitles: Record<View, string> = {
        dashboard: 'Dashboard',
        inventory: 'Inventory Management',
        inventoryDetail: 'Fabric Details',
        customers: 'Customer Management',
        customerDetail: 'Customer Details',
        suppliers: 'Supplier Management',
        supplierDetail: 'Supplier Details',
        cashmemo: 'Create Cash Memo',
        transactions: 'Transaction History',
        cashbook: 'Cashbook',
        profitability: 'Profitability Analysis',
        settings: 'Settings',
    };

    return (
        <div className={`flex h-screen bg-background text-foreground ${theme}`}>
            <Sidebar currentView={view} setView={setView} />
            <div className="flex flex-col flex-1 overflow-hidden">
                <Header title={viewTitles[view]} onLogout={handleLogout} />
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
                    {renderView()}
                </main>
            </div>
            <GeminiChat allData={allData} />
        </div>
    );
};

export default App;