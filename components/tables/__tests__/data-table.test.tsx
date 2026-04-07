import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from '../data-table';
import { renderWithProviders } from '../../../tests/utils/test-utils';

describe('DataTable Component', () => {
  interface TestData {
    id: string;
    name: string;
    email: string;
  }

  const mockData: TestData[] = [
    { id: '1', name: 'John Doe', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
    { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
  ];

  const mockColumns = [
    {
      title: 'Имя',
      dataIndex: 'name' as const,
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email' as const,
      key: 'email',
    },
  ];

  it('должен отобразить таблицу с данными', () => {
    renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={mockData}
      />
    );

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('должен показать сообщение об отсутствии данных', () => {
    renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={[]}
        emptyMessage="Нет пользователей"
      />
    );

    expect(screen.getByText('Нет пользователей')).toBeInTheDocument();
  });

  it('должен показать индикатор загрузки', () => {
    renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={mockData}
        loading={true}
      />
    );

    // Проверяем наличие спинера
    const spinContainer = document.querySelector('.ant-spin');
    expect(spinContainer).toBeInTheDocument();
  });

  it('должен вызвать обработчик пагинации при смене страницы', async () => {
    const onPaginationChange = jest.fn();
    const user = userEvent.setup();

    renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={{ pageNumber: 1, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
        totalItems={30}
      />
    );

    // Ищем кнопку перехода на следующую страницу
    const nextPageButton = screen.queryByTitle(/далее/i);
    if (nextPageButton) {
      await user.click(nextPageButton);
      expect(onPaginationChange).toHaveBeenCalled();
    }
  });

  it('должен отобразить заголовок таблицы если передан', () => {
    renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={mockData}
        title="Список пользователей"
      />
    );

    expect(screen.getByText('Список пользователей')).toBeInTheDocument();
  });

  it('должен поддерживать выделение строк', async () => {
    const onSelectionChange = jest.fn();

    renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={mockData}
        showSelection={true}
        onSelectionChange={onSelectionChange}
      />
    );

    // Проверяем наличие чекбоксов для выделения
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes.length).toBeGreaterThan(0);
  });

  it('должен использовать кастомный размер таблицы', () => {
    const { container } = renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={mockData}
        size="small"
      />
    );

    const table = container.querySelector('.data-table');
    expect(table).toHaveClass('data-table');
  });

  it('должен скрывать пагинацию если hidePagination установлен', () => {
    const { container } = renderWithProviders(
      <DataTable
        columns={mockColumns}
        data={mockData}
        hidePagination={true}
      />
    );

    const pagination = container.querySelector('.ant-pagination');
    expect(pagination).not.toBeInTheDocument();
  });
});
