
import React, { useState, useRef, useEffect, createContext, useContext } from 'react';

interface SelectContextProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedValue: string | undefined;
  onValueChange?: (value: string) => void;
  labelMap: Map<string, React.ReactNode>;
  disabled?: boolean;
}

const SelectContext = createContext<SelectContextProps | undefined>(undefined);

const useSelectContext = () => {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error('useSelectContext must be used within a SelectProvider');
  }
  return context;
};

interface SelectProps {
    children: React.ReactNode;
    value?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
}

const Select: React.FC<SelectProps> = ({ children, value, onValueChange, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Move click outside logic here to cover the whole component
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
    }, []);

    // Build the label map on every render to avoid stale state
    const labelMap = new Map<string, React.ReactNode>();
    React.Children.forEach(children, (child) => {
        // FIX: Added generic types to React.isValidElement to correctly type-guard child elements and their props.
        if (React.isValidElement<{ children: React.ReactNode }>(child) && (child.type as any).displayName === 'SelectContent') {
            React.Children.forEach(child.props.children, (item) => {
                // FIX: Added generic types to React.isValidElement to correctly type-guard item elements and their props.
                if (React.isValidElement<{ value: string; children: React.ReactNode }>(item) && (item.type as any).displayName === 'SelectItem' && item.props.value) {
                    labelMap.set(item.props.value, item.props.children);
                }
            });
        }
    });

    return (
        <SelectContext.Provider value={{ isOpen, setIsOpen, selectedValue: value, onValueChange, labelMap, disabled }}>
            <div className="relative" ref={wrapperRef}>{children}</div>
        </SelectContext.Provider>
    );
};
Select.displayName = 'Select';

const SelectTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(({ children, className, ...props }, ref) => {
    const { isOpen, setIsOpen, disabled } = useSelectContext();
    
    // The wrapper div and click-outside logic are removed from here
    return (
        <button
            ref={ref}
            disabled={disabled}
            onClick={() => !disabled && setIsOpen(!isOpen)}
            className={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
            {...props}
        >
            {children}
            <ChevronDownIcon className="h-4 w-4 opacity-50" />
        </button>
    );
});
SelectTrigger.displayName = 'SelectTrigger';


const SelectValue: React.FC<{ placeholder?: string }> = ({ placeholder }) => {
    const { selectedValue, labelMap } = useSelectContext();
    const displayValue = selectedValue ? labelMap.get(selectedValue) : undefined;
    return <span>{displayValue || placeholder}</span>;
};
SelectValue.displayName = 'SelectValue';


const SelectContent: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => {
    const { isOpen } = useSelectContext();
    if (!isOpen) return null;
    return (
        <div className={`absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md ${className}`}>
            <div className="p-1">{children}</div>
        </div>
    );
};
SelectContent.displayName = 'SelectContent';


const SelectItem: React.FC<{ value: string; children: React.ReactNode, className?: string }> = ({ value, children, className }) => {
    const { setIsOpen, onValueChange } = useSelectContext();
    const handleClick = () => {
        if (onValueChange) {
            onValueChange(value);
        }
        setIsOpen(false);
    };

    return (
        <div
            onClick={handleClick}
            className={`relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-accent ${className}`}
        >
            {/* You can add a checkmark icon here if the item is selected */}
            {children}
        </div>
    );
};
SelectItem.displayName = 'SelectItem';

const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m6 9 6 6 6-6"/>
    </svg>
);


export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };