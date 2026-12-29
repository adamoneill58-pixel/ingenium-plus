import { readFile, writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { pathToFileURL } from "node:url";
import { validateDataset } from "./import-dataset.mjs";

const recordFields = new Set([
  "title", "studentSummary", "fullDescription", "availability", "availabilityStatus",
  "applicationDeadline", "applicationOpenDate", "deadlineTimezone", "eligibility",
  "language", "workload", "ects", "funding", "dateLabel", "startDate", "endDate",
  "activityDatePrecision", "conflictingFields", "officialUrl", "actionLabel",
]);
const calendarFields = new Set([
  "title", "kind", "start", "end", "precision", "timezone", "dateLabel", "sourceUrl", "conflict",
]);
const day = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const text = (value) => typeof value === "string" && Boolean(value.trim());
const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const id = (value) => typeof value === "string" && /^[a-z0-9][a-z0-9-]*$/.test(value);
const https = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};
const isTimeZone = (value) => {
  if (!text(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

function reviewPatch(record, row, fields) {
  if (!object(row.changes) || Object.keys(row.changes).length === 0)
    throw Error("changes must contain field edits");
  const next = { ...record };
  const collisions = [];
  for (const [field, edit] of Object.entries(row.changes)) {
    if (!fields.has(field) || !object(edit) || !Object.hasOwn(edit, "from") || !Object.hasOwn(edit, "to"))
      throw Error(`invalid patch for "${field}"`);
    const current = record[field] ?? null;
    if (isDeepStrictEqual(current, edit.to)) continue;
    if (!isDeepStrictEqual(current, edit.from)) {
      collisions.push({ field, expected: edit.from, current, proposed: edit.to });
    } else if (edit.to === null) {
      delete next[field];
    } else {
      next[field] = edit.to;
    }
  }
  return { next, collisions };
}

function checkRecordValues(record) {
  if (record.deadlineTimezone !== undefined && !isTimeZone(record.deadlineTimezone))
    throw Error("deadlineTimezone must be a recognised time zone");
  if (record.startDate && record.endDate && record.endDate < record.startDate)
    throw Error("activity end date is before its start");
  if (record.applicationOpenDate && record.applicationDeadline && record.applicationDeadline < record.applicationOpenDate)
    throw Error("application deadline is before opening");
  if (record.ects !== undefined && (!Number.isFinite(record.ects) || record.ects < 0))
    throw Error("ects must be a non-negative number");
  if (record.conflictingFields !== undefined && (!Array.isArray(record.conflictingFields) ||
      record.conflictingFields.some((field) => !["availability", "deadline", "activity", "online_component", "nomination", "application_window", "credits"].includes(field))))
    throw Error("invalid conflictingFields");
}

function withEvidence(record, row) {
  return {
    ...record,
    sourceIds: [...new Set([record.sourceId, ...(record.sourceIds ?? []), row.source.id])],
    lastChecked: [record.lastChecked, row.checkedAt].filter(Boolean).sort().at(-1),
  };
}

export function stagePilotImport(base, input) {
  validateDataset(base);
  if (!object(input) || input.version !== 1 || !["public-fixture", "institution-sample"].includes(input.origin) || !Array.isArray(input.rows))
    throw Error("Expected version 1 input with an origin and rows");
  let candidate = structuredClone(base);
  const seen = new Set();
  const report = [];
  for (const [index, row] of input.rows.entries()) {
    const line = index + 1;
    const entry = { row: line, externalId: row?.externalId, id: row?.id };
    try {
      if (!object(row) || !id(row.externalId) || !id(row.id) || !text(row.owner) || !text(row.reason) ||
          !day(row.checkedAt) || !object(row.source) || !id(row.source.id) || !https(row.source.url) || !text(row.source.title))
        throw Error("id, externalId, responsible office, reason, checkedAt and a public source are required");
      if (!["record", "calendar"].includes(row.kind)) throw Error("kind must be record or calendar");
      const key = `${row.kind}:${row.id}`;
      const external = `external:${row.externalId}`;
      if (seen.has(key) || seen.has(external)) throw Error("duplicate target or externalId");
      seen.add(key);
      seen.add(external);

      const evidence = { source: row.source.url, checkedAt: row.checkedAt, owner: row.owner, reason: row.reason };
      if (row.observation === "source-unavailable" || row.observation === "source-conflict") {
        report.push({ ...entry, ...evidence, outcome: "held", reason: row.reason, observation: row.observation });
        continue;
      }

      const collection = row.kind === "record" ? "records" : "calendarEvents";
      const items = candidate[collection] ?? [];
      const position = items.findIndex((item) => item.id === row.id);
      const current = items[position];
      const source = candidate.sources.find((item) => item.id === row.source.id);
      if (source && source.url !== row.source.url) throw Error("source ID already refers to another URL");
      if (Object.hasOwn(row, "create") && row.changes !== undefined) throw Error("choose create or changes");
      let value;
      if (Object.hasOwn(row, "create")) {
        if (!object(row.create) || row.create.id !== row.id) throw Error("create must use the row's stable ID");
        value = row.create;
        if (row.kind === "record" && (value.sourceId !== row.source.id || value.dataClassification !== "verified" ||
          !text(value.studentSummary) || !value.officialUrl || !Array.isArray(value.universityIds) || !Array.isArray(value.themes)))
          throw Error("new records need verified classification, evidence, summary, official URL, themes and university IDs");
        if (row.kind === "calendar" && value.sourceUrl !== row.source.url)
          throw Error("new calendar entry must use the reviewed source URL");
        if (row.kind === "record") value = withEvidence(value, row);
        if (current && !isDeepStrictEqual(current, value)) {
          report.push({ ...entry, ...evidence, outcome: "conflict", reason: "Stable ID already has a reviewed record", before: current, proposed: value });
          continue;
        }
      } else {
        if (!current) throw Error("edit target does not exist");
        const { next, collisions } = reviewPatch(current, row, row.kind === "record" ? recordFields : calendarFields);
        if (collisions.length > 0) {
          report.push({ ...entry, ...evidence, outcome: "conflict", collisions });
          continue;
        }
        value = next;
      }
      if (current && isDeepStrictEqual(current, value)) {
        report.push({ ...entry, ...evidence, outcome: "unchanged" });
        continue;
      }
      if (row.kind === "record") {
        value = withEvidence(value, row);
        checkRecordValues(value);
        if (value.universityIds.some((universityId) => !candidate.records.some((r) => r.id === universityId && r.type === "university")))
          throw Error("unknown university ID");
        if (value.hostUniversityId && !value.universityIds.includes(value.hostUniversityId))
          throw Error("host must appear among the university IDs");
      }
      if (value.end && value.end < value.start) throw Error("calendar end is before start");
      const sources = source ? candidate.sources : [...candidate.sources, {
        ...row.source, kind: "Official public source", verifiedAt: row.checkedAt,
      }];
      const updated = [...items];
      if (position === -1) updated.push(value);
      else updated[position] = value;
      const newEdges = row.kind === "record" && !current ? value.universityIds.map((target) => ({
        id: `rel-${value.id}-${target}`,
        source: value.id,
        target,
        type: target === value.hostUniversityId ? "hosted_by" : "associated_with",
        label: target === value.hostUniversityId ? "Hosted by" : "University association",
        explanation: "University association from the reviewed public source.",
        sourceIds: [row.source.id],
        dataClassification: "verified",
      })) : [];
      const next = { ...candidate, sources, [collection]: updated,
        relationships: [...candidate.relationships, ...newEdges],
      };
      validateDataset(next);
      candidate = next;
      report.push({ ...entry, ...evidence, outcome: current ? "edit" : "add", before: current ?? null, proposed: value });
    } catch (error) {
      report.push({ ...entry, outcome: "invalid", reason: error.message });
    }
  }
  return { origin: input.origin, report, candidate };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [inputPath, basePath = "data/catalogue/v2.json", outputPath] = process.argv.slice(2);
  if (!inputPath) throw Error("Usage: node scripts/stage-pilot-import.mjs INPUT [BASE] [NEW_CANDIDATE]");
  const load = async (path) => JSON.parse(await readFile(path, "utf8"));
  const [base, input] = await Promise.all([load(basePath), load(inputPath)]);
  const { candidate, report, origin } = stagePilotImport(base, input);
  console.log(JSON.stringify({ origin, report }, null, 2));
  if (report.some(({ outcome }) => outcome === "invalid")) process.exitCode = 1;
  else if (outputPath) await writeFile(outputPath, JSON.stringify(candidate, null, 2) + "\n", { flag: "wx" });
}
