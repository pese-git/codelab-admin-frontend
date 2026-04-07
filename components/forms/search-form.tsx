'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Input, Button, Space } from 'antd';
import { SearchOutlined, DeleteOutlined } from '@ant-design/icons';
import clsx from 'clsx';
import './search-form.css';

/**
 * Props для компонента SearchForm
 */
export interface SearchFormProps {
  /** Placeholder для input */
  placeholder?: string;
  /** Обработчик при изменении значения поиска */
  onSearch: (value: string) => void;
  /** Начальное значение поиска */
  initialValue?: string;
  /** Задержка debounce в миллисекундах */
  debounceMs?: number;
  /** ClassName для стилизации */
  className?: string;
  /** Показать кнопку очистки */
  clearButton?: boolean;
  /** Callback при нажатии Enter */
  onEnter?: (value: string) => void;
  /** Отключить компонент */
  disabled?: boolean;
  /** Поддержать клавиатурные сочетания (Cmd+K) */
  supportKeyboardShortcut?: boolean;
}

/**
 * Компонент SearchForm для поиска данных с debounce
 *
 * Особенности:
 * - Debounce поиска (по умолчанию 300ms)
 * - Кнопка очистки поля
 * - Search icon
 * - Поддержка клавиатурного сочетания Cmd+K (или Ctrl+K)
 *
 * @example
 * ```tsx
 * <SearchForm
 *   placeholder="Поиск пользователей..."
 *   onSearch={handleSearch}
 *   debounceMs={300}
 *   clearButton
 *   supportKeyboardShortcut
 * />
 * ```
 */
export const SearchForm = React.forwardRef<HTMLDivElement, SearchFormProps>(
  (
    {
      placeholder = 'Поиск...',
      onSearch,
      initialValue = '',
      debounceMs = 300,
      className,
      clearButton = true,
      onEnter,
      disabled = false,
      supportKeyboardShortcut = true,
    },
    ref,
  ) => {
    const [value, setValue] = useState(initialValue);
    const [focused, setFocused] = useState(false);
    const inputRef = React.useRef<any>(null);

    // Debounce таймер
    const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);

    // Обработка изменения значения с debounce
    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setValue(newValue);

        // Очистить предыдущий таймер
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }

        // Установить новый таймер
        debounceTimerRef.current = setTimeout(() => {
          onSearch(newValue);
        }, debounceMs);
      },
      [debounceMs, onSearch],
    );

    // Обработка очистки поля
    const handleClear = useCallback(() => {
      setValue('');
      onSearch('');
      inputRef.current?.focus();
    }, [onSearch]);

    // Обработка нажатия Enter
    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
          onEnter?.(value);
        }
      },
      [value, onEnter],
    );

    // Поддержка клавиатурного сочетания Cmd+K / Ctrl+K
    useEffect(() => {
      if (!supportKeyboardShortcut) return;

      const handleKeyboardShortcut = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
          e.preventDefault();
          inputRef.current?.focus();
        }
      };

      window.addEventListener('keydown', handleKeyboardShortcut);
      return () => window.removeEventListener('keydown', handleKeyboardShortcut);
    }, [supportKeyboardShortcut]);

    // Очистка таймера при размонтировании
    useEffect(() => {
      return () => {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
      };
    }, []);

    return (
      <div ref={ref} className={clsx('search-form-wrapper', className)}>
        <Space.Compact className={clsx('search-form', { 'search-form--focused': focused })}>
          <SearchOutlined className="search-form-icon" />
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            disabled={disabled}
            className="search-form-input"
            allowClear={false}
          />
          {clearButton && value && (
            <Button
              type="text"
              icon={<DeleteOutlined />}
              onClick={handleClear}
              disabled={disabled}
              className="search-form-clear-btn"
              title="Очистить (Ctrl+Shift+L)"
            />
          )}
        </Space.Compact>
        {supportKeyboardShortcut && (
          <div className="search-form-hint">Ctrl+K или Cmd+K для фокуса</div>
        )}
      </div>
    );
  }
);

SearchForm.displayName = 'SearchForm';

export default SearchForm;
