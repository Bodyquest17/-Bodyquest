import { test } from "node:test";
import assert from "node:assert/strict";
import { proofStoragePath, proofMedia, proofPath, PROOF_ACCEPT, videoTypeForSelection } from "../lib/proofMedia.mjs";

const mb = 1024 * 1024;
const user = "69e278da-6d3b-41fd-9701-a1da31fd65b6";
const mission = "60e37840-b5d7-459d-a984-44a744f0c271";
const object = "8772168c-89e7-49ca-a63e-9738d5d6e301";

test("existing photo formats and the private proof object path are preserved", () => {
  assert.deepEqual(proofMedia("image/jpeg", 10 * mb), { extension: "jpg", video: false });
  assert.equal(proofMedia("image/png", 100).extension, "png");
  assert.equal(proofMedia("image/webp", 100).extension, "webp");
  const path = proofPath(user, mission, object, "jpg");
  assert.equal(path, user + "/" + mission + "/" + object + ".jpg");
  assert.equal(proofStoragePath(path).video, false);
  assert.ok(proofMedia("image/jpeg", 10 * mb + 1).error);
});

test("video MIME and path extensions match the private review renderer", () => {
  for (const [mime, ext] of [["video/mp4", "mp4"], ["video/quicktime", "mov"], ["video/webm", "webm"]]) {
    assert.ok(PROOF_ACCEPT.split(",").includes(mime));
    const format = proofMedia(mime, 6 * mb);
    assert.deepEqual(format, { extension: ext, video: true });
    const path=proofPath(user,mission,object,ext);
    assert.deepEqual(proofStoragePath(`@video/${path}`),{bucket:"bodyquest-mission-videos",key:path,video:true});
    assert.deepEqual(proofStoragePath(path),{bucket:"mission-proofs",key:path,video:false});
    assert.equal(proofStoragePath("@video/not-a-valid-path.mp4").video,false);
    assert.ok(proofMedia(mime, 6 * mb + 1).error);
  }
  assert.ok(proofMedia("text/html", 12).error);
  assert.ok(proofMedia("constructor", 12).error);
  assert.ok(proofMedia("video/mp4", 0).error);
  assert.throws(() => proofPath(user, mission, "../evil", "mp4"), /Ungültiger Nachweis/);
  assert.throws(() => proofPath(user, mission, object, "html"), /Ungültiger Nachweis/);
});


test("mobile pickers with missing MIME can supply known video formats only", () => {
  assert.equal(videoTypeForSelection("", "Short Preview.MOV"), "video/quicktime");
  assert.equal(videoTypeForSelection("application/octet-stream", "clip.mp4"), "video/mp4");
  assert.equal(videoTypeForSelection("", "test.webm"), "video/webm");
  assert.equal(videoTypeForSelection("", "image.jpg"), "");
  assert.equal(videoTypeForSelection("", "file.mov.html"), "");
  assert.equal(videoTypeForSelection("text/html", "fake.mov"), "text/html");
});
