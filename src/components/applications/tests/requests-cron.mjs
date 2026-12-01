// Isolated PostgreSQL regression for #65/#72/#73 and the 0305 definer bug.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { installTeamSchema } from './fixture.mjs';
const { PGlite } = await import(process.env.WORKBRIDGE_PGLITE_MODULE
  ? pathToFileURL(resolve(process.env.WORKBRIDGE_PGLITE_MODULE)).href : '@electric-sql/pglite');
const db = new PGlite();
let checks = 0;
const check = (a, b) => { assert.deepEqual(a, b); checks++; };
const denied = async (run, reason) => { await assert.rejects(run, reason); checks++; };
const scalar = async (sql, args = []) => Object.values((await db.query(sql, args)).rows[0])[0];
const owner = '10000000-0000-0000-0000-000000000001';
const applicant = '10000000-0000-0000-0000-000000000002';
const other = '10000000-0000-0000-0000-000000000003';
const stranger = '10000000-0000-0000-0000-000000000004';
const project = n => `20000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
async function as(role, id, run) {
  await db.exec(`set role ${role}`);
  await db.query("select set_config('request.jwt.claim.role',$1,false),set_config('request.jwt.claim.sub',$2,false)", [role, id ?? '']);
  try { return await run(); } finally { await db.exec('reset role'); }
}
const request = (p = project(1)) => scalar("select request_application($1,$2,'지원 요청입니다')", [p, applicant]);
const close = p => scalar('select close_project_applications($1)', [p]);
const submit = (p, id) => as('authenticated', id, () => scalar("select submit_application($1,'지원 내용',1000,2)", [p]));
try {
  await installTeamSchema(db);
  for (const file of ['0202_project_search.sql', '0203_project_status_guard.sql', '0304_application_requests.sql', '0305_close_due_projects.sql', '0306_application_request_access.sql']) {
    await db.exec(await readFile(resolve('supabase/migrations', file), 'utf8'));
  }
  for (const [id, role] of [[owner, 'client'], [applicant, 'freelancer'], [other, 'freelancer'], [stranger, 'client']]) {
    await db.query('insert into auth.users(id,email) values($1,$2)', [id, `${id}@test.example`]);
    await db.query("update profiles set name='검증 회원',role=$2 where id=$1", [id, role]);
  }
  for (let n = 1; n <= 6; n++) {
    await db.query("insert into projects(id,client_id,title,description,category,budget,status,recruit_start_at,recruit_end_at) values($1,$2,'요청·마감 검증','테스트 전용','웹 개발',1000,'recruiting',now()-interval '1 day',now()+interval '1 day')", [project(n), owner]);
  }
  await as('anon', null, () => denied(() => request(), /permission denied/));
  await as('authenticated', applicant, () => denied(() => request(), /OWNER_REQUIRED/));
  await as('authenticated', stranger, () => denied(() => request(), /OWNER_REQUIRED/));
  const id = await as('authenticated', owner, () => request());
  check(await as('authenticated', owner, () => request()), id);
  check(await scalar("select count(*)::int from notifications where event_key=$1", [`request:${id}`]), 1);
  check(await as('authenticated', applicant, () => scalar('select count(*)::int from application_requests')), 1);
  check(await as('authenticated', other, () => scalar('select count(*)::int from application_requests')), 0);
  await as('authenticated', applicant, () => denied(() => db.query("insert into application_requests(project_id,client_id,freelancer_id,message) values($1,$2,$3,'위조')", [project(2), owner, applicant]), /permission denied/));
  await db.query('update profiles set deleted_at=now() where id=$1', [owner]);
  await as('authenticated', owner, () => denied(() => request(project(2)), /OWNER_REQUIRED/));
  await db.query('update profiles set deleted_at=null where id=$1', [owner]);
  await db.query("update projects set recruit_end_at=now()-interval '1 minute' where id=$1", [project(1)]);
  check(await as('authenticated', applicant, () => scalar('select count(*)::int from application_requests')), 0);
  await as('authenticated', owner, () => denied(() => request(), /RECRUITMENT_CLOSED/));
  // Regression: owner can manually close before the deadline; strangers cannot
  // close even after it. SECURITY DEFINER current_user is never caller identity.
  await as('authenticated', stranger, () => denied(() => close(project(1)), /OWNER_REQUIRED/));
  check(await as('authenticated', owner, () => close(project(2))), 0);
  check(await scalar('select status from projects where id=$1', [project(2)]), 'closed');
  await as('service_role', null, () => denied(() => close(project(3)), /NOT_DUE/));
  await as('authenticated', owner, () => denied(() => scalar('select close_due_projects()'), /permission denied/));
  await as('authenticated', owner, () => denied(() => scalar('select applications_private.close_project($1)', [project(3)]), /permission denied/));
  await as('service_role', null, () => denied(() => scalar('select applications_private.close_project($1)', [project(3)]), /permission denied/));
  // Set up expiry before applicants (0202 locks deadline edits afterwards).
  const a = await submit(project(4), applicant);
  const b = await submit(project(4), other);
  await as('authenticated', owner, () => scalar('select accept_application($1,1200)', [a]));
  check(await scalar('select reject_reason from applications where id=$1', [b]), 'auto');
  await db.query("update projects set recruit_end_at=now()-interval '1 minute' where id=$1", [project(5)]);
  check(await as('service_role', null, () => scalar('select close_due_projects()')), 2);
  check(await as('service_role', null, () => scalar('select close_due_projects()')), 0);
  check(await scalar('select status from projects where id=$1', [project(3)]), 'recruiting');
  check(await scalar('select status from projects where id=$1', [project(4)]), 'contract_pending');
  // A DB-owned scheduler has no user JWT, but can run the protected batch.
  await db.query("update projects set recruit_end_at=now()-interval '1 minute' where id=$1", [project(6)]);
  await db.query("select set_config('request.jwt.claim.role','',false),set_config('request.jwt.claim.sub','',false)");
  check(await scalar('select close_due_projects()'), 1);
  console.log(`PASS: ${checks} request/cron assertions, real 0203 and 0300–0306 migrations.`);
} finally { await db.close(); }
