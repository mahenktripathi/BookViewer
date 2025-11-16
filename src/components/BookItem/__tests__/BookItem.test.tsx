import { render, screen, fireEvent } from '@testing-library/react';
import { BookItem } from '../BookItem';
import { Book } from '../../../types/book';

describe('BookItem', () => {
  const mockBook: Book = {
    id: '1',
    title: 'Test Book',
    description: 'This is a test description',
    imageUrl: 'https://example.com/image.jpg',
  };

  const mockBookWithoutDescription: Book = {
    id: '2',
    title: 'Book Without Description',
  };

  const mockBookWithoutImage: Book = {
    id: '3',
    title: 'Book Without Image',
    description: 'This book has no image',
  };

  it('renders book title', () => {
    render(<BookItem book={mockBook} />);
    expect(screen.getByText('Test Book')).toBeInTheDocument();
  });

  it('renders book description when visible', () => {
    render(<BookItem book={mockBook} />);
    const toggleButton = screen.getByRole('button', { name: /show description/i });
    fireEvent.click(toggleButton);
    expect(screen.getByText('This is a test description')).toBeInTheDocument();
  });

  it('hides description by default', () => {
    render(<BookItem book={mockBook} />);
    expect(screen.queryByText('This is a test description')).not.toBeInTheDocument();
  });

  it('toggles description visibility when button is clicked', () => {
    render(<BookItem book={mockBook} />);
    const toggleButton = screen.getByRole('button', { name: /show description/i });
    
    // Initially hidden
    expect(screen.queryByText('This is a test description')).not.toBeInTheDocument();
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    
    // Show description
    fireEvent.click(toggleButton);
    expect(screen.getByText('This is a test description')).toBeInTheDocument();
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(toggleButton).toHaveTextContent('Hide Description');
    
    // Hide description
    fireEvent.click(toggleButton);
    expect(screen.queryByText('This is a test description')).not.toBeInTheDocument();
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton).toHaveTextContent('Show Description');
  });

  it('displays placeholder message when description is missing', () => {
    render(<BookItem book={mockBookWithoutDescription} />);
    expect(screen.getByText('No description available')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /description/i })).not.toBeInTheDocument();
  });

  it('renders image when imageUrl is provided', () => {
    render(<BookItem book={mockBook} />);
    const image = screen.getByAltText('Cover image for Test Book');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  it('displays placeholder image when imageUrl is not provided', () => {
    render(<BookItem book={mockBookWithoutImage} />);
    const image = screen.getByAltText('Placeholder book cover');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', expect.stringContaining('placeholder'));
  });

  it('handles image error and shows placeholder', () => {
    render(<BookItem book={mockBook} />);
    const image = screen.getByAltText('Cover image for Test Book') as HTMLImageElement;
    
    // Simulate image load error
    fireEvent.error(image);
    
    // Should now show placeholder
    const placeholderImage = screen.getByAltText('Placeholder book cover');
    expect(placeholderImage).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<BookItem book={mockBook} />);
    const article = screen.getByRole('article');
    expect(article).toHaveAttribute('aria-labelledby', 'book-title-1');
    
    const title = screen.getByText('Test Book');
    expect(title).toHaveAttribute('id', 'book-title-1');
    
    const toggleButton = screen.getByRole('button', { name: /show description/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton).toHaveAttribute('aria-controls', 'description-1');
  });

  it('renders edit and delete buttons when callbacks are provided', () => {
    const mockOnEdit = jest.fn();
    const mockOnDelete = jest.fn();
    
    render(<BookItem book={mockBook} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    expect(screen.getByRole('button', { name: /edit test book/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete test book/i })).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    const mockOnEdit = jest.fn();
    const mockOnDelete = jest.fn();
    
    render(<BookItem book={mockBook} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    const editButton = screen.getByRole('button', { name: /edit test book/i });
    fireEvent.click(editButton);
    
    expect(mockOnEdit).toHaveBeenCalledTimes(1);
    expect(mockOnDelete).not.toHaveBeenCalled();
  });

  it('calls onDelete when delete button is clicked', () => {
    const mockOnEdit = jest.fn();
    const mockOnDelete = jest.fn();
    
    // Mock window.confirm to return true
    window.confirm = jest.fn(() => true);
    
    render(<BookItem book={mockBook} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    const deleteButton = screen.getByRole('button', { name: /delete test book/i });
    fireEvent.click(deleteButton);
    
    expect(mockOnDelete).toHaveBeenCalledTimes(1);
    expect(mockOnEdit).not.toHaveBeenCalled();
  });

  it('does not render edit and delete buttons when callbacks are not provided', () => {
    render(<BookItem book={mockBook} />);
    
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });
});

