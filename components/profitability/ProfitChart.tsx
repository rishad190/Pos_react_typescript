
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Transaction } from '../../types';

interface ProfitChartProps {
    data: Transaction[];
}

const ProfitChart: React.FC<ProfitChartProps> = ({ data }) => {
    
    const processedData = React.useMemo(() => {
        const dailyProfits = data.reduce((acc, transaction) => {
            const date = new Date(transaction.date).toLocaleDateString('en-CA'); // YYYY-MM-DD
            if (!acc[date]) {
                acc[date] = 0;
            }
            acc[date] += transaction.profit;
            return acc;
        }, {} as Record<string, number>);

        // FIX: Sort by full date before formatting to avoid year-boundary issues,
        // and cast `profit` to number to resolve the type error.
        return Object.entries(dailyProfits)
            .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
            .map(([date, profit]) => ({
                date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                profit: parseFloat((profit as number).toFixed(2)),
            }));

    }, [data]);
    
    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={processedData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))"/>
                <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                />
                <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                    cursor={{stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3'}}
                    contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                    }}
                />
                <Legend iconSize={10} />
                <Line 
                    type="monotone" 
                    dataKey="profit" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: 'hsl(var(--primary))' }}
                    activeDot={{ r: 6 }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default ProfitChart;
