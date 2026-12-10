import test from "node:test";
import assert from "node:assert/strict";
import { makeCoachOwnerVerifier } from "../lib/bq-crm-coach-owner-verifier.mjs";
const cases=[
  [
    "actual owner success",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    2,
    true
  ],
  [
    "other user denied before role call",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000002",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    1,
    false
  ],
  [
    "role denied",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    false,
    2,
    false
  ],
  [
    "nonboolean result denied",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    "true",
    2,
    false
  ],
  [
    "anonymous denied",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": true,
      "role": "authenticated"
    },
    true,
    1,
    false
  ],
  [
    "metadata cannot replace owner",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000002",
      "is_anonymous": false,
      "role": "authenticated",
      "app_metadata": {
        "admin": true,
        "owner": true
      }
    },
    true,
    1,
    false
  ],
  [
    "malformed token never leaves server",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    0,
    false
  ],
  [
    "production disallowed",
    {
      "project": "bodyquest",
      "environment": "production",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    0,
    false
  ],
  [
    "real project ref denied",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "urehfodgscgveyiyftvr",
      "url": "https://urehfodgscgveyiyftvr.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    0,
    false
  ],
  [
    "wrong project disallowed",
    {
      "project": "notdienst360",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    0,
    false
  ],
  [
    "untrusted Auth host denied",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://other.invalid",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    0,
    false
  ],
  [
    "non-publishable key denied",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_secret_fixture_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated"
    },
    true,
    0,
    false
  ],
  [
    "banned denied",
    {
      "project": "bodyquest",
      "environment": "isolated-staging",
      "enabled": true,
      "stagingRef": "zzzzzzzzzzzzzzzzzzzz",
      "url": "https://zzzzzzzzzzzzzzzzzzzz.supabase.co",
      "ownerId": "11111111-0000-4000-8000-000000000001",
      "anonKey": "sb_publishable_synthetic_noncredential_test_only"
    },
    {
      "method": "POST",
      "headers": {}
    },
    {
      "id": "11111111-0000-4000-8000-000000000001",
      "is_anonymous": false,
      "role": "authenticated",
      "banned_until": "2027-01-01"
    },
    true,
    1,
    false
  ]
];
for(const [name,configuration,request,user,admin,callsExpected,want] of cases){
 test(name,async()=>{
  let calls=0;
  const verifier=makeCoachOwnerVerifier({configuration,fetchAuth:async (target,init)=>{
   assert.equal(init.redirect,"error");
   assert.equal(init.cache,"no-store");
   assert.equal(target,configuration.url+(calls===0?"/auth/v1/user":"/rest/v1/rpc/is_bodyquest_admin"));
   calls++;
   return {ok:true,json:async()=>calls===1?user:admin};
  }});
  const result=await verifier({...request, headers:new Headers({authorization:name==="malformed token never leaves server"?"Bearer invalid":"Bearer fixture.fixture.fixture"})});
  assert.equal(Boolean(result),want);
  assert.equal(calls,callsExpected);
 });
}
