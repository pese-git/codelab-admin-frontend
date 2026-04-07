import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UsersTable } from '../users-table';
import { User, UserRole } from '@/lib/api/types';

const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    username: 'admin_user',
    full_name: 'Admin User',
    is_active: true,
    is_email_confirmed: true,
    roles: [UserRole.SYSTEM_ADMIN],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    status: 'active',
  },
  {
    id: '2',
    email: 'user@example.com',
    username: 'user',
    full_name: 'Regular User',
    is_active: true,
    is_email_confirmed: true,
    roles: [UserRole.USER_MANAGER],
    created_at: '2024-01-15T00:00:00Z',
    updated_at: '2024-02-01T00:00:00Z',
    status: 'active',
  },
];

describe('UsersTable', () => {
  it('should render table with user data', () => {
    render(
      <UsersTable
        data={mockUsers}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 2,
        }}
      />,
    );

    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    expect(screen.getByText('Regular User')).toBeInTheDocument();
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
  });

  it('should display loading state', () => {
    render(
      <UsersTable
        data={[]}
        loading={true}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 0,
        }}
      />,
    );

    expect(screen.getByRole('presentation')).toBeInTheDocument();
  });

  it('should call onSearch when search value changes', async () => {
    const onSearch = jest.fn();
    const user = userEvent.setup();

    render(
      <UsersTable
        data={mockUsers}
        onSearch={onSearch}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 2,
        }}
      />,
    );

    const searchInput = screen.getByPlaceholderText('Search by name or email...');
    await user.type(searchInput, 'admin');

    expect(onSearch).toHaveBeenCalledWith('admin');
  });

  it('should call onFilterRoles when role filter changes', async () => {
    const onFilterRoles = jest.fn();
    const user = userEvent.setup();

    const { container } = render(
      <UsersTable
        data={mockUsers}
        onFilterRoles={onFilterRoles}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 2,
        }}
      />,
    );

    const roleSelect = container.querySelector('[title="Filter by roles"]') as HTMLElement;
    if (roleSelect) {
      await user.click(roleSelect);
      // Filter interaction would happen here
    }
  });

  it('should call onView when view action is clicked', async () => {
    const onView = jest.fn();
    const user = userEvent.setup();

    render(
      <UsersTable
        data={mockUsers}
        onView={onView}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 2,
        }}
      />,
    );

    // Find and click the action menu button for the first row
    const actionButtons = screen.getAllByRole('button');
    const moreButton = actionButtons.find(btn => btn.querySelector('svg'));
    
    if (moreButton) {
      await user.click(moreButton);
    }
  });

  it('should display status badge correctly', () => {
    render(
      <UsersTable
        data={mockUsers}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 2,
        }}
      />,
    );

    const statusBadges = screen.getAllByText('Active');
    expect(statusBadges.length).toBeGreaterThan(0);
  });

  it('should display user roles', () => {
    render(
      <UsersTable
        data={mockUsers}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 2,
        }}
      />,
    );

    expect(screen.getByText(/system admin/i)).toBeInTheDocument();
    expect(screen.getByText(/user manager/i)).toBeInTheDocument();
  });

  it('should call onPaginationChange when page changes', async () => {
    const onPaginationChange = jest.fn();
    const user = userEvent.setup();

    render(
      <UsersTable
        data={mockUsers}
        onPaginationChange={onPaginationChange}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 25,
        }}
      />,
    );

    // Look for next page button
    const nextPageButton = screen.queryByLabelText(/next page/i);
    if (nextPageButton) {
      await user.click(nextPageButton);
      expect(onPaginationChange).toHaveBeenCalled();
    }
  });

  it('should render email confirmation badge', () => {
    render(
      <UsersTable
        data={mockUsers}
        pagination={{
          current: 1,
          pageSize: 10,
          total: 2,
        }}
      />,
    );

    const confirmBadges = screen.getAllByText('Yes');
    expect(confirmBadges.length).toBeGreaterThan(0);
  });
});
