import React, { useState, useMemo } from 'react';
import type { Supplier, Purchase } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/Card';
import { Modal } from '../ui/Modal';
import SupplierForm from './SupplierForm';
import { db } from '../../firebase';
import { collection, addDoc, doc, setDoc, deleteDoc } from 'firebase/firestore';

interface SuppliersProps {
    suppliers: Supplier[];
    purchases: Purchase[];
    onViewSupplier: (supplierId: string) => void;
}

const ITEMS_PER_PAGE = 10;

const Suppliers: React.FC<SuppliersProps> = ({ suppliers, purchases, onViewSupplier }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    
    const suppliersWithDues = useMemo(() => {
        return suppliers.map(supplier => {
            const supplierPurchases = purchases.filter(p => p.supplierId === supplier.id);
            const totalDue = supplierPurchases.reduce((sum, p) => sum + p.due, 0);
            return { ...supplier, totalDue };
        });
    }, [suppliers, purchases]);

    const filteredSuppliers = useMemo(() =>
        suppliersWithDues.filter(supplier =>
            supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            supplier.phone.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => b.totalDue - a.totalDue),
        [suppliersWithDues, searchTerm]);

    const totalPages = Math.ceil(filteredSuppliers.length / ITEMS_PER_PAGE);
    const paginatedSuppliers = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredSuppliers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredSuppliers, currentPage]);

    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const handleAddClick = () => {
        setEditingSupplier(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, supplier: Supplier) => {
        e.stopPropagation();
        setEditingSupplier(supplier);
        setIsModalOpen(true);
    };
    
    const handleDeleteClick = async (e: React.MouseEvent, supplierId: string) => {
        e.stopPropagation();
        if(window.confirm('Are you sure you want to delete this supplier?')) {
            await deleteDoc(doc(db, 'suppliers', supplierId));
        }
    };

    const handleSaveSupplier = async (supplier: Supplier) => {
        const { id, ...supplierData } = supplier;
        if (id) {
            await setDoc(doc(db, 'suppliers', id), supplierData);
        } else {
            await addDoc(collection(db, 'suppliers'), supplierData);
        }
        setIsModalOpen(false);
    };

    const handleNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
    const handlePrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

    return (
        <>
            <Card>
                <CardHeader>
                     <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                        <div>
                            <CardTitle>Supplier Management</CardTitle>
                            <CardDescription>Click a row to view details. Manage your fabric suppliers.</CardDescription>
                        </div>
                        <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
                            <Input
                                placeholder="Search by name or phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full md:max-w-xs"
                            />
                            <Button onClick={handleAddClick} className="w-full md:w-auto">Add New Supplier</Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Phone</TableHead>
                                <TableHead>Address</TableHead>
                                <TableHead className="text-right">Total Due</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedSuppliers.length > 0 ? (
                                paginatedSuppliers.map((supplier) => (
                                    <TableRow key={supplier.id} onClick={() => onViewSupplier(supplier.id)} className="cursor-pointer">
                                        <TableCell className="font-medium">{supplier.name}</TableCell>
                                        <TableCell>{supplier.phone}</TableCell>
                                        <TableCell>{supplier.address}</TableCell>
                                        <TableCell className={`text-right font-semibold ${supplier.totalDue > 0 ? 'text-destructive' : ''}`}>
                                            ৳{supplier.totalDue.toFixed(2)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end space-x-2">
                                                <Button variant="outline" size="sm" onClick={(e) => handleEditClick(e, supplier)}>Edit</Button>
                                                <Button variant="destructive" size="sm" onClick={(e) => handleDeleteClick(e, supplier.id)}>Delete</Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                             ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground h-24">
                                        No suppliers found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
                 {totalPages > 1 && (
                    <CardFooter className="flex items-center justify-between border-t pt-4">
                        <span className="text-sm text-muted-foreground">
                            Page {currentPage} of {totalPages}
                        </span>
                        <div className="flex space-x-2">
                            <Button variant="outline" size="sm" onClick={handlePrevPage} disabled={currentPage === 1}>Previous</Button>
                            <Button variant="outline" size="sm" onClick={handleNextPage} disabled={currentPage === totalPages}>Next</Button>
                        </div>
                    </CardFooter>
                )}
            </Card>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
            >
                <SupplierForm
                    supplier={editingSupplier}
                    onSave={handleSaveSupplier}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>
        </>
    );
};

export default Suppliers;