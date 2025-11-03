
import React, { useState, useMemo, useEffect } from 'react';
import type { Customer, Fabric, Transaction, TransactionItem } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/Select';
import { Modal } from '../ui/Modal';
import Autocomplete from '../ui/Autocomplete';

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (transaction: Transaction) => void;
    transactionToEdit: Transaction | null;
    customer: Customer;
    fabrics: Fabric[];
}

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, onSave, transactionToEdit, customer, fabrics }) => {
    const [memoNo, setMemoNo] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<Omit<TransactionItem, 'subtotal'>[]>([]);
    const [deposit, setDeposit] = useState(0);

    // Item input state
    const [fabricSearch, setFabricSearch] = useState('');
    const [selectedFabric, setSelectedFabric] = useState<Fabric | null>(null);
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [unitPrice, setUnitPrice] = useState(0);
    
    useEffect(() => {
        if(isOpen) {
            if (transactionToEdit) {
                setMemoNo(transactionToEdit.memoNo);
                setDate(transactionToEdit.date);
                setItems(transactionToEdit.items.map(({subtotal, ...item}) => item));
                setDeposit(transactionToEdit.deposit);
            } else {
                // Reset for new transaction
                setMemoNo(`M-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${Math.floor(Math.random() * 1000)}`);
                setDate(new Date().toISOString().split('T')[0]);
                setItems([]);
                setDeposit(0);
            }
        }
    }, [transactionToEdit, isOpen]);

    const memoItems = useMemo((): TransactionItem[] => items.map(item => ({...item, subtotal: item.quantity * item.unitPrice})), [items]);
    const total = useMemo(() => memoItems.reduce((sum, item) => sum + item.subtotal, 0), [memoItems]);
    const due = useMemo(() => total - deposit, [total, deposit]);

    const profit = useMemo(() => {
        return memoItems.reduce((totalProfit, item) => {
            const fabric = fabrics.find(f => f.id === item.fabricId);
            if (!fabric) return totalProfit;
            let itemCost = 0;
            let remainingQty = item.quantity;
            const sortedBatches = [...fabric.batches].sort((a,b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());
            for (const batch of sortedBatches) {
                if (remainingQty <= 0) break;
                const colorStock = batch.items.find(i => i.colorName.toLowerCase() === item.color.toLowerCase());
                if (colorStock && colorStock.quantity > 0) {
                    const qtyFromBatch = Math.min(remainingQty, colorStock.quantity);
                    itemCost += qtyFromBatch * batch.costPerPiece;
                    remainingQty -= qtyFromBatch;
                }
            }
            return totalProfit + (item.subtotal - itemCost);
        }, 0);
    }, [memoItems, fabrics]);

    const availableColors = useMemo(() => {
        if (!selectedFabric) return [];
        const colorMap = new Map<string, number>();
        selectedFabric.batches.forEach(batch => {
            batch.items.forEach(item => {
                const key = item.colorName;
                const currentQty = colorMap.get(key) || 0;
                colorMap.set(key, currentQty + item.quantity);
            });
        });
        return Array.from(colorMap.entries()).map(([name, qty]) => ({ name, qty })).filter(c => c.qty > 0).sort((a,b) => a.name.localeCompare(b.name));
    }, [selectedFabric]);

    useEffect(() => {
        if (selectedFabric) {
            // FIX: Corrected typo from `a.date` to `a.purchaseDate` for correct sorting.
            const latestBatch = [...selectedFabric.batches].sort((a,b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime())[0];
            setUnitPrice(latestBatch ? parseFloat((latestBatch.costPerPiece * 1.5).toFixed(2)) : 0);
        } else {
            setUnitPrice(0);
        }
        setSelectedColor('');
    }, [selectedFabric]);

    const handleSelectFabric = (fabric: Fabric) => {
        setSelectedFabric(fabric);
        setFabricSearch(fabric.name);
    };

    const handleAddItem = () => {
        if (!selectedFabric || !selectedColor || quantity <= 0 || unitPrice <= 0) return;
        setItems([...items, { fabricId: selectedFabric.id, fabricName: selectedFabric.name, color: selectedColor, quantity, unitPrice }]);
        setFabricSearch(''); setSelectedFabric(null); setSelectedColor(''); setQuantity(1); setUnitPrice(0);
    };
    
    const handleRemoveItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSave = () => {
        if (memoItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        const transaction: Transaction = {
            id: transactionToEdit?.id || `txn${Date.now()}`,
            memoNo, date, customerId: customer.id, customerName: customer.name,
            items: memoItems, total, deposit, due, profit,
        };
        onSave(transaction);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={transactionToEdit ? 'Edit Transaction' : 'Add New Transaction'}>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                 <div className="grid grid-cols-3 gap-4 p-4 bg-secondary rounded-lg">
                    <div><span className="font-semibold">Customer:</span> {customer.name}</div>
                    <div><label className="text-sm font-medium">Memo No.</label><Input value={memoNo} onChange={e => setMemoNo(e.target.value)} /></div>
                    <div><label className="text-sm font-medium">Date</label><Input type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
                </div>

                {/* Item Add Form */}
                <div className="p-4 border rounded-lg space-y-2">
                     <div className="grid grid-cols-12 gap-4 items-end">
                        <div className="col-span-4"><label className="text-sm font-medium">Fabric</label><Autocomplete<Fabric> items={fabrics} value={fabricSearch} onChange={(e) => { setFabricSearch(e.target.value); if (selectedFabric) setSelectedFabric(null); }} onSelect={handleSelectFabric} getDisplayValue={(f) => `${f.name} (${f.code})`} placeholder="Search fabric..." /></div>
                        <div className="col-span-2"><label className="text-sm font-medium">Color</label><Select value={selectedColor} onValueChange={setSelectedColor} disabled={!selectedFabric}><SelectTrigger><SelectValue placeholder="Color" /></SelectTrigger><SelectContent>{availableColors.map(c => (<SelectItem key={c.name} value={c.name}>{c.name} ({c.qty})</SelectItem>))}</SelectContent></Select></div>
                        <div className="col-span-2"><label className="text-sm font-medium">Qty</label><Input type="number" value={quantity} onChange={e => setQuantity(parseFloat(e.target.value) || 0)} /></div>
                        <div className="col-span-2"><label className="text-sm font-medium">Price</label><Input type="number" value={unitPrice} onChange={e => setUnitPrice(parseFloat(e.target.value) || 0)} /></div>
                        <div className="col-span-2"><Button onClick={handleAddItem} className="w-full">Add</Button></div>
                    </div>
                </div>

                {/* Items Table */}
                <Table>
                    <TableHeader><TableRow><TableHead>Fabric</TableHead><TableHead>Color</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Price</TableHead><TableHead className="text-right">Subtotal</TableHead><TableHead></TableHead></TableRow></TableHeader>
                    <TableBody>
                        {memoItems.length > 0 ? memoItems.map((item, index) => (
                            <TableRow key={index}><TableCell>{item.fabricName}</TableCell><TableCell>{item.color}</TableCell><TableCell className="text-right">{item.quantity}</TableCell><TableCell className="text-right">৳{item.unitPrice.toFixed(2)}</TableCell><TableCell className="text-right">৳{item.subtotal.toFixed(2)}</TableCell><TableCell><Button variant="destructive" size="icon" onClick={() => handleRemoveItem(index)}><XIcon className="h-4 w-4"/></Button></TableCell></TableRow>
                        )) : <TableRow><TableCell colSpan={6} className="text-center h-24">No items</TableCell></TableRow>}
                    </TableBody>
                </Table>

                {/* Financial Summary */}
                 <div className="flex justify-end">
                    <div className="w-full max-w-sm space-y-2">
                        <div className="flex justify-between font-semibold text-lg border-t pt-2"><span>Total</span><span>৳{total.toFixed(2)}</span></div>
                        <div className="flex justify-between items-center"><label className="text-sm font-medium">Deposit</label><Input type="number" value={deposit} onChange={e => setDeposit(parseFloat(e.target.value) || 0)} className="w-32 text-right" /></div>
                        <div className="flex justify-between font-bold text-xl text-destructive border-t pt-2"><span>Due</span><span>৳{due.toFixed(2)}</span></div>
                    </div>
                </div>
            </div>
            <div className="flex justify-end space-x-2 pt-4 border-t mt-4">
                <Button variant="ghost" onClick={onClose}>Cancel</Button>
                <Button onClick={handleSave}>{transactionToEdit ? 'Save Changes' : 'Create Transaction'}</Button>
            </div>
        </Modal>
    );
};

const XIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export default TransactionModal;
