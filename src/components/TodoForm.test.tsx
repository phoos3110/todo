import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TRANSLATIONS } from '../i18n/translations';
import { TodoForm } from './TodoForm';

describe('TodoForm', () => {
  it('gửi đúng dữ liệu công việc mới và xóa trắng ô nhập sau khi thêm', () => {
    const handleAdd = vi.fn();
    render(<TodoForm onAdd={handleAdd} t={TRANSLATIONS.vi} />);

    const input = screen.getByPlaceholderText(TRANSLATIONS.vi.tasks.placeholder);
    const prioritySelect = screen.getByRole('combobox');
    const tagBtn = screen.getByRole('button', { name: '#Học' });
    const submitBtn = screen.getByRole('button', {
      name: TRANSLATIONS.vi.tasks.addBtn,
    });

    fireEvent.change(input, { target: { value: 'Học React Testing Library' } });
    fireEvent.change(prioritySelect, { target: { value: 'high' } });
    fireEvent.click(tagBtn);
    fireEvent.click(submitBtn);

    expect(handleAdd).toHaveBeenCalledTimes(1);
    expect(handleAdd).toHaveBeenCalledWith({
      title: 'Học React Testing Library',
      priority: 'high',
      dueDate: undefined,
      tags: ['#Học'],
    });
    expect(input).toHaveValue('');
  });
});
