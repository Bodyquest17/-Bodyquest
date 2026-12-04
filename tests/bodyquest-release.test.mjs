import test from "node:test";
import assert from "node:assert/strict";
import { bodyQuestReleaseInfo } from "../lib/releaseInfo.mjs";

test("identifies the exact deployed Preview revision", () => {
  const sha = "75d2c814094043f37484f81636521d4db92dbac7";
  assert.deepEqual(bodyQuestReleaseInfo("preview", sha.toUpperCase()), {
    app: "BodyQuest", environment: "preview", revision: sha,
  });
});

test("never exposes unexpected environment values as release data", () => {
  assert.deepEqual(bodyQuestReleaseInfo("private-stage", "unexpected-config"), {
    app: "BodyQuest", environment: "unknown", revision: null,
  });
  assert.equal(bodyQuestReleaseInfo("production").environment, "production");
});
