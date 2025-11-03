
import React, { useState, useEffect } from 'react';
import type { CashbookEntry } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

interface CashbookFormProps {
    entry: CashbookEntry | null;
    onSave: (entry: CashbookEntry) => void;
    onCancel: () => void;
}

const emptyEntry: Omit<CashbookEntry, 'id'> = {
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
    description: '',
    category: '',
    amount: 0,
};

const CashbookForm: React.FC<CashbookFormProps> = ({ entry, onSave, onCancel }) => {
    const [formData, setFormData] = useState(emptyEntry);

    useEffect(() => {
        if (entry) {
            setFormData(entry);
        } else {
            setFormData(emptyEntry);
        }
    }, [entry]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'amount' ? parseFloat(value) || 0 : value }));
    };
    
    const handleTypeChange = (value: 'income' | 'expense') => {
        setFormData(prev => ({ ...prev, type: value }));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.amount <= 0 || !formData.description || !formData.category) {
            alert('Please fill all required fields and enter a valid amount.');
            return;
        }
        onSave({ ...formData, id: entry?.id || '' });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-sm font-medium">Type</label>
                    <Select value={formData.type} onValueChange={(val: string) => handleTypeChange(val as 'income' | 'expense')}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="income">Income</SelectItem>
                            <SelectItem value="expense">Expense</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <label className="text-sm font-medium">Date</label>
                    <Input type="date" name="date" value={formData.date} onChange={handleChange} required />
                </div>
            </div>
            <div>
                <label className="text-sm font-medium">Description</label>
                <Input name="description" value={formData.description} onChange={handleChange} required placeholder="e.g., Shop Rent, Sale from Memo #123" />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-sm font-medium">Category</label>
                    <Input name="category" value={formData.category} onChange={handleChange} required placeholder="e.g., Overhead, Sales, Utilities" />
                </div>
                <div>
                    <label className="text-sm font-medium">Amount</label>
                    <Input type="number" name="amount" value={formData.amount} onChange={handleChange} required min="0.01" step="0.01" />
                </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Entry</Button>
            </div>
        </form>
    );
};

export default CashbookForm;
