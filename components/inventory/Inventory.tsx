import React, { useState, useMemo } from 'react';
import type { Fabric } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Modal } from '../ui/Modal';
import FabricForm from './FabricForm';
import { db } from '../../firebase';
import { addDoc, collection, doc, setDoc, deleteDoc } from 'firebase/firestore';


interface InventoryProps {
    fabrics: Fabric[];
    onViewFabric: (fabricId: string) => void;
}

const Inventory: React.FC<InventoryProps> = ({ fabrics, onViewFabric }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFabric, setEditingFabric] = useState<Fabric | null>(null);

    const filteredFabrics = useMemo(() =>
        fabrics.filter(fabric =>
            fabric.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            fabric.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
            fabric.category.toLowerCase().includes(searchTerm.toLowerCase())
        ), [fabrics, searchTerm]);

    const handleAddClick = () => {
        setEditingFabric(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (fabric: Fabric) => {
        setEditingFabric(fabric);
        setIsModalOpen(true);
    };
    
    const handleDeleteClick = async (fabricId: string) => {
        if(window.confirm('Are you sure you want to delete this item?')) {
            await deleteDoc(doc(db, 'fabrics', fabricId));
        }
    };

    const handleSaveFabric = async (fabric: Fabric) => {
        const { id, ...fabricData } = fabric;
        if (id) {
            await setDoc(doc(db, "fabrics", id), fabricData);
        } else {
            await addDoc(collection(db, "fabrics"), fabricData);
        }
        setIsModalOpen(false);
    };
    
    const calculateStock = (fabric: Fabric) => {
        return fabric.batches.reduce((total, batch) => 
            total + batch.items.reduce((batchTotal, item) => batchTotal + item.quantity, 0), 0);
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Fabric Inventory</CardTitle>
                            <CardDescription>Manage your fabric stock here.</CardDescription>
                        </div>
                        <Button onClick={handleAddClick}>Add New Fabric</Button>
                    </div>
                     <div className="mt-4">
                        <Input
                            placeholder="Search by name, code, or category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="max-w-sm"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Code</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="text-right">Current Stock</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredFabrics.map((fabric) => (
                                <TableRow key={fabric.id}>
                                    <TableCell className="font-medium">{fabric.name}</TableCell>
                                    <TableCell>{fabric.code}</TableCell>
                                    <TableCell>{fabric.category}</TableCell>
                                    <TableCell className="text-right">{calculateStock(fabric)} {fabric.unit}s</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end space-x-2">
                                            <Button variant="ghost" size="sm" onClick={() => onViewFabric(fabric.id)}>View</Button>
                                            <Button variant="outline" size="sm" onClick={() => handleEditClick(fabric)}>Edit</Button>
                                            <Button variant="destructive" size="sm" onClick={() => handleDeleteClick(fabric.id)}>Delete</Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingFabric ? 'Edit Fabric' : 'Add New Fabric'}
            >
                <FabricForm
                    fabric={editingFabric}
                    onSave={handleSaveFabric}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>
        </>
    );
};

export default Inventory;