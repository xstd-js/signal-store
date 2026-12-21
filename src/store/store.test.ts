import { describe, expect, test } from 'vitest';
import { store } from './store.ts';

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
