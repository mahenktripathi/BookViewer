import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookForm } from '../BookForm';

describe('BookForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all form fields', () => {
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/image url/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add book/i })).toBeInTheDocument();
  });

  it('shows required indicator for title field', () => {
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    const titleLabel = screen.getByText(/title/i);
    expect(titleLabel).toHaveTextContent('Title *');
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('validates that title is required', async () => {
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('calls onSubmit with correct data when form is valid', async () => {
    const user = userEvent.setup();
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    await user.type(screen.getByLabelText(/title/i), 'Test Book');
    await user.type(screen.getByLabelText(/description/i), 'Test Description');
    await user.type(screen.getByLabelText(/image url/i), 'https://example.com/image.jpg');
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    await user.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      title: 'Test Book',
      description: 'Test Description',
      imageUrl: 'https://example.com/image.jpg',
    });
  });

  it('calls onSubmit with undefined for optional fields when empty', async () => {
    const user = userEvent.setup();
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    await user.type(screen.getByLabelText(/title/i), 'Test Book');
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    await user.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      title: 'Test Book',
      description: undefined,
      imageUrl: undefined,
    });
  });

  it('trims whitespace from input values', async () => {
    const user = userEvent.setup();
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    await user.type(screen.getByLabelText(/title/i), '  Test Book  ');
    await user.type(screen.getByLabelText(/description/i), '  Test Description  ');
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    await user.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      title: 'Test Book',
      description: 'Test Description',
      imageUrl: undefined,
    });
  });

  it('resets form after successful submission', async () => {
    const user = userEvent.setup();
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
    const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;
    const imageUrlInput = screen.getByLabelText(/image url/i) as HTMLInputElement;
    
    await user.type(titleInput, 'Test Book');
    await user.type(descriptionInput, 'Test Description');
    await user.type(imageUrlInput, 'https://example.com/image.jpg');
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    await user.click(submitButton);

    expect(titleInput.value).toBe('');
    expect(descriptionInput.value).toBe('');
    expect(imageUrlInput.value).toBe('');
  });

  it('clears validation error when user starts typing', async () => {
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });

    const titleInput = screen.getByLabelText(/title/i);
    fireEvent.change(titleInput, { target: { value: 'Test' } });

    await waitFor(() => {
      expect(screen.queryByText('Title is required')).not.toBeInTheDocument();
    });
  });

  it('renders cancel button when onCancel is provided', () => {
    render(<BookForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('does not render cancel button when onCancel is not provided', () => {
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });

  it('calls onCancel and resets form when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<BookForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
    await user.type(titleInput, 'Test Book');
    
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
    expect(titleInput.value).toBe('');
  });

  it('has proper accessibility attributes', () => {
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    const form = screen.getByRole('form');
    expect(form).toBeInTheDocument();
    expect(form.tagName).toBe('FORM');
    expect(form).toHaveAttribute('aria-labelledby', 'add-book-heading');
    
    const titleInput = screen.getByLabelText(/title/i);
    expect(titleInput).toHaveAttribute('aria-required', 'true');
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    expect(submitButton).toHaveAttribute('type', 'submit');
  });

  it('shows error message with proper ARIA attributes', async () => {
    render(<BookForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /add book/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      const errorMessage = screen.getByText('Title is required');
      expect(errorMessage).toBeInTheDocument();
      expect(errorMessage).toHaveAttribute('role', 'alert');
    });

    const titleInput = screen.getByLabelText(/title/i);
    expect(titleInput).toHaveAttribute('aria-invalid', 'true');
    expect(titleInput).toHaveAttribute('aria-describedby', 'title-error');
  });
});

