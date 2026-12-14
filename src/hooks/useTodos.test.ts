import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useTodos } from './useTodos';

describe('useTodos', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('thêm công việc mới và cập nhật thống kê', () => {
    const { result } = renderHook(() => useTodos());
    expect(result.current.stats.total).toBe(0);

    act(() => {
      result.current.addTodo({
        title: 'Viết test với Vitest',
        priority: 'high',
        tags: ['#Học'],
      });
    });

    expect(result.current.stats.total).toBe(1);
    expect(result.current.todos[0].title).toBe('Viết test với Vitest');
    expect(result.current.todos[0].priority).toBe('high');
    expect(result.current.todos[0].tags).toEqual(['#Học']);
  });

  it('xóa và hoàn tác (undo) khôi phục đúng vị trí', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        title: 'Việc cần kiểm tra undo',
        priority: 'medium',
        tags: [],
      });
    });

    const firstItem = result.current.todos[0];

    act(() => {
      result.current.deleteTodo(firstItem.id);
    });

    expect(result.current.todos.find((t) => t.id === firstItem.id)).toBeUndefined();
    expect(result.current.lastDeleted?.id).toBe(firstItem.id);

    act(() => {
      result.current.undoDelete();
    });

    expect(result.current.todos[0].id).toBe(firstItem.id);
    expect(result.current.lastDeleted).toBeNull();
  });

  it('đánh dấu hoàn thành sẽ ghi nhận completedAt và cập nhật streak', () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo({
        title: 'Hoàn thành hôm nay',
        priority: 'high',
        tags: [],
      });
    });

    const activeItem = result.current.todos[0];

    act(() => {
      result.current.toggleTodo(activeItem.id);
    });

    const updated = result.current.todos.find((t) => t.id === activeItem.id);
    expect(updated?.completed).toBe(true);
    expect(updated?.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.current.stats.streak).toBeGreaterThanOrEqual(1);
  });

  it('từ chối dữ liệu JSON không hợp lệ và chấp nhận mảng hợp lệ', () => {
    const { result } = renderHook(() => useTodos());

    let invalidResult: number | null = 0;
    act(() => {
      invalidResult = result.current.importTodos({ notAnArray: true });
    });
    expect(invalidResult).toBeNull();

    let validResult: number | null = null;
    act(() => {
      validResult = result.current.importTodos([
        { id: 99, title: 'Imported Task', completed: false, priority: 'low' },
      ]);
    });
    expect(validResult).toBe(1);
    expect(result.current.todos[0].title).toBe('Imported Task');
  });
});
