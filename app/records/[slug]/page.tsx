import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ExternalLink,
  GraduationCap,
  MapPin,
  Network,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClassificationBadge } from "@/components/ClassificationBadge";
import { EntityCard } from "@/components/EntityCard";
import { AvailabilityBadge } from "@/components/v2/AvailabilityBadge";
import { Useful } from "@/components/v2/PilotContext";
import { RecordActions } from "@/components/RecordActions";
import { StudentNextStep } from "@/components/v2/StudentNextStep";
import { FundingWorksheet } from "@/components/v2/FundingWorksheet";
import { allCalendarEntries, availability } from "@/lib/v2/domain";
import { comparisonId, pilotById } from "@/lib/v2/student-pilot";

import { typeLabels } from "@/lib/labels";
import type { SampleChat } from "@/lib/v15-data";
import type { StudentProfile } from "@/lib/record-logic";
const sampleStudents: StudentProfile[] = [];
import { buildGraphPayload, indexGraph, neighbours as graphNeighbours } from "@/lib/v2/graph";
import { getRuntimeDataset } from "@/lib/v151/runtime-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dataset = await getRuntimeDataset();
  const entity = dataset.records.find((record) => record.slug === slug);
  return entity
    ? { title: entity.title, description: entity.studentSummary }
    : {};
}

