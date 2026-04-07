'use client';

import React, { ReactNode } from 'react';
import {
  Table,
  Spin,
  Empty,
  PaginationProps,
} from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import clsx from 'clsx';
import './data-table.css';

/**
 * Состояние пагинации таблицы
 */
export interface PaginationState {
  pageSize: number;
  pageNumber: number;
}

/**
 * Состояние сортировки таблицы
 */
export interface SortingState {
  field?: string;
  direction?: 'asc' | 'desc';
}

/**
 * Props для универсального компонента DataTable
 */
export interface DataTableProps<TData extends Record<string, any>> {
  /** Определение колонок таблицы */
  columns: ColumnsType<TData>;
  /** Данные для отображения */
  data: TData[];
  /** Флаг загрузки данных */
  loading?: boolean;
  /** Состояние пагинации */
  pagination?: PaginationState;
  /** Обработчик изменения пагинации */
  onPaginationChange?: (pagination: PaginationState) => void;
  /** Состояние сортировки */
  sorting?: SortingState;
  /** Обработчик изменения сортировки */
  onSortingChange?: (sorting: SortingState) => void;
  /** Общее количество записей (для пагинации) */
  totalItems?: number;
  /** Обработчик выделения строк */
  onSelectionChange?: (selectedKeys: React.Key[], selectedRows: TData[]) => void;
  /** Поддерживать выделение строк */
  showSelection?: boolean;
  /** ClassName для стилизации */
  className?: string;
  /** Заголовок таблицы */
  title?: ReactNode;
  /** Сообщение при отсутствии данных */
  emptyMessage?: string;
  /** Callback при клике на строку */
  onRow?: (record: TData, index?: number) => React.HTMLAttributes<HTMLElement>;
  /** Скрывать пагинацию */
  hidePagination?: boolean;
  /** Размер таблицы */
  size?: 'large' | 'middle' | 'small';
  /** Строгая пагинация */
  strictPagination?: boolean;
}

/**
 * Универсальный компонент DataTable для отображения данных в виде таблицы
 * с поддержкой сортировки, пагинации и фильтрации
 *
 * @example
 * ```tsx
 * <DataTable
 *   columns={[
 *     { title: 'Имя', dataIndex: 'name', key: 'name' },
 *     { title: 'Email', dataIndex: 'email', key: 'email' }
 *   ]}
 *   data={users}
 *   loading={isLoading}
 *   pagination={{ pageNumber: 1, pageSize: 10 }}
 *   onPaginationChange={handlePaginationChange}
 *   totalItems={totalUsers}
 * />
 * ```
 */
export const DataTable = React.forwardRef<HTMLDivElement, DataTableProps<any>>(
  (
    {
      columns,
      data,
      loading = false,
      pagination,
      onPaginationChange,
      onSortingChange,
      totalItems,
      onSelectionChange,
      showSelection = false,
      className,
      title,
      emptyMessage = 'Нет данных для отображения',
      onRow,
      hidePagination = false,
      size = 'middle',
    },
    ref,
  ) => {
    // Обработчик изменения пагинации
    const handleTableChange: TableProps<any>['onChange'] = (pag, _filters, sorter) => {
      // Пагинация
      if (pag.current && onPaginationChange) {
        onPaginationChange({
          pageNumber: pag.current,
          pageSize: pag.pageSize || pagination?.pageSize || 10,
        });
      }

      // Сортировка
      if (onSortingChange && sorter && 'field' in sorter) {
        onSortingChange({
          field: String(sorter.field),
          direction: (sorter.order === 'ascend' ? 'asc' : 'desc') as 'asc' | 'desc',
        });
      }
    };

    // Подготовка конфигурации пагинации
    const paginationConfig: PaginationProps = {
      current: pagination?.pageNumber || 1,
      pageSize: pagination?.pageSize || 10,
      total: totalItems || data.length,
      showSizeChanger: true,
      showQuickJumper: true,
      showTotal: (total) => `Всего ${total} записей`,
      pageSizeOptions: ['5', '10', '20', '50', '100'],
    };

    return (
      <div ref={ref} className={clsx('data-table-wrapper', className)}>
        {title && <div className="data-table-title">{title}</div>}

        <Spin spinning={loading} delay={200}>
          {data.length === 0 && !loading ? (
            <Empty
              description={emptyMessage}
              style={{ padding: '48px 0' }}
            />
          ) : (
            <Table<any>
              columns={columns}
              dataSource={data}
              loading={loading}
              pagination={hidePagination ? false : paginationConfig}
              onChange={handleTableChange}
              size={size}
              rowKey={(_, index) => index || 0}
              scroll={{ x: true }}
              className="data-table"
              rowSelection={
                showSelection
                  ? {
                      onChange: (selectedKeys, selectedRows) => {
                        onSelectionChange?.(selectedKeys, selectedRows);
                      },
                    }
                  : undefined
              }
              onRow={onRow}
              bordered
              locale={{
                emptyText: emptyMessage,
              }}
            />
          )}
        </Spin>
      </div>
    );
  }
);

DataTable.displayName = 'DataTable';

export default DataTable;
