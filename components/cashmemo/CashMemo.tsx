import React, { useState, useMemo, useEffect } from 'react';
import type { Customer, Fabric, Transaction, TransactionItem } from '../../types';
import Autocomplete from '../ui/Autocomplete';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/Select';

interface CashMemoProps {
    fabrics: Fabric[];
    customers: Customer[];
    onCreateTransaction: (memo: Transaction) => Promise<void>;
}

const CashMemo: React.FC<CashMemoProps> = ({ fabrics, customers, onCreateTransaction }) => {
    const [memoNo, setMemoNo] = useState(`M-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${Math.floor(Math.random() * 1000)}`);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const [customerSearch, setCustomerSearch] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    const [items, setItems] = useState<Omit<TransactionItem, 'subtotal'>[]>([]);
    
    const [fabricSearch, setFabricSearch] = useState('');
    const [selectedFabric, setSelectedFabric] = useState<Fabric | null>(null);
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [unitPrice, setUnitPrice] = useState(0);

    const [deposit, setDeposit] = useState(0);

    const memoItems = useMemo((): TransactionItem[] => {
        return items.map(item => ({
            ...item,
            subtotal: item.quantity * item.unitPrice
        }));
    }, [items]);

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

            const itemProfit = item.subtotal - itemCost;
            return totalProfit + itemProfit;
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
        return Array.from(colorMap.entries())
            .map(([name, qty]) => ({ name, qty }))
            .filter(c => c.qty > 0)
            .sort((a,b) => a.name.localeCompare(b.name));
    }, [selectedFabric]);


    useEffect(() => {
        if (selectedFabric) {
            const latestBatch = [...selectedFabric.batches].sort((a,b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime())[0];
            const suggestedPrice = latestBatch ? latestBatch.costPerPiece * 1.5 : 0; // Suggest 50% markup
            setUnitPrice(parseFloat(suggestedPrice.toFixed(2)));
        } else {
            setUnitPrice(0);
        }
        setSelectedColor('');
    }, [selectedFabric]);


    const handleSelectCustomer = (customer: Customer) => {
        setSelectedCustomer(customer);
        setCustomerSearch(customer.name);
    };

    const handleSelectFabric = (fabric: Fabric) => {
        setSelectedFabric(fabric);
        setFabricSearch(fabric.name);
    };

    const handleAddItem = () => {
        if (!selectedFabric || !selectedColor || quantity <= 0 || unitPrice <= 0) {
            alert('Please select a fabric, color, and enter a valid quantity and price.');
            return;
        }
        const newItem: Omit<TransactionItem, 'subtotal'> = {
            fabricId: selectedFabric.id,
            fabricName: selectedFabric.name,
            color: selectedColor,
            quantity,
            unitPrice,
        };
        setItems([...items, newItem]);
        // Reset form
        setSelectedFabric(null);
        setFabricSearch('');
        setSelectedColor('');
        setQuantity(1);
        setUnitPrice(0);
    };
    
    const handleRemoveItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSaveMemo = async () => {
        if (!selectedCustomer || memoItems.length === 0) {
            alert('Please select a customer and add at least one item.');
            return;
        }
        
        const newMemo: Transaction = {
            id: '', // Firestore will generate ID
            memoNo,
            date,
            customerId: selectedCustomer.id,
            customerName: selectedCustomer.name,
            items: memoItems,
            total,
            deposit,
            due,
            profit,
        };

        await onCreateTransaction(newMemo);

        alert('Memo saved successfully!');
        // Reset form
        setMemoNo(`M-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${Math.floor(Math.random() * 1000)}`);
        setDate(new Date().toISOString().split('T')[0]);
        setSelectedCustomer(null);
        setCustomerSearch('');
        setItems([]);
        setDeposit(0);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Create Cash Memo</CardTitle>
                    <CardDescription>Fill out the details below to create a new transaction.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="text-sm font-medium">Memo No.</label>
                            <Input value={memoNo} onChange={e => setMemoNo(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Date</label>
                            <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Customer</label>
                            <Autocomplete<Customer>
                                items={customers}
                                value={customerSearch}
                                onChange={(e) => {
                                    setCustomerSearch(e.target.value);
                                    if(selectedCustomer) setSelectedCustomer(null);
                                }}
                                onSelect={handleSelectCustomer}
                                getDisplayValue={(c) => `${c.name} - ${c.phone}`}
                                placeholder="Search for a customer..."
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Add Items</CardTitle>
                </CardHeader>
                <CardContent>
                     <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        <div className="md:col-span-4">
                            <label className="text-sm font-medium">Fabric</label>
                             <Autocomplete<Fabric>
                                items={fabrics}
                                value={fabricSearch}
                                onChange={(e) => {
                                    setFabricSearch(e.target.value)
                                    if (selectedFabric) setSelectedFabric(null);
                                }}
                                onSelect={handleSelectFabric}
                                getDisplayValue={(f) => `${f.name} (${f.code})`}
                                placeholder="Search for a fabric..."
                            />
                        </div>
                        <div className="md:col-span-2">
                             <label className="text-sm font-medium">Color</label>
                             <Select value={selectedColor} onValueChange={setSelectedColor} disabled={!selectedFabric}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select color" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableColors.map(c => (
                                        <SelectItem key={c.name} value={c.name}>{c.name} ({c.qty} avail.)</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="md:col-span-2">
                            <label className="text-sm font-medium">Quantity (pcs)</label>
                            <Input type="number" value={quantity} onChange={e => setQuantity(parseFloat(e.target.value) || 0)} min="1" step="1" />
                        </div>
                         <div className="md:col-span-2">
                            <label className="text-sm font-medium">Unit Price (৳)</label>
                            <Input type="number" value={unitPrice} onChange={e => setUnitPrice(parseFloat(e.target.value) || 0)} min="0" step="0.01" />
                        </div>
                        <div className="md:col-span-2">
                            <Button onClick={handleAddItem} className="w-full">Add Item</Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Memo Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fabric Name</TableHead>
                                    <TableHead>Color</TableHead>
                                    <TableHead className="text-right">Quantity</TableHead>
                                    <TableHead className="text-right">Unit Price</TableHead>
                                    <TableHead className="text-right">Subtotal</TableHead>
                                    <TableHead className="text-center">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {memoItems.length > 0 ? memoItems.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{item.fabricName}</TableCell>
                                        <TableCell>{item.color}</TableCell>
                                        <TableCell className="text-right">{item.quantity}</TableCell>
                                        <TableCell className="text-right">৳{item.unitPrice.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">৳{item.subtotal.toFixed(2)}</TableCell>
                                        <TableCell className="text-center">
                                            <Button variant="destructive" size="sm" onClick={() => handleRemoveItem(index)}>Remove</Button>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center text-muted-foreground h-24">No items added yet.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="mt-4 flex justify-end">
                        <div className="w-full max-w-sm space-y-2">
                            <div className="flex justify-between font-semibold text-lg border-t pt-2">
                                <span>Total</span>
                                <span>৳{total.toFixed(2)}</span>
                            </div>
                             <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-muted-foreground">Deposit</label>
                                <Input type="number" value={deposit} onChange={e => setDeposit(parseFloat(e.target.value) || 0)} className="w-32 text-right" min="0" />
                            </div>
                             <div className="flex justify-between font-bold text-xl text-destructive border-t pt-2">
                                <span>Due</span>
                                <span>৳{due.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button size="lg" onClick={handleSaveMemo} disabled={!selectedCustomer || items.length === 0}>
                    Save & Print Memo
                </Button>
            </div>
        </div>
    );
};

export default CashMemo;