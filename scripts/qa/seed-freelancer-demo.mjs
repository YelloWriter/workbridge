// Usage: node --env-file=.env.local scripts/qa/seed-freelancer-demo.mjs [--apply]
// Supply WORKBRIDGE_QA_CLIENT_EMAIL and WORKBRIDGE_QA_PASSWORD privately. No credentials are stored here.
import {createClient} from '@supabase/supabase-js';
import {demoRows} from './freelancer-demo-projects.mjs';

const apply=process.argv.includes('--apply');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if(new URL(url??'https://invalid.example').origin!=='https://tztgirorrcahhrrqrain.supabase.co')throw new Error('허용한 팀 QA 프로젝트가 아닙니다.');
if(!apply){console.log(JSON.stringify({mode:'dry-run',projects:demoRows('qa-client-preview').map(({title,category,budget})=>({title,category,budget}))},null,2));process.exit(0);}
if(!key||!process.env.WORKBRIDGE_QA_CLIENT_EMAIL||!process.env.WORKBRIDGE_QA_PASSWORD)throw new Error('비공개 QA 로그인 환경 변수가 필요합니다.');
const client=createClient(url,key,{auth:{persistSession:false}});
try {
  const login=await client.auth.signInWithPassword({email:process.env.WORKBRIDGE_QA_CLIENT_EMAIL,password:process.env.WORKBRIDGE_QA_PASSWORD});
  if(login.error||!login.data.user)throw new Error('QA 계정 로그인 실패');
  const userId=login.data.user.id;
  const profile=await client.from('profiles').select('role').eq('id',userId).single();
  if(profile.error||profile.data.role!=='client')throw new Error('의뢰인 QA 계정이 필요합니다.');
  const rows=demoRows(userId);
  for(const row of rows){
    const existing=await client.from('projects').select('id').eq('client_id',userId).eq('title',row.title).is('deleted_at',null).maybeSingle();
    if(existing.error)throw new Error('기존 시연 데이터 확인 실패');
    if(existing.data){console.log(JSON.stringify({action:'kept',id:existing.data.id,title:row.title}));continue;}
    const inserted=await client.from('projects').insert(row).select('id,title').single();
    if(inserted.error)throw new Error(`시연 프로젝트 추가 실패 (${inserted.error.code??'unknown'})`);
    console.log(JSON.stringify({action:'created',...inserted.data}));
  }
} finally { await client.auth.signOut({scope:'local'}); }
