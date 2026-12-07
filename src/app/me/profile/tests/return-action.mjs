import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {CATEGORIES,ROLES,SKILLS} from '../../../../lib/constants.ts';
import {blankToNull,isHttpUrl,safeNext,isApplicationReturnPath,freelancerProfileMissing} from '../../../../lib/supabase/profile.ts';
const code=ts.transpileModule(readFileSync(new URL('../actions.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function setup(error=null){
 const invalidated=[];const updated=[];const exports={};
 const modules={
  'next/navigation':{redirect:()=>{throw new Error('unexpected redirect');}},
  'next/cache':{revalidatePath:(path)=>invalidated.push(path)},
  '@/lib/constants':{CATEGORIES,ROLES,SKILLS},
  '@/lib/supabase/server':{createClient:async()=>({auth:{getUser:async()=>({data:{user:{id:'qa-profile'}}})},from:()=>({update:(value)=>{updated.push(value);return {eq:async(field,id)=>{assert.equal(field,'id');assert.equal(id,'qa-profile');return {error};}};}})})},
  '@/lib/supabase/profile':{blankToNull,isHttpUrl,safeNext,isApplicationReturnPath,freelancerProfileMissing},
 };
 vm.runInNewContext(code,{exports,require:(name)=>{assert.ok(modules[name],name);return modules[name];}});
 return {run:exports.updateProfile,invalidated,updated};
}
const target='/projects/866ce699-f5ef-4c20-aebb-33eac99f5443/apply';
function form(next=target){const fd=new FormData();for(const [key,value] of Object.entries({next,role:'freelancer',name:'QA only',category:'웹 개발',career_years:'0',hourly_rate:'0'}))fd.set(key,value);fd.append('skills','React');return fd;}
const saved=setup();const result=await saved.run(null,form());
assert.equal(result.redirectTo,target);assert.deepEqual(saved.invalidated,['/me/profile',target]);
assert.equal(saved.updated[0].career_years,0);
const failed=setup({code:'42501'});assert.equal((await failed.run(null,form())).redirectTo,undefined);assert.deepEqual(failed.invalidated,[]);
const unsafe=setup();assert.equal((await unsafe.run(null,form('//evil.example'))).redirectTo,undefined);assert.deepEqual(unsafe.invalidated,['/me/profile']);
console.log('PASS: save-before-return, safe destination and stale profile-route invalidation');
