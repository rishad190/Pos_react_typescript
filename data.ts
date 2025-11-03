
import type { Fabric, Customer, Transaction, Supplier, CashbookEntry, AppSettings, Purchase } from './types';

export const mockFabrics: Fabric[] = [
    {
        id: 'fab001',
        name: 'Jimmy Chu',
        code: 'JC-01',
        category: 'Designer',
        unit: 'piece',
        description: 'A popular, high-quality fabric.',
        lowStockThreshold: 20,
        batches: [
            { 
                id: 'b01', 
                containerNo: 'C-001',
                purchaseDate: '2023-10-15', 
                costPerPiece: 850,
                items: [
                    { colorName: 'Red', quantity: 100 },
                    { colorName: 'Blue', quantity: 100 },
                    { colorName: 'Green', quantity: 100 },
                    { colorName: 'Black', quantity: 100 },
                    { colorName: 'White', quantity: 100 },
                    { colorName: 'Yellow', quantity: 100 },
                    { colorName: 'Purple', quantity: 100 },
                    { colorName: 'Orange', quantity: 100 },
                ]
            },
            { 
                id: 'b02', 
                containerNo: 'C-002',
                purchaseDate: '2023-11-20', 
                costPerPiece: 860,
                items: [
                    { colorName: 'Red', quantity: 50 },
                    { colorName: 'Blue', quantity: 50 },
                    { colorName: 'Gold', quantity: 150 },
                    { colorName: 'Silver', quantity: 150 },
                ]
            },
        ],
    },
    {
        id: 'fab002',
        name: 'Weightless Georgette',
        code: 'WG-05',
        category: 'Georgette',
        unit: 'piece',
        description: 'Light and airy georgette fabric.',
        lowStockThreshold: 20,
        batches: [
            { 
                id: 'b03', 
                containerNo: 'C-003',
                purchaseDate: '2023-09-01', 
                costPerPiece: 450,
                items: [
                     { colorName: 'Pink', quantity: 80 },
                     { colorName: 'Sky Blue', quantity: 40 },
                ]
            },
        ],
    },
    {
        id: 'fab003',
        name: 'Velvet',
        code: 'V-12',
        category: 'Velvet',
        unit: 'piece',
        description: 'Plush and luxurious velvet.',
        lowStockThreshold: 10,
        batches: [
            { 
                id: 'b04', 
                containerNo: 'C-004',
                purchaseDate: '2023-12-05', 
                costPerPiece: 1200,
                items: [
                    { colorName: 'Royal Blue', quantity: 50 },
                    { colorName: 'Maroon', quantity: 75 },
                ]
            },
        ],
    },
];

export const mockCustomers: Customer[] = [
    { id: 'cust001', name: 'Alice Johnson', phone: '555-0101', address: '123 Maple St' },
    { id: 'cust002', name: 'Bob Williams', phone: '555-0102', address: '456 Oak Ave' },
    { id: 'cust003', name: 'Charlie Brown', phone: '555-0103', address: '789 Pine Ln' },
];

export const mockSuppliers: Supplier[] = [
    { id: 'sup001', name: 'Fabricorp', phone: '555-0201', address: '101 Textile Way, Weave City' },
    { id: 'sup002', name: 'Weavers Inc.', phone: '555-0202', address: '202 Loom Lane, Spool Town' },
    { id: 'sup003', name: 'Silky Smooth Supplies', phone: '555-0203', address: '303 Thread Ct, Satinburg' },
];


export const mockTransactions: Transaction[] = [
    {
        id: 'txn001',
        memoNo: 'M-202401',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        customerId: 'cust001',
        customerName: 'Alice Johnson',
        items: [{ fabricId: 'fab001', fabricName: 'Jimmy Chu', color: 'Red', quantity: 5, unitPrice: 1200, subtotal: 6000 }],
        total: 6000.00,
        deposit: 6000.00,
        due: 0.00,
        profit: 1750,
    },
    {
        id: 'txn002',
        memoNo: 'M-202402',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        customerId: 'cust002',
        customerName: 'Bob Williams',
        items: [
            { fabricId: 'fab002', fabricName: 'Weightless Georgette', color: 'Pink', quantity: 10, unitPrice: 600, subtotal: 6000.00 },
        ],
        total: 6000.00,
        deposit: 4000.00,
        due: 2000.00,
        profit: 1500,
    },
];

export const mockPurchases: Purchase[] = [
    {
        id: 'pur001',
        referenceNo: 'FC-INV-1023',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        supplierId: 'sup001',
        supplierName: 'Fabricorp',
        items: [],
        total: 50000.00,
        paid: 25000.00,
        due: 25000.00,
        details: 'Stock replenishment for winter collection'
    },
    {
        id: 'pur002',
        referenceNo: 'WI-INV-822',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        supplierId: 'sup002',
        supplierName: 'Weavers Inc.',
        items: [],
        total: 32000.00,
        paid: 32000.00,
        due: 0.00,
        details: 'Georgette and silk fabrics'
    },
    {
        id: 'pur003',
        referenceNo: 'PAY-1023',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        supplierId: 'sup001',
        supplierName: 'Fabricorp',
        items: [],
        total: 0,
        paid: 10000.00,
        due: -10000.00,
        details: 'Partial payment for FC-INV-1023'
    }
];


export const mockCashbookEntries: CashbookEntry[] = [
    { id: 'cb001', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Payment for Memo M-202401', category: 'Sales', amount: 6000.00 },
    { id: 'cb002', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Deposit for M-202402', category: 'Sales', amount: 4000.00 },
    { id: 'cb003', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'expense', description: 'Shop Rent', category: 'Overhead', amount: 500.00 },
    { id: 'cb004', date: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Sale Memo M-202312A', category: 'Sales', amount: 1250.00 },
    { id: 'cb005', date: new Date(Date.now() - 36 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'expense', description: 'Electricity Bill', category: 'Utilities', amount: 150.00 },
    { id: 'cb006', date: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Sale Memo M-202312B', category: 'Sales', amount: 3200.00 },
    { id: 'cb007', date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'expense', description: 'Supplier Payment to Fabricorp', category: 'Purchases', amount: 10000.00 },
    { id: 'cb008', date: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Sale Memo M-202311A', category: 'Sales', amount: 800.00 },
    { id: 'cb009', date: new Date(Date.now() - 68 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'expense', description: 'Shop Rent', category: 'Overhead', amount: 500.00 },
    { id: 'cb010', date: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Sale Memo M-202311B', category: 'Sales', amount: 4500.00 },
    { id: 'cb011', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'expense', description: 'Office Supplies', category: 'Overhead', amount: 75.00 },
    { id: 'cb012', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Payment for Memo M-202403', category: 'Sales', amount: 1500.00 },
    { id: 'cb013', date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Payment for Memo M-202404', category: 'Sales', amount: 2200.00 },
    { id: 'cb014', date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'expense', description: 'Marketing materials', category: 'Marketing', amount: 250.00 },
    { id: 'cb015', date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'income', description: 'Sale Memo M-202405', category: 'Sales', amount: 950.00 },
];


export const mockSettings: AppSettings = {
    storeName: 'The Fabric Emporium',
    storeAddress: '456 Textile Road, Weaverville, TX 75001',
    storePhone: '555-0300',
    lowStockThreshold: 10,
    currencySymbol: '$',
};
