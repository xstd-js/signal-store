# @xstd/signal-store

## 1.0.0 (2026-12-21)

### Major Changes

- 🎉 First stable release of `@xstd/signal-store` — a minimal state container on top of [@xstd/signal](https://www.npmjs.com/package/@xstd/signal). ([#1](https://github.com/xstd-js/signal-store/pull/1))
  
  It provides four primitives to structure your application state:
  
  - **`store`** — the single source of truth: a writable signal holding an immutable state object.
  - **`action`** — a state transition: computes the next state from the current one and updates a `Store`.
  - **`selector`** — a derived, reactive value: one memoized `Signal` per `Store`, re-evaluated only when it changes.
  - **`hotSelector`** — the parameterized variant of `selector`: a new `Signal` per call, with extra arguments.
  
  `@xstd/signal` is now declared as a runtime dependency — installing the package brings it automatically. The API is also now documented in the README and with JSDoc examples.
