import { effect } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { store } from '../store/store.ts';
import { hotSelector } from './hot-selector.ts';

describe('hotSelector', () => {
  test('query returns the queried value of the provided state', () => {
    const selectCount = hotSelector((state: { count: number }): number => state.count);

    expect(selectCount.query({ count: 5 })).toBe(5);
  });

  test('Returns a signal evaluating the query on the provided store', () => {
    const counter = store({ count: 5 });
    const selectCount = hotSelector((state: { count: number }): number => state.count);

    expect(selectCount(counter)()).toBe(5);
  });

  test('Creates a new signal on each call', () => {
    const counter = store({ count: 5 });
    const selectCount = hotSelector((state: { count: number }): number => state.count);

    expect(selectCount(counter)).not.toBe(selectCount(counter));
  });

  test('Passes extra arguments to the query', () => {
    const counter = store({ count: 5 });
    const selectCountGte = hotSelector(
      (state: { count: number }, min: number): boolean => state.count >= min,
    );

    expect(selectCountGte(counter, 10)()).toBe(false);
    expect(selectCountGte(counter, 1)()).toBe(true);
    expect(selectCountGte.query({ count: 5 }, 10)).toBe(false);
  });

  test('Re-evaluates the query when the store changes', () => {
    const counter = store({ count: 5 });
    const selectCount = hotSelector((state: { count: number }): number => state.count);

    let observedCount: number | undefined = undefined;
    const stop = effect((): void => {
      observedCount = selectCount(counter)();
    });

    expect(observedCount).toBe(5);

    counter.set({ count: 6 });

    expect(observedCount).toBe(6);

    stop();
  });
});
