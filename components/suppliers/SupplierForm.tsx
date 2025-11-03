
import React, { useState, useEffect } from 'react';
import type { Supplier } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface SupplierFormProps {
    supplier: Supplier | null;
    onSave: (supplier: Supplier) => void;
    onCancel: () => void;
}

const emptySupplier: Omit<Supplier, 'id'> = {
    name: '',
    phone: '',
    address: '',
};

const SupplierForm: React.FC<SupplierFormProps> = ({ supplier, onSave, onCancel }) => {
    const [formData, setFormData] = useState<Omit<Supplier, 'id'> | Supplier>(emptySupplier);

    useEffect(() => {
        if (supplier) {
            setFormData(supplier);
        } else {
            setFormData(emptySupplier);
        }
    }, [supplier]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, id: supplier?.id || '' });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="text-sm font-medium">Supplier Name</label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div>
                <label htmlFor="phone" className="text-sm font-medium">Phone Number</label>
                <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} required />
            </div>
             <div>
                <label htmlFor="address" className="text-sm font-medium">Address</label>
                <textarea 
                    id="address"
                    name="address" 
                    value={formData.address} 
                    onChange={handleChange} 
                    rows={3}
                    className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
                />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Supplier</Button>
            </div>
        </form>
    );
};

export default SupplierForm;
