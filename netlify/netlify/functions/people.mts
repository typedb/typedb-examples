import type { Config } from "@netlify/functions";
import { isApiError } from "@typedb/driver-http";
import { errorMessage, read, writeAll } from "../../lib/typedb";

// GET /api/people lists everyone with their interests, plus every topic for the form.
// POST /api/people adds a person: { "name": "Ada", "topics": ["Databases"] }.
export default async (req: Request) => {
  try {
    if (req.method === "POST") return await addPerson(req);
    const [people, topics] = await Promise.all([
      read(`
        match $p isa person, has name $n;
        sort $n;
        fetch {
          "name": $n,
          "topics": [
            match interest (fan: $p, subject: $t);
            fetch { "name": $t.name };
          ]
        };
      `),
      read(`match $t isa topic, has name $n; sort $n; fetch { "name": $n };`),
    ]);
    return Response.json({ people, topics });
  } catch (e) {
    // Pass TypeDB's error on as it is, e.g. when the database hasn't been set up yet.
    console.error(e);
    return Response.json({ error: errorMessage(e) }, { status: 500 });
  }
};

export const config: Config = { path: "/api/people", method: ["GET", "POST"] };

async function addPerson(req: Request): Promise<Response> {
  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const topics: string[] = Array.isArray(body.topics) ? body.topics.filter((t: unknown) => typeof t === "string") : [];

  if (!name) return Response.json({ error: "Name is required." }, { status: 400 });
  if (name.length > 100) return Response.json({ error: "Name must be at most 100 characters." }, { status: 400 });
  if (/[\p{Cc}]/u.test(name)) return Response.json({ error: "Name contains control characters." }, { status: 400 });

  // `datetime` has no time zone, so send UTC without the trailing "Z".
  const createdAt = new Date().toISOString().replace("Z", "");

  try {
    // One write transaction: create the person, then link each chosen (existing) topic.
    // Values are passed as given rows, not spliced into the query, so no escaping is needed.
    await writeAll([
      {
        tql: `given $name: string, $at: datetime;
              insert $p isa person, has name == $name, has created-at == $at;`,
        given: [{ name, at: createdAt }],
      },
      ...(topics.length > 0
        ? [{
            tql: `given $name: string, $topic: string;
                  match $p isa person, has name == $name;
                        $t isa topic, has name == $topic;
                  insert interest (fan: $p, subject: $t);`,
            given: topics.map((topic) => ({ name, topic })),
          }]
        : []),
    ]);
  } catch (e) {
    if (isApiError(e) && e.code === "CNT9") return Response.json({ error: `"${name}" already exists.` }, { status: 409 });
    throw e;
  }
  return Response.json({ ok: true }, { status: 201 });
}
