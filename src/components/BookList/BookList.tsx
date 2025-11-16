import { useState } from 'react';
import { Book } from '../../types/book';
import { BookItem } from '../BookItem/BookItem';
import { BookForm } from '../BookForm/BookForm';
import { useLocalStorage, getStoredNextId, saveNextId } from '../../hooks/useLocalStorage';
import './BookList.css';

const INITIAL_BOOKS: Book[] = [
  {
    id: '1',
    title: 'The Great Gatsby',
    description: 'A classic American novel set in the Jazz Age, following the mysterious millionaire Jay Gatsby and his obsession with Daisy Buchanan.',
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=150&h=200&fit=crop',
  },
  
  {
    id: '2',
    title: 'Pride and Prejudice',
    description: 'A romantic novel of manners that follows the character development of Elizabeth Bennet.',
    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=150&h=200&fit=crop',
  },
 
];

const INITIAL_NEXT_ID = 3;

export const BookList = () => {
  const [books, setBooks] = useLocalStorage<Book[]>('book-list-books', INITIAL_BOOKS);
  const [nextBookId, setNextBookId] = useState<number>(() => getStoredNextId(INITIAL_NEXT_ID));
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<string>('');

  const handleAddBook = (bookData: Omit<Book, 'id'>) => {
    const newBook: Book = {
      id: `book-${nextBookId}`,
      ...bookData,
    };

    const newNextId = nextBookId + 1;
    setNextBookId(newNextId);
    saveNextId(newNextId);

    setBooks((prevBooks) => [newBook, ...prevBooks]);
    setAnnouncement(`Book "${newBook.title}" has been added to the collection`);
    setTimeout(() => setAnnouncement(''), 1000);
  };

  const handleUpdateBook = (id: string, bookData: Omit<Book, 'id'>) => {
    setBooks((prevBooks) =>
      prevBooks.map((book) => (book.id === id ? { ...book, ...bookData } : book))
    );
    setEditingBookId(null);
    setAnnouncement(`Book "${bookData.title}" has been updated`);
    setTimeout(() => setAnnouncement(''), 1000);
  };

  const handleDeleteBook = (id: string) => {
    const bookToDelete = books.find((book) => book.id === id);
    if (window.confirm('Are you sure you want to delete this book?')) {
      setBooks((prevBooks) => prevBooks.filter((book) => book.id !== id));
      if (bookToDelete) {
        setAnnouncement(`Book "${bookToDelete.title}" has been removed from the collection`);
        setTimeout(() => setAnnouncement(''), 1000);
      }
    }
  };

  const handleStartEdit = (id: string) => {
    setEditingBookId(id);
  };

  const handleCancelEdit = () => {
    setEditingBookId(null);
  };

  return (
    <div className="book-list">
      <header className="book-list__header">
        <h1 className="book-list__title">Book Collection</h1>
      </header>
      <BookForm onSubmit={handleAddBook} />
      <div 
        id="main-content"
        className="book-list__container" 
        role="list" 
        aria-label="List of books"
        aria-live="polite"
        aria-atomic="false"
      >
        {books.length === 0 ? (
          <p className="book-list__empty" role="status" aria-live="polite">
            No books in the collection. Add a book using the form above to get started.
          </p>
        ) : (
          books.map((book) => (
            <div key={book.id} role="listitem">
              {editingBookId === book.id ? (
                <BookForm
                  onSubmit={(bookData) => handleUpdateBook(book.id, bookData)}
                  onCancel={handleCancelEdit}
                  initialData={book}
                />
              ) : (
                <BookItem
                  book={book}
                  onEdit={() => handleStartEdit(book.id)}
                  onDelete={() => handleDeleteBook(book.id)}
                />
              )}
            </div>
          ))
        )}
      </div>
      {announcement && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {announcement}
        </div>
      )}
    </div>
  );
};

