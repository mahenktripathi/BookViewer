import { useState, useEffect } from 'react';

const STORAGE_KEY_BOOKS = 'book-list-books';
const STORAGE_KEY_NEXT_ID = 'book-list-next-id';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prevValue: T) => T)) => void] {
  // Get from local storage then parse stored json or return initialValue
  const readValue = (): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  };

  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Return a wrapped version of useState's setter function that
  // persists the new value to localStorage.
  const setValue = (value: T | ((prevValue: T) => T)) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}

export function getStoredBooks<T>(initialValue: T): T {
  if (typeof window === 'undefined') {
    return initialValue;
  }

  try {
    const item = window.localStorage.getItem(STORAGE_KEY_BOOKS);
    return item ? JSON.parse(item) : initialValue;
  } catch (error) {
    console.warn('Error reading books from localStorage:', error);
    return initialValue;
  }
}

export function saveBooks<T>(books: T): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY_BOOKS, JSON.stringify(books));
    }
  } catch (error) {
    console.warn('Error saving books to localStorage:', error);
  }
}

export function getStoredNextId(defaultValue: number): number {
  if (typeof window === 'undefined') {
    return defaultValue;
  }

  try {
    const item = window.localStorage.getItem(STORAGE_KEY_NEXT_ID);
    return item ? parseInt(item, 10) : defaultValue;
  } catch (error) {
    console.warn('Error reading next ID from localStorage:', error);
    return defaultValue;
  }
}

export function saveNextId(id: number): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY_NEXT_ID, id.toString());
    }
  } catch (error) {
    console.warn('Error saving next ID to localStorage:', error);
  }
}

