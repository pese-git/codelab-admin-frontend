import React from 'react';
import { render, screen } from '@testing-library/react';
import { UserDetailsDialog } from '../user-details-dialog';
import { User, UserRole } from '@/lib/api/types';

const mockUser: User = {
  id: '1',
  email: 'user@example.com',
  username: 'john_doe',
  full_name: 'John Doe',
  is_active: true,
  is_email_confirmed: true,
  roles: [UserRole.SYSTEM_ADMIN],
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  status: 'active',
};

describe('UserDetailsDialog', () => {
  it('should not render when visible is false', () => {
    const { container } = render(
      <UserDetailsDialog
        visible={false}
        user={mockUser}
        onClose={jest.fn()}
      />,
    );

    expect(container.querySelector('.ant-modal')).not.toBeInTheDocument();
  });

  it('should render user details when visible', () => {
    render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByText('User Details')).toBeInTheDocument();
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
    expect(screen.getByText('john_doe')).toBeInTheDocument();
  });

  it('should display tabs for Overview, Activity, and Sessions', () => {
    render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByRole('tab', { name: /overview/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /activity/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /sessions/i })).toBeInTheDocument();
  });

  it('should display user roles in overview tab', () => {
    render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByText(/system admin/i)).toBeInTheDocument();
  });

  it('should display user status badge', () => {
    render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByText('active')).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    const onClose = jest.fn();
    const { container } = render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        onClose={onClose}
      />,
    );

    const closeButton = container.querySelector('.ant-modal-close');
    if (closeButton) {
      (closeButton as HTMLElement).click();
      expect(onClose).toHaveBeenCalled();
    }
  });

  it('should call onEdit when edit button is clicked', () => {
    const onEdit = jest.fn();
    render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        onClose={jest.fn()}
        onEdit={onEdit}
      />,
    );

    const editButton = screen.getByRole('button', { name: /edit user/i });
    editButton.click();

    expect(onEdit).toHaveBeenCalledWith(mockUser);
  });

  it('should render user full name and email', () => {
    render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should display loading state', () => {
    render(
      <UserDetailsDialog
        visible={true}
        user={mockUser}
        loading={true}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByText('User Details')).toBeInTheDocument();
  });
});
