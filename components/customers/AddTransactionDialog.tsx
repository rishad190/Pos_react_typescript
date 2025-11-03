
import React, { useState, useEffect, useMemo } from 'react';
import type { Transaction } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

interface AddTransactionDialogProps {
    isOpen: boolean;
    onClose: () => void;
    customerId: string;
    customerName: string;
    onAddTransaction: (transaction: Pick<Transaction, 'memoNo' | 'date' | 'customerId' | 'total' | 'deposit' | 'due' | 'details'>) => void;
}

const AddTransactionDialog: React.FC<AddTransactionDialogProps> = ({
    isOpen,
    onClose,
    customerId,
    customerName,
    onAddTransaction,
}) => {
    const [transactionType, setTransactionType] = useState<'invoice' | 'payment'>('invoice');
    const [date, setDate] = useState('');
    const [memoNo, setMemoNo] = useState('');
    const [details, setDetails] = useState('');
    const [total, setTotal] = useState('');
    const [deposit, setDeposit] = useState(''); // Also used for payment amount
    const [errors, setErrors] = useState<Record<string, string>>({});

    const due = useMemo(() => {
        if (transactionType === 'payment') {
            return -(parseFloat(deposit) || 0);
        }
        const totalAmount = parseFloat(total) || 0;
        const depositAmount = parseFloat(deposit) || 0;
        return totalAmount - depositAmount;
    }, [total, deposit, transactionType]);

    useEffect(() => {
        if (isOpen) {
            const today = new Date().toISOString().split('T')[0];
            setDate(today);
            setErrors({});
            // Reset to default type and clear form
            setTransactionType('invoice');
            setMemoNo(`M-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${Math.floor(Math.random() * 1000)}`);
            setDetails('');
            setTotal('');
            setDeposit('');
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        setErrors({}); // Clear errors on type switch
        if (transactionType === 'payment') {
            setTotal('0');
            setDeposit('');
            setDetails('Payment received');
            setMemoNo(prev => prev.startsWith('M-') ? prev.replace('M-', 'PAY-') : `PAY-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${Math.floor(Math.random() * 1000)}`);
        } else { // invoice
            setTotal('');
            setDeposit('');
            setDetails('');
            setMemoNo(prev => prev.startsWith('PAY-') ? prev.replace('PAY-', 'M-') : `M-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${Math.floor(Math.random() * 1000)}`);
        }
    }, [transactionType, isOpen]);

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        
        if (!date) newErrors.date = 'Date is required.';
        else if (new Date(date) > today) newErrors.date = 'Date cannot be in the future.';
        if (!memoNo.trim()) newErrors.memoNo = 'Memo/Ref number is required.';

        if (transactionType === 'invoice') {
            const totalAmount = parseFloat(total);
            if (isNaN(totalAmount) || totalAmount <= 0) newErrors.total = 'Total must be a positive number.';
            
            const depositAmount = parseFloat(deposit);
            if (deposit && (isNaN(depositAmount) || depositAmount < 0)) newErrors.deposit = 'Deposit must be a non-negative number.';
            else if (!isNaN(totalAmount) && depositAmount > totalAmount) newErrors.deposit = 'Deposit cannot be greater than the total.';

        } else { // payment
            const paymentAmount = parseFloat(deposit);
            if (isNaN(paymentAmount) || paymentAmount <= 0) newErrors.deposit = 'Payment amount must be a positive number.';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;

        const newTransaction = {
            date,
            memoNo,
            details,
            customerId,
            total: transactionType === 'invoice' ? (parseFloat(total) || 0) : 0,
            deposit: parseFloat(deposit) || 0,
            due: transactionType === 'invoice' ? ((parseFloat(total) || 0) - (parseFloat(deposit) || 0)) : -(parseFloat(deposit) || 0),
        };
        onAddTransaction(newTransaction);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Add Transaction for ${customerName}`}>
            <div className="space-y-4">
                <div className="flex justify-center space-x-2 mb-4 p-1 bg-muted rounded-lg w-full">
                    <Button
                        type="button"
                        variant={transactionType === 'invoice' ? 'secondary' : 'ghost'}
                        onClick={() => setTransactionType('invoice')}
                        className={`flex-1 transition-all ${transactionType === 'invoice' ? 'shadow' : ''}`}
                    >
                        Sale / Invoice
                    </Button>
                    <Button
                        type="button"
                        variant={transactionType === 'payment' ? 'secondary' : 'ghost'}
                        onClick={() => setTransactionType('payment')}
                        className={`flex-1 transition-all ${transactionType === 'payment' ? 'shadow' : ''}`}
                    >
                        Record Payment
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="date" className="text-sm font-medium">Date</label>
                        <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                        {errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}
                    </div>
                    <div>
                        <label htmlFor="memoNo" className="text-sm font-medium">{transactionType === 'invoice' ? 'Memo Number' : 'Reference Number'}</label>
                        <Input id="memoNo" type="text" value={memoNo} onChange={(e) => setMemoNo(e.target.value)} />
                        {errors.memoNo && <p className="text-xs text-destructive mt-1">{errors.memoNo}</p>}
                    </div>
                </div>

                {transactionType === 'invoice' ? (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="total" className="text-sm font-medium">Total Amount</label>
                            <Input id="total" type="number" placeholder="0.00" value={total} onChange={(e) => setTotal(e.target.value)} />
                            {errors.total && <p className="text-xs text-destructive mt-1">{errors.total}</p>}
                        </div>
                        <div>
                            <label htmlFor="deposit" className="text-sm font-medium">Deposit Amount</label>
                            <Input id="deposit" type="number" placeholder="0.00" value={deposit} onChange={(e) => setDeposit(e.target.value)} />
                            {errors.deposit && <p className="text-xs text-destructive mt-1">{errors.deposit}</p>}
                        </div>
                    </div>
                ) : (
                    <div>
                        <label htmlFor="payment" className="text-sm font-medium">Payment Amount</label>
                        <Input id="payment" type="number" placeholder="0.00" value={deposit} onChange={(e) => setDeposit(e.target.value)} />
                        {errors.deposit && <p className="text-xs text-destructive mt-1">{errors.deposit}</p>}
                    </div>
                )}
                
                <div>
                    <label htmlFor="details" className="text-sm font-medium">Details (Optional)</label>
                    <Input id="details" type="text" value={details} onChange={(e) => setDetails(e.target.value)} />
                </div>
                
                <div className="pt-2 border-t">
                    <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">
                            {transactionType === 'invoice' ? 'Amount Due:' : 'Reduces Balance By:'}
                        </span>
                        <span className={`text-lg font-bold ${due >= 0 ? 'text-destructive' : 'text-green-600'}`}>
                           ৳{Math.abs(due).toFixed(2)}
                        </span>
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

export default AddTransactionDialog;
