import test from "node:test";
import assert from "node:assert/strict";
import {questProofCopy,questProofCategories,questProofDifficulties} from "../lib/quest-proof-locale.ts";
import {QUEST_PROOF_IMAGE_LIMIT,questProofImageErrorKey} from "../lib/questProofImage.mjs";

test("quest proof UI contains reviewed nonempty copy for all ten locale codes",()=>{
  assert.deepEqual(Object.keys(questProofCopy).sort(),["ar","de","en","es","fr","it","pl","ru","tr","uk"]);
  const entries=Object.entries(questProofCopy);
  assert.equal(Object.keys(questProofCopy.de).length,51);
  for(const [language,copy] of entries){
    assert.deepEqual(Object.keys(copy),Object.keys(questProofCopy.de));
    for (const [k,v] of Object.entries(copy)) assert.ok(v.trim(),`${language} ${k}`);
    assert.match(copy.done,/\{xp\}/);
    assert.match(copy.formats,/10/);
  }
  assert.equal(new Set(entries.map(([,copy])=>copy.upload)).size,10);
  assert.equal(new Set(entries.map(([,copy])=>copy.rejected)).size,10);
  assert.equal(questProofCopy.de.upload,"Nachweis hochladen");
  assert.equal(questProofCopy.ru.upload,"Загрузить подтверждение");
  assert.equal(questProofCopy.ar.title,"إرسال إثبات المهمة");
});

test("photo validation exposes stable feedback keys without modifying format or size restrictions",()=>{
  assert.equal(questProofImageErrorKey({type:"image/png",size:QUEST_PROOF_IMAGE_LIMIT}),null);
  for (const [file,key] of [
    [{type:"text/plain",size:10},"type"],
    [{type:"image/png",size:0},"empty"],
    [{type:"image/webp",size:QUEST_PROOF_IMAGE_LIMIT+1},"size"],
  ]){
    assert.equal(questProofImageErrorKey(file),key);
    assert.equal(new Set(Object.values(questProofCopy).map(copy=>copy[key])).size,10);
  }
  assert.equal(questProofCategories.ernaehrung,"nutrition");
  assert.deepEqual(questProofDifficulties,[null,"easy","medium","hard"]);
});
