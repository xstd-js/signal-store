[![npm (scoped)](https://img.shields.io/npm/v/@xstd/signal-store.svg)](https://www.npmjs.com/package/@xstd/signal-store)
![npm](https://img.shields.io/npm/dm/@xstd/signal-store.svg)
![NPM](https://img.shields.io/npm/l/@xstd/signal-store.svg)
![npm type definitions](https://img.shields.io/npm/types/@xstd/signal-store.svg)
![coverage](https://img.shields.io/badge/coverage-100%25-green)
![AI generation](https://img.shields.io/badge/AI_generation-low-yellow)

## @xstd/signal-store

A minimal state container on top of signals.

It adds a predictable state layer to your application: an immutable state held in a `Store`, updated through composable `Action`s, and projected into reactive views by `Selector`s — powered by the fine-grained reactivity of [@xstd/signal](https://www.npmjs.com/package/@xstd/signal).

## 📦 Installation

```shell
yarn add @xstd/signal-store
# or
npm install @xstd/signal-store --save
```

## 📜 Documentation

**@xstd/signal-store** exposes four primitives built on top of [@xstd/signal](https://www.npmjs.com/package/@xstd/signal):

- **`store`**: creates a `Store` — a writable signal holding a state object.
- **`action`**: creates an `Action` — a function updating a `Store` from its current state and extra arguments.
- **`selector`**: creates a `Selector` — derives a `Signal` from a `Store`, one memoized signal per store.
- **`hotSelector`**: creates a `HotSelector` — like `selector`, with extra arguments, a new signal per call.

### `store`

Creates a `Store` — a writable signal holding a state object.

A `Store` is the **single source of truth** for a piece of application state: it reactively holds an immutable state object that any number of consumers can read, and it is meant to be updated only through `Action`s, which replace the whole state instead of mutating it.

Use it to centralize state shared across your app — a shopping cart, a form, UI preferences — so that every consumer stays in sync with the same values.

```ts
import { store } from '@xstd/signal-store';

interface Cart {
  readonly items: readonly string[];
}

const cart = store<Cart>({ items: ['apple', 'banana'] });

cart(); // { items: ['apple', 'banana'] }
cart.set({ items: ['apple'] });
```

### `action`

Creates an `Action` — a function updating a `Store` from its current state and extra arguments.

An `Action` encapsulates a state transition: it computes the next state from the current one — as a new immutable object — and writes it to the `Store`. Use it to keep every state change in one testable place (`invoke` computes without applying), so components trigger intents instead of rewriting state by hand.

```ts
import { action, store } from '@xstd/signal-store';

interface Cart {
  readonly items: readonly string[];
}

const addItem = action((state: Cart, item: string): Cart => ({
  items: [...state.items, item],
}));

const cart = store<Cart>({ items: ['apple'] });

addItem(cart, 'banana');

cart(); // { items: ['apple', 'banana'] }
```

### `selector`

Creates a `Selector` — derives a `Signal` from a `Store`, one memoized signal per store, re-evaluated when the store changes.

A `Selector` projects the state into a derived, reactive value — a total, a filtered list, a boolean. The derived signal is memoized per store and re-evaluated only when that store changes. Use it wherever several consumers need the same view of the state without recomputing it everywhere.

```ts
import { effect } from '@xstd/signal';
import { selector, store } from '@xstd/signal-store';

interface Cart {
  readonly items: readonly string[];
}

const selectItemsCount = selector((state: Cart): number => state.items.length);

const cart = store<Cart>({ items: ['apple'] });
const itemsCount = selectItemsCount(cart); // same signal returned on next calls

effect((): void => {
  console.log(itemsCount()); // logs 1, re-runs when the cart changes
});
```

### `hotSelector`

Creates a `HotSelector` — like `selector`, with extra arguments; each call returns a new signal.

A `HotSelector` is the parameterized variant of `Selector`: the query receives extra arguments — a threshold, a search text, an id — and each call returns its own signal for that exact combination of store and arguments. Use it for on-demand, parameterized views — filtering, searching, comparing — where memoizing every combination is not worth it.

```ts
import { hotSelector, store } from '@xstd/signal-store';

interface Cart {
  readonly items: readonly string[];
}

const selectHasAtLeast = hotSelector(
  (state: Cart, min: number): boolean => state.items.length >= min,
);

const cart = store<Cart>({ items: ['apple'] });

selectHasAtLeast(cart, 1)(); // true
selectHasAtLeast(cart, 2)(); // false
```

## 🧪 Examples

A realistic shopping cart combining every primitive:

```ts
import { effect } from '@xstd/signal';
import { action, hotSelector, selector, store } from '@xstd/signal-store';

interface CartItem {
  readonly label: string;
  readonly price: number;
}

interface Cart {
  readonly items: readonly CartItem[];
}

// State
const cart = store<Cart>({ items: [] });

// Actions
const addItem = action((state: Cart, item: CartItem): Cart => ({
  items: [...state.items, item],
}));

const removeItem = action((state: Cart, label: string): Cart => ({
  items: state.items.filter((item: CartItem): boolean => item.label !== label),
}));

// Derived values
const selectTotal = selector((state: Cart): number =>
  state.items.reduce((total: number, item: CartItem): number => total + item.price, 0),
);

const selectHasFreeShipping = hotSelector(
  (state: Cart, threshold: number): boolean => selectTotal.query(state) >= threshold,
);

// React to changes
const stop = effect((): void => {
  console.log(`Cart total: ${selectTotal(cart)()}`);
});

addItem(cart, { label: 'Apple', price: 1.5 });
addItem(cart, { label: 'Banana', price: 0.75 });

selectTotal(cart)(); // 2.25
selectHasFreeShipping(cart, 10)(); // false

removeItem(cart, 'Banana');
addItem(cart, { label: 'Espresso machine', price: 149 });

selectHasFreeShipping(cart, 10)(); // true

stop();
```
