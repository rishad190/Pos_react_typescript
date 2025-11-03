
import React, { useState, useEffect } from 'react';
import type { Fabric, FabricBatch, ColorStock } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface FabricFormProps {
    fabric: Fabric | null;
    onSave: (fabric: Fabric) => void;
    onCancel: () => void;
}

const emptyFabric: Omit<Fabric, 'id'> = {
    name: '',
    code: '',
    category: '',
    unit: 'piece',
    description: '',
    lowStockThreshold: 10,
    batches: []
};

const FabricForm: React.FC<FabricFormProps> = ({ fabric, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Omit<Fabric, 'id' | 'batches'> & { batches: Omit<FabricBatch, 'id'>[] } | Fabric>(emptyFabric);

    useEffect(() => {
        if (fabric) {
            setFormData(fabric);
        } else {
            setFormData(emptyFabric);
        }
    }, [fabric]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'lowStockThreshold' ? parseFloat(value) || 0 : value }));
    };
    
    const handleBatchChange = (batchIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const newBatches = [...formData.batches];
        newBatches[batchIndex] = { ...newBatches[batchIndex], [name]: name === 'costPerPiece' ? parseFloat(value) || 0 : value };
        setFormData(prev => ({...prev, batches: newBatches}));
    }

    const handleAddBatch = () => {
        const newBatch: FabricBatch = {
            id: `b${Date.now()}`,
            containerNo: '',
            purchaseDate: new Date().toISOString().split('T')[0],
            costPerPiece: 0,
            items: []
        };
        setFormData(prev => ({ ...prev, batches: [...prev.batches, newBatch] }));
    };

    const handleRemoveBatch = (batchIndex: number) => {
        setFormData(prev => ({ ...prev, batches: prev.batches.filter((_, i) => i !== batchIndex) }));
    };

    const handleColorChange = (batchIndex: number, itemIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const newBatches = [...formData.batches];
        newBatches[batchIndex].items[itemIndex] = { 
            ...newBatches[batchIndex].items[itemIndex], 
            [name]: name === 'quantity' ? parseInt(value, 10) || 0 : value 
        };
        setFormData(prev => ({ ...prev, batches: newBatches }));
    };
    
    const handleAddColor = (batchIndex: number) => {
        const newColor: ColorStock = { colorName: '', quantity: 0 };
        const newBatches = [...formData.batches];
        newBatches[batchIndex].items.push(newColor);
        setFormData(prev => ({ ...prev, batches: newBatches }));
    };

    const handleRemoveColor = (batchIndex: number, itemIndex: number) => {
        const newBatches = [...formData.batches];
        newBatches[batchIndex].items = newBatches[batchIndex].items.filter((_, i) => i !== itemIndex);
        setFormData(prev => ({ ...prev, batches: newBatches }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, id: fabric?.id || '' } as Fabric);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <div>
                <label className="text-sm font-medium">Fabric Name</label>
                <Input name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-sm font-medium">Code</label>
                    <Input name="code" value={formData.code} onChange={handleChange} required />
                </div>
                 <div>
                    <label className="text-sm font-medium">Category</label>
                    <Input name="category" value={formData.category} onChange={handleChange} required />
                </div>
            </div>
             <div>
                <label className="text-sm font-medium">Description</label>
                <textarea name="description" value={formData.description} onChange={(e) => handleChange(e)} className="mt-1 flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
            </div>
            <div>
                 <label className="text-sm font-medium">Low Stock Threshold (pieces)</label>
                <Input type="number" name="lowStockThreshold" value={formData.lowStockThreshold} onChange={handleChange} required />
            </div>
            
            <div className="space-y-4">
                <h4 className="text-lg font-semibold border-t pt-4 mt-4">Containers / Batches</h4>
                {formData.batches.map((batch, batchIndex) => (
                    <div key={batch.id || batchIndex} className="p-4 border rounded-md space-y-3 bg-secondary/50">
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="text-xs font-medium">Container No.</label>
                                <Input name="containerNo" value={batch.containerNo} onChange={(e) => handleBatchChange(batchIndex, e)} />
                            </div>
                            <div>
                                <label className="text-xs font-medium">Purchase Date</label>
                                <Input type="date" name="purchaseDate" value={batch.purchaseDate} onChange={(e) => handleBatchChange(batchIndex, e)} />
                            </div>
                            <div>
                                <label className="text-xs font-medium">Cost/piece</label>
                                <Input type="number" name="costPerPiece" value={batch.costPerPiece} onChange={(e) => handleBatchChange(batchIndex, e)} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h5 className="text-sm font-medium">Colors & Quantities</h5>
                            {batch.items.map((item, itemIndex) => (
                                <div key={itemIndex} className="flex items-center gap-2">
                                    <Input placeholder="Color Name" name="colorName" value={item.colorName} onChange={e => handleColorChange(batchIndex, itemIndex, e)} />
                                    <Input placeholder="Quantity" type="number" name="quantity" value={item.quantity} onChange={e => handleColorChange(batchIndex, itemIndex, e)} className="w-28" />
                                    <Button type="button" variant="destructive" size="icon" onClick={() => handleRemoveColor(batchIndex, itemIndex)}>
                                        <XIcon className="h-4 w-4"/>
                                    </Button>
                                </div>
                            ))}
                             <Button type="button" variant="outline" size="sm" onClick={() => handleAddColor(batchIndex)}>Add Color</Button>
                        </div>
                         <Button type="button" variant="destructive" onClick={() => handleRemoveBatch(batchIndex)}>Remove Container</Button>
                    </div>
                ))}
                 <Button type="button" onClick={handleAddBatch}>Add Container</Button>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4 border-t mt-4">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Fabric</Button>
            </div>
        </form>
    );
};

const XIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);


export default FabricForm;
