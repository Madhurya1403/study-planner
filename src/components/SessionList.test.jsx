import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App.jsx';
import { STORAGE_KEY } from '../utils/storage.js';

describe('Inline Session Editing', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('allows editing and saving a study session topic and duration', async () => {
    const seed = [
      {
        id: 'edit-1',
        subject: 'Biology',
        topic: 'Mitosis',
        date: '2026-12-23',
        duration: 30,
        priority: 'MEDIUM',
        status: 'PENDING',
        createdAt: '2026-12-23T08:00:00.000Z',
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));

    const user = userEvent.setup();
    render(<App />);

    const list = screen.getByRole('list', { name: 'Study sessions' });
    const item = within(list).getByRole('listitem');
    await user.click(within(item).getByRole('button', { name: 'Edit' }));

    const topicInput = within(item).getByLabelText('Topic');
    const durationInput = within(item).getByLabelText('Duration (min)');

    await user.clear(topicInput);
    await user.type(topicInput, 'Meiosis & Mitosis');
    await user.clear(durationInput);
    await user.type(durationInput, '45');
    await user.click(within(item).getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Meiosis & Mitosis')).toBeInTheDocument();
    expect(screen.getByText('45 min')).toBeInTheDocument();
  });

  it('closes the inline form when Cancel is clicked without editing', async () => {
    const seed = [
      {
        id: 'edit-2',
        subject: 'Math',
        topic: 'Vectors',
        date: '2026-12-24',
        duration: 50,
        priority: 'HIGH',
        status: 'PENDING',
        createdAt: '2026-12-23T09:00:00.000Z',
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));

    const user = userEvent.setup();
    render(<App />);

    const item = screen.getByRole('listitem');
    await user.click(within(item).getByRole('button', { name: 'Edit' }));
    await user.click(within(item).getByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('Vectors')).toBeInTheDocument();
    expect(within(item).queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });
});
