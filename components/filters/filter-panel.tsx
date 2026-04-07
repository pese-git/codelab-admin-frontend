'use client';

import React, { useCallback } from 'react';
import { Card, Select, DatePicker, Button, Space, Tag, Row, Col } from 'antd';
import { ClearOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import clsx from 'clsx';
import './filter-panel.css';

/**
 * Тип для одного фильтра
 */
export interface FilterDefinition {
  /** Уникальный ID фильтра */
  id: string;
  /** Название фильтра */
  label: string;
  /** Тип фильтра */
  type: 'select' | 'date-range' | 'status' | 'custom';
  /** Опции для select фильтра */
  options?: Array<{ label: string; value: string | number }>;
  /** Placeholder */
  placeholder?: string;
  /** Мультиселект */
  multiple?: boolean;
}

/**
 * Состояние фильтров
 */
export interface FilterState {
  [key: string]: any;
}

/**
 * Props для компонента FilterPanel
 */
export interface FilterPanelProps {
  /** Определения фильтров */
  filters: FilterDefinition[];
  /** Текущие значения фильтров */
  values: FilterState;
  /** Обработчик изменения фильтров */
  onChange: (values: FilterState) => void;
  /** Обработчик сброса фильтров */
  onReset?: () => void;
  /** ClassName для стилизации */
  className?: string;
  /** Заголовок панели */
  title?: string;
}

/**
 * Компонент FilterPanel для фильтрации данных
 *
 * Особенности:
 * - Multi-select фильтры
 * - Date range picker
 * - Status фильтры
 * - Кастомные фильтры
 * - Reset кнопка
 *
 * @example
 * ```tsx
 * <FilterPanel
 *   filters={[
 *     { id: 'status', label: 'Статус', type: 'status', options: [...] },
 *     { id: 'dateRange', label: 'Период', type: 'date-range' }
 *   ]}
 *   values={filterValues}
 *   onChange={handleFilterChange}
 *   onReset={handleReset}
 * />
 * ```
 */
export const FilterPanel = React.forwardRef<HTMLDivElement, FilterPanelProps>(
  (
    {
      filters,
      values,
      onChange,
      onReset,
      className,
      title = 'Фильтры',
    },
    ref,
  ) => {
    const handleFilterChange = useCallback(
      (filterId: string, value: any) => {
        onChange({
          ...values,
          [filterId]: value,
        });
      },
      [values, onChange],
    );

    const handleReset = useCallback(() => {
      const resetValues: FilterState = {};
      filters.forEach((filter) => {
        resetValues[filter.id] = undefined;
      });
      onChange(resetValues);
      onReset?.();
    }, [filters, onChange, onReset]);

    // Подсчет активных фильтров
    const activeFiltersCount = Object.values(values).filter(
      (v) => v !== undefined && v !== null && v !== '',
    ).length;

    const renderFilter = (filter: FilterDefinition) => {
      const filterValue = values[filter.id];

      switch (filter.type) {
        case 'select':
        case 'status':
          return (
            <Select
              key={filter.id}
              placeholder={filter.placeholder || filter.label}
              value={filterValue}
              onChange={(value) => handleFilterChange(filter.id, value)}
              options={filter.options}
              allowClear
              mode={filter.multiple ? 'multiple' : undefined}
              style={{ width: '100%' }}
            />
          );

        case 'date-range':
          return (
            <DatePicker.RangePicker
              key={filter.id}
              value={
                filterValue && Array.isArray(filterValue)
                  ? [dayjs(filterValue[0]), dayjs(filterValue[1])]
                  : undefined
              }
              onChange={(dates) => {
                if (dates) {
                  handleFilterChange(filter.id, [
                    dates[0]?.toISOString(),
                    dates[1]?.toISOString(),
                  ]);
                } else {
                  handleFilterChange(filter.id, undefined);
                }
              }}
              style={{ width: '100%' }}
              placeholder={[filter.placeholder || 'От', 'До']}
            />
          );

        case 'custom':
        default:
          return null;
      }
    };

    return (
      <div ref={ref} className={clsx('filter-panel-wrapper', className)}>
        <Card
          className="filter-panel"
          title={
            <div className="filter-panel-header">
              <span>{title}</span>
              {activeFiltersCount > 0 && (
                <Tag color="blue">{activeFiltersCount} активных</Tag>
              )}
            </div>
          }
          extra={
            <Space>
              {activeFiltersCount > 0 && (
                <Button
                  type="text"
                  size="small"
                  icon={<ClearOutlined />}
                  onClick={handleReset}
                >
                  Сбросить
                </Button>
              )}
            </Space>
          }
        >
          <Row gutter={[16, 16]}>
            {filters.map((filter) => (
              <Col key={filter.id} xs={24} sm={12} md={8} lg={6}>
                <div className="filter-item">
                  <label className="filter-label">{filter.label}</label>
                  {renderFilter(filter)}
                </div>
              </Col>
            ))}
          </Row>
        </Card>
      </div>
    );
  }
);

FilterPanel.displayName = 'FilterPanel';

export default FilterPanel;
