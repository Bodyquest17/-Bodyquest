import test from "node:test";
import assert from "node:assert/strict";
import { socialHandle, socialUrl } from "../lib/socialProfiles.mjs";

test("normalizes profiles without account tracking parameters", () => {
  assert.equal(socialHandle("instagram","https://www.instagram.com/Test.Athlet/?igsh=abc"),"Test.Athlet");
  assert.equal(socialHandle("tiktok","@Test_Athlet"),"Test_Athlet");
  assert.equal(socialHandle("linkedin","linkedin.com/in/bodyquest-test/"),"bodyquest-test");
  assert.equal(socialHandle("linkedin",""),"");
  assert.equal(socialUrl("linkedin","bodyquest-test"),"https://www.linkedin.com/in/bodyquest-test");
  assert.equal(socialUrl("tiktok","bodyquest.test"),"https://www.tiktok.com/@bodyquest.test");
});

test("rejects foreign domains, credentials, wrong platform paths and unsafe schemes", () => {
  for (const value of ["https://instagram.com.example.org/test", "https://instagram.com@other.example/test", "https://other.example@instagram.com/test", "https://instagram.com:8443/test", "http://instagram.com/test", "javascript:alert(1)", "https://instagram.com/reel/demo", "..", "https://instagram.com/a%2fb"]) {
    assert.equal(socialHandle("instagram",value),null,value);
    assert.equal(socialUrl("instagram",value),null,value);
  }
  assert.equal(socialHandle("linkedin","https://www.linkedin.com/company/bodyquest"),null);
  assert.equal(socialHandle("tiktok","https://www.tiktok.com/@demo/video/0000"),null);
});

import {socialEditorField} from "../lib/socialProfiles.mjs";
test("defaults only empty fields to visible and preserves privacy of existing links",()=>{
  assert.deepEqual(socialEditorField(),{input:"",share:true});
  assert.deepEqual(socialEditorField(null,false),{input:"",share:true});
  assert.deepEqual(socialEditorField("existing-private",false),{input:"existing-private",share:false});
  assert.deepEqual(socialEditorField("existing-private",null),{input:"existing-private",share:false});
  assert.deepEqual(socialEditorField("existing-shared",true),{input:"existing-shared",share:true});
});
