import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { TaskList } from '@/features/tasks/components/task-list';
import { useTasksStore } from '@/features/tasks/store';

beforeEach(() => useTasksStore.setState({ tasks: [] }));

describe('TaskList', () => {
  it('adds, completes, edits, and deletes tasks', async () => {
    const user = userEvent.setup();
    render(<TaskList onSetCurrent={() => {}} />);

    await user.type(screen.getByLabelText('New task'), 'Read chapter 3{Enter}');
    await user.type(screen.getByLabelText('New task'), 'Flashcards{Enter}');
    const list = screen.getByRole('list', { name: 'Tasks' });
    expect(within(list).getAllByTestId('task-item')).toHaveLength(2);
    expect(useTasksStore.getState().tasks.map((t) => t.title)).toEqual(['Read chapter 3', 'Flashcards']);

    await user.click(screen.getByRole('checkbox', { name: /Mark "Read chapter 3" done/ }));
    expect(useTasksStore.getState().tasks[0].completed).toBe(true);
    expect(within(screen.getByRole('list', { name: 'Tasks' })).getAllByTestId('task-item')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Edit Flashcards' }));
    const input = screen.getByLabelText('Edit task title');
    await user.clear(input);
    await user.type(input, 'Bio flashcards{Enter}');
    expect(useTasksStore.getState().tasks[1].title).toBe('Bio flashcards');

    await user.click(screen.getByRole('button', { name: 'Delete Bio flashcards' }));
    expect(useTasksStore.getState().tasks).toHaveLength(1);
  });

  it('ignores blank tasks and persists to localStorage', async () => {
    const user = userEvent.setup();
    render(<TaskList onSetCurrent={() => {}} />);
    await user.type(screen.getByLabelText('New task'), '   {Enter}');
    expect(useTasksStore.getState().tasks).toHaveLength(0);
    await user.type(screen.getByLabelText('New task'), 'Essay outline{Enter}');
    expect(JSON.parse(localStorage.getItem('miffy-tasks')!).state.tasks[0].title).toBe('Essay outline');
  });

  it('reorders tasks', () => {
    const { add, reorder } = useTasksStore.getState();
    const a = add({ title: 'A' })!;
    add({ title: 'B' });
    const c = add({ title: 'C' })!;
    reorder(c, a);
    const titles = [...useTasksStore.getState().tasks].sort((x, y) => x.order - y.order).map((t) => t.title);
    expect(titles).toEqual(['C', 'A', 'B']);
  });
});
