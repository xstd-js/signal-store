import { computed, type Signal, signal, untracked, type WritableSignal } from '@xstd/signal';

/* STORE */

/**
 * A writable signal holding a state object.
 */
export type Store<GState extends object> = WritableSignal<GState>;

/**
 * Creates a `Store` holding the provided initial state.
 */
export function store<GState extends object>(initialValue: GState): Store<GState> {
  return signal<GState>(initialValue);
}

/* SELECTOR */

/**
 * A function computing a value from a state.
 */
export interface QuerySelector<GState extends object, GReturn> {
  (state: GState): GReturn;
}

/**
 * A function returning a `Signal` of the value computed from a `Store`'s state.
 *
 * Calling it again with the same store returns the same signal, kept up to date
 * with the store.
 */
export interface Selector<GState extends object, GReturn> {
  (store: Store<GState>): Signal<GReturn>;

  /** Computes the value from the provided state, without any reactivity. */
  query(state: GState): GReturn;
}

/**
 * Creates a `Selector` from a query function.
 *
 * @param query The function computing the value from the store's state.
 * @returns A selector returning one signal per store, re-evaluating `query` when the store changes.
 */
export function selector<GState extends object, GReturn>(
  query: QuerySelector<GState, GReturn>,
): Selector<GState, GReturn> {
  const map = new WeakMap<Store<GState>, Signal<GReturn>>();

  return Object.assign(
    (store: Store<GState>): Signal<GReturn> => {
      return map.getOrInsertComputed(store, (): Signal<GReturn> => {
        return computed<GReturn>((): GReturn => {
          return query(store());
        });
      });
    },
    {
      query,
    },
  );
}

/**
 * A function computing a value from a state and extra arguments.
 */
export interface QueryHotSelector<
  GState extends object,
  GArguments extends readonly unknown[],
  GReturn,
> {
  (state: GState, ...args: GArguments): GReturn;
}

/**
 * A function returning a `Signal` of the value computed from a `Store`'s state
 * and extra arguments.
 *
 * Each call returns its own signal.
 */
export interface HotSelector<
  GState extends object,
  GArguments extends readonly unknown[],
  GReturn,
> {
  (store: Store<GState>, ...args: GArguments): Signal<GReturn>;

  /** Computes the value from the provided state and arguments, without any reactivity. */
  query(state: GState, ...args: GArguments): GReturn;
}

/**
 * Creates a `HotSelector` from a query function taking extra arguments.
 *
 * Unlike `selector`, each call returns a new signal.
 *
 * @param query The function computing the value from the store's state and the extra arguments.
 * @returns A selector returning a new signal on each call, re-evaluating `query` when the store changes.
 */
export function hotSelector<GState extends object, GArguments extends readonly unknown[], GReturn>(
  query: QueryHotSelector<GState, GArguments, GReturn>,
): HotSelector<GState, GArguments, GReturn> {
  return Object.assign(
    (store: Store<GState>, ...args: GArguments): Signal<GReturn> => {
      return computed<GReturn>((): GReturn => {
        return query(store(), ...args);
      });
    },
    {
      query,
    },
  );
}

/* ACTION */

/**
 * A function computing the next state from the current state and extra arguments.
 */
export interface InvokeAction<GState extends object, GArguments extends readonly unknown[]> {
  (state: GState, ...args: GArguments): GState;
}

/**
 * A function updating a `Store`'s state with the next state computed from its current
 * state and extra arguments.
 */
export interface Action<GState extends object, GArguments extends readonly unknown[]> {
  (store: Store<GState>, ...args: GArguments): void;

  /** Computes and returns the next state, without updating the store. */
  invoke(state: GState, ...args: GArguments): GState;
}

/**
 * Creates an `Action` from an invoke function.
 *
 * @param invoke The function computing the next state from the current state and the extra arguments.
 * @returns An action updating the store with the state returned by `invoke`.
 */
export function action<GState extends object, GArguments extends readonly unknown[]>(
  invoke: InvokeAction<GState, GArguments>,
): Action<GState, GArguments> {
  return Object.assign(
    (store: Store<GState>, ...args: GArguments): void => {
      store.set(invoke(untracked(store), ...args));
    },
    {
      invoke,
    },
  );
}
