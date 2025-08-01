import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';


// Interface for the context
interface SelectionContextType {
  selectedIds: Set<number>;
  addSelection: (id: number) => void;
  removeSelection: (id: number) => void;
  clearSelection: () => void;
  isSelected: (id: number) => boolean;
}

// Create the context
const SelectionContext = createContext<SelectionContextType | undefined>(undefined);

// Props for the provider
interface SelectionProviderProps {
  children: ReactNode;
}

// Provider component
export const SelectionProvider: React.FC<SelectionProviderProps> = ({ children }) => {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Add an ID to selection
  const addSelection = (id: number) => {
    setSelectedIds(prev => new Set([...prev, id]));
  };

  // Remove an ID from selection
  const removeSelection = (id: number) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  // Clear all selections
  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  // Check if an ID is selected
  const isSelected = (id: number): boolean => {
    return selectedIds.has(id);
  };

  const value: SelectionContextType = {
    selectedIds,
    addSelection,
    removeSelection,
    clearSelection,
    isSelected
  };

  return (
    <SelectionContext.Provider value={value}>
      {children}
    </SelectionContext.Provider>
  );
};

// Hook to use the context
export const useSelection = (): SelectionContextType => {
  const context = useContext(SelectionContext);
  if (context === undefined) {
    throw new Error('useSelection must be used within a SelectionProvider');
  }
  return context;
}; 