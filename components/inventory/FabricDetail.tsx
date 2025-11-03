
import React, { useMemo } from 'react';
import type { Fabric } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';

interface FabricDetailProps {
    fabric: Fabric;
    onBack: () => void;
}

const FabricDetail: React.FC<FabricDetailProps> = ({ fabric, onBack }) => {

    const totalStock = useMemo(() => {
        return fabric.batches.reduce((total, batch) => 
            total + batch.items.reduce((batchTotal, item) => batchTotal + item.quantity, 0), 0);
    }, [fabric]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold">{fabric.name} <span className="text-lg text-muted-foreground">({fabric.code})</span></h2>
                    <p className="text-muted-foreground">{fabric.category} - {fabric.description}</p>
                </div>
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeftIcon className="mr-2 h-4 w-4" />
                    Back to Inventory List
                </Button>
            </div>

             <Card>
                <CardHeader>
                    <CardTitle>Inventory Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold">{totalStock} <span className="text-2xl text-muted-foreground">{fabric.unit}s</span></div>
                    <p className="text-sm text-muted-foreground">Total available stock across all containers.</p>
                </CardContent>
            </Card>
            
            <div className="space-y-4">
                <h3 className="text-2xl font-semibold">Container Details</h3>
                {fabric.batches.length > 0 ? (
                    fabric.batches.map(batch => (
                        <Card key={batch.id}>
                            <CardHeader className="flex flex-row justify-between items-center">
                                <div>
                                    <CardTitle>Container: {batch.containerNo}</CardTitle>
                                    <CardDescription>
                                        Purchased on {new Date(batch.purchaseDate).toLocaleDateString()} at ${batch.costPerPiece.toFixed(2)} per piece.
                                    </CardDescription>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg">
                                        {batch.items.reduce((sum, item) => sum + item.quantity, 0)} pcs
                                    </p>
                                    <p className="text-sm text-muted-foreground">in this container</p>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[70%]">Color</TableHead>
                                            <TableHead className="text-right">Quantity (pieces)</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {batch.items.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell className="font-medium">{item.colorName}</TableCell>
                                                <TableCell className="text-right">{item.quantity}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <p className="text-muted-foreground">No containers or batches have been added for this fabric yet.</p>
                )}
            </div>
        </div>
    );
};

const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>;

export default FabricDetail;
