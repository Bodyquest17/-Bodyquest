import assert from "node:assert/strict";
import { test } from "node:test";
import { createArenaCompletionController } from "../lib/arenaCompletion.mjs";

const workout = () => [{ slug: "squat", sets: 2, weight_kg: 50 }, { slug: "push-up", sets: 0, weight_kg: null }];
const controller = () => {
  let calls = 0;
  return { flow: createArenaCompletionController(() => "workout-" + ++calls), created: () => calls };
};

test("a second submit cannot start while the initial request is in flight", () => {
  const { flow, created } = controller();
  const first = flow.begin(workout());
  assert.equal(first.p_idempotency, "workout-1");
  assert.equal(flow.begin(workout()), null);
  assert.equal(flow.discard(), false);
  assert.equal(flow.openNext(), false);
  assert.equal(created(), 1);
});

test("after a response is lost, retry keeps the original ID and exact frozen payload", () => {
  const { flow, created } = controller();
  const input = workout();
  const first = flow.begin(input);
  const original = JSON.stringify(first);
  flow.settle(first.p_idempotency, false);
  input[0].sets = 4;
  input[0].weight_kg = 95;
  input.push({ slug: "curl", sets: 3, weight_kg: 12 });
  const retry = flow.begin(input);
  assert.equal(retry, first);
  assert.equal(JSON.stringify(retry), original);
  assert.ok(Object.isFrozen(retry.p_exercises[0]));
  assert.equal(created(), 1);
});

test("confirmed completion clears the snapshot and only a new workout gets a fresh ID", () => {
  const { flow } = controller();
  const first = flow.begin(workout());
  assert.equal(flow.settle("wrong-id", true), false);
  assert.equal(flow.begin(workout()), null);
  assert.equal(flow.settle(first.p_idempotency, true), true);
  assert.equal(flow.begin(workout()), null);
  assert.equal(flow.openNext(), true);
  assert.equal(flow.begin(workout()).p_idempotency, "workout-2");
});

test("a deliberate discard clears no in-flight request and never reuses a discarded ID", () => {
  const { flow } = controller();
  const first = flow.begin(workout());
  assert.equal(flow.discard(), false);
  assert.equal(flow.settle(first.p_idempotency, false), true);
  assert.equal(flow.discard(), true);
  assert.equal(flow.begin(workout()), null);
  assert.equal(flow.openNext(), true);
  assert.equal(flow.begin(workout()).p_idempotency, "workout-2");
});

test("invalid inputs do not allocate an attempt or lock the form", () => {
  const { flow, created } = controller();
  assert.throws(() => flow.begin([{ slug: "squat", sets: 0, weight_kg: null }]), /mindestens einen/i);
  assert.throws(() => flow.begin([{ slug: "squat", sets: 2, weight_kg: NaN }]), /Gewicht/);
  assert.throws(() => flow.begin([{ slug: "squat", sets: 21, weight_kg: null }]), /Sätze/);
  assert.equal(created(), 0);
  assert.equal(flow.begin(workout()).p_idempotency, "workout-1");
});

test("unstarted exercises are omitted from a partial workout completion", () => {
  const { flow } = controller();
  const first = flow.begin(workout());
  assert.deepEqual(first.p_exercises, [{ slug: "squat", sets: 2, weight_kg: 50 }]);
});
