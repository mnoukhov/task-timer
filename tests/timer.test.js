const assert = require('assert');
const {
  getRemainingParts,
  getElapsedParts,
  getProgressFraction,
} = require('../timer-core.js');

const duration = 5 * 60 * 1000;

const remainingStart = getRemainingParts(duration, 0);
const remainingLater = getRemainingParts(duration, 90 * 1000);
assert.ok(remainingLater.remainingMs < remainingStart.remainingMs);
assert.strictEqual(remainingLater.minutes, 3);
assert.strictEqual(remainingLater.seconds, 30);

const elapsedLater = getElapsedParts(90 * 1000);
assert.strictEqual(elapsedLater.minutes, 1);
assert.strictEqual(elapsedLater.seconds, 30);

const remainingFraction = getProgressFraction(duration, 90 * 1000, 'remaining');
const elapsedFraction = getProgressFraction(duration, 90 * 1000, 'elapsed');
assert.ok(Math.abs(remainingFraction - 0.7) < 0.0001);
assert.ok(Math.abs(elapsedFraction - 0.3) < 0.0001);

console.log('timer.test.js: all tests passed');
