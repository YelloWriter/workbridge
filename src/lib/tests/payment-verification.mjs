import assert from "node:assert/strict";
import {matchesApproval,verifyTestPayment} from "../../components/payments/verify.ts";
const expected = {orderId:"wb_fixture", paymentKey:"fixture", amount:10000};
const ok = {...expected, totalAmount:10000, status:"DONE", currency:"KRW"};
for (const change of [{totalAmount:10},{currency:"USD"},{orderId:"other"},{paymentKey:"other"},{status:"CANCELED"}])
  assert.equal(matchesApproval({...ok,...change},expected),false);
const requests = [];
const original = globalThis.fetch;
try {
  let received = ok;
  globalThis.fetch = async (url, opts) => {
    requests.push(opts.method || "GET");
    return url.endsWith("/confirm") ? Response.json({code:"ALREADY_PROCESSED_PAYMENT"},{status:409}) : Response.json(received);
  };
  assert.equal(await verifyTestPayment(expected,"live_fixture",false),false);
  assert.equal(await verifyTestPayment(expected,"test_fixture",false),true);
  assert.deepEqual(requests,["POST","GET"]);
  received = {...ok,totalAmount:1};
  assert.equal(await verifyTestPayment(expected,"test_fixture",true),false);
  assert.deepEqual(requests,["POST","GET","GET"]);
} finally { globalThis.fetch = original; }
console.log("PASS: payment identity, currency, amount, status, duplicate lookup and read-only webhook");
