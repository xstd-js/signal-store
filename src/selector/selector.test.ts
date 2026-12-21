import { effect } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { action, hotSelector, selector, store } from './store.ts';

describe('store', () => {
  test('Returns a writable signal with the provided initial value', () => {
    const counter = store({ count: 0 });

    expect(counter()).toEqual({ count: 0 });
  });

  test('Updates the state when set', () => {
    const counter = store({ count: 0 });

    counter.set({ count: 1 });

    expect(counter()).toEqual({ count: 1 });
  });
});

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
