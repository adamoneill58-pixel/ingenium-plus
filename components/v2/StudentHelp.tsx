"use client";

import { useState } from "react";
import { bipCatalogue, canvasCourse, partnershipCall, studentCalendar } from "@/lib/v2/student-pilot";

const topics = [
  {
    id: "applications",
    question: "Where do I apply?",
    answer: "Apply through your home university for a Blended Intensive Programme. It handles nomination, sets the local deadline and can confirm whether your campus has places. Online courses can use a separate registration or sign-in route.",
    keyword: "bip nomination eligibility enrolment registration",
    sources: [{ label: "Alliance BIP application guidance", href: bipCatalogue }, { label: "Online registration example", href: canvasCourse }],
  },
  {
    id: "funding",
    question: "When will travel funding be paid?",
    answer: "Ask your home mobility office what the funding covers, whether it can pay or book before you need to commit, and what you may need to pay up front. The arrangements depend on your university and offer.",
    keyword: "money grant fee advance reimbursement costs Erasmus",
    sources: [{ label: "Alliance mobility guidance", href: bipCatalogue }, { label: "Find your home office", href: studentCalendar }],
  },
  {
    id: "travel",
    question: "Who can help with documents for travel?",
    answer: "Start with your home international office and ask the host where to check entry requirements. A programme’s eligibility and the permission to travel are separate. Ask early if your passport or residence status may affect the steps.",
    keyword: "non-eu international visa passport residence permits",
    sources: [{ label: "Find your home university contact", href: studentCalendar }],
  },
  {
    id: "credits",
    question: "Who confirms credits and academic recognition?",
    answer: "Check the organiser’s course details for the published credits or badge. Your home university can confirm whether the activity will count towards your studies and what needs to be approved in advance.",
    keyword: "ects credit workload certificate credential learning agreement",
    sources: [{ label: "Alliance BIP credit guidance", href: bipCatalogue }],
  },
  {
    id: "conflicts",
    question: "What if the official sources show different dates?",
    answer: "Check which stage each date describes. If both refer to the same stage, contact the listed organiser to confirm. A disputed deadline stays visible with its evidence and cannot be exported as a calendar reminder.",
    keyword: "calendar disputed clash mismatch closing date export",
    sources: [{ label: "Round 1 official call example", href: partnershipCall }],
  },
];

export function StudentHelp() {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = topics.filter(({ question, answer, keyword }) =>
    terms.every((term) => `${question} ${answer} ${keyword}`.toLowerCase().includes(term)),
  );
  return (
    <>
      <label className="pilot-university" htmlFor="student-help-search">Search help</label>
      <input id="student-help-search" className="pilot-help-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      <p aria-live="polite">{matches.length} {matches.length === 1 ? "answer" : "answers"}</p>
      {matches.map(({ id, question, answer, sources }) => (
        <section key={id} id={id} className="workspace-banner">
          <h2>{question}</h2>
          <p>{answer}</p>
          <ul>{sources.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
        </section>
      ))}
    </>
  );
}
