import React from 'react';
import { Button } from './ui/Button';

interface HeaderProps {
    title: string;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, onLogout }) => {
    return (
        <header className="h-16 flex items-center justify-between px-6 bg-card border-b border-border flex-shrink-0">
            <h1 className="text-xl font-semibold">{title}</h1>
            <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-4">
                    <img
                        className="h-8 w-8 rounded-full"
                        src="https://picsum.photos/32/32"
                        alt="User Avatar"
                    />
                    <div className="text-sm">
                        <div className="font-medium">Admin User</div>
                        <div className="text-muted-foreground">admin@fabric.com</div>
                    </div>
                </div>
                 <Button variant="ghost" size="icon" onClick={onLogout} aria-label="Log out">
                    <LogOutIcon className="h-5 w-5" />
                </Button>
            </div>
        </header>
    );
};

const LogOutIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
);

export default Header;
