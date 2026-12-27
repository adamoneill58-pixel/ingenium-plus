import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRuntimeDataset } from "@/lib/v151/runtime-data";
import { pilotListings, pilotTasks } from "@/lib/v2/student-pilot";

export const metadata: Metadata = {
  title: "INGENIUM+ testing preview",
  robots: { index: false, follow: false },
};

export default async function FieldTestPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  const { records } = await getRuntimeDataset();
  const reviewedCount = records.filter((record) => pilotListings.some((row) => row.id === record.id)).length;

  return (
    <main id="main-content" className="campus-main inner-campus prose-campus">
      <h1>INGENIUM+ testing preview</h1>
      <p>Allow three minutes per task. Tell the facilitator where you hesitate and show where you would go next.</p>
      <h2>Student tasks</h2>
      <ol className="pilot-task-list">
        {pilotTasks.map((task) => (
          <li key={task.label}>
            <p>{task.scenario}</p>
            <Link className="button button--secondary" href={task.href}>{task.label}</Link>
          </li>
        ))}
      </ol>
      <p><Link href="/field-test/review">Facilitator review · {reviewedCount} pilot listings</Link></p>
    </main>
  );
}
