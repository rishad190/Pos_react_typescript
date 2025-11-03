import React, { useRef, useState, useEffect } from 'react';
import type { AppSettings } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Input } from '../ui/Input';
import { Switch } from '../ui/Switch';

interface SettingsProps {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    settings: AppSettings;
    onSaveSettings: (settings: AppSettings) => Promise<void>;
    allData: object;
    onRestore: (data: object) => void;
}

const Settings: React.FC<SettingsProps> = ({ theme, toggleTheme, settings, onSaveSettings, allData, onRestore }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [localSettings, setLocalSettings] = useState(settings);

    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setLocalSettings(prev => ({
            ...prev,
            [name]: name === 'lowStockThreshold' ? parseInt(value, 10) || 0 : value
        }));
    };

    const handleSaveChanges = () => {
        onSaveSettings(localSettings);
    };
    
    const handleExport = () => {
        // This replacer function safely handles circular references in objects
        // by replacing them with `undefined`, which `JSON.stringify` then omits.
        const getCircularReplacer = () => {
            const seen = new WeakSet();
            return (key: string, value: any) => {
                if (typeof value === "object" && value !== null) {
                    if (seen.has(value)) {
                        return; // Return undefined for circular references
                    }
                    seen.add(value);
                }
                return value;
            };
        };

        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
            JSON.stringify(allData, getCircularReplacer(), 2)
        )}`;
        const link = document.createElement('a');
        link.href = jsonString;
        link.download = `fabric-pos-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    };
    
    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text === 'string') {
                    const data = JSON.parse(text);
                    if (window.confirm('Are you sure you want to restore data? This will overwrite all current data.')) {
                       onRestore(data);
                    }
                }
            } catch (error) {
                console.error('Error parsing JSON!', error);
                alert('Failed to import backup. The file may be corrupt or in the wrong format.');
            }
        };
        reader.readAsText(file);
        
        event.target.value = '';
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Store Details</CardTitle>
                        <CardDescription>Update your business name, address, and phone number.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label htmlFor="storeName" className="text-sm font-medium">Store Name</label>
                            <Input id="storeName" name="storeName" value={localSettings.storeName} onChange={handleChange} />
                        </div>
                        <div>
                            <label htmlFor="storeAddress" className="text-sm font-medium">Address</label>
                            <textarea
                                id="storeAddress"
                                name="storeAddress"
                                value={localSettings.storeAddress}
                                onChange={handleChange}
                                rows={2}
                                className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                        </div>
                        <div>
                            <label htmlFor="storePhone" className="text-sm font-medium">Phone Number</label>
                            <Input id="storePhone" name="storePhone" value={localSettings.storePhone} onChange={handleChange} />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Appearance</CardTitle>
                        <CardDescription>Customize the look and feel.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium">Theme</h4>
                                <p className="text-sm text-muted-foreground">Select light or dark mode.</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <SunIcon className={`h-5 w-5 ${theme === 'light' ? 'text-primary' : 'text-muted-foreground'}`} />
                                <Switch
                                    id="theme-toggle"
                                    checked={theme === 'dark'}
                                    onCheckedChange={toggleTheme}
                                />
                                <MoonIcon className={`h-5 w-5 ${theme === 'dark' ? 'text-primary' : 'text-muted-foreground'}`} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Configuration</CardTitle>
                        <CardDescription>Manage general settings.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <label htmlFor="lowStockThreshold" className="text-sm font-medium">Low Stock Threshold</label>
                            <Input id="lowStockThreshold" name="lowStockThreshold" type="number" value={localSettings.lowStockThreshold} onChange={handleChange} className="w-24" />
                        </div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="currencySymbol" className="text-sm font-medium">Currency Symbol</label>
                            <Input id="currencySymbol" name="currencySymbol" value={localSettings.currencySymbol} onChange={handleChange} className="w-24 text-center" />
                        </div>
                    </CardContent>
                </Card>
                
                 <Card className="md:col-span-2 border-amber-500/50">
                    <CardHeader>
                        <CardTitle>Data Management</CardTitle>
                        <CardDescription>Export all your data for backup, or import a backup file to restore.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row gap-4">
                        <Button onClick={handleExport} variant="secondary" className="w-full">
                            <DownloadIcon className="mr-2 h-4 w-4" />
                            Export Data as JSON
                        </Button>
                        <Button onClick={handleImportClick} variant="outline" className="w-full">
                            <UploadIcon className="mr-2 h-4 w-4" />
                            Import Data from JSON
                        </Button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept=".json"
                        />
                    </CardContent>
                </Card>
            </div>
            
            <div className="flex justify-end">
                <Button onClick={handleSaveChanges}>Save Changes</Button>
            </div>
        </div>
    );
};

const SunIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m4.93 17.66 1.41-1.41" /><path d="m17.66 4.93 1.41-1.41" /></svg>
);
const MoonIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
);
const DownloadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
);
const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
);


export default Settings;