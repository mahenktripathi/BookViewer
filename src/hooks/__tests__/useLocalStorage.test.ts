import { renderHook, act } from '@testing-library/react';
import { useLocalStorage, getStoredBooks, saveBooks, getStoredNextId, saveNextId } from '../useLocalStorage';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns initial value when localStorage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));
    expect(result.current[0]).toBe('initial');
  });

  it('returns stored value from localStorage', () => {
    localStorage.setItem('test-key', JSON.stringify('stored-value'));
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));
    expect(result.current[0]).toBe('stored-value');
  });

  it('saves value to localStorage when updated', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    act(() => {
      result.current[1]('new-value');
    });

    expect(result.current[0]).toBe('new-value');
    expect(localStorage.getItem('test-key')).toBe(JSON.stringify('new-value'));
  });

  it('handles complex objects', () => {
    const initialValue = [{ id: 1, name: 'Test' }];
    const { result } = renderHook(() => useLocalStorage('test-key', initialValue));

    act(() => {
      result.current[1]([{ id: 2, name: 'Updated' }]);
    });

    expect(result.current[0]).toEqual([{ id: 2, name: 'Updated' }]);
    expect(JSON.parse(localStorage.getItem('test-key') || '[]')).toEqual([{ id: 2, name: 'Updated' }]);
  });
});

describe('book storage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getStoredBooks', () => {
    it('returns initial value when localStorage is empty', () => {
      const initial = [{ id: '1', title: 'Book 1' }];
      expect(getStoredBooks(initial)).toEqual(initial);
    });

    it('returns stored books from localStorage', () => {
      const books = [{ id: '1', title: 'Book 1' }, { id: '2', title: 'Book 2' }];
      localStorage.setItem('book-list-books', JSON.stringify(books));
      expect(getStoredBooks([])).toEqual(books);
    });
  });

  describe('saveBooks', () => {
    it('saves books to localStorage', () => {
      const books = [{ id: '1', title: 'Book 1' }];
      saveBooks(books);
      expect(localStorage.getItem('book-list-books')).toBe(JSON.stringify(books));
    });
  });

  describe('getStoredNextId', () => {
    it('returns default value when localStorage is empty', () => {
      expect(getStoredNextId(10)).toBe(10);
    });

    it('returns stored ID from localStorage', () => {
      localStorage.setItem('book-list-next-id', '25');
      expect(getStoredNextId(10)).toBe(25);
    });
  });

  describe('saveNextId', () => {
    it('saves next ID to localStorage', () => {
      saveNextId(15);
      expect(localStorage.getItem('book-list-next-id')).toBe('15');
    });
  });
});

