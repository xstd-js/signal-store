import { effect } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { store } from '../store/store.ts';
import { action } from './action.ts';

describe('action', () => {
  test('Sets the store to the state returned by invoke', () => {
    const counter = store({ count: 1 });
    const increment = action((state: { count: number }, step: number): { count: number } => ({
      count: state.count + step,
    }));

    increment(counter, 2);

    expect(counter()).toEqual({ count: 3 });
  });

  test('invoke returns the new state without updating the store', () => {
    const counter = store({ count: 1 });
    const increment = action((state: { count: number }, step: number): { count: number } => ({
      count: state.count + step,
    }));

    expect(increment.invoke(counter(), 2)).toEqual({ count: 3 });
    expect(counter()).toEqual({ count: 1 });
  });

  test('Does not create a reactive dependency on the store', () => {
    const counter = store({ count: 1 });
    const increment = action((state: { count: number }): { count: number } => ({
      count: state.count + 1,
    }));

    let runs: number = 0;
    const stop = effect((): void => {
      runs++;
      increment(counter);
    });

    expect(runs).toBe(1);

    counter.set({ count: 100 });

    expect(runs).toBe(1);

    stop();
  });
});
