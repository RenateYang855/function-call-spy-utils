import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createSpy, Spy } from '../src/index.js';

describe('createSpy', () => {
  test('returns a Spy instance', () => {
    const spy = createSpy(() => 1);
    assert.ok(spy instanceof Spy);
  });

  test('throws when given a non-function', () => {
    assert.throws(() => createSpy(42), TypeError);
    assert.throws(() => createSpy(null), TypeError);
    assert.throws(() => createSpy('nope'), TypeError);
  });

  test('throws when clock is not a function', () => {
    assert.throws(() => createSpy(() => 1, 123), TypeError);
  });
});

describe('Spy', () => {
  test('call forwards arguments and returns the result', () => {
    const spy = createSpy((a, b) => a + b);
    assert.equal(spy.call(2, 3), 5);
    assert.equal(spy.call(-1, 1), 0);
    assert.equal(spy.callCount(), 2);
  });

  test('records arguments, return value, and timestamp', () => {
    let now = 1000;
    const clock = () => now;
    const spy = createSpy((x) => x * 2, clock);

    assert.equal(spy.call(5), 10);
    now = 2000;
    assert.equal(spy.call(7), 14);

    const calls = spy.calls();
    assert.equal(calls.length, 2);

    assert.deepEqual(calls[0].args, [5]);
    assert.equal(calls[0].returnValue, 10);
    assert.equal(calls[0].error, undefined);
    assert.equal(calls[0].timestamp, 1000);

    assert.deepEqual(calls[1].args, [7]);
    assert.equal(calls[1].returnValue, 14);
    assert.equal(calls[1].error, undefined);
    assert.equal(calls[1].timestamp, 2000);
  });

  test('records thrown errors and rethrows them', () => {
    const boom = new Error('boom');
    const spy = createSpy(() => { throw boom; });

    assert.throws(() => spy.call('x'), (err) => err === boom);

    const calls = spy.calls();
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].args, ['x']);
    assert.equal(calls[0].returnValue, undefined);
    assert.equal(calls[0].error, boom);
  });

  test('records a call even when the function throws before returning', () => {
    const spy = createSpy(() => { throw new Error('early'); });
    assert.throws(() => spy.call(1));
    assert.equal(spy.callCount(), 1);
  });

  test('calls() returns a copy so the internal history is not mutated', () => {
    const spy = createSpy((x) => x);
    spy.call(1);
    const snapshot = spy.calls();
    snapshot.push({ args: [99], returnValue: 99, error: undefined, timestamp: 0 });
    assert.equal(spy.callCount(), 1);
    assert.equal(spy.calls().length, 1);
  });

  test('reset clears history', () => {
    const spy = createSpy(() => 1);
    spy.call();
    spy.call();
    assert.equal(spy.callCount(), 2);
    spy.reset();
    assert.equal(spy.callCount(), 0);
    assert.deepEqual(spy.calls(), []);
  });

  test('lastCall returns undefined when empty and the latest record otherwise', () => {
    const spy = createSpy((x) => x);
    assert.equal(spy.lastCall(), undefined);
    spy.call('a');
    spy.call('b');
    const last = spy.lastCall();
    assert.deepEqual(last.args, ['b']);
    assert.equal(last.returnValue, 'b');
  });

  test('records undefined and null return values distinctly', () => {
    const spy = createSpy((x) => x);
    spy.call(undefined);
    spy.call(null);
    const calls = spy.calls();
    assert.equal(calls[0].returnValue, undefined);
    assert.equal(calls[1].returnValue, null);
  });

  test('preserves the arguments array even for zero-argument calls', () => {
    const spy = createSpy(() => 'ok');
    spy.call();
    const calls = spy.calls();
    assert.deepEqual(calls[0].args, []);
  });

  test('works with a function that returns a promise', async () => {
    const spy = createSpy(async (x) => x + 1);
    const result = await spy.call(41);
    assert.equal(result, 42);
    assert.equal(spy.callCount(), 1);
    assert.equal(spy.calls()[0].returnValue instanceof Promise, true);
  });

  test('uses the injected clock on every call', () => {
    const times = [10, 20, 30];
    let i = 0;
    const clock = () => times[i++];
    const spy = createSpy(() => 0, clock);
    spy.call();
    spy.call();
    spy.call();
    assert.deepEqual(spy.calls().map((c) => c.timestamp), [10, 20, 30]);
  });
});
