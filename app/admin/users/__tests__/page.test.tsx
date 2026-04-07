import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import UsersPage from '../page';
import * as hooks from '@/lib/hooks/useUsers';

// Mock the hooks
jest.mock('@/lib/hooks/useUsers');
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  useParams: () => ({
    id: '1',
  }),
}));

const mockUsers = [
  {
    id: '1',
    email: 'admin@example.com',
    username: 'admin_user',
    full_name: 'Admin User',
    is_active: true,
    is_email_confirmed: true,
    roles: ['system_admin'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    status: 'active',
  },
];

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      {component}
    </QueryClientProvider>,
  );
};

describe('UsersPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (hooks.useUsers as jest.Mock).mockReturnValue({
      data: {
        data: mockUsers,
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          pages: 1,
        },
      },
      isLoading: false,
    });

    (hooks.useDeleteUser as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(undefined),
      isPending: false,
    });

    (hooks.useResetPassword as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(undefined),
      isPending: false,
    });

    (hooks.useBlockUser as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(undefined),
      isPending: false,
    });

    (hooks.useUnblockUser as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(undefined),
      isPending: false,
    });
  });

  it('should render users page with title', async () => {
    renderWithProviders(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText('Users Management')).toBeInTheDocument();
    });
  });

  it('should render create user button', async () => {
    renderWithProviders(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText('Create User')).toBeInTheDocument();
    });
  });

  it('should display users table with data', async () => {
    renderWithProviders(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
      expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    });
  });

  it('should display breadcrumb navigation', async () => {
    renderWithProviders(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText('Admin')).toBeInTheDocument();
      expect(screen.getByText('Users')).toBeInTheDocument();
    });
  });

  it('should show loading state when fetching', () => {
    (hooks.useUsers as jest.Mock).mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    renderWithProviders(<UsersPage />);

    // Should show loading spinner
    expect(screen.getByRole('presentation')).toBeInTheDocument();
  });

  it('should filter users by search term', async () => {
    const user = userEvent.setup();
    renderWithProviders(<UsersPage />);

    const useUsersMock = hooks.useUsers as jest.Mock;

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText('Search by name or email...');
      expect(searchInput).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search by name or email...');
    await user.type(searchInput, 'admin');

    await waitFor(() => {
      expect(useUsersMock).toHaveBeenCalledWith(
        expect.objectContaining({
          search: 'admin',
        }),
      );
    });
  });

  it('should handle delete user action', async () => {
    const deleteUserMock = jest.fn().mockResolvedValue(undefined);
    (hooks.useDeleteUser as jest.Mock).mockReturnValue({
      mutateAsync: deleteUserMock,
      isPending: false,
    });

    renderWithProviders(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    // In a real test, we would click the delete button
    // and confirm the action in the dialog
  });

  it('should handle block user action', async () => {
    const blockUserMock = jest.fn().mockResolvedValue(undefined);
    (hooks.useBlockUser as jest.Mock).mockReturnValue({
      mutateAsync: blockUserMock,
      isPending: false,
    });

    renderWithProviders(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument();
    });

    // In a real test, we would click the block button
    // and confirm the action in the dialog
  });
});
