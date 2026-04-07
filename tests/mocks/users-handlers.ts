import { http, HttpResponse } from 'msw';
import { User, PaginatedResponse, UserRole } from '@/lib/api/types';

// Mock data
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
    last_login_at: '2026-04-06T10:00:00Z',
    status: 'active',
  },
  {
    id: '2',
    email: 'john.doe@example.com',
    username: 'john_doe',
    full_name: 'John Doe',
    is_active: true,
    is_email_confirmed: true,
    roles: [UserRole.USER_MANAGER],
    created_at: '2024-01-15T00:00:00Z',
    updated_at: '2024-02-01T00:00:00Z',
    last_login_at: '2026-04-05T14:30:00Z',
    status: 'active',
  },
  {
    id: '3',
    email: 'jane.smith@example.com',
    username: 'jane_smith',
    full_name: 'Jane Smith',
    is_active: true,
    is_email_confirmed: true,
    roles: [UserRole.LLM_MANAGER],
    created_at: '2024-02-01T00:00:00Z',
    updated_at: '2024-03-01T00:00:00Z',
    last_login_at: '2026-04-04T09:15:00Z',
    status: 'active',
  },
  {
    id: '4',
    email: 'bob.wilson@example.com',
    username: 'bob_wilson',
    full_name: 'Bob Wilson',
    is_active: false,
    is_email_confirmed: false,
    roles: [UserRole.AUDIT_VIEWER],
    created_at: '2024-03-10T00:00:00Z',
    updated_at: '2024-03-10T00:00:00Z',
    last_login_at: null,
    status: 'suspended',
  },
  {
    id: '5',
    email: 'alice.jones@example.com',
    username: 'alice_jones',
    full_name: 'Alice Jones',
    is_active: true,
    is_email_confirmed: true,
    roles: [UserRole.FINANCE_VIEWER],
    created_at: '2024-03-20T00:00:00Z',
    updated_at: '2024-04-01T00:00:00Z',
    last_login_at: '2026-04-03T16:45:00Z',
    status: 'active',
  },
  {
    id: '6',
    email: 'charlie.brown@example.com',
    username: 'charlie_brown',
    full_name: 'Charlie Brown',
    is_active: true,
    is_email_confirmed: true,
    roles: [UserRole.SYSTEM_ADMIN, UserRole.USER_MANAGER],
    created_at: '2024-04-01T00:00:00Z',
    updated_at: '2024-04-01T00:00:00Z',
    last_login_at: '2026-04-06T08:00:00Z',
    status: 'active',
  },
];

function filterUsers(
  users: User[],
  search?: string,
  roles?: string[],
  status?: string[],
): User[] {
  return users.filter((user) => {
    const matchesSearch = !search ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      user.username.toLowerCase().includes(search.toLowerCase());

    const matchesRoles = !roles || roles.length === 0 ||
      user.roles.some((r) => roles.includes(r));

    const matchesStatus = !status || status.length === 0 ||
      status.includes(user.status || 'active');

    return matchesSearch && matchesRoles && matchesStatus;
  });
}

export const usersHandlers = [
  // GET /api/admin/users
  http.get('/api/admin/users', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const limit = parseInt(url.searchParams.get('limit') || '10', 10);
    const search = url.searchParams.get('search') || '';
    const rolesParam = url.searchParams.get('roles');
    const statusParam = url.searchParams.get('status');

    const roles = rolesParam ? rolesParam.split(',') : undefined;
    const statusList = statusParam ? statusParam.split(',') : undefined;

    const filtered = filterUsers(mockUsers, search, roles, statusList);
    const total = filtered.length;
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    return HttpResponse.json({
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    } as PaginatedResponse<User>);
  }),

  // GET /api/admin/users/:id
  http.get('/api/admin/users/:id', ({ params }) => {
    const user = mockUsers.find((u) => u.id === params.id);

    if (!user) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    return HttpResponse.json(user);
  }),

  // POST /api/admin/users
  http.post('/api/admin/users', async ({ request }) => {
    const body = await request.json() as any;

    const newUser: User = {
      id: String(mockUsers.length + 1),
      email: body.email,
      username: body.username,
      full_name: body.full_name || null,
      is_active: true,
      is_email_confirmed: false,
      roles: body.roles || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_login_at: null,
      status: 'active',
    };

    mockUsers.push(newUser);
    return HttpResponse.json(newUser, { status: 201 });
  }),

  // PUT /api/admin/users/:id
  http.put('/api/admin/users/:id', async ({ params, request }) => {
    const user = mockUsers.find((u) => u.id === params.id);

    if (!user) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    const body = await request.json() as any;
    const updatedUser = {
      ...user,
      ...body,
      id: user.id,
      updated_at: new Date().toISOString(),
    };

    const index = mockUsers.findIndex((u) => u.id === params.id);
    mockUsers[index] = updatedUser;

    return HttpResponse.json(updatedUser);
  }),

  // DELETE /api/admin/users/:id
  http.delete('/api/admin/users/:id', ({ params }) => {
    const index = mockUsers.findIndex((u) => u.id === params.id);

    if (index === -1) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    mockUsers.splice(index, 1);
    return HttpResponse.json({ success: true }, { status: 204 });
  }),

  // POST /api/admin/users/:id/reset-password
  http.post('/api/admin/users/:id/reset-password', async ({ params, request }) => {
    const user = mockUsers.find((u) => u.id === params.id);

    if (!user) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    const body = await request.json() as any;

    // In a real app, we would hash and store the password
    // For mocking, we just return success
    return HttpResponse.json({
      success: true,
      message: body.send_email
        ? 'Password reset email sent to user'
        : 'Password reset successfully',
    });
  }),

  // POST /api/admin/users/:id/block
  http.post('/api/admin/users/:id/block', ({ params }) => {
    const user = mockUsers.find((u) => u.id === params.id);

    if (!user) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    user.is_active = false;
    user.status = 'suspended';
    user.updated_at = new Date().toISOString();

    return HttpResponse.json(user);
  }),

  // POST /api/admin/users/:id/unblock
  http.post('/api/admin/users/:id/unblock', ({ params }) => {
    const user = mockUsers.find((u) => u.id === params.id);

    if (!user) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 },
      );
    }

    user.is_active = true;
    user.status = 'active';
    user.updated_at = new Date().toISOString();

    return HttpResponse.json(user);
  }),
];
