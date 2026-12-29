"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Entity } from "@/lib/data";
import { businessModelId, comparisonId, studentRoute } from "@/lib/v2/student-pilot";

type Opportunity = Pick<Entity, "id" | "type" | "officialUrl">;
type University = { id: string; label: string };

export function StudentNextStep({ record, universities, closed }: {
  record: Opportunity;
  universities: University[];
  closed: boolean;
}) {
  const [home, setHome] = useState("");
  useEffect(()=>{const id=new URLSearchParams(location.search).get("home");if(universities.some((u)=>u.id===id))queueMicrotask(()=>setHome(id!));},[universities]);
  const route = studentRoute(record, home);
  const usesHomeRoute = !closed && (record.type === "bip" || record.id === businessModelId);
  return (
    <section id="opportunity-next-step" aria-labelledby="student-next-step-heading">
      <h2 id="student-next-step-heading">{closed ? "Official record" : "Your next step"}</h2>
      {usesHomeRoute && (
        <label className="pilot-university">
          Home university
          <select value={home} onChange={(event) => setHome(event.target.value)}>
            <option value="">Choose your university</option>
            {universities.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      )}
      <div aria-live="polite">
        <p>{closed && record.id !== comparisonId ? "The application window is closed." : route.explanation}</p>
        <p><a className="button button--primary" href={route.href}>{closed && record.id !== comparisonId ? "View official record" : route.label}</a></p>
        {usesHomeRoute && route.contact && <a href={`mailto:${route.contact}`}>Contact your home INGENIUM office</a>}
      </div>
      {usesHomeRoute && (
        <details className="pilot-disclosure">
          <summary>What to check before you start</summary>
          {record.type === "bip" ? (
            <ol>
              <li>Check your study level, sending partner eligibility, local deadline and nomination process.</li>
              <li>Check attendance for both components and the workload with the organiser.</li>
              <li>Ask your home office about travel documents, payment timing and recognition before committing to travel.</li>
            </ol>
          ) : (
            <ol>
              <li>Check that you have access to your institution’s email or sign-in.</li>
              <li>Follow the registration instructions for your university. Wait for confirmation where the account needs to be set up.</li>
              <li>Check what you need to complete to earn the digital badge.</li>
            </ol>
          )}
        </details>
      )}
      <p><Link href="/student-help">Get help with applications, funding and credits</Link></p>
    </section>
  );
}
