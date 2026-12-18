import type { Config, Context } from "@netlify/functions";
import { errorMessage, read } from "../../lib/typedb";

// GET /api/people/:name returns one person, or 404.
export default async (_req: Request, context: Context) => {
  try {
    // A parameterised read: the URL segment is bound to $name as a given row, never spliced into the query.
    const [person] = await read(
      `given $name: string;
       match $p isa person, has name == $name;
       fetch {
         "name": $p.name,
         "createdAt": $p.created-at,
         "topics": [
           match interest (fan: $p, subject: $t);
           fetch { "name": $t.name };
         ]
       };`,
      [{ name: decodeURIComponent(context.params.name) }],
    );
    if (!person) return Response.json({ error: "No such person." }, { status: 404 });
    return Response.json(person);
  } catch (e) {
    console.error(e);
    return Response.json({ error: errorMessage(e) }, { status: 500 });
  }
};

export const config: Config = { path: "/api/people/:name" };
