
import React, { useState, useMemo } from 'react';
import type { Customer, Transaction } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/Card';
import { Modal } from '../ui/Modal';
import CustomerForm from './CustomerForm';

interface CustomersProps {
    customers: Customer[];
    setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
    transactions: Transaction[];
    onViewCustomer: (customerId: string) => void;
}

const ITEMS_PER_PAGE = 10;

const Customers: React.FC<CustomersProps> = ({ customers, setCustomers, transactions, onViewCustomer }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    const customersWithDues = useMemo(() => {
        return customers.map(customer => {
            const customerTransactions = transactions.filter(t => t.customerId === customer.id);
            const totalDue = customerTransactions.reduce((sum, t) => sum + t.due, 0);
            return { ...customer, totalDue };
        });
    }, [customers, transactions]);

    const filteredCustomers = useMemo(() =>
        customersWithDues.filter(customer =>
            customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.phone.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => b.totalDue - a.totalDue), 
        [customersWithDues, searchTerm]);

    const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE);
    const paginatedCustomers = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredCustomers.slice(startIndex, endIndex);
    }, [filteredCustomers, currentPage]);
    
    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const handleAddClick = () => {
        setEditingCustomer(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, customer: Customer) => {
        e.stopPropagation();
        setEditingCustomer(customer);
        setIsModalOpen(true);
    };
    
    const handleDeleteClick = (e: React.MouseEvent, customerId: string) => {
        e.stopPropagation();
        if(window.confirm('Are you sure you want to delete this customer?')) {
            setCustomers(customers.filter(c => c.id !== customerId));
        }
    };

    const handleSaveCustomer = (customer: Customer) => {
        if (editingCustomer) {
            setCustomers(customers.map(c => c.id === customer.id ? customer : c));
        } else {
            const newCustomer = { ...customer, id: `cust${Date.now()}` };
            setCustomers([...customers, newCustomer]);
        }
        setIsModalOpen(false);
    };

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(prev + 1, totalPages));
    };

    const handlePrevPage = () => {
        setCurrentPage(prev => Math.max(prev - 1, 1));
    };

    return (
        <>
            <Card>
                <CardHeader>
                     <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                        <div>
                            <CardTitle>Customer Management</CardTitle>
                            <CardDescription>Click a row to view details. Manage your customers here.</CardDescription>
                        </div>
                        <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
                            <Input
                                placeholder="Search by name or phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full md:max-w-xs"
                            />
                            <Button onClick={handleAddClick} className="w-full md:w-auto">Add New Customer</Button>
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
                            {paginatedCustomers.length > 0 ? (
                                paginatedCustomers.map((customer) => (
                                    <TableRow key={customer.id} onClick={() => onViewCustomer(customer.id)} className="cursor-pointer">
                                        <TableCell className="font-medium">{customer.name}</TableCell>
                                        <TableCell>{customer.phone}</TableCell>
                                        <TableCell>{customer.address}</TableCell>
                                        <TableCell className={`text-right font-semibold ${customer.totalDue > 0 ? 'text-destructive' : ''}`}>
                                            ${customer.totalDue.toFixed(2)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end space-x-2">
                                                <Button variant="outline" size="sm" onClick={(e) => handleEditClick(e, customer)}>Edit</Button>
                                                <Button variant="destructive" size="sm" onClick={(e) => handleDeleteClick(e, customer.id)}>Delete</Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                             ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground h-24">
                                        No customers found.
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
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                            >
                                Next
                            </Button>
                        </div>
                    </CardFooter>
                )}
            </Card>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            >
                <CustomerForm
                    customer={editingCustomer}
                    onSave={handleSaveCustomer}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>
        </>
    );
};

export default Customers;
