import type { Entity } from "../data";
import listings from "@/data/pilot/listings.json";

export const pilotListings = listings;
export const pilotById = new Map(listings.map((row) => [row.id, row]));
export const comparisonId = "opportunity-student-partnerships-2627-round1";
export const businessModelId = "initiative-bmc";
export const euBipId = "bip-rouen-eu-theory-2027";

export const studentCalendar = "https://ingenium-university.eu/students/ingenium-european-campus/";
export const bipCatalogue = studentCalendar + "short-term-mobility-opportunities/bips-2026-2027/";
export const partnershipCall = "https://ingenium-university.eu/ingenium-student-partnerships2/2026-2027-call/";
export const canvasCourse = "https://ingenium-university.eu/courses/business-model-canvas/";
export const canvasMtuForm = "https://forms.office.com/pages/responsepage.aspx?id=YeBehAAHKkGQ9RRl-5o58SIYn3DBaBNCkYfe8Xz_JNZUQlY5VVpJNVo1SzBFV0FGVjVLSUtTT1VXUC4u&route=shorturl";
export const canvasHkaForm = "https://forms.office.com/Pages/ResponsePage.aspx?id=7SYao4ji6EmKlM8jisImYlou6Q7x0zxPkIawcVRzVmhURUVOU1ZEUlpKTVZIODlNUFhTVU83QVFFWi4u";
export const canvasSignIn = "https://elearn.ingenium-university.eu/enrol/index.php?id=28";

const homeOffices: Record<string, string> = {
  "university-uniovi": "ingenium@uniovi.es",
  "university-tuiasi": "ingenium@groups.tuiasi.ro",
  "university-uda": "ingenium@unich.it",
  "university-xamk": "ingenium@xamk.fi",
  "university-hs": "ingenium@his.se",
  "university-hka": "ingenium@h-ka.de",
  "university-mtu": "ingenium@mtu.ie",
  "university-urn": "ingenium@univ-rouen.fr",
  "university-uoc": "ingenium@uoc.gr",
  "university-mus": "ingenium@mu-sofia.bg",
};

const rouenSendingPartners = ["university-uniovi", "university-uoc", "university-uda"];

export interface StudentRoute {
  explanation: string;
  href: string;
  label: string;
  contact?: string;
}

export function studentRoute(record: Pick<Entity, "id" | "type" | "officialUrl">, home: string): StudentRoute {
  const official = record.officialUrl ?? studentCalendar;
  const contact = homeOffices[home];
  if (record.id === businessModelId) {
    if (home === "university-hka") {
      return {
        label: "Open the HKA university sign-in route",
        href: canvasSignIn,
        explanation: "The HKA form linked in the announcement now directs learners to Single Sign-On on the Education Platform (checked 29 December 2026). Open the course, choose Log in and Continue with your University Account. Contact the course organiser if access fails; the older announcement still describes a form.",
      };
    }
    if (home === "university-mtu") {
      return {
        label: "Open the MTU account request form",
        href: canvasMtuForm,
        explanation: "MTU students and staff request access using the official form. Wait for confirmation that your course account is ready.",
      };
    }
    if (contact) {
      return {
        label: "Open the course sign-in",
        href: canvasSignIn,
        explanation: "Choose Log in, then Continue with your University Account.",
      };
    }
    return {
      label: "Check the official course instructions",
      href: canvasCourse,
      explanation: "Choose your university to see which route applies.",
    };
  }
  if (record.type === "bip") {
    const eligibility = record.id === euBipId && contact && !rouenSendingPartners.includes(home)
      ? " Your university is outside the sending partners listed for this BIP. Ask the local office whether places are available to you."
      : "";
    const isMtu = home === "university-mtu";
    return {
      label: isMtu ? "Open MTU’s BIP instructions" : "Open the programme’s home-university instructions",
      href: isMtu ? "https://www.mymtu.ie/news/2026/ingenium-bip/" : official,
      explanation: "Your home university handles applications and its local deadline. Check eligibility and nomination with your home office." + eligibility,
      contact,
    };
  }
  return {
    label: record.id === comparisonId ? "View the closed call" : "Open the official listing",
    href: official,
    explanation: record.id === comparisonId
      ? "Round 1 is closed. Consult the official call and its published organiser if you need to verify its history."
      : "Check the latest eligibility and joining instructions with the organiser.",
    contact,
  };
}

export const pilotTasks = [
  {
    label: "Find an online opportunity",
    href: "/explore?view=list&delivery=online&people=hide",
    scenario: "You study at MTU and want to learn about entrepreneurship online. Find an option that suits you and identify how to request access.",
  },
  {
    label: "Plan a BIP",
    href: "/explore?view=list&type=bip&people=hide",
    scenario: "You want to take the European Union BIP. Find when you would travel, which activities are online and where your home university handles applications.",
  },
  {
    label: "Check conflicting dates",
    href: "/explore?view=list&type=opportunity&people=hide",
    scenario: "Check whether Round 1 of Student Partnerships is open. Explain the two dates and whether you can export a deadline reminder.",
  },
];
