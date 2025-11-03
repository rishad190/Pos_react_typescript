
import React from 'react';
import type { Transaction } from '../../types';
import { Modal } from '../ui/Modal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Button } from '../ui/Button';

interface TransactionDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    transaction: Transaction | null;
}

const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({ isOpen, onClose, transaction }) => {
    if (!transaction) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Details for Memo #${transaction.memoNo}`}>
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="font-medium text-muted-foreground">Customer</p>
                        <p>{transaction.customerName}</p>
                    </div>
                    <div>
                        <p className="font-medium text-muted-foreground">Date</p>
                        <p>{new Date(transaction.date).toLocaleDateString()}</p>
                    </div>
                </div>

                <div>
                    <h4 className="font-medium mb-2">Items</h4>
                    <div className="border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fabric</TableHead>
                                    <TableHead className="text-right">Qty</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                    <TableHead className="text-right">Subtotal</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {transaction.items.map(item => (
                                    <TableRow key={item.fabricId}>
                                        <TableCell>{item.fabricName}</TableCell>
                                        <TableCell className="text-right">{item.quantity.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">৳{item.unitPrice.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">৳{item.subtotal.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                <div className="flex justify-end">
                    <div className="w-full max-w-xs space-y-2 pt-2">
                        <div className="flex justify-between font-medium">
                            <span className="text-muted-foreground">Total</span>
                            <span>৳{transaction.total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-medium">
                            <span className="text-muted-foreground">Deposit</span>
                            <span>৳{transaction.deposit.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg border-t pt-2 mt-1">
                            <span>Due Amount</span>
                            <span className="text-destructive">৳{transaction.due.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
                 <div className="flex justify-end space-x-2 pt-4 border-t">
                    <Button variant="outline" onClick={onClose}>Close</Button>
                    <Button>Print Memo</Button>
                </div>
            </div>
        </Modal>
    );
};

export default TransactionDetailModal;
