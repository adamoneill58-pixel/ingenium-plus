import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityBadge } from "@/components/v2/AvailabilityBadge";
import { getRuntimeDataset } from "@/lib/v151/runtime-data";
import { comparisonId, pilotListings } from "@/lib/v2/student-pilot";

export const metadata: Metadata = {
  title: "Pilot listing review",
  robots: { index: false, follow: false },
};

export default async function PilotReviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  const { records, sources } = await getRuntimeDataset();
  const byId = new Map(records.map((record) => [record.id, record]));
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const comparison = byId.get(comparisonId);

  return (
    <main id="main-content" className="campus-main inner-campus prose-campus">
      <Link href="/field-test">Back to testing tasks</Link>
      <h1>Pilot listing review</h1>
      <p>Use this list to check sources before the baseline and before an application closes.</p>
      <h2>Listings under review</h2>
      <ol className="pilot-review-list">
        {pilotListings.map((row) => {
          const record = byId.get(row.id);
          if (!record) return <li key={row.id}>Missing listing: {row.id}</li>;
          const source = sourceById.get(record.sourceId);
          return (
            <li key={row.id}>
              <Link href={`/records/${record.slug}`}>{record.title}</Link>{" "}
              <AvailabilityBadge record={record} />
              <p>{row.owner} · Source checked {record.lastChecked ?? record.lastVerified ?? "date pending"} · Next review <time dateTime={row.reviewBy}>{row.reviewBy}</time></p>
              <p>{row.nextCheck}</p>
              {(source?.url || record.officialUrl) && <a href={source?.url ?? record.officialUrl}>Open primary source</a>}
            </li>
          );
        })}
      </ol>
      {comparison && <p><Link href={`/records/${comparison.slug}`}>Closed comparison case · {comparison.title}</Link></p>}
    </main>
  );
}
