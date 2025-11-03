
import React, { useState, useMemo } from 'react';
import type { Customer, Transaction, ProcessedTransaction, Fabric } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import TransactionModal from './TransactionModal';
import AddTransactionDialog from './AddTransactionDialog';

interface CustomerPageProps {
    customer: Customer;
    transactions: Transaction[];
    fabrics: Fabric[];
    onBack: () => void;
    onSaveTransaction: (transaction: Transaction) => void;
    onDeleteTransaction: (transactionId: string) => void;
}

type SortKey = 'date' | 'memoNo' | 'total' | 'deposit' | 'due' | 'runningBalance';

const CustomerPage: React.FC<CustomerPageProps> = ({ customer, transactions, fabrics, onBack, onSaveTransaction, onDeleteTransaction }) => {
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'ascending' | 'descending' }>({ key: 'date', direction: 'descending' });
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddTxnDialogOpen, setIsAddTxnDialogOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

    const financialSummary = useMemo(() => {
        return transactions.reduce(
            (acc, t) => {
                acc.totalBilled += t.total;
                acc.totalPaid += t.deposit;
                acc.totalDue += t.due;
                return acc;
            },
            { totalBilled: 0, totalPaid: 0, totalDue: 0 }
        );
    }, [transactions]);

    const processedTransactions = useMemo((): ProcessedTransaction[] => {
        const chronologicallySorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let balance = 0;
        const withRunningBalance = chronologicallySorted.map(t => {
            balance += t.due;
            return { ...t, runningBalance: balance };
        });

        return withRunningBalance.sort((a, b) => {
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];

            if (aValue < bValue) {
                return sortConfig.direction === 'ascending' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            return 0;
        });
    }, [transactions, sortConfig]);

    const handleSort = (key: SortKey) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };
    
    const handleEditTransaction = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setIsEditModalOpen(true);
    };

    const handleAddSimpleTransaction = (newTxnData: Pick<Transaction, 'memoNo' | 'date' | 'customerId' | 'total' | 'deposit' | 'due' | 'details'>) => {
        const newTransaction: Transaction = {
            ...newTxnData,
            id: `txn${Date.now()}`,
            customerName: customer.name,
            items: [],
            profit: 0, // No item-based profit for simple transactions
        };
        onSaveTransaction(newTransaction);
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    const exportToCSV = () => {
        const headers = ['Memo No', 'Date', 'Details', 'Total', 'Deposit', 'Due', 'Running Balance'];
        const rows = processedTransactions.map(t => [
            t.memoNo,
            t.date,
            `"${t.details || ''}"`,
            t.total.toFixed(2),
            t.deposit.toFixed(2),
            t.due.toFixed(2),
            t.runningBalance.toFixed(2),
        ].join(','));

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${customer.name}_transactions.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    const getSortIndicator = (key: SortKey) => {
        if (sortConfig.key !== key) return null;
        return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
    };

    return (
        <>
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                     <div className="flex-shrink-0 h-16 w-16 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-2xl font-bold">
                        {getInitials(customer.name)}
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold">{customer.name}</h2>
                        <p className="text-muted-foreground">{customer.phone} | {customer.address}</p>
                    </div>
                </div>
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeftIcon className="mr-2 h-4 w-4" /> Back
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Billed</CardTitle>
                        <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">৳{financialSummary.totalBilled.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                        <CheckCircleIcon className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">৳{financialSummary.totalPaid.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Balance Due</CardTitle>
                        <AlertCircleIcon className={`h-4 w-4 ${financialSummary.totalDue > 0 ? 'text-destructive' : 'text-green-500'}`} />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${financialSummary.totalDue > 0 ? 'text-destructive' : 'text-green-600'}`}>
                            ৳{financialSummary.totalDue.toFixed(2)}
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                     <div className="flex justify-between items-center">
                        <CardTitle>Transaction History</CardTitle>
                        <div className="space-x-2">
                            <Button variant="secondary" onClick={() => setIsAddTxnDialogOpen(true)}>Add Transaction</Button>
                            <Button variant="outline" onClick={exportToCSV}>Export CSV</Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="cursor-pointer" onClick={() => handleSort('memoNo')}>Memo No.{getSortIndicator('memoNo')}</TableHead>
                                <TableHead className="cursor-pointer" onClick={() => handleSort('date')}>Date{getSortIndicator('date')}</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead className="text-right cursor-pointer" onClick={() => handleSort('total')}>Total{getSortIndicator('total')}</TableHead>
                                <TableHead className="text-right cursor-pointer" onClick={() => handleSort('deposit')}>Deposit{getSortIndicator('deposit')}</TableHead>
                                <TableHead className="text-right cursor-pointer" onClick={() => handleSort('due')}>Due{getSortIndicator('due')}</TableHead>
                                <TableHead className="text-right cursor-pointer" onClick={() => handleSort('runningBalance')}>Running Bal.{getSortIndicator('runningBalance')}</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {processedTransactions.length > 0 ? (
                                processedTransactions.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell className="font-medium">{t.memoNo}</TableCell>
                                        <TableCell>{new Date(t.date).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">{t.details || '-'}</TableCell>
                                        <TableCell className="text-right">৳{t.total.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">৳{t.deposit.toFixed(2)}</TableCell>
                                        <TableCell className="text-right font-medium text-destructive">৳{t.due.toFixed(2)}</TableCell>
                                        <TableCell className={`text-right font-semibold ${t.runningBalance > 0 ? 'text-amber-600' : 'text-green-600'}`}>৳{t.runningBalance.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end space-x-2">
                                                <Button variant="outline" size="sm" onClick={() => handleEditTransaction(t)}>Edit</Button>
                                                <Button variant="destructive" size="sm" onClick={() => onDeleteTransaction(t.id)}>Delete</Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                        No transactions found for this customer.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
        <TransactionModal 
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            onSave={onSaveTransaction}
            transactionToEdit={editingTransaction}
            customer={customer}
            fabrics={fabrics}
        />
        <AddTransactionDialog
            isOpen={isAddTxnDialogOpen}
            onClose={() => setIsAddTxnDialogOpen(false)}
            customerId={customer.id}
            customerName={customer.name}
            onAddTransaction={handleAddSimpleTransaction}
        />
        </>
    );
};

const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>;
const DollarSignIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>;
const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const AlertCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>;

export default CustomerPage;