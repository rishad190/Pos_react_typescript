export interface ColorStock {
    colorName: string;
    quantity: number;
}

export interface FabricBatch {
    id: string;
    containerNo: string;
    purchaseDate: string;
    items: ColorStock[];
    costPerPiece: number;
}

export interface Fabric {
    id: string;
    name: string;
    code: string;
    category: string;
    unit: 'piece';
    description: string;
    batches: FabricBatch[];
    lowStockThreshold: number;
}

export interface Customer {
    id:string;
    name: string;
    phone: string;
    address: string;
}

export interface Supplier {
    id: string;
    name: string;
    phone: string;
    address: string;
}

export interface TransactionItem {
    fabricId: string;
    fabricName: string;
    color: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export interface Transaction {
    id: string;
    memoNo: string;
    date: string;
    customerId: string;
    customerName: string;
    items: TransactionItem[];
    total: number;
    deposit: number;
    due: number;
    profit: number;
    details?: string;
}

export interface ProcessedTransaction extends Transaction {
    runningBalance: number;
}

export interface PurchaseItem {
    fabricId: string;
    fabricName: string;
    color: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export interface Purchase {
    id: string;
    referenceNo: string;
    date: string;
    supplierId: string;
    supplierName: string;
    items: PurchaseItem[];
    total: number;
    paid: number;
    due: number;
    details?: string;
}

export interface ProcessedPurchase extends Purchase {
    runningBalance: number;
}


export interface CashbookEntry {
    id: string;
    date: string;
    type: 'income' | 'expense';
    description: string;
    category: string; // e.g., 'Fabric Sale', 'Rent', 'Utilities'
    amount: number;
}

export interface ProfitByCustomer {
    customerId: string;
    customerName: string;
    totalSpent: number;
    totalProfit: number;
}

export interface ProfitByProduct {
    fabricId: string;
    fabricName: string;
    totalRevenue: number;
    totalProfit: number;
    quantitySold: number;
}

export interface LowStockItem {
    fabricId: string;
    fabricName: string;
    colorName: string;
    remainingStock: number;
    threshold: number;
}

export interface AppSettings {
    storeName: string;
    storeAddress: string;
    storePhone: string;
    lowStockThreshold: number;
    currencySymbol: string;
}