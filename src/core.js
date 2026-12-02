const defaultClock = () => Date.now();

/**
 * A spy that records invocations of a function.
 *
 * Why a class instead of a closure?  The brief asks for concrete types and
 * inspectable state.  A class gives us a stable shape for the records and
 * keeps the wrapper callable while still exposing its history.
 */
export class Spy {
  /**
   * @param {Function} fn - The function to wrap.
   * @param {() => number} [clock] - A function returning the current time in ms.
   *   Injected so tests can be deterministic without sleeping or stubbing globals.
   */
  constructor(fn, clock = defaultClock) {
    if (typeof fn !== 'function') {
      throw new TypeError('createSpy expects a function');
    }
    if (typeof clock !== 'function') {
      throw new TypeError('clock must be a function');
    }
    this._fn = fn;
    this._clock = clock;
    this._calls = [];
  }

  /**
   * Invoke the wrapped function, recording the call.
   *
   * The record is pushed before the function runs so that a thrown error is
   * still associated with the correct arguments and timestamp.  The record is
   * mutated in place afterwards to attach the return value or error.
   *
   * @param {...*} args
   * @returns {*} Whatever the wrapped function returns.
   */
  call(...args) {
    const record = {
      args,
      returnValue: undefined,
      error: undefined,
      timestamp: this._clock(),
    };
    this._calls.push(record);
    try {
      const result = this._fn.apply(this, args);
      record.returnValue = result;
      return result;
    } catch (err) {
      record.error = err;
      throw err;
    }
  }

  /**
   * All recorded calls, in order.
   *
   * Returns a shallow copy of the array so callers cannot mutate the spy's
   * internal history by pushing or splicing.  The individual records are not
   * cloned; they are meant to be read-only by convention.
   *
   * @returns {Array<{args: Array, returnValue: *, error: *, timestamp: number}>}
   */
  calls() {
    return this._calls.slice();
  }

  /**
   * The number of recorded calls.
   * @returns {number}
   */
  callCount() {
    return this._calls.length;
  }

  /**
   * Drop all recorded calls.  Useful between test cases.
   */
  reset() {
    this._calls.length = 0;
  }

  /**
   * The most recent record, or undefined if no calls have been made.
   * @returns {{args: Array, returnValue: *, error: *, timestamp: number}|undefined}
   */
  lastCall() {
    return this._calls.length === 0 ? undefined : this._calls[this._calls.length - 1];
  }
}

/**
 * Wrap a function in a Spy.
 *
 * @param {Function} fn
 * @param {() => number} [clock]
 * @returns {Spy}
 */
export function createSpy(fn, clock) {
  return new Spy(fn, clock);
}
