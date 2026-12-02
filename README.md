# function-call-spy-utils

Wraps a function so every invocation is recorded — arguments, return value, thrown error, and a timestamp — and can be inspected later.

```js
import { createSpy } from './src/index.js';

const add = (a, b) => a + b;
const spy = createSpy(add);

spy.call(2, 3); // 5
spy.call(10, 20); // 30

console.log(spy.callCount()); // 2
console.log(spy.calls()[0].args); // [2, 3]
console.log(spy.calls()[0].returnValue); // 5
console.log(spy.lastCall().args); // [10, 20]

spy.reset();
console.log(spy.callCount()); // 0
```

## Why this exists

Test doubles often need to answer the question "what exactly did this function receive, and what did it give back?"  Spying libraries usually pull in a large framework or monkey-patch globals.  This one is a single small module with no dependencies: you wrap a function, you call it, you read the records.

The trade-off is that it does not replace properties on an object or patch a module for you.  You opt in by wrapping the function you care about and calling the wrapper.  That keeps the library small and predictable, at the cost of a little more wiring at the call site.

## The awkward edge

A thrown error is recorded on the call and then rethrown, so the caller still sees the failure.  If you want to inspect the error without letting it propagate, use a wrapper that catches it yourself — the spy deliberately does not swallow exceptions.

## API

### `createSpy(fn, clock?)`

Returns a `Spy` wrapping `fn`.  `clock` is an optional function returning the current time in milliseconds; it defaults to `Date.now`.  Injecting a clock is what makes timestamp assertions deterministic in tests.

### `new Spy(fn, clock?)`

The class behind `createSpy`.  Both `fn` and `clock` are validated in the constructor.

### `spy.call(...args)`

Invokes the wrapped function with `args`, records the call, and returns the result.  If the function throws, the call is recorded and the error is rethrown.

### `spy.calls()`

Returns a shallow copy of the recorded calls.  Each record has `args` (an array), `returnValue`, `error`, and `timestamp`.

### `spy.callCount()`

The number of recorded calls.

### `spy.reset()`

Clears all recorded calls.

### `spy.lastCall()`

The most recent record, or `undefined` if there are none.
