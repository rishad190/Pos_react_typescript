import React, { useState, useMemo } from 'react';
import type { CashbookEntry } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import CashbookForm from './CashbookForm';
import { db } from '../../firebase';
import { collection, addDoc, doc, setDoc, deleteDoc } from 'firebase/firestore';


interface CashbookProps {
    entries: CashbookEntry[];
}

const Cashbook: React.FC<CashbookProps> = ({ entries }) => {
    const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'income', 'expense'
    const [searchTerm, setSearchTerm] = useState('');
    const today = new Date().toISOString().split('T')[0];
    const [dateRange, setDateRange] = useState({ from: today, to: today });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<CashbookEntry | null>(null);

    const overallSummary = useMemo(() => {
        const income = entries.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
        const expense = entries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
        return {
            totalIncome: income,
            totalExpense: expense,
            balance: income - expense,
        };
    }, [entries]);

    const monthlySummary = useMemo(() => {
        const summary: Record<string, { month: string; income: number; expense: number }> = {};
        [...entries].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).forEach(entry => {
            const monthKey = entry.date.substring(0, 7); // YYYY-MM
            if (!summary[monthKey]) {
                summary[monthKey] = { month: monthKey, income: 0, expense: 0 };
            }
            if (entry.type === 'income') {
                summary[monthKey].income += entry.amount;
            } else {
                summary[monthKey].expense += entry.amount;
            }
        });
        
        let runningBalance = 0;
        return Object.values(summary).sort((a,b) => a.month.localeCompare(b.month)).map(data => {
            const balance = data.income - data.expense;
            runningBalance += balance;
            return {...data, balance, closingBalance: runningBalance };
        });
    }, [entries]);

    const filteredEntries = useMemo(() => {
        return entries
            .filter(entry => {
                if (typeFilter === 'all') return true;
                return entry.type === typeFilter;
            })
            .filter(entry => {
                return entry.description.toLowerCase().includes(searchTerm.toLowerCase());
            })
            .filter(entry => {
                if (!dateRange.from && !dateRange.to) return true;
                // Adjust date comparison to be inclusive of the selected day
                const entryDate = new Date(entry.date + 'T00:00:00');
                if (dateRange.from && entryDate < new Date(dateRange.from + 'T00:00:00')) return false;
                if (dateRange.to) {
                     const toDate = new Date(dateRange.to + 'T00:00:00');
                     toDate.setDate(toDate.getDate() + 1);
                     if (entryDate >= toDate) return false;
                }
                return true;
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [entries, typeFilter, searchTerm, dateRange]);

    const groupedEntries = useMemo(() => {
        const groups: Record<string, { income: CashbookEntry[], expense: CashbookEntry[] }> = {};
        filteredEntries.forEach(entry => {
            const date = entry.date;
            if (!groups[date]) {
                groups[date] = { income: [], expense: [] };
            }
            if (entry.type === 'income') {
                groups[date].income.push(entry);
            } else {
                groups[date].expense.push(entry);
            }
        });
        return groups;
    }, [filteredEntries]);

    const sortedDates = useMemo(() => {
        return Object.keys(groupedEntries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    }, [groupedEntries]);


    const handleAddClick = () => {
        setEditingEntry(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (entry: CashbookEntry) => {
        setEditingEntry(entry);
        setIsModalOpen(true);
    };

    const handleDeleteClick = async (entryId: string) => {
        if (window.confirm('Are you sure you want to delete this entry?')) {
            await deleteDoc(doc(db, 'cashbook', entryId));
        }
    };

    const handleSaveEntry = async (entry: CashbookEntry) => {
        const { id, ...entryData } = entry;
        if (id) {
            await setDoc(doc(db, 'cashbook', id), entryData);
        } else {
            await addDoc(collection(db, 'cashbook'), entryData);
        }
        setIsModalOpen(false);
    };

    const handleClearFilters = () => {
        setTypeFilter('all');
        setSearchTerm('');
        setDateRange({ from: '', to: '' });
    };
    
    const handleExportCSV = () => {
        const headers = ['ID', 'Date', 'Type', 'Description', 'Category', 'Amount'];
        const rows = filteredEntries.map(entry => [
            entry.id,
            entry.date,
            entry.type,
            `"${entry.description.replace(/"/g, '""')}"`,
            entry.category,
            entry.amount.toFixed(2)
        ].join(','));

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const link = document.createElement("a");
        link.href = encodeURI(csvContent);
        link.download = `cashbook_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <>
            <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                    <Card><CardHeader><CardTitle className="text-sm font-medium">Total Income</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-green-600">৳{overallSummary.totalIncome.toFixed(2)}</div></CardContent></Card>
                    <Card><CardHeader><CardTitle className="text-sm font-medium">Total Expense</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-destructive">৳{overallSummary.totalExpense.toFixed(2)}</div></CardContent></Card>
                    <Card><CardHeader><CardTitle className="text-sm font-medium">Current Balance</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">৳{overallSummary.balance.toFixed(2)}</div></CardContent></Card>
                </div>
                
                <Card>
                    <CardHeader><CardTitle>Monthly Summary</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Month</TableHead><TableHead className="text-right">Income</TableHead><TableHead className="text-right">Expense</TableHead><TableHead className="text-right">Net Balance</TableHead><TableHead className="text-right">Closing Balance</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {monthlySummary.map(({ month, income, expense, balance, closingBalance }) => (
                                    <TableRow key={month}><TableCell className="font-medium">{new Date(month + '-02').toLocaleString('default', { month: 'long', year: 'numeric' })}</TableCell><TableCell className="text-right text-green-600">৳{income.toFixed(2)}</TableCell><TableCell className="text-right text-destructive">৳{expense.toFixed(2)}</TableCell><TableCell className={`text-right font-semibold ${balance >= 0 ? 'text-green-600' : 'text-destructive'}`}>৳{balance.toFixed(2)}</TableCell><TableCell className={`text-right font-bold ${closingBalance >= 0 ? '' : 'text-destructive'}`}>৳{closingBalance.toFixed(2)}</TableCell></TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                            <div>
                                <CardTitle>Daily Transactions</CardTitle>
                                <CardDescription>Review and manage all cash transactions day by day.</CardDescription>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <Button onClick={handleAddClick}>Add Entry</Button>
                                <Button variant="outline" onClick={handleExportCSV}>Export CSV</Button>
                            </div>
                        </div>
                        <div className="mt-4 flex flex-col md:flex-row gap-2 items-center">
                            <Input placeholder="Search description..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full md:w-auto md:flex-grow" />
                            <div className="flex gap-2 w-full md:w-auto"><Input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({...p, from: e.target.value}))} /><Input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({...p, to: e.target.value}))} /></div>
                            <Select value={typeFilter} onValueChange={setTypeFilter}><SelectTrigger className="w-full md:w-[150px]"><SelectValue placeholder="Filter type" /></SelectTrigger><SelectContent><SelectItem value="all">All Types</SelectItem><SelectItem value="income">Income</SelectItem><SelectItem value="expense">Expense</SelectItem></SelectContent></Select>
                            <Button variant="ghost" onClick={handleClearFilters}>Clear</Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                         <div className="space-y-4">
                            {sortedDates.length > 0 ? (
                                sortedDates.map(date => {
                                    const { income, expense } = groupedEntries[date];
                                    const dailyIncome = income.reduce((sum, i) => sum + i.amount, 0);
                                    const dailyExpense = expense.reduce((sum, e) => sum + e.amount, 0);

                                    return (
                                        <div key={date} className="border rounded-lg overflow-hidden shadow-sm">
                                            <div className="bg-muted/50 px-4 py-2 border-b">
                                                <h3 className="font-semibold text-lg">{new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2">
                                                <div className="p-4 md:border-r">
                                                    <h4 className="font-medium mb-2 text-green-600">INCOME</h4>
                                                    <div className="space-y-2 min-h-[50px]">
                                                        {income.length > 0 ? income.map(entry => (
                                                             <div key={entry.id} className="flex justify-between items-center text-sm group">
                                                                <div>
                                                                    <p className="font-medium">{entry.description}</p>
                                                                    <p className="text-xs text-muted-foreground">{entry.category}</p>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <span className="font-medium">৳{entry.amount.toFixed(2)}</span>
                                                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleEditClick(entry)}><PencilIcon className="h-3 w-3"/></Button>
                                                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDeleteClick(entry.id)}><TrashIcon className="h-3 w-3"/></Button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )) : <p className="text-sm text-muted-foreground">No income.</p>}
                                                    </div>
                                                    <div className="border-t mt-2 pt-2 flex justify-between font-bold text-green-600">
                                                        <span>Daily Total</span>
                                                        <span>৳{dailyIncome.toFixed(2)}</span>
                                                    </div>
                                                </div>
                                                <div className="p-4">
                                                     <h4 className="font-medium mb-2 text-destructive">EXPENSE</h4>
                                                     <div className="space-y-2 min-h-[50px]">
                                                        {expense.length > 0 ? expense.map(entry => (
                                                            <div key={entry.id} className="flex justify-between items-center text-sm group">
                                                                <div>
                                                                    <p className="font-medium">{entry.description}</p>
                                                                    <p className="text-xs text-muted-foreground">{entry.category}</p>
                                                                </div>
                                                                 <div className="flex items-center gap-1">
                                                                    <span className="font-medium">৳{entry.amount.toFixed(2)}</span>
                                                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleEditClick(entry)}><PencilIcon className="h-3 w-3"/></Button>
                                                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDeleteClick(entry.id)}><TrashIcon className="h-3 w-3"/></Button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )) : <p className="text-sm text-muted-foreground">No expenses.</p>}
                                                    </div>
                                                    <div className="border-t mt-2 pt-2 flex justify-between font-bold text-destructive">
                                                        <span>Daily Total</span>
                                                        <span>৳{dailyExpense.toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            ) : (
                                <div className="text-center py-16 text-muted-foreground">
                                    No entries found matching your filters.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingEntry ? 'Edit Entry' : 'Add New Entry'}>
                <CashbookForm entry={editingEntry} onSave={handleSaveEntry} onCancel={() => setIsModalOpen(false)} />
            </Modal>
        </>
    );
};

const PencilIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
);

const TrashIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
);


export default Cashbook;