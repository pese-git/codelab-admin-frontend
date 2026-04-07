import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserForm } from '../user-form';
import { UserRole } from '@/lib/api/types';

describe('UserForm', () => {
  it('should render create mode with password fields', () => {
    render(
      <UserForm
        mode="create"
        onSubmit={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();
  });

  it('should render edit mode without password fields', () => {
    render(
      <UserForm
        mode="edit"
        initialData={{
          email: 'user@example.com',
          username: 'user',
        }}
        onSubmit={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
  });

  it('should validate email format', async () => {
    const user = userEvent.setup();
    render(
      <UserForm
        mode="create"
        onSubmit={jest.fn()}
      />,
    );

    const emailInput = screen.getByPlaceholderText('user@example.com');
    await user.type(emailInput, 'invalid-email');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/некорректный адрес/i)).toBeInTheDocument();
    });
  });

  it('should validate username length', async () => {
    const user = userEvent.setup();
    render(
      <UserForm
        mode="create"
        onSubmit={jest.fn()}
      />,
    );

    const usernameInput = screen.getByPlaceholderText('john_doe');
    await user.type(usernameInput, 'ab');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/минимум 3 символа/i)).toBeInTheDocument();
    });
  });

  it('should validate password requirements', async () => {
    const user = userEvent.setup();
    render(
      <UserForm
        mode="create"
        onSubmit={jest.fn()}
      />,
    );

    const passwordInput = screen.getByPlaceholderText('••••••••');
    await user.type(passwordInput, 'weak');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/минимум 8 символов/i)).toBeInTheDocument();
    });
  });

  it('should validate password confirmation match', async () => {
    const user = userEvent.setup();
    render(
      <UserForm
        mode="create"
        onSubmit={jest.fn()}
      />,
    );

    const passwordInputs = screen.getAllByPlaceholderText('••••••••');
    await user.type(passwordInputs[0], 'ValidPass123');
    await user.type(passwordInputs[1], 'DifferentPass123');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/пароли не совпадают/i)).toBeInTheDocument();
    });
  });

  it('should call onSubmit with valid data', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <UserForm
        mode="create"
        onSubmit={onSubmit}
      />,
    );

    const emailInput = screen.getByPlaceholderText('user@example.com');
    const usernameInput = screen.getByPlaceholderText('john_doe');
    const fullNameInput = screen.getByPlaceholderText('John Doe');
    const passwordInputs = screen.getAllByPlaceholderText('••••••••');
    const submitButton = screen.getByRole('button', { name: /create user/i });

    await user.type(emailInput, 'user@example.com');
    await user.type(usernameInput, 'user_name');
    await user.type(fullNameInput, 'John Doe');
    await user.type(passwordInputs[0], 'ValidPass123');
    await user.type(passwordInputs[1], 'ValidPass123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled();
    });
  });

  it('should call onCancel when cancel button is clicked', async () => {
    const onCancel = jest.fn();
    const user = userEvent.setup();

    render(
      <UserForm
        mode="create"
        onSubmit={jest.fn()}
        onCancel={onCancel}
      />,
    );

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(onCancel).toHaveBeenCalled();
  });

  it('should display loading state on submit button', () => {
    render(
      <UserForm
        mode="create"
        loading={true}
        onSubmit={jest.fn()}
      />,
    );

    const submitButton = screen.getByRole('button', { name: /create user/i });
    expect(submitButton).toBeDisabled();
  });

  it('should populate initial data in edit mode', () => {
    render(
      <UserForm
        mode="edit"
        initialData={{
          email: 'user@example.com',
          username: 'user_name',
          full_name: 'John Doe',
          roles: [UserRole.SYSTEM_ADMIN],
          is_active: true,
        }}
        onSubmit={jest.fn()}
      />,
    );

    expect((screen.getByDisplayValue('user@example.com') as HTMLInputElement).value).toBe('user@example.com');
    expect((screen.getByDisplayValue('user_name') as HTMLInputElement).value).toBe('user_name');
    expect((screen.getByDisplayValue('John Doe') as HTMLInputElement).value).toBe('John Doe');
  });
});
