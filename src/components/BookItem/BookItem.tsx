import { useState } from 'react';
import { Book } from '../../types/book';
import './BookItem.css';

interface BookItemProps {
  book: Book;
  onEdit?: () => void;
  onDelete?: () => void;
}

const PLACEHOLDER_IMAGE_URL = 'https://via.placeholder.com/150x200?text=No+Image';

export const BookItem = ({ book, onEdit, onDelete }: BookItemProps) => {
  const [isDescriptionVisible, setIsDescriptionVisible] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const handleToggleDescription = () => {
    setIsDescriptionVisible((prev) => !prev);
  };

  const imageUrl = book.imageUrl && !imageError ? book.imageUrl : PLACEHOLDER_IMAGE_URL;
  const hasDescription = Boolean(book.description);

  return (
    <article className="book-item" aria-labelledby={`book-title-${book.id}`}>
      <div className="book-item__content">
        <div className="book-item__image-container">
          <img
            src={imageUrl}
            alt={book.imageUrl && !imageError ? `Cover image for ${book.title}` : 'Placeholder book cover'}
            className="book-item__image"
            onError={handleImageError}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="book-item__details">
          <h2 id={`book-title-${book.id}`} className="book-item__title">{book.title}</h2>
          {hasDescription && (
            <button
              type="button"
              className="book-item__toggle"
              onClick={handleToggleDescription}
              aria-expanded={isDescriptionVisible}
              aria-controls={`description-${book.id}`}
            >
              {isDescriptionVisible ? 'Hide Description' : 'Show Description'}
            </button>
          )}
          {hasDescription && isDescriptionVisible && (
            <p
              id={`description-${book.id}`}
              className="book-item__description"
              role="region"
              aria-live="polite"
            >
              {book.description}
            </p>
          )}
          {!hasDescription && (
            <p className="book-item__no-description" aria-label="No description available">
              No description available
            </p>
          )}
          <div className="book-item__actions" role="group" aria-label={`Actions for ${book.title}`}>
            {onEdit && (
              <button
                type="button"
                className="book-item__edit-button"
                onClick={onEdit}
                aria-label={`Edit ${book.title}. Opens edit form.`}
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="book-item__delete-button"
                onClick={onDelete}
                aria-label={`Delete ${book.title}. This action cannot be undone.`}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

