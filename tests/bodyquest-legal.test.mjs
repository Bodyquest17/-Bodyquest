import test from "node:test";
import assert from "node:assert/strict";
import { bodyquestLegal, findLegalPage, visibleLegalLinks } from "../lib/bodyquestLegal.mjs";

const fixture = {approved:true,reviewedOn:"2026-12-05",sections:[{heading:"Nur Test",paragraphs:["Technische Testdaten."]}]};

test("no slot or public legal route is enabled by default",()=>{
  assert.deepEqual(visibleLegalLinks(),[]);
  for(const id of Object.keys(bodyquestLegal)) assert.equal(findLegalPage(id),null);
  for(const invalid of ["../privacy","constructor","__proto__",{},null,""]) assert.equal(findLegalPage(invalid),null);
});
test("footer and pages use the same validated content gate and fixed paths",()=>{
  const content={...bodyquestLegal,impressum:{...fixture,href:"https://example.invalid"},agb:{...fixture,approved:false},
    widerruf:{...fixture,reviewedOn:"2026-02-31"},datenschutz:{...fixture,sections:[{heading:"",paragraphs:[]}]}};
  assert.deepEqual(visibleLegalLinks(content),[{id:"impressum",label:"Impressum",href:"/rechtliches/impressum"}]);
  assert.equal(findLegalPage("impressum",content).href,"/rechtliches/impressum");
  assert.equal(findLegalPage("agb",content),null);
  assert.equal(findLegalPage("datenschutz",content),null);
  assert.equal(findLegalPage("widerruf",content),null);
});
test("newsletter information is not visible without approved data protection",()=>{
  const content={...bodyquestLegal,newsletter:fixture};
  assert.equal(findLegalPage("newsletter",content),null);
  content.datenschutz=fixture;
  assert.deepEqual(visibleLegalLinks(content).map(link=>link.id),["datenschutz","newsletter"]);
});
