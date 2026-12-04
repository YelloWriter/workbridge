import assert from 'node:assert/strict';
import { authSiteOrigin } from '../supabase/site-url.ts';
import { requestTestCheckout } from '../../components/payments/test-checkout.ts';

const deployed = {
  configuredUrl: 'http://localhost:3000/',
  deploymentUrl: 'workbridge-preview.vercel.app',
  productionUrl: 'workbridge.example.com',
  vercelEnv: 'production',
  requestOrigin: 'https://workbridge.example.com',
};
assert.equal(authSiteOrigin(deployed), 'https://workbridge.example.com');
assert.equal(authSiteOrigin({...deployed, vercelEnv:'preview'}), 'https://workbridge-preview.vercel.app');
assert.equal(authSiteOrigin({...deployed, configuredUrl:'https://custom.example.com/'}), 'https://custom.example.com');
assert.equal(authSiteOrigin({...deployed, configuredUrl:'https://user:password@example.com'}), 'https://workbridge.example.com');
assert.equal(authSiteOrigin({configuredUrl:'http://localhost:3005/',requestOrigin:'http://localhost:3005'}),'http://localhost:3005');
assert.throws(() => authSiteOrigin({...deployed, productionUrl:undefined, deploymentUrl:undefined, requestOrigin:'http://localhost:3000'}));

const request = {method:'CARD',amount:{currency:'KRW',value:500000},orderId:'qa-order',orderName:'QA only',successUrl:'https://workbridge.example.com/payments/success',failUrl:'https://workbridge.example.com/payments/fail'};
let calls = 0;
const loadSdk = async () => (key) => {
  calls++;
  assert.equal(key,'test_ck_fixture');
  return {payment: ({customerKey}) => {
    assert.equal(customerKey,'qa-customer');
    return {requestPayment:async (received) => assert.deepEqual(received,request)};
  }};
};
for (const clientKey of ['', 'live_ck_fixture', 'test_gck_fixture', 'test_sk_fixture']) {
  assert.match(await requestTestCheckout({clientKey,customerKey:'qa-customer',request,loadSdk}),/설정/);
}
assert.equal(calls,0,'wrong or live key must never initialize the SDK');
assert.equal(await requestTestCheckout({clientKey:' test_ck_fixture ',customerKey:'qa-customer',request,loadSdk}),null);
assert.equal(calls,1);
const rejected = await requestTestCheckout({clientKey:'test_ck_fixture',customerKey:'qa-customer',request,loadSdk:async()=>{throw new Error('sensitive sdk diagnostic');}});
assert.match(rejected,/열지 못했습니다/);
assert.ok(!rejected.includes('sensitive'),'raw SDK exception must not reach the page');
assert.match(await requestTestCheckout({clientKey:'test_ck_fixture',customerKey:'qa-customer',request,loadSdk:async()=>{throw {code:'USER_CANCEL'};}}),/취소/);
console.log('PASS: hosted auth origins, test-only checkout, cancellation and safe SDK errors');
