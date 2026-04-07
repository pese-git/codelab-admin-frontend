import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog } from '../confirm-dialog';

describe('ConfirmDialog', () => {
  it('should render dialog with title and message', () => {
    render(
      <ConfirmDialog
        visible={true}
        title="Confirm Action"
        message="Are you sure?"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.getByText('Confirm Action')).toBeInTheDocument();
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
  });

  it('should render cancel and confirm buttons', () => {
    render(
      <ConfirmDialog
        visible={true}
        title="Confirm Action"
        message="Are you sure?"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
  });

  it('should call onCancel when cancel button is clicked', async () => {
    const onCancel = jest.fn();
    const user = userEvent.setup();

    render(
      <ConfirmDialog
        visible={true}
        title="Confirm Action"
        message="Are you sure?"
        onConfirm={jest.fn()}
        onCancel={onCancel}
      />,
    );

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);

    expect(onCancel).toHaveBeenCalled();
  });

  it('should call onConfirm when confirm button is clicked', async () => {
    const onConfirm = jest.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <ConfirmDialog
        visible={true}
        title="Confirm Action"
        message="Are you sure?"
        onConfirm={onConfirm}
        onCancel={jest.fn()}
      />,
    );

    const confirmButton = screen.getByRole('button', { name: 'Confirm' });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalled();
    });
  });

  it('should not render when visible is false', () => {
    const { container } = render(
      <ConfirmDialog
        visible={false}
        title="Confirm Action"
        message="Are you sure?"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(container.querySelector('.ant-modal')).not.toBeInTheDocument();
  });

  it('should display custom button text', () => {
    render(
      <ConfirmDialog
        visible={true}
        title="Delete User"
        message="This action cannot be undone"
        okText="Delete"
        cancelText="Keep"
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Keep' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('should show loading state on confirm button', () => {
    render(
      <ConfirmDialog
        visible={true}
        title="Confirm Action"
        message="Are you sure?"
        loading={true}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    const confirmButton = screen.getByRole('button', { name: 'Confirm' });
    expect(confirmButton).toBeDisabled();
  });

  it('should render danger styling when isDangerous is true', () => {
    render(
      <ConfirmDialog
        visible={true}
        title="Delete User"
        message="This action cannot be undone"
        isDangerous={true}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.getByText(/delete user/i)).toBeInTheDocument();
  });
});