export default async function RecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const dataset = await getRuntimeDataset();
  const recordById = new Map(
    dataset.records.map((record) => [record.id, record]),
  );
  const evidenceById = new Map(
    dataset.sources.map((source) => [source.id, source]),
  );
  const entity = dataset.records.find((record) => record.slug === slug);
  if (!entity) notFound();
  const review = pilotById.get(entity.id);
  const studentDecision = Boolean(review || entity.id === comparisonId);
  const closed = availability(entity).value === "closed";
  const dates = studentDecision
    ? allCalendarEntries([entity], (dataset.calendarEvents ?? []).filter((entry) => entry.recordId === entity.id))
    : [];
  const universities = dataset.records
    .filter((record) => record.type === "university")
    .map((record) => ({ id: record.id, label: record.shortTitle ?? record.title }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const search = await searchParams;
  const home = typeof search?.home === "string" && universities.some((u)=>u.id===search.home) ? search.home : "";
  const graph = indexGraph(buildGraphPayload(dataset.records,dataset.relationships,dataset.sources,dataset.storage));
  const connections = graphNeighbours(graph,entity.id);
  const relationships = connections.map((c)=>({...c.edge,label:c.label}));
  const neighbours = connections.map((c)=>recordById.get(c.id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item && item.type !== "university"))
    .slice(0, 6);
  const sources = [...new Set([entity.sourceId, ...(entity.sourceIds ?? [])])]
    .map((id) => evidenceById.get(id))
    .filter(Boolean);
  const chat = undefined as SampleChat | undefined;
  const people: typeof sampleStudents = [];
  const universityGraph = entity.type === "university";
  const host = entity.hostUniversityId
    ? recordById.get(entity.hostUniversityId)
    : undefined;

  return (
    <main id="main-content" className="record-page">
      <header className="record-hero">
        <div className="record-hero__breadcrumbs">
          <Link href="/explore">Explore</Link>
          <span>/</span>
          <span>{typeLabels[entity.type]}</span>
        </div>
        <div className="record-hero__meta">
          <span>{entity.subtype ?? typeLabels[entity.type]}</span>
          <AvailabilityBadge record={entity} />
          <ClassificationBadge classification={entity.dataClassification} />
        </div>
        <h1>{entity.title}</h1>
        <p>{entity.studentSummary}</p>
        <RecordActions entity={entity} />
        <Useful id={entity.id} />
        {studentDecision && <a className="button button--primary" href="#opportunity-next-step">Check your next step</a>}
        {entity.officialUrl && !studentDecision && (
          <a
            className="button button--primary"
            href={entity.officialUrl}
            target="_blank"
            rel="noreferrer"
          >
            {entity.actionLabel ?? "Continue to official source"}
            <ExternalLink aria-hidden="true" />
          </a>
        )}
      </header>

      <div className="record-layout">
        <article className="record-content">
          {studentDecision && (
            <><StudentNextStep key={entity.id} record={{ id: entity.id, type: entity.type, officialUrl: entity.officialUrl }} universities={universities} closed={closed} />
            {entity.type === "bip" && <FundingWorksheet />}</>
          )}
          {dates.length > 0 && (
            <section aria-labelledby="important-dates-heading">
              <h2 id="important-dates-heading">Important dates</h2>
              <ul>
                {dates.map((entry) => (
                  <li key={entry.id}>
                    <strong>{entry.kind === "activity" ? (entity.type === "bip" ? "Physical component" : "Activity") : entry.kind.replaceAll("_", " ")}. </strong>
                    {entry.dateLabel ?? [entry.start, entry.end].filter(Boolean).join(" to ")}
                    {entry.conflict && " · disputed"}
                    {!entry.conflict && entry.precision !== "approximate" && (
                      <> · <a href={`/api/v2/calendar?id=${encodeURIComponent(entry.id)}`}>Export date</a></>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {entity.fullDescription && (
            <section>
              <span className="eyebrow">Overview</span>
              <h2>What this is</h2>
              <p>{entity.fullDescription}</p>
            </section>
          )}
          <section>
            <span className="eyebrow">At a glance</span>
            <h2>Key details</h2>
            <dl className="record-facts">
              {host && (
                <>
                  <dt>
                    <GraduationCap aria-hidden="true" />
                    Host
                  </dt>
                  <dd>
                    <Link href={`/records/${host.slug}`}>{host.title}</Link>
                  </dd>
                </>
              )}
              {entity.countries?.length && (
                <>
                  <dt>
                    <MapPin aria-hidden="true" />
                    Location
                  </dt>
                  <dd>
                    {entity.countries.join(", ")}
                    {entity.city ? ` · ${entity.city}` : ""}
                  </dd>
                </>
              )}
              {entity.dateLabel && (
                <>
                  <dt>
                    <CalendarDays aria-hidden="true" />
                    Dates
                  </dt>
                  <dd>{entity.dateLabel}</dd>
                </>
              )}
              {entity.applicationDeadline && (
                <>
                  <dt>
                    <CalendarDays aria-hidden="true" />
                    Application deadline
                  </dt>
                  <dd>{entity.applicationDeadline}</dd>
                </>
              )}
              {entity.conflictingFields?.includes("credits") ? (
                <><dt>Credit</dt><dd>Official sources disagree. Confirm the value with the programme coordinator.</dd></>
              ) : entity.ects ? (
                <>
                  <dt>
                    <BookOpen aria-hidden="true" />
                    Credit
                  </dt>
                  <dd>{entity.ects} ECTS</dd>
                </>
              ) : entity.ects === 0 && studentDecision ? (
                <><dt>Credit</dt><dd>0 ECTS. Check the course description for any badge or completion record.</dd></>
              ) : null}
              {studentDecision && (
                <>
                  <dt>Workload</dt><dd>{entity.workload ?? "Check expected time and attendance with the organiser."}</dd>
                  <dt>Cost and support</dt><dd>{entity.funding ?? "Check costs and support with the organiser or your home office."}</dd>
                  {entity.type === "bip" && <><dt>Recognition</dt><dd>Ask your home university about recognition and the learning agreement.</dd></>}
                </>
              )}
              {entity.academicLevel && (
                <>
                  <dt>Level</dt>
                  <dd>{entity.academicLevel}</dd>
                </>
              )}
              {entity.deliveryMode && (
                <>
                  <dt>Delivery</dt>
                  <dd>{entity.deliveryMode}</dd>
                </>
              )}
              {entity.language && (
                <>
                  <dt>Language</dt>
                  <dd>{entity.language}</dd>
                </>
              )}
              {entity.eligibility && (
                <>
                  <dt>Eligibility</dt>
                  <dd>{entity.eligibility}</dd>
                </>
              )}
              {entity.prerequisites?.length && (
                <>
                  <dt>Prerequisites</dt>
                  <dd>{entity.prerequisites.join("; ")}</dd>
                </>
              )}
              {entity.assessment && (
                <>
                  <dt>Assessment</dt>
                  <dd>{entity.assessment}</dd>
                </>
              )}
            </dl>
          </section>
          {entity.learningOutcomes?.length ? (
            <section>
              <span className="eyebrow">Learning</span>
              <h2>What you will learn</h2>
              <ul>
                {entity.learningOutcomes.map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>
            </section>
          ) : null}
          <section className="why-section">
            <span className="eyebrow">Student context</span>
            <h2>Why this matters</h2>
            <p>
              {entity.whyItMatters ??
                `This record makes ${entity.title} visible within the wider INGENIUM network, including its hosts, routes and related opportunities.`}
            </p>
          </section>
          <p><Link className="button button--secondary" href={`/explore?view=network&node=${entity.id}${home?`&home=${home}`:""}`}>Explore this record’s documented connections</Link></p>
          {relationships.length > 0 && (
            <section>
              <span className="eyebrow">Network evidence</span>
              <h2>
                <Network aria-hidden="true" />
                Connections
              </h2>
              <div className="connection-list">
                {relationships.slice(0, 12).map((relationship) => {
                  const otherId =
                    relationship.source === entity.id
                      ? relationship.target
                      : relationship.source;
                  const other = recordById.get(otherId);
                  return (
                    other && (
                      <Link
                        key={relationship.id}
                        href={`/records/${other.slug}`}
                      >
                        <span>{relationship.label}</span>
                        <strong>{other.title}</strong>
                        <small>{relationship.explanation}</small>
                        <small>{relationship.evidenceStatus} · {relationship.scope} · {relationship.checkedAt??"Calculated from catalogue topics"}</small>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    )
                  );
                })}
              </div>
            </section>
          )}
          {people.length > 0 && (
            <section>
              <span className="eyebrow">Illustrative people layer</span>
              <h2>
                <Users aria-hidden="true" />
                People here
              </h2>
              <p>
                These are fictional sample profiles, never real participant
                records.
              </p>
              <div className="people-row">
                {people.map((student) => (
                  <Link key={student.id} href={`/records/${student.id}`}>
                    <strong>{student.displayName}</strong>
                    <span>
                      {recordById.get(student.universityId)?.shortTitle} ·
                      Sample
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {chat && (
            <section className="sample-chat">
              <span className="eyebrow">Read-only prototype</span>
              <h2>{chat.title}</h2>
              <p className="sample-warning">
                Sample conversation · no messages are sent and no real people
                are shown.
              </p>
              {chat.messages.map((message) => {
                const student = sampleStudents.find(
                  (item) => item.id === message.studentId,
                );
                const shared = message.sharedRecordId
                  ? recordById.get(message.sharedRecordId)
                  : undefined;
                return (
                  <div className="chat-message" key={message.id}>
                    <strong>{student?.displayName ?? "Sample student"}</strong>
                    <p>{message.body}</p>
                    {shared && (
                      <Link href={`/records/${shared.slug}`}>
                        <BookOpen aria-hidden="true" />
                        <span>
                          <small>Shared record</small>
                          {shared.title}
                        </span>
                      </Link>
                    )}
                  </div>
                );
              })}
            </section>
          )}
          {entity.history?.length ? (
            <section>
              <span className="eyebrow">History</span>
              <h2>Record history</h2>
              <ol className="record-history">
                {entity.history.map((item) => (
                  <li key={`${item.label}-${item.date}`}>
                    <strong>{item.label}</strong>
                    {item.date && <time>{item.date}</time>}
                    {item.note && <p>{item.note}</p>}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </article>

        <aside className="record-evidence">
          <ShieldCheck aria-hidden="true" />
          <span className="eyebrow">Evidence and freshness</span>
          <h2>Check the source</h2>
          {review && <p>Responsible office or role: {review.owner}.</p>}
          <p>
            <strong>{entity.confidence} confidence</strong> · human verification{" "}
            {entity.lastVerified}
          </p>
          <p>
            Last successful source check:{" "}
            {entity.lastChecked ?? "not yet refreshed"}. Last attempt:{" "}
            {entity.lastCheckAttempt ?? "not recorded"}.
          </p>
          {entity.lastCheckError && (
            <p className="verification-note" role="status">
              {entity.lastCheckError}
            </p>
          )}
          {sources.map(
            (source) =>
              source && (
                <div className="evidence-item" key={source.id}>
                  <strong>{source.title}</strong>
                  <span>{source.publisher ?? source.kind}</span>
                  {source.verifiedAt && (
                    <small>Verified {source.verifiedAt}</small>
                  )}
                  {source.notes && <p>{source.notes}</p>}
                  {source.url && (
                    <a href={source.url} target="_blank" rel="noreferrer">
                      Open official evidence <ExternalLink aria-hidden="true" />
                    </a>
                  )}
                </div>
              ),
          )}
          <p className="privacy-note">
            Official systems remain authoritative. Status is calculated from
            explicit dates when available.
          </p>
        </aside>
      </div>

      {universityGraph && (
        <section
          className="record-subgraph"
          aria-labelledby="university-network-title"
        >
          <span className="eyebrow">University hub</span>
          <h2 id="university-network-title">Explore this campus subnetwork</h2>
          <Link
            className="button button--primary"
            href={`/explore?university=${entity.id}&view=network`}
          >
            Explore this campus in the shared network
          </Link>
        </section>
      )}
      {neighbours.length > 0 && (
        <section className="related-records">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Continue exploring</span>
              <h2>Related records</h2>
            </div>
          </div>
          <div className="card-grid card-grid--three">
            {neighbours.map((item) => (
              <EntityCard key={item.id} entity={item} compact />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
