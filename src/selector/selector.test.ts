import { effect } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { store } from '../store/store.ts';
import { selector } from './selector.ts';

describe('selector', () => {
  test('query returns the queried value of the provided state', () => {
    const selectCount = selector((state: { count: number }): number => state.count);

    expect(selectCount.query({ count: 5 })).toBe(5);
  });

  test('Returns a signal evaluating the query on the provided store', () => {
    const counter = store({ count: 5 });
    const selectCount = selector((state: { count: number }): number => state.count);

    expect(selectCount(counter)()).toBe(5);
  });

  test('Caches the signal per store', () => {
    const counter = store({ count: 5 });
    const selectCount = selector((state: { count: number }): number => state.count);

    expect(selectCount(counter)).toBe(selectCount(counter));
  });

  test('Creates distinct signals for distinct stores', () => {
    const counterA = store({ count: 1 });
    const counterB = store({ count: 2 });
    const selectCount = selector((state: { count: number }): number => state.count);

    expect(selectCount(counterA)()).toBe(1);
    expect(selectCount(counterB)()).toBe(2);
    expect(selectCount(counterA)).not.toBe(selectCount(counterB));
  });

  test('Re-evaluates the query when the store changes', () => {
    const counter = store({ count: 5 });
    const selectCount = selector((state: { count: number }): number => state.count);
    const count = selectCount(counter);

    let observedCount: number | undefined = undefined;
    const stop = effect((): void => {
      observedCount = count();
    });

    counter.set({ count: 6 });

    expect(observedCount).toBe(6);

    stop();
  });
});
