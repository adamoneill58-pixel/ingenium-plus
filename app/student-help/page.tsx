import { StudentHelp } from "@/components/v2/StudentHelp";

export const metadata = { title: "Student help" };

export default function StudentHelpPage() {
  return (
    <main id="main-content" className="campus-main inner-campus prose-campus">
      <h1>Student help</h1>
      <p>Find the official next step for applications, funding, travel and academic credit.</p>
      <StudentHelp />
    </main>
  );
}
