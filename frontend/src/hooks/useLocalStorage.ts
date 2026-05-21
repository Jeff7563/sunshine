import { useState, useEffect } from 'react';

/**
 * Hook for managing localStorage with SSR support
 */
export const useLocalStorage = <T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] => {
  // Get stored value or use initial value
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      if (!item || item === 'undefined') {
        return initialValue;
      }

      try {
<<<<<<< HEAD
        return JSON.parse(item);
      } catch {
        // If JSON.parse fails, return the raw string value (e.g. "mock-dev-token")
        return item as T;
=======
        return JSON.parse(item) as T;
      } catch {
        // Backward compatibility: some keys may be stored as raw strings.
        if (typeof initialValue === 'string') {
          return item as T;
        }
        throw new Error(`Invalid JSON value found for localStorage key: ${key}`);
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b
      }
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
      return initialValue;
    }
  });

  // Update localStorage when value changes
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);

      if (typeof window !== 'undefined') {
        if (valueToStore === undefined) {
          window.localStorage.removeItem(key);
          return;
        }
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting ${key} to localStorage:`, error);
    }
  };

  return [storedValue, setValue];
};

export default useLocalStorage;