import React, { useState, useEffect, useMemo } from 'react';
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
import type { Fabric, Customer, Supplier, Transaction, CashbookEntry, AppSettings, FabricBatch, ColorStock, Purchase } from './types';
import CustomerPage from './components/customers/CustomerPage';
import FabricDetail from './components/inventory/FabricDetail';
import SupplierPage from './components/suppliers/SupplierPage';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, onSnapshot, doc, addDoc, setDoc, deleteDoc, runTransaction } from 'firebase/firestore';


type View = 'dashboard' | 'inventory' | 'inventoryDetail' | 'customers' | 'customerDetail' | 'suppliers' | 'supplierDetail' | 'cashmemo' | 'transactions' | 'cashbook' | 'profitability' | 'settings';
type Theme = 'light' | 'dark';

const App: React.FC = () => {
    // Authentication
    const [user, setUser] = useState<User | null>(null);
    const [loadingAuth, setLoadingAuth] = useState(true);
    
    // UI State
    const [view, setView] = useState<View>('dashboard');
    const [theme, setTheme] = useState<Theme>('light');
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
    const [selectedFabricId, setSelectedFabricId] = useState<string | null>(null);
    const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);

    // Centralized Application Data State
    const [fabrics, setFabrics] = useState<Fabric[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [cashbookEntries, setCashbookEntries] = useState<CashbookEntry[]>([]);
    const [appSettings, setAppSettings] = useState<AppSettings | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoadingAuth(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!user) {
            // Clear all data on logout
            setFabrics([]);
            setCustomers([]);
            setSuppliers([]);
            setTransactions([]);
            setPurchases([]);
            setCashbookEntries([]);
            setAppSettings(null);
            return;
        }

        const unsubscribers = [
            onSnapshot(collection(db, 'fabrics'), snapshot => setFabrics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Fabric)))),
            onSnapshot(collection(db, 'customers'), snapshot => setCustomers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer)))),
            onSnapshot(collection(db, 'suppliers'), snapshot => setSuppliers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Supplier)))),
            onSnapshot(collection(db, 'transactions'), snapshot => setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)))),
            onSnapshot(collection(db, 'purchases'), snapshot => setPurchases(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Purchase)))),
            onSnapshot(collection(db, 'cashbook'), snapshot => setCashbookEntries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CashbookEntry)))),
        ];
        
        const settingsUnsub = onSnapshot(doc(db, 'settings', 'main'), (doc) => {
            if (doc.exists()) {
                setAppSettings(doc.data() as AppSettings);
            } else {
                // Set default settings if none exist
                setAppSettings({ storeName: 'The Fabric Emporium', storeAddress: '456 Textile Road', storePhone: '555-0300', lowStockThreshold: 10, currencySymbol: '৳' });
            }
        });

        unsubscribers.push(settingsUnsub);
        
        return () => unsubscribers.forEach(unsub => unsub());

    }, [user]);


    useEffect(() => {
        document.documentElement.className = theme; // Set class on html element
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };
    
    const handleLogout = () => {
        signOut(auth);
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
    
    const updateInventoryForTransaction = async (transaction: Transaction) => {
        try {
            await runTransaction(db, async (t) => {
                for (const soldItem of transaction.items) {
                    const fabricRef = doc(db, 'fabrics', soldItem.fabricId);
                    const fabricDoc = await t.get(fabricRef);
                    if (!fabricDoc.exists()) throw `Fabric with id ${soldItem.fabricId} does not exist!`;

                    const fabricData = fabricDoc.data() as Omit<Fabric, 'id'>;
                    let quantityToDeduct = soldItem.quantity;
                    fabricData.batches.sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());

                    for (const batch of fabricData.batches) {
                        if (quantityToDeduct === 0) break;
                        const colorStock = batch.items.find((item: ColorStock) => item.colorName.toLowerCase() === soldItem.color.toLowerCase());
                        if (colorStock && colorStock.quantity > 0) {
                            const deductAmount = Math.min(quantityToDeduct, colorStock.quantity);
                            colorStock.quantity -= deductAmount;
                            quantityToDeduct -= deductAmount;
                        }
                    }
                    if (quantityToDeduct > 0) console.warn(`Could not deduct full quantity for ${soldItem.fabricName}. Short by ${quantityToDeduct}.`);
                    t.update(fabricRef, { batches: fabricData.batches });
                }
            });
        } catch (e) {
            console.error("Inventory update transaction failed: ", e);
            alert("Failed to update inventory. The sale was recorded, but stock levels may be incorrect.");
        }
    };

    const handleSaveTransaction = async (transaction: Transaction) => {
        const { id, ...transData } = transaction;
        if (id && transactions.some(t => t.id === id)) {
            await setDoc(doc(db, 'transactions', id), transData);
            // Note: Inventory adjustment for edits is complex and not implemented.
        } else {
            const docRef = await addDoc(collection(db, 'transactions'), transData);
            if(transaction.items && transaction.items.length > 0) {
                await updateInventoryForTransaction({...transaction, id: docRef.id});
            }
        }
    };

    const handleDeleteTransaction = async (transactionId: string) => {
         if (window.confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
            await deleteDoc(doc(db, 'transactions', transactionId));
            // Note: Inventory restoration for deleted transactions is not implemented.
         }
    };

    const handleSavePurchase = async (purchase: Purchase) => {
        const { id, ...purchaseData } = purchase;
        if (id && purchases.some(p => p.id === id)) {
            await setDoc(doc(db, 'purchases', id), purchaseData);
        } else {
            await addDoc(collection(db, 'purchases'), purchaseData);
        }
    };

    const handleDeletePurchase = async (purchaseId: string) => {
        if (window.confirm('Are you sure you want to delete this purchase record?')) {
            await deleteDoc(doc(db, 'purchases', purchaseId));
        }
    };

    const handleSaveSettings = async (settings: AppSettings) => {
        await setDoc(doc(db, 'settings', 'main'), settings);
        alert('Settings saved successfully!');
    };

    const handleRestoreData = (data: any) => {
        alert('Data restore is a complex operation and should be handled via a backend script with Firebase. Manual client-side restore is disabled for data integrity.');
    };
    
    const allData = useMemo(() => ({
        fabrics,
        customers,
        suppliers,
        transactions,
        purchases,
        cashbookEntries,
        settings: appSettings,
    }), [fabrics, customers, suppliers, transactions, purchases, cashbookEntries, appSettings]);

    if (loadingAuth) {
        return <div className="flex items-center justify-center h-screen">Loading...</div>;
    }

    if (!user) {
        return <Login />;
    }
    
    if (!appSettings) {
         return <div className="flex items-center justify-center h-screen">Loading Settings...</div>;
    }

    const renderView = () => {
        switch (view) {
            case 'dashboard':
                return <Dashboard transactions={transactions} customers={customers} fabrics={fabrics} />;
            case 'inventory':
                return <Inventory fabrics={fabrics} onViewFabric={handleViewFabric} />;
            case 'inventoryDetail': {
                 const fabric = fabrics.find(f => f.id === selectedFabricId);
                 if (!fabric) {
                     setView('inventory');
                     return null;
                 }
                 return <FabricDetail fabric={fabric} onBack={() => setView('inventory')} />;
            }
            case 'customers':
                return <Customers customers={customers} transactions={transactions} onViewCustomer={handleViewCustomer} />;
            case 'customerDetail': {
                const customer = customers.find(c => c.id === selectedCustomerId);
                if (!customer) {
                    setView('customers');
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
                return <Suppliers suppliers={suppliers} purchases={purchases} onViewSupplier={handleViewSupplier} />;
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
                return <CashMemo fabrics={fabrics} customers={customers} onCreateTransaction={handleSaveTransaction}/>;
            case 'transactions':
                return <Transactions transactions={transactions} />;
            case 'cashbook':
                return <Cashbook entries={cashbookEntries} />;
            case 'profitability':
                return <Profitability transactions={transactions} />;
            case 'settings':
                return <Settings settings={appSettings} onSaveSettings={handleSaveSettings} theme={theme} toggleTheme={toggleTheme} allData={allData} onRestore={handleRestoreData} />;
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
        </div>
    );
};

export default App;