
import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Input } from '../ui/Input';

interface LoginProps {
    onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you would validate credentials against a backend/Firebase.
        if (email && password) {
            console.log('Logging in with:', email);
            onLoginSuccess();
        } else {
            alert('Please enter both email and password.');
        }
    };

    return (
        <div className="flex items-stretch justify-center min-h-screen bg-background text-foreground">
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary to-slate-800 flex-col items-center justify-center p-12 text-center text-white">
                <ScissorsIcon className="h-16 w-16 mb-6" />
                <h1 className="text-4xl font-bold mb-3">Welcome to Fabric POS</h1>
                <p className="text-lg text-primary-foreground/80">The all-in-one solution for managing your fabric store. Streamline sales, inventory, and customer relations with ease.</p>
            </div>
            <div className="flex flex-col justify-center w-full lg:w-1/2 p-8">
                <Card className="w-full max-w-sm mx-auto shadow-2xl">
                    <CardHeader className="text-center">
                         <div className="lg:hidden flex justify-center items-center mb-4">
                            <ScissorsIcon className="h-10 w-10 text-primary" />
                        </div>
                        <CardTitle className="text-2xl">Sign In</CardTitle>
                        <CardDescription>Please enter your credentials to continue</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium">Email</label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="admin@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="password" className="text-sm font-medium">Password</label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full mt-2">
                                Sign In
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};


const ScissorsIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><line x1="20" y1="4" x2="8.12" y2="15.88" /><line x1="14.47" y1="14.48" x2="20" y2="20" /><line x1="8.12" y1="8.12" x2="12" y2="12" /></svg>
);

export default Login;