"use client";
import { useState } from "react";
import { fundingEstimate, moneyInput, type FundingInputs } from "@/lib/v2/funding";
const fields: [keyof FundingInputs,string][] = [
  ["travel","Estimated travel cost"],["accommodation","Estimated accommodation cost"],["subsistence","Estimated subsistence and other costs"],
  ["confirmedSupport","Total support confirmed by your office (including direct bookings and advances)"],
  ["directBooked","Costs your university has already paid or directly booked within that support"],
  ["availableCash","Support cash or advance currently available and unspent"],
  ["ownPaid","Costs already paid from your own funds (separate from the support above)"],
  ["dueBeforePayment","Total costs falling due by the first non-refundable booking deadline (including already covered costs)"],
];
export function FundingWorksheet() {
  const [values,setValues]=useState<Record<string,string>>({});const [currency,setCurrency]=useState("EUR");
  const result=fundingEstimate(Object.fromEntries(fields.map(([key])=>[key,moneyInput(values[key]??"")])) as unknown as FundingInputs);
  const money=(n:number)=>new Intl.NumberFormat("en-IE",{style:"currency",currency}).format(n/100);
  return <section className="funding-worksheet" aria-labelledby="funding-worksheet-title"><h2 id="funding-worksheet-title">Estimate the cost and payment gap</h2><p>Optional planning worksheet. Enter estimates and support you have confirmed yourself. Amounts stay in this page, are cleared on refresh and are never added to links or sent to an office. Leave an unknown amount blank; enter 0 only when you know there is no cost or support.</p>
    <label>Currency for every amount<select value={currency} onChange={(e)=>setCurrency(e.target.value)}>{["EUR","SEK","RON","BGN"].map((c)=><option key={c}>{c}</option>)}</select></label>
    <div className="graph-controls">{fields.map(([key,label])=><label key={key}>{label}<input type="text" inputMode="decimal" value={values[key]??""} onChange={(e)=>setValues((v)=>({...v,[key]:e.target.value}))}/></label>)}</div>
    <div role="status" aria-live="polite">{result.status==="incomplete"?<p>Complete each amount to calculate. Unknown support is not confirmed funding.</p>:result.status==="invalid"?<p>{result.reason}</p>:<dl><dt>Estimated total cost</dt><dd>{money(result.total)}</dd><dt>Potential personal shortfall after all confirmed support</dt><dd>{money(result.shortfall)}</dd><dt>Unpaid cash needed before support arrives</dt><dd>{money(result.upfrontGap)}</dd><dt>Confirmed support still to be paid</dt><dd>{money(result.supportPending)}</dd></dl>}</div>
    <p>An advance changes when confirmed support is paid. It does not increase your grant. Direct booking covers costs within that same support. Early payment or university booking can reduce an upfront gap; an uncovered shortfall needs separate support or a lower-cost plan.</p><p>Before booking, ask your home mobility or finance office what is covered, the first booking deadline, payment clearance, withdrawal and settlement conditions. This estimate does not approve funding or a payment.</p><button className="button button--secondary" onClick={()=>setValues({})}>Clear worksheet amounts</button>
  </section>;
}
