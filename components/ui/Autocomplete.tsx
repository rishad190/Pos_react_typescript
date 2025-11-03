import React, { useState, useRef, useEffect } from 'react';
import { Input } from './Input';

interface AutocompleteProps<T> {
    items: T[];
    value: string;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSelect: (item: T) => void;
    getDisplayValue: (item: T) => string;
    placeholder?: string;
}

export function Autocomplete<T>({
    items,
    value,
    onChange,
    onSelect,
    getDisplayValue,
    placeholder,
}: AutocompleteProps<T>) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    const filteredItems = items.filter(item =>
        getDisplayValue(item).toLowerCase().includes(value.toLowerCase()) && value
    );
    
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);


    const handleSelect = (item: T) => {
        onSelect(item);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <Input
                type="text"
                value={value}
                onChange={(e) => {
                    onChange(e);
                    setIsOpen(true);
                }}
                onFocus={() => setIsOpen(true)}
                placeholder={placeholder}
                autoComplete="off"
            />
            {isOpen && filteredItems.length > 0 && (
                <ul className="absolute z-10 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {filteredItems.map((item, index) => (
                        <li
                            key={index}
                            className="px-4 py-2 text-sm cursor-pointer hover:bg-accent"
                            onClick={() => handleSelect(item)}
                        >
                            {getDisplayValue(item)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Autocomplete;
