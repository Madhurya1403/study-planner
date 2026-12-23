import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App.jsx';
import { STORAGE_KEY } from './utils/storage.js';

describe('Study Planner App (Core MVP)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('creates, toggles, filters, and deletes study sessions while updating progress summary', async () => {
    const user = userEvent.setup();
    render(<App />);

    const formSection = screen.getByRole('region', { name: 'Plan a Study Session' });

    await user.type(within(formSection).getByLabelText('Subject'), 'Linear Algebra');
    await user.type(within(formSection).getByLabelText('Topic'), 'Eigenvalues');
    await user.clear(within(formSection).getByLabelText('Date'));
    await user.type(within(formSection).getByLabelText('Date'), '2026-12-24');
    await user.clear(within(formSection).getByLabelText('Duration (min)'));
    await user.type(within(formSection).getByLabelText('Duration (min)'), '60');
    await user.selectOptions(within(formSection).getByLabelText('Priority'), 'HIGH');
    await user.click(within(formSection).getByRole('button', { name: 'Add Session' }));

    await user.type(within(formSection).getByLabelText('Subject'), 'History');
    await user.type(within(formSection).getByLabelText('Topic'), 'Cold War');
    await user.clear(within(formSection).getByLabelText('Date'));
    await user.type(within(formSection).getByLabelText('Date'), '2026-12-23');
    await user.clear(within(formSection).getByLabelText('Duration (min)'));
    await user.type(within(formSection).getByLabelText('Duration (min)'), '30');
    await user.click(within(formSection).getByRole('button', { name: 'Add Session' }));

    const list = screen.getByRole('list', { name: 'Study sessions' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Cold War');
    expect(items[1]).toHaveTextContent('Eigenvalues');

    await user.click(within(items[1]).getByRole('button', { name: 'Mark Completed' }));

    expect(screen.getByTestId('summary-total')).toHaveTextContent('2');
    expect(screen.getByTestId('summary-completed')).toHaveTextContent('1');
    expect(screen.getByTestId('summary-pending')).toHaveTextContent('1');
    expect(screen.getByTestId('summary-minutes')).toHaveTextContent('60 min');

    const filterRegion = screen.getByRole('region', { name: 'Session filters' });
    await user.selectOptions(within(filterRegion).getByLabelText('Subject'), 'History');
    await user.selectOptions(within(filterRegion).getByLabelText('Status'), 'COMPLETED');
    expect(screen.queryByRole('list', { name: 'Study sessions' })).not.toBeInTheDocument();
    expect(screen.getByText(/No study sessions match/)).toBeInTheDocument();

    // Summary stays independent of active filters (REQ-CORE-05)
    expect(screen.getByTestId('summary-total')).toHaveTextContent('2');

    await user.selectOptions(within(filterRegion).getByLabelText('Subject'), 'ALL');
    await user.selectOptions(within(filterRegion).getByLabelText('Status'), 'ALL');

    const restoredItems = within(screen.getByRole('list', { name: 'Study sessions' })).getAllByRole('listitem');
    await user.click(within(restoredItems[0]).getByRole('button', { name: 'Delete' }));
    expect(screen.getByTestId('summary-total')).toHaveTextContent('1');
  });

  it('shows validation errors on invalid session input and does not add invalid records', async () => {
    const user = userEvent.setup();
    render(<App />);

    const formSection = screen.getByRole('region', { name: 'Plan a Study Session' });

    await user.type(within(formSection).getByLabelText('Subject'), '   ');
    await user.clear(within(formSection).getByLabelText('Duration (min)'));
    await user.type(within(formSection).getByLabelText('Duration (min)'), '999');
    await user.click(within(formSection).getByRole('button', { name: 'Add Session' }));

    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByTestId('summary-total')).toHaveTextContent('0');
  });

  it('recovers gracefully from corrupted localStorage', () => {
    localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    render(<App />);
    expect(screen.getByTestId('summary-total')).toHaveTextContent('0');
  });
});
