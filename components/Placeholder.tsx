
import React from 'react';

interface PlaceholderProps {
    title: string;
}

const Placeholder: React.FC<PlaceholderProps> = ({ title }) => {
    return (
        <div className="flex items-center justify-center h-full">
            <div className="text-center p-8 bg-card rounded-lg shadow-md border border-border">
                <h2 className="text-2xl font-bold text-primary mb-2">{title}</h2>
                <p className="text-muted-foreground">This feature is currently under construction.</p>
                <p className="text-muted-foreground">Please check back later!</p>
            </div>
        </div>
    );
};

export default Placeholder;
