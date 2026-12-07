import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { ROLES } from '../../../lib/constants.ts';
import { pathForRole, safeNext } from '../../../lib/supabase/profile.ts';

const source = readFileSync(new URL('../actions.ts', import.meta.url),'utf8');
const compiled = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
class Redirect extends Error { constructor(path){super(path);this.path=path;} }
function action({data={role:'freelancer'},error=null,user={id:'qa-user'},failure=false}={}) {
  const updates=[],invalidations=[];
  const query={update(value){updates.push(value);return this;},eq(field,id){assert.equal(field,'id');assert.equal(id,'qa-user');return this;},select(){return this;},abortSignal(){return this;},async maybeSingle(){if(failure)throw new Error('network');return {data,error};}};
  const supabase={auth:{getUser:async()=>({data:{user}})},from:(table)=>{assert.equal(table,'profiles');return query;}};
  const exports={};
  const modules={
    'next/navigation':{redirect:(path)=>{throw new Redirect(path);}},
    'next/cache':{revalidatePath:(...args)=>invalidations.push(args)},
    '@/lib/constants':{ROLES},
    '@/lib/supabase/server':{createClient:async()=>supabase},
    '@/lib/supabase/profile':{safeNext,pathForRole},
  };
  vm.runInNewContext(compiled,{exports,require:(name)=>{assert.ok(modules[name],name);return modules[name];},AbortSignal});
  return {run:exports.completeRole,updates,invalidations};
}
function form(role='freelancer',next='/') { const fd=new FormData();fd.set('role',role);fd.set('next',next);return fd; }
const missing=action({data:null});
assert.match((await missing.run(null,form())).message,/프로필/,'zero updated rows must not be treated as saved');
assert.deepEqual(missing.invalidations,[]);
for(const input of [{error:{code:'42501'}},{failure:true}]) {
  assert.match((await action(input).run(null,form())).message,/저장하지 못했습니다/);
}
const admin=action();assert.match((await admin.run(null,form('admin'))).message,/선택/);assert.equal(admin.updates.length,0);
const saved=action();await assert.rejects(saved.run(null,form()),e=>e instanceof Redirect&&e.path==='/projects');assert.deepEqual(saved.invalidations,[['/','layout']]);
await assert.rejects(action().run(null,form('freelancer','/projects/123/apply')),e=>e.path==='/projects/123/apply');
await assert.rejects(action().run(null,form('freelancer','//evil.example')),e=>e.path==='/projects');
await assert.rejects(action({user:null}).run(null,form()),e=>e.path.startsWith('/login?next='));
console.log('PASS: role persistence, zero-row/network failures, authorization and safe redirects');
