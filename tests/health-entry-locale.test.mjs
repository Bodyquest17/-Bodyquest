import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const path=new URL("../lib/health-entry-locale.ts",import.meta.url);
const {outputText,diagnostics}=ts.transpileModule(readFileSync(path,"utf8"),{
  reportDiagnostics:true,fileName:path.pathname,compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022},
});
assert.deepEqual(diagnostics,[]);
const {healthEntryCopy}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

test("Russian tracker headings, accessible fields and states have complete Russian strings",()=>{
  const ru=healthEntryCopy("ru"),de=healthEntryCopy("de");
  assert.deepEqual(Object.keys(ru),Object.keys(de));
  assert.equal(ru.lang,"ru");
  for(const key of Object.keys(ru).filter(key=>key!=="lang")){
    assert.match(ru[key],/[А-Яа-яЁё]/,key);
    assert.notEqual(ru[key],de[key],key);
  }
  assert.equal(ru.dailySteps,"Количество шагов за день");
  assert.equal(ru.sleepHours,"Часы сна");
  assert.equal(ru.saveNote,"Сохранить заметку");
  assert.equal(ru.stored,"Сохранено на этом устройстве.");
});

test("German behavior and explicit untranslated fallback remain stable",()=>{
  const de=healthEntryCopy("de");
  assert.deepEqual(healthEntryCopy("fr"),de);
  assert.equal(de.lang,"de");
  assert.equal(de.dailySteps,"Schrittzahl des Tages");
  assert.equal(de.sleepHours,"Stunden Schlaf");
  assert.equal(de.saveNote,"Notiz speichern");
  assert.equal(de.stored,"Auf diesem Gerät gespeichert.");
});
