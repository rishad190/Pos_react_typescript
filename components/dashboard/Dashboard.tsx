
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import SalesChart from './SalesChart';
import RecentTransactions from './RecentTransactions';
import LowStockAlerts from './LowStockAlerts';
import type { Transaction, Customer, Fabric } from '../../types';

interface DashboardProps {
    transactions: Transaction[];
    customers: Customer[];
    fabrics: Fabric[];
}

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color }) => (
    <Card>
        <CardContent className="p-4 flex items-center">
            <div className={`p-3 rounded-full mr-4 ${color}`}>
                <Icon className="h-6 w-6 text-white" />
            </div>
            <div>
                <p className="text-sm font-medium text-muted-foreground">{title}</p>
                <p className="text-2xl font-bold">{value}</p>
            </div>
        </CardContent>
    </Card>
);

const Dashboard: React.FC<DashboardProps> = ({ transactions, customers, fabrics }) => {
    const totalCustomers = customers.length;
    const totalFabrics = fabrics.length;

    const financialSummary = transactions.reduce(
        (acc, transaction) => {
            acc.totalBillAmount += transaction.total;
            acc.totalDeposits += transaction.deposit;
            acc.totalDueAmount += transaction.due;
            return acc;
        },
        { totalBillAmount: 0, totalDeposits: 0, totalDueAmount: 0 }
    );
    
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard 
                    title="Total Customers" 
                    value={totalCustomers}
                    icon={UsersIcon}
                    color="bg-blue-500"
                />
                <StatCard 
                    title="Total Fabrics" 
                    value={totalFabrics}
                    icon={PackageIcon}
                    color="bg-purple-500"
                />
                <StatCard 
                    title="Total Bill Amount" 
                    value={`৳${financialSummary.totalBillAmount.toFixed(2)}`}
                    icon={DollarSignIcon}
                    color="bg-green-500"
                />
                <StatCard 
                    title="Total Due Amount" 
                    value={`৳${financialSummary.totalDueAmount.toFixed(2)}`}
                    icon={CreditCardIcon}
                    color="bg-red-500"
                />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Sales Overview (Last 7 Days)</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <SalesChart transactions={transactions} />
                    </CardContent>
                </Card>
                <div className="col-span-3 space-y-4">
                    <RecentTransactions transactions={transactions} />
                    <LowStockAlerts fabrics={fabrics} />
                </div>
            </div>
        </div>
    );
};

// Icons
const UsersIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
const PackageIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16.5 9.4a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0z" /><path d="M12 15a6 6 0 0 0-6 6h12a6 6 0 0 0-6-6z" /></svg>;
const DollarSignIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>;
const CreditCardIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>;

export default Dashboard;
