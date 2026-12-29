import { getRuntimeDataset } from "@/lib/v151/runtime-data";
import { buildGraphPayload } from "@/lib/v2/graph";
import { createHash } from "node:crypto";
export async function GET() {
  const d = await getRuntimeDataset();
  const version = `${d.storage}:${createHash("sha256").update(JSON.stringify([d.records,d.relationships,d.sources])).digest("hex").slice(0,16)}`;
  return Response.json(
    buildGraphPayload(d.records, d.relationships, d.sources, version),
    {
      headers: {
        "cache-control":
          d.storage === "database" || d.storage === "release-snapshot" ? "public,max-age=30" : "no-store",
      },
    },
  );
}
