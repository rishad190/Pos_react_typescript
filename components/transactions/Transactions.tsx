
import React, { useState, useMemo } from 'react';
import type { Transaction } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import TransactionDetailModal from './TransactionDetailModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

interface TransactionsProps {
    transactions: Transaction[];
}

const Transactions: React.FC<TransactionsProps> = ({ transactions }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'paid', 'due'
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

    const filteredTransactions = useMemo(() => {
        return transactions
            .filter(transaction => {
                // Status Filter
                if (statusFilter === 'paid' && transaction.due > 0) return false;
                if (statusFilter === 'due' && transaction.due === 0) return false;
                return true;
            })
            .filter(transaction => {
                // Search Filter
                const lowerCaseSearch = searchTerm.toLowerCase();
                return (
                    transaction.memoNo.toLowerCase().includes(lowerCaseSearch) ||
                    transaction.customerName.toLowerCase().includes(lowerCaseSearch)
                );
            });
    }, [transactions, searchTerm, statusFilter]);

    const handleViewDetails = (transaction: Transaction) => {
        setSelectedTransaction(transaction);
        setIsModalOpen(true);
    };

    const getStatusBadge = (due: number) => {
        if (due <= 0) {
            return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full dark:bg-green-900 dark:text-green-200">Paid</span>;
        }
        return <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full dark:bg-red-900 dark:text-red-200">Due</span>;
    };


    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>Review and manage all past sales memos.</CardDescription>
                    <div className="mt-4 flex flex-col md:flex-row gap-4">
                        <Input
                            placeholder="Search by Memo No. or Customer..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="max-w-sm"
                        />
                         <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="paid">Paid</SelectItem>
                                <SelectItem value="due">Due</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Memo No.</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                <TableHead className="text-right">Due</TableHead>
                                <TableHead className="text-center">Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTransactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell className="font-medium">{transaction.memoNo}</TableCell>
                                    <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                                    <TableCell>{transaction.customerName}</TableCell>
                                    <TableCell className="text-right">৳{transaction.total.toFixed(2)}</TableCell>
                                    <TableCell className="text-right font-medium text-destructive">৳{transaction.due.toFixed(2)}</TableCell>
                                    <TableCell className="text-center">{getStatusBadge(transaction.due)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(transaction)}>
                                            View Details
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <TransactionDetailModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                transaction={selectedTransaction}
            />
        </>
    );
};

export default Transactions;
