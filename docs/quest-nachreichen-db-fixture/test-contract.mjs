import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { test } from 'node:test';

const contract = await readFile(new URL('./contract.sql', import.meta.url), 'utf8');
const scopes = ['a', 'b', 'reviewer', 'anon'];
const seed = `
INSERT INTO bq_fixture.assignments
SELECT id, athlete::name,
  (statement_timestamp() AT TIME ZONE zone)::date + delta, zone, state
FROM (VALUES
  (1,'bq_fixture_a','Europe/Berlin',-1,'eligible'),
  (2,'bq_fixture_b','Europe/Berlin',-1,'eligible'),
  (3,'bq_fixture_a','Europe/Berlin',0,'eligible'),
  (4,'bq_fixture_a','Europe/Berlin',1,'eligible'),
  (5,'bq_fixture_a','Europe/Berlin',-3,'already_accepted'),
  (6,'bq_fixture_a','America/Los_Angeles',-1,'eligible'),
  (7,'bq_fixture_a','America/Los_Angeles',0,'eligible'),
  (8,'bq_fixture_a','UTC',-4,'closed'),
  (9,'bq_fixture_reviewer','UTC',-2,'eligible'),
  (10,'bq_fixture_a','UTC',-2,'eligible'),
  (11,'bq_fixture_a','UTC',-2,'eligible'),
  (12,'bq_fixture_a','UTC',-2,'eligible')
) AS seed(id, athlete, zone, delta, state);
INSERT INTO bq_fixture.receipts VALUES
  (11,1,'bq_fixture_a',true),(12,1,'bq_fixture_a',false),
  (13,1,'bq_fixture_b',true),(14,1,'bq_fixture_a',true),
  (22,2,'bq_fixture_b',true),(33,3,'bq_fixture_a',true),
  (44,4,'bq_fixture_a',true),(55,5,'bq_fixture_a',true),
  (66,6,'bq_fixture_a',true),(77,7,'bq_fixture_a',true),
  (88,8,'bq_fixture_a',true),(99,9,'bq_fixture_reviewer',true),
  (101,10,'bq_fixture_a',true),(111,11,'bq_fixture_a',true),(121,12,'bq_fixture_a',true);
INSERT INTO bq_fixture.review_scope VALUES
  ('bq_fixture_reviewer',1),('bq_fixture_reviewer',2),('bq_fixture_reviewer',9),
  ('bq_fixture_reviewer',10),('bq_fixture_reviewer',11),('bq_fixture_reviewer',12);
`;

