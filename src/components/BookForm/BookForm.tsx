import { useState, FormEvent, useEffect } from 'react';
import { Book } from '../../types/book';
import './BookForm.css';

interface BookFormProps {
  onSubmit: (book: Omit<Book, 'id'>) => void;
  onCancel?: () => void;
  initialData?: Book;
}

export const BookForm = ({ onSubmit, onCancel, initialData }: BookFormProps) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');
  const [errors, setErrors] = useState<{ title?: string }>({});

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setImageUrl(initialData.imageUrl || '');
    }
  }, [initialData]);

  const validateForm = (): boolean => {
    const newErrors: { title?: string } = {};
    
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
    });

    // Reset form only if not editing
    if (!initialData) {
      setTitle('');
      setDescription('');
      setImageUrl('');
    }
    setErrors({});
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setImageUrl('');
    setErrors({});
    onCancel?.();
  };

  const isEditMode = Boolean(initialData);

  return (
    <form 
      className="book-form" 
      onSubmit={handleSubmit} 
      aria-labelledby={isEditMode ? 'edit-book-heading' : 'add-book-heading'}
      noValidate
    >
      <h2 id={isEditMode ? 'edit-book-heading' : 'add-book-heading'} className="book-form__title">
        {isEditMode ? 'Edit Book' : 'Add New Book'}
      </h2>
      
      <div className="book-form__field">
        <label htmlFor="book-title" className="book-form__label">
          Title <span className="book-form__required" aria-label="required" aria-hidden="true">*</span>
        </label>
        <input
          id="book-title"
          type="text"
          className={`book-form__input ${errors.title ? 'book-form__input--error' : ''}`}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) {
              setErrors({ ...errors, title: undefined });
            }
          }}
          aria-required="true"
          aria-invalid={errors.title ? 'true' : 'false'}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && (
          <span id="title-error" className="book-form__error" role="alert">
            {errors.title}
          </span>
        )}
      </div>

      <div className="book-form__field">
        <label htmlFor="book-description" className="book-form__label">
          Description
        </label>
        <textarea
          id="book-description"
          className="book-form__textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          aria-describedby="description-help"
        />
        <span id="description-help" className="book-form__help-text">
          Optional: Provide a brief description of the book
        </span>
      </div>

      <div className="book-form__field">
        <label htmlFor="book-image-url" className="book-form__label">
          Image URL
        </label>
        <input
          id="book-image-url"
          type="url"
          className="book-form__input"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
          aria-describedby="image-url-help"
        />
        <span id="image-url-help" className="book-form__help-text">
          Optional: Provide a URL to the book cover image
        </span>
      </div>

      <div className="book-form__actions">
        <button
          type="submit"
          className="book-form__submit"
        >
          {isEditMode ? 'Update Book' : 'Add Book'}
        </button>
        {onCancel && (
          <button
            type="button"
            className="book-form__cancel"
            onClick={handleCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

