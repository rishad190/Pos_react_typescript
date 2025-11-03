
import React, { useState, useMemo } from 'react';
import type { Transaction, ProfitByCustomer, ProfitByProduct } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import ProfitChart from './ProfitChart';

type TimeFilter = '7d' | '30d' | 'all';

interface ProfitabilityProps {
    transactions: Transaction[];
}

const Profitability: React.FC<ProfitabilityProps> = ({ transactions }) => {
    const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');

    const filteredTransactions = useMemo(() => {
        if (timeFilter === 'all') return transactions;
        const days = timeFilter === '7d' ? 7 : 30;
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        return transactions.filter(t => new Date(t.date) >= cutoffDate);
    }, [timeFilter, transactions]);

    const profitData = useMemo(() => {
        const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
        const grossProfit = filteredTransactions.reduce((sum, t) => sum + t.profit, 0);
        const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
        
        return { totalRevenue, grossProfit, profitMargin };
    }, [filteredTransactions]);
    
    const profitByCustomer = useMemo((): ProfitByCustomer[] => {
        const customerMap = new Map<string, { name: string; totalSpent: number; totalProfit: number }>();
        
        filteredTransactions.forEach(t => {
            const current = customerMap.get(t.customerId) || { name: t.customerName, totalSpent: 0, totalProfit: 0 };
            current.totalSpent += t.total;
            current.totalProfit += t.profit;
            customerMap.set(t.customerId, current);
        });
        
        return Array.from(customerMap.entries()).map(([customerId, data]) => ({
            customerId,
            customerName: data.name,
            totalSpent: data.totalSpent,
            totalProfit: data.totalProfit,
        })).sort((a,b) => b.totalProfit - a.totalProfit);
    }, [filteredTransactions]);

    const profitByProduct = useMemo((): ProfitByProduct[] => {
        const productMap = new Map<string, { name: string; quantitySold: number; totalRevenue: number; totalProfit: number }>();

        filteredTransactions.forEach(t => {
            t.items.forEach(item => {
                const current = productMap.get(item.fabricId) || { name: item.fabricName, quantitySold: 0, totalRevenue: 0, totalProfit: 0 };
                const itemProfit = t.total > 0 ? (item.subtotal / t.total) * t.profit : 0;
                
                current.quantitySold += item.quantity;
                current.totalRevenue += item.subtotal;
                current.totalProfit += itemProfit;
                productMap.set(item.fabricId, current);
            });
        });

        return Array.from(productMap.entries()).map(([fabricId, data]) => ({
            fabricId,
            fabricName: data.name,
            quantitySold: data.quantitySold,
            totalRevenue: data.totalRevenue,
            totalProfit: data.totalProfit,
        })).sort((a, b) => b.totalProfit - a.totalProfit);

    }, [filteredTransactions]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Profitability Analysis</h2>
                <div className="flex items-center space-x-2">
                    <Button variant={timeFilter === '7d' ? 'default' : 'outline'} onClick={() => setTimeFilter('7d')}>Last 7 Days</Button>
                    <Button variant={timeFilter === '30d' ? 'default' : 'outline'} onClick={() => setTimeFilter('30d')}>Last 30 Days</Button>
                    <Button variant={timeFilter === 'all' ? 'default' : 'outline'} onClick={() => setTimeFilter('all')}>All Time</Button>
                </div>
            </div>

             <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${profitData.totalRevenue.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Gross Profit</CardTitle>
                        <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">${profitData.grossProfit.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
                        <PercentIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{profitData.profitMargin.toFixed(2)}%</div>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Profit Trend</CardTitle>
                </CardHeader>
                <CardContent>
                    <ProfitChart data={filteredTransactions} />
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Profit by Customer</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead className="text-right">Total Spent</TableHead>
                                    <TableHead className="text-right">Total Profit</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {profitByCustomer.slice(0, 5).map(c => (
                                    <TableRow key={c.customerId}>
                                        <TableCell className="font-medium">{c.customerName}</TableCell>
                                        <TableCell className="text-right">${c.totalSpent.toFixed(2)}</TableCell>
                                        <TableCell className="text-right text-green-600 font-medium">${c.totalProfit.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Profit by Product</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fabric</TableHead>
                                    <TableHead className="text-right">Qty Sold</TableHead>
                                    <TableHead className="text-right">Total Profit</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {profitByProduct.slice(0, 5).map(p => (
                                    <TableRow key={p.fabricId}>
                                        <TableCell className="font-medium">{p.fabricName}</TableCell>
                                        <TableCell className="text-right">{p.quantitySold.toFixed(0)} pcs</TableCell>
                                        <TableCell className="text-right text-green-600 font-medium">${p.totalProfit.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

// Icons
const DollarSignIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>;
const TrendingUpIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;
const PercentIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>;

export default Profitability;