test('BQ3-088: isolierter PostgreSQL-Vertrag für Quest-Nachreichung', async t => {
  const db = new PGlite('memory://');
  try {
    await db.exec(contract);
    await db.exec(seed);
    const dateFor = new Map((await db.query('SELECT id,quest_day::text AS day FROM bq_fixture.assignments')).rows
      .map(row => [row.id, row.day]));
    async function as(subject, action) {
      assert(scopes.includes(subject));
      await db.exec('SET ROLE bq_fixture_' + subject);
      try { return await action(); } finally { await db.exec('RESET ROLE'); }
    }
    const prohibited = error => error?.code === '42501';
    const submit = (role, id, receipt, day = dateFor.get(id)) => as(role, async () =>
      (await db.query('SELECT bq_fixture.submit($1,$2,$3) AS ok', [id,day ?? null,receipt])).rows[0].ok);
    const review = (role, id, state, reason = null) => as(role, async () =>
      (await db.query('SELECT bq_fixture.decide($1,$2,$3) AS ok', [id,state,reason])).rows[0].ok);
    const list = role => as(role, async () => (await db.query(`SELECT assignment_id,
      quest_day::text AS day, quest_zone, submitted_at, decided_at, state, reason FROM bq_fixture.submissions
      ORDER BY assignment_id`)).rows);
    const ids = async role => (await list(role)).map(v => v.assignment_id);

    await t.test('anonymous access is denied', async () => {
      await assert.rejects(list('anon'), prohibited);
      await assert.rejects(submit('anon',1,11), prohibited);
    });
    await t.test('requires an eligible assignment, correct owner and exact past local day', async () => {
      for (const [q, r, day] of [[2,22], [3,33], [4,44], [5,55], [7,77], [8,88], [111,11], [1,11,dateFor.get(3)]]) {
        assert.equal(await submit('a',q,r,day),false);
      }
    });
    await t.test('requires validated media receipt for this owner and assignment; no proof media fields are exposed', async () => {
      for (const receipt of [12,13,22,123,null]) assert.equal(await submit('a',1,receipt),false);
      await as('a', async () => {
        await assert.rejects(db.query('SELECT receipt_id FROM bq_fixture.submissions'), prohibited);
        await assert.rejects(db.query('SELECT * FROM bq_fixture.receipts'), prohibited);
        await assert.rejects(db.query('SELECT * FROM bq_fixture.review_scope'), prohibited);
      });
    });
    await t.test('writes one private receipt for a historical quest and no duplicate row on repeats', async () => {
      assert.equal(await submit('a',1,11),true);
      assert.equal(await submit('a',1,11),false);
      assert.equal(await submit('a',1,14),false);
      const [row] = await list('a');
      assert.equal(row.day,dateFor.get(1));
      assert.equal(row.quest_zone,'Europe/Berlin');
      assert.equal(row.state,'pending');
      assert.equal(row.decided_at,null);
      assert(row.submitted_at instanceof Date);
      assert.deepEqual(await ids('a'),[1]);
    });
    await t.test('separates athletes A and B, and restricts reviewer to granted assignments', async () => {
      assert.deepEqual(await ids('b'),[]);
      assert.equal(await submit('b',2,22),true);
      assert.equal(await submit('a',6,66),true);
      assert.deepEqual(await ids('a'),[1,6]);
      assert.deepEqual(await ids('b'),[2]);
      assert.deepEqual(await ids('reviewer'),[1,2]);
      assert.equal(await review('reviewer',6,'accepted'),false);
      assert.equal(await review('reviewer',999,'accepted'),false);
    });
    await t.test('does not allow direct updates/deletes or member-run review operations', async () => {
      await assert.rejects(review('a',1,'accepted'), prohibited);
      await assert.rejects(review('b',2,'accepted'), prohibited);
      await as('a', async () => {
        await assert.rejects(db.query("UPDATE bq_fixture.submissions SET state = 'accepted'"), prohibited);
        await assert.rejects(db.query('DELETE FROM bq_fixture.submissions'), prohibited);
        await assert.rejects(db.query('INSERT INTO bq_fixture.submissions DEFAULT VALUES'), prohibited);
      });
    });
    await t.test('accepts a scoped pending submission once; later decisions or resubmissions leave the original intact', async () => {
      assert.equal(await review('reviewer',1,'accepted','day_not_verifiable'),false);
      assert.equal(await review('reviewer',1,'accepted'),true);
      assert.equal(await review('reviewer',1,'rejected','day_not_verifiable'),false);
      assert.equal(await submit('a',1,14),false);
      const [row] = await list('a');
      assert.equal(row.state,'accepted');
      assert.equal(row.reason,null);
      assert(row.decided_at >= row.submitted_at);
    });
    await t.test('requires a standard reason for rejection and exposes it to the correct owner only', async () => {
      assert.equal(await review('reviewer',2,'rejected'),false);
      assert.equal(await review('reviewer',2,'rejected','arbitrary free text'),false);
      assert.equal(await review('reviewer',2,null),false);
      assert.equal(await review('reviewer',2,'pending'),false);
      assert.equal(await review('reviewer',2,'rejected','completion_not_verifiable'),true);
      assert.equal((await list('b'))[0].reason,'completion_not_verifiable');
      assert.equal((await list('a')).some(r => r.assignment_id === 2),false);
    });
    await t.test('review scope never permits own proof approval', async () => {
      assert.equal(await submit('reviewer',9,99),true);
      assert.equal(await review('reviewer',9,'accepted'),false);
      assert.equal((await list('reviewer')).find(r => r.assignment_id === 9).state,'pending');
    });
    await t.test('never approves withdrawn receipts or an assignment completed elsewhere', async () => {
      assert.equal(await submit('a',10,101),true);
      assert.equal(await submit('a',11,111),true);
      await db.exec("UPDATE bq_fixture.receipts SET validated=false WHERE id=101; UPDATE bq_fixture.assignments SET state='already_accepted' WHERE id=11");
      assert.equal(await review('reviewer',10,'accepted'),false);
      assert.equal(await review('reviewer',11,'accepted'),false);
      assert.deepEqual((await list('a')).filter(r=>[10,11].includes(r.assignment_id)).map(r=>r.state),['pending','pending']);
      assert.equal(await review('reviewer',10,'rejected','completion_not_verifiable'),true);
      assert.equal(await review('reviewer',11,'rejected','completion_not_verifiable'),true);
    });
    await t.test('revoked review scope immediately hides the record and prevents decisions', async () => {
      assert.equal(await submit('a',12,121),true);
      await db.exec("DELETE FROM bq_fixture.review_scope WHERE reviewer='bq_fixture_reviewer' AND assignment_id=12");
      assert.equal((await ids('reviewer')).includes(12),false);
      assert.equal(await review('reviewer',12,'accepted'),false);
      assert.equal(await review('reviewer',12,'rejected','day_not_verifiable'),false);
      assert.equal((await list('a')).find(r=>r.assignment_id===12).state,'pending');
    });
    await t.test('handles Berlin and Los Angeles boundaries by server conversion, including month and DST transitions', async () => {
      const cases = [
        ['2026-02-28','America/Los_Angeles','2026-03-01 07:59:59Z',false],
        ['2026-02-28','America/Los_Angeles','2026-03-01 08:00:00Z',true],
        ['2026-03-28','Europe/Berlin','2026-03-28 23:00:00Z',true],
        ['2026-03-29','Europe/Berlin','2026-03-29 01:00:00Z',false],
        ['2026-10-24','Europe/Berlin','2026-10-24 22:00:00Z',true],
        ['2026-10-25','Europe/Berlin','2026-10-25 01:00:00Z',false]
      ];
      for (const [day, zone, now, past] of cases) {
        const { rows } = await db.query('SELECT bq_fixture.is_past($1,$2,$3) AS past', [day,zone,now]);
        assert.equal(rows[0].past, past, [day,zone,now].join(' / '));
      }
    });
  } finally { await db.close(); }
});
