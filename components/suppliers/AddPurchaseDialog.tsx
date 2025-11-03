
import React, { useState, useEffect, useMemo } from 'react';
import type { Purchase } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

interface AddPurchaseDialogProps {
    isOpen: boolean;
    onClose: () => void;
    supplierId: string;
    supplierName: string;
    onAddPurchase: (purchase: Pick<Purchase, 'referenceNo' | 'date' | 'supplierId' | 'total' | 'paid' | 'due' | 'details'>) => void;
}

const AddPurchaseDialog: React.FC<AddPurchaseDialogProps> = ({ isOpen, onClose, supplierId, supplierName, onAddPurchase }) => {
    const [transactionType, setTransactionType] = useState<'invoice' | 'payment'>('invoice');
    const [date, setDate] = useState('');
    const [referenceNo, setReferenceNo] = useState('');
    const [details, setDetails] = useState('');
    const [total, setTotal] = useState('');
    const [paid, setPaid] = useState(''); // Also used for payment amount
    const [errors, setErrors] = useState<Record<string, string>>({});

    const due = useMemo(() => {
        if (transactionType === 'payment') {
            return -(parseFloat(paid) || 0);
        }
        return (parseFloat(total) || 0) - (parseFloat(paid) || 0);
    }, [total, paid, transactionType]);

    useEffect(() => {
        if (isOpen) {
            setDate(new Date().toISOString().split('T')[0]);
            setErrors({});
            setTransactionType('invoice');
            setReferenceNo(`INV-${Date.now().toString().slice(-6)}`);
            setDetails('');
            setTotal('');
            setPaid('');
        }
    }, [isOpen]);
    
    useEffect(() => {
        if (!isOpen) return;
        setErrors({});
        if (transactionType === 'payment') {
            setTotal('0');
            setPaid('');
            setDetails('Payment made');
            setReferenceNo(prev => prev.startsWith('INV-') ? prev.replace('INV-', 'PAY-') : `PAY-${Date.now().toString().slice(-6)}`);
        } else { // invoice
            setTotal('');
            setPaid('');
            setDetails('');
            setReferenceNo(prev => prev.startsWith('PAY-') ? prev.replace('PAY-', 'INV-') : `INV-${Date.now().toString().slice(-6)}`);
        }
    }, [transactionType, isOpen]);

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};
        if (!date) newErrors.date = 'Date is required.';
        if (!referenceNo.trim()) newErrors.referenceNo = 'Reference number is required.';

        if (transactionType === 'invoice') {
            const totalAmount = parseFloat(total);
            if (isNaN(totalAmount) || totalAmount <= 0) newErrors.total = 'Total must be a positive number.';
            const paidAmount = parseFloat(paid);
            if (paid && (isNaN(paidAmount) || paidAmount < 0)) newErrors.paid = 'Paid amount must be non-negative.';
            else if (!isNaN(totalAmount) && paidAmount > totalAmount) newErrors.paid = 'Paid amount cannot exceed total.';
        } else { // payment
            const paymentAmount = parseFloat(paid);
            if (isNaN(paymentAmount) || paymentAmount <= 0) newErrors.paid = 'Payment amount must be a positive number.';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;
        const newPurchase = {
            date, referenceNo, details, supplierId,
            total: transactionType === 'invoice' ? (parseFloat(total) || 0) : 0,
            paid: parseFloat(paid) || 0,
            due: transactionType === 'invoice' ? ((parseFloat(total) || 0) - (parseFloat(paid) || 0)) : -(parseFloat(paid) || 0),
        };
        onAddPurchase(newPurchase);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Add Transaction for ${supplierName}`}>
            <div className="space-y-4">
                 <div className="flex justify-center space-x-2 mb-4 p-1 bg-muted rounded-lg w-full">
                    <Button type="button" variant={transactionType === 'invoice' ? 'secondary' : 'ghost'} onClick={() => setTransactionType('invoice')} className="flex-1">Purchase / Bill</Button>
                    <Button type="button" variant={transactionType === 'payment' ? 'secondary' : 'ghost'} onClick={() => setTransactionType('payment')} className="flex-1">Record Payment</Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-sm font-medium">Date</label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />{errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}</div>
                    <div><label className="text-sm font-medium">Reference No.</label><Input type="text" value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} />{errors.referenceNo && <p className="text-xs text-destructive mt-1">{errors.referenceNo}</p>}</div>
                </div>

                {transactionType === 'invoice' ? (
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-sm font-medium">Total Amount</label><Input type="number" placeholder="0.00" value={total} onChange={(e) => setTotal(e.target.value)} />{errors.total && <p className="text-xs text-destructive mt-1">{errors.total}</p>}</div>
                        <div><label className="text-sm font-medium">Amount Paid</label><Input type="number" placeholder="0.00" value={paid} onChange={(e) => setPaid(e.target.value)} />{errors.paid && <p className="text-xs text-destructive mt-1">{errors.paid}</p>}</div>
                    </div>
                ) : (
                    <div><label className="text-sm font-medium">Payment Amount</label><Input type="number" placeholder="0.00" value={paid} onChange={(e) => setPaid(e.target.value)} />{errors.paid && <p className="text-xs text-destructive mt-1">{errors.paid}</p>}</div>
                )}
                
                <div><label className="text-sm font-medium">Details (Optional)</label><Input type="text" value={details} onChange={(e) => setDetails(e.target.value)} /></div>
                
                <div className="pt-2 border-t">
                    <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">{transactionType === 'invoice' ? 'Amount Due:' : 'Reduces Balance By:'}</span>
                        <span className={`text-lg font-bold ${due >= 0 ? 'text-destructive' : 'text-green-600'}`}>৳{Math.abs(due).toFixed(2)}</span>
                    </div>
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit}>Add Transaction</Button>
                </div>
            </div>
        </Modal>
    );
};

export default AddPurchaseDialog;
