import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookList } from '../BookList';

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

describe('BookList', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the book list with initial books', () => {
    render(<BookList />);
    expect(screen.getByText('Pride and Prejudice')).toBeInTheDocument();
    expect(screen.getByText('The Great Gatsby')).toBeInTheDocument();
  });

  it('renders the book form', () => {
    render(<BookList />);
    expect(screen.getByRole('form')).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
  });

  it('adds a new book when form is submitted', async () => {
    const user = userEvent.setup();
    render(<BookList />);
    
    // Count initial books (should be 5)
    const initialBooks = screen.getAllByRole('listitem');
    expect(initialBooks).toHaveLength(2);
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/^title/i), 'My New Book');
    const descriptionField = screen.getAllByRole('textbox').find(el => el.getAttribute('id') === 'book-description');
    if (descriptionField) {
      await user.type(descriptionField, 'A great new book');
    }
    await user.click(screen.getByRole('button', { name: /add book/i }));
    
    // Should now have 6 books
    const booksAfterAdd = screen.getAllByRole('listitem');
    expect(booksAfterAdd).toHaveLength(3);
    
    // New book should be at the top
    expect(screen.getByText('My New Book')).toBeInTheDocument();
  });

  it('adds multiple books when form is submitted multiple times', async () => {
    const user = userEvent.setup();
    render(<BookList />);
    
    // Add first book
    await user.type(screen.getByLabelText(/title/i), 'First Book');
    await user.click(screen.getByRole('button', { name: /add book/i }));
    
    // Add second book
    await user.type(screen.getByLabelText(/title/i), 'Second Book');
    await user.click(screen.getByRole('button', { name: /add book/i }));
    
    // Add third book
    await user.type(screen.getByLabelText(/title/i), 'Third Book');
    await user.click(screen.getByRole('button', { name: /add book/i }));
    
    const books = screen.getAllByRole('listitem');
    expect(books).toHaveLength(5); // 2 initial + 3 new
    
    expect(screen.getByText('Third Book')).toBeInTheDocument();
    expect(screen.getByText('Second Book')).toBeInTheDocument();
    expect(screen.getByText('First Book')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<BookList />);
    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('aria-label', 'List of books');
  });

  it('persists books to localStorage', async () => {
    const user = userEvent.setup();
    render(<BookList />);
    
    await user.type(screen.getByLabelText(/title/i), 'Persisted Book');
    await user.click(screen.getByRole('button', { name: /add book/i }));
    
    // Check that the book was saved to localStorage
    const storedBooks = JSON.parse(localStorage.getItem('book-list-books') || '[]');
    expect(storedBooks).toHaveLength(3);
    expect(storedBooks[0].title).toBe('Persisted Book');
  });

  it('loads books from localStorage on mount', () => {
    const savedBooks = [
      { id: 'saved-1', title: 'Saved Book 1', description: 'Description 1' },
      { id: 'saved-2', title: 'Saved Book 2' },
    ];
    localStorage.setItem('book-list-books', JSON.stringify(savedBooks));
    
    render(<BookList />);
    
    expect(screen.getByText('Saved Book 1')).toBeInTheDocument();
    expect(screen.getByText('Saved Book 2')).toBeInTheDocument();
  });

  it('deletes a book when delete button is clicked', async () => {
    window.confirm = jest.fn(() => true);
    const user = userEvent.setup();
    render(<BookList />);
    
    const initialBooks = screen.getAllByRole('listitem');
    expect(initialBooks).toHaveLength(2);
    
    // Find and click delete button for the first book
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    await user.click(deleteButtons[0]);
    
    const booksAfterDelete = screen.getAllByRole('listitem');
    expect(booksAfterDelete).toHaveLength(1);
  });

  it('does not delete a book when confirmation is cancelled', async () => {
    window.confirm = jest.fn(() => false);
    const user = userEvent.setup();
    render(<BookList />);
    
    const initialBooks = screen.getAllByRole('listitem');
    expect(initialBooks).toHaveLength(2);
    
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    await user.click(deleteButtons[0]);
    
    const booksAfterCancel = screen.getAllByRole('listitem');
    expect(booksAfterCancel).toHaveLength(2);
  });

  it('shows edit form when edit button is clicked', async () => {
    const user = userEvent.setup();
    render(<BookList />);
    
    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    await user.click(editButtons[0]);
    
    // Should show edit form
    expect(screen.getByText('Edit Book')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /update book/i })).toBeInTheDocument();
  });

  it('updates a book when edit form is submitted', async () => {
    const user = userEvent.setup();
    render(<BookList />);
    
    const originalTitle = 'The Great Gatsby';
    expect(screen.getByText(originalTitle)).toBeInTheDocument();
    
    // Click edit on first book
    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    await user.click(editButtons[0]);
    
    // Wait for edit form to appear and find it specifically
    const editForm = await screen.findByLabelText(/edit book/i);
    const titleInput = editForm.querySelector('#book-title') as HTMLInputElement;
    
    // Wait for the input to have the original value
    await waitFor(() => {
      expect(titleInput.value).toBe(originalTitle);
    });
    
    // Update the title
    fireEvent.change(titleInput, { target: { value: 'Updated Book Title' } });
    expect(titleInput.value).toBe('Updated Book Title');
    
    // Submit the form
    const updateButton = screen.getByRole('button', { name: /update book/i });
    await user.click(updateButton);
    
    // Wait for the update to complete
    await waitFor(() => {
      expect(screen.getByText('Updated Book Title')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    // Should show updated book
    expect(screen.queryByText('Edit Book')).not.toBeInTheDocument();
  });

  it('cancels edit when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<BookList />);
    
    const originalTitle = 'The Great Gatsby';
    expect(screen.getByText(originalTitle)).toBeInTheDocument();
    
    // Click edit
    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    await user.click(editButtons[0]);
    
    // Click cancel
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    
    // Should show original book, not edit form
    expect(screen.getByText(originalTitle)).toBeInTheDocument();
    expect(screen.queryByText('Edit Book')).not.toBeInTheDocument();
  });

  it('persists deleted books to localStorage', async () => {
    window.confirm = jest.fn(() => true);
    const user = userEvent.setup();
    render(<BookList />);
    
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    await user.click(deleteButtons[0]);
    
    const storedBooks = JSON.parse(localStorage.getItem('book-list-books') || '[]');
    expect(storedBooks).toHaveLength(1);
  });

  it('persists updated books to localStorage', async () => {
    const user = userEvent.setup();
    render(<BookList />);
    
    const originalTitle = 'The Great Gatsby';
    
    // Edit first book
    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    await user.click(editButtons[0]);
    
    // Wait for edit form and find it specifically
    const editForm = await screen.findByLabelText(/edit book/i);
    const titleInput = editForm.querySelector('#book-title') as HTMLInputElement;
    
    // Wait for form to be populated
    await waitFor(() => {
      expect(titleInput.value).toBe(originalTitle);
    });
    
    fireEvent.change(titleInput, { target: { value: 'Updated Title' } });
    const updateButton = screen.getByRole('button', { name: /update book/i });
    await user.click(updateButton);
    
    // Wait for update to complete
    await waitFor(() => {
      expect(screen.getByText('Updated Title')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    const storedBooks = JSON.parse(localStorage.getItem('book-list-books') || '[]');
    const updatedBook = storedBooks.find((b: { id: string }) => b.id === '1');
    expect(updatedBook?.title).toBe('Updated Title');
  });
});

