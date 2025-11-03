
import React, { useMemo } from 'react';
import type { Fabric, LowStockItem } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';

interface LowStockAlertsProps {
    fabrics: Fabric[];
}

const LowStockAlerts: React.FC<LowStockAlertsProps> = ({ fabrics }) => {
    const lowStockItems = useMemo((): LowStockItem[] => {
        const items: LowStockItem[] = [];

        fabrics.forEach(fabric => {
            const colorStockMap = new Map<string, number>();

            // Aggregate stock for each color across all batches
            fabric.batches.forEach(batch => {
                batch.items.forEach(item => {
                    const currentStock = colorStockMap.get(item.colorName) || 0;
                    colorStockMap.set(item.colorName, currentStock + item.quantity);
                });
            });
            
            // Check if any color's aggregated stock is below the threshold
            colorStockMap.forEach((quantity, colorName) => {
                if (quantity > 0 && quantity <= fabric.lowStockThreshold) {
                    items.push({
                        fabricId: fabric.id,
                        fabricName: fabric.name,
                        colorName: colorName,
                        remainingStock: quantity,
                        threshold: fabric.lowStockThreshold,
                    });
                }
            });
        });

        return items.sort((a,b) => a.remainingStock - b.remainingStock);
    }, [fabrics]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-destructive">Low Stock Alerts</CardTitle>
                <CardDescription>These specific items need to be restocked soon.</CardDescription>
            </CardHeader>
            <CardContent>
                {lowStockItems.length > 0 ? (
                    <ul className="space-y-2">
                        {lowStockItems.map(item => (
                            <li key={`${item.fabricId}-${item.colorName}`} className="flex justify-between items-center text-sm">
                                <span>
                                    {item.fabricName} <span className="text-muted-foreground">({item.colorName})</span>
                                </span>
                                <span className="font-bold text-destructive">{item.remainingStock} pcs left</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">No items are low on stock.</p>
                )}
            </CardContent>
        </Card>
    );
};

export default LowStockAlerts;
