import test from "node:test";
import assert from "node:assert/strict";
import {QUEST_PROOF_IMAGE_LIMIT,questProofImageError} from "../lib/questProofImage.mjs";
test("allows only nonempty JPG, PNG and WebP files up to the existing ten-MB limit",()=>{
  for(const type of ["image/jpeg","image/png","image/webp"]) {
    assert.equal(questProofImageError({type,size:QUEST_PROOF_IMAGE_LIMIT}),"");
  }
  assert.match(questProofImageError({type:"image/jpeg",size:QUEST_PROOF_IMAGE_LIMIT+1}),/maximal 10 MB/);
  assert.match(questProofImageError({type:"image/webp",size:0}),/leer/);
  for(const type of ["image/svg+xml","image/heic","video/mp4","application/pdf",""]){
    assert.match(questProofImageError({type,size:10}),/Nur JPG, PNG oder WEBP/);
  }
});
