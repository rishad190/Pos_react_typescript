
import React, { useState, useMemo } from 'react';
import type { Supplier, Purchase, ProcessedPurchase } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import AddPurchaseDialog from './AddPurchaseDialog';

interface SupplierPageProps {
    supplier: Supplier;
    purchases: Purchase[];
    onBack: () => void;
    onSavePurchase: (purchase: Purchase) => void;
    onDeletePurchase: (purchaseId: string) => void;
}

type SortKey = 'date' | 'referenceNo' | 'total' | 'paid' | 'due' | 'runningBalance';

const SupplierPage: React.FC<SupplierPageProps> = ({ supplier, purchases, onBack, onSavePurchase, onDeletePurchase }) => {
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'ascending' | 'descending' }>({ key: 'date', direction: 'descending' });
    const [isAddTxnDialogOpen, setIsAddTxnDialogOpen] = useState(false);

    const financialSummary = useMemo(() => {
        return purchases.reduce(
            (acc, p) => {
                acc.totalPurchased += p.total;
                acc.totalPaid += p.paid;
                acc.balanceDue += p.due;
                return acc;
            },
            { totalPurchased: 0, totalPaid: 0, balanceDue: 0 }
        );
    }, [purchases]);

    const processedPurchases = useMemo((): ProcessedPurchase[] => {
        const chronologicallySorted = [...purchases].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let balance = 0;
        const withRunningBalance = chronologicallySorted.map(p => {
            balance += p.due;
            return { ...p, runningBalance: balance };
        });

        return withRunningBalance.sort((a, b) => {
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];

            if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
            return 0;
        });
    }, [purchases, sortConfig]);

    const handleSort = (key: SortKey) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handleAddPurchase = (newPurchaseData: Pick<Purchase, 'referenceNo' | 'date' | 'supplierId' | 'total' | 'paid' | 'due' | 'details'>) => {
        const newPurchase: Purchase = {
            ...newPurchaseData,
            id: `pur${Date.now()}`,
            supplierName: supplier.name,
            items: [],
        };
        onSavePurchase(newPurchase);
    };
    
    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();
    
    const exportToCSV = () => {
        const headers = ['Reference No', 'Date', 'Details', 'Total', 'Paid', 'Due', 'Running Balance'];
        const rows = processedPurchases.map(p => [
            p.referenceNo,
            p.date,
            `"${p.details || ''}"`,
            p.total.toFixed(2),
            p.paid.toFixed(2),
            p.due.toFixed(2),
            p.runningBalance.toFixed(2),
        ].join(','));
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const link = document.createElement("a");
        link.href = encodeURI(csvContent);
        link.download = `${supplier.name}_purchases.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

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
                            {getInitials(supplier.name)}
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold">{supplier.name}</h2>
                            <p className="text-muted-foreground">{supplier.phone} | {supplier.address}</p>
                        </div>
                    </div>
                    <Button variant="outline" onClick={onBack}><ArrowLeftIcon className="mr-2 h-4 w-4" /> Back</Button>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Purchased</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">৳{financialSummary.totalPurchased.toFixed(2)}</div></CardContent></Card>
                    <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Paid</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-green-600">৳{financialSummary.totalPaid.toFixed(2)}</div></CardContent></Card>
                    <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Balance Due</CardTitle></CardHeader><CardContent><div className={`text-2xl font-bold ${financialSummary.balanceDue > 0 ? 'text-destructive' : 'text-green-600'}`}>৳{financialSummary.balanceDue.toFixed(2)}</div></CardContent></Card>
                </div>
                
                <Card>
                    <CardHeader>
                         <div className="flex justify-between items-center">
                            <CardTitle>Purchase History</CardTitle>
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
                                    <TableHead className="cursor-pointer" onClick={() => handleSort('referenceNo')}>Ref. No.{getSortIndicator('referenceNo')}</TableHead>
                                    <TableHead className="cursor-pointer" onClick={() => handleSort('date')}>Date{getSortIndicator('date')}</TableHead>
                                    <TableHead>Details</TableHead>
                                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort('total')}>Total{getSortIndicator('total')}</TableHead>
                                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort('paid')}>Paid{getSortIndicator('paid')}</TableHead>
                                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort('due')}>Due{getSortIndicator('due')}</TableHead>
                                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort('runningBalance')}>Running Bal.{getSortIndicator('runningBalance')}</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {processedPurchases.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell className="font-medium">{p.referenceNo}</TableCell>
                                        <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">{p.details || '-'}</TableCell>
                                        <TableCell className="text-right">৳{p.total.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">৳{p.paid.toFixed(2)}</TableCell>
                                        <TableCell className="text-right font-medium text-destructive">৳{p.due.toFixed(2)}</TableCell>
                                        <TableCell className={`text-right font-semibold ${p.runningBalance > 0 ? 'text-amber-600' : 'text-green-600'}`}>৳{p.runningBalance.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="destructive" size="sm" onClick={() => onDeletePurchase(p.id)}>Delete</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            <AddPurchaseDialog
                isOpen={isAddTxnDialogOpen}
                onClose={() => setIsAddTxnDialogOpen(false)}
                supplierId={supplier.id}
                supplierName={supplier.name}
                onAddPurchase={handleAddPurchase}
            />
        </>
    );
};

const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>;

export default SupplierPage;
