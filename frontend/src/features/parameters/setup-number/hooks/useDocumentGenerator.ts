import { useCallback } from 'react';

// In a real application, the current running number would be fetched from the backend.
// This is a utility hook to simulate the generation of document numbers based on the setup-number configuration.
export const useDocumentGenerator = () => {
  const generateDocumentNumber = useCallback((documentCode: string, branchCode: string = 'B01') => {
    const now = new Date();
    const buddhistYear = String(now.getFullYear() + 543);
    const yearDisplay = buddhistYear.slice(-2); // 2-digit year
    const monthDisplay = String(now.getMonth() + 1).padStart(2, '0');
    
    // Simulate a random 5-digit running number for frontend demo purposes
    const runningDisplay = String(Math.floor(Math.random() * 90000) + 10000);

    return `${branchCode}-${documentCode}-${yearDisplay}${monthDisplay}-${runningDisplay}`;
  }, []);

  return { generateDocumentNumber };
};
