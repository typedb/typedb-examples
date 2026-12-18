import type { Config } from "@netlify/functions";
import { errorMessage, getDriver, unwrap } from "../../lib/typedb";

// GET /api/health checks that the functions can reach TypeDB: useful as a first request after deploying.
export default async () => {
  try {
    const driver = getDriver();
    unwrap(await driver.health());
    const typedb = unwrap(await driver.version());
    return Response.json({ ok: true, typedb });
  } catch (e) {
    return Response.json({ ok: false, error: errorMessage(e) }, { status: 503 });
  }
};

export const config: Config = { path: "/api/health" };
