// Ephemeral PostgreSQL only. No shared project mutations, real contract or payment.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {installTeamSchema} from './fixture.mjs';
const {PGlite}=await import(process.env.WORKBRIDGE_PGLITE_MODULE ? pathToFileURL(resolve(process.env.WORKBRIDGE_PGLITE_MODULE)).href : '@electric-sql/pglite');
const db=new PGlite();
const client='11000000-0000-0000-0000-000000000001';
const freelancer='11000000-0000-0000-0000-000000000002';
const outsider='11000000-0000-0000-0000-000000000003';
const project='22000000-0000-0000-0000-000000000001';
const scalar=async(sql,args=[])=>Object.values((await db.query(sql,args)).rows[0])[0];
async function as(id,run){
 await db.exec('set role authenticated');
 await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.role','authenticated',false)",[id]);
 try{return await run()}finally{await db.exec('reset role')}
}
try {
 await installTeamSchema(db);
 for(const file of ['0102_account_support.sql','0202_project_search.sql','0203_project_status_guard.sql','0204_project_types.sql','0304_application_requests.sql','0305_close_due_projects.sql','0306_application_request_access.sql','0400_ai_estimates.sql','0401_contracts.sql','0403_contract_agreement.sql','0404_meetings_stamps.sql','0500_payments.sql','0501_reviews.sql','0502_payment_sync.sql','0503_refund_tax_parts.sql','0600_deal_flow.sql']){
  await db.exec(await readFile(resolve('supabase/migrations',file),'utf8'));
 }
 for(const [id,role] of [[client,'client'],[freelancer,'freelancer'],[outsider,'freelancer']]){
  await db.query('insert into auth.users(id,email)values($1,$2)',[id,id+'@qa.example']);
  await db.query("update profiles set role=$2,name='QA',category='웹 개발',skills=array['React'],career_years=0,hourly_rate=0 where id=$1",[id,role]);
 }
 await as(client,()=>db.query("insert into projects(id,client_id,title,description,category,skills,budget,status,recruit_start_at,recruit_end_at)values($1,$2,'QA','local only','웹 개발',array['React'],500000,'recruiting',now()-interval '1 day',now()+interval '7 days')",[project,client]));
 const app=await as(freelancer,()=>scalar("select submit_application($1,'React 개발 제안',500000,7)",[project]));
 assert.equal(await as(freelancer,()=>scalar('select status from applications where id=$1',[app])),'pending');
 await assert.rejects(()=>as(freelancer,()=>scalar("select submit_application($1,'중복',500000,7)",[project])),/ALREADY_APPLIED/);
 assert.equal(await as(outsider,()=>scalar('select count(*)::integer from applications where id=$1',[app])),0);
 await as(client,()=>scalar('select accept_application($1,500000)',[app]));
 assert.ok(await as(freelancer,()=>scalar("select count(*)::integer from notifications where type='application_accepted'")));
 const contract=await as(freelancer,()=>scalar('select agree_contract_amount($1)',[app]));
 await as(freelancer,()=>scalar('select sign_contract($1)',[contract]));
 await assert.rejects(()=>as(freelancer,()=>scalar('select request_delivery($1)',[contract])),/ESCROW_REQUIRED|PROJECT_NOT_IN_PROGRESS/);
 await as(client,()=>scalar('select sign_contract($1)',[contract]));
 assert.equal(await scalar('select status from contracts where id=$1',[contract]),'signed');
 const payment=await as(client,()=>scalar('select start_payment($1)',[contract]));
 const order=await scalar('select order_id from payments where id=$1',[payment]);
 // Simulated gateway success in the disposable local DB, no Toss/network call.
 await as(client,()=>scalar("select mark_payment_paid($1,'local-test-gateway',500000)",[order]));
 await as(freelancer,()=>scalar('select request_delivery($1)',[contract]));
 assert.equal(await scalar('select status from projects where id=$1',[project]),'delivered');
 await assert.rejects(()=>as(freelancer,()=>scalar('select approve_delivery($1)',[contract])),/CLIENT_REQUIRED/);
 await as(client,()=>scalar('select approve_delivery($1)',[contract]));
 const result=(await db.query('select status,fee_amount::integer,payout_amount::integer from payments where id=$1',[payment])).rows[0];
 assert.deepEqual(result,{status:'paid_out',fee_amount:50000,payout_amount:450000});
 await as(freelancer,()=>scalar("select create_review($1,5,'시연 전용 리뷰',array['소통'])",[contract]));
 assert.equal(await scalar('select reviewee_id from reviews where reviewer_id=$1',[freelancer]),client);
 await assert.rejects(()=>as(freelancer,()=>scalar("select create_review($1,5,'중복 리뷰',array['소통'])",[contract])),/REVIEW_ALREADY_EXISTS|unique/);
 const declinedProject='22000000-0000-0000-0000-000000000002';
 await as(client,()=>db.query("insert into projects(id,client_id,title,description,category,skills,budget,status,recruit_start_at,recruit_end_at)values($1,$2,'QA decline','local only','웹 개발',array['React'],500000,'recruiting',now()-interval '1 day',now()+interval '7 days')",[declinedProject,client]));
 const declined=await as(freelancer,()=>scalar("select submit_application($1,'거부 분기 제안',500000,7)",[declinedProject]));
 await as(client,()=>scalar('select accept_application($1,500000)',[declined]));
 await as(freelancer,()=>scalar('select decline_contract_amount($1)',[declined]));
 const rejected=(await db.query('select status,reject_reason from applications where id=$1',[declined])).rows[0];
 assert.deepEqual(rejected,{status:'rejected',reject_reason:'negotiation_failed'});
 assert.equal(await scalar('select status from projects where id=$1',[declinedProject]),'recruiting');
 console.log('PASS: local SQL freelancer application → acceptance notification → agreement/signatures → mock escrow → delivery → settlement → client review; duplicate and outsider guards');
}finally{await db.close()}
