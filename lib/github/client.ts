// Minimal GitHub GraphQL client. Only for the server and scripts: it reads GITHUB_TOKEN.

const ENDPOINT = "https://api.github.com/graphql";
const TIMEOUT_MS = 20_000;

interface GraphQLResponse<T> {
  data?: T | null;
  errors?: { message: string }[];
  message?: string;
}

async function request<T>(query: string, token: string): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store", // results are cached as a whole, after validation, in ./index.ts
  });
  const body = (await res.json().catch(() => ({}))) as GraphQLResponse<T>;
  // GitHub also reports errors and rate limits with status 200.
  if (!res.ok || body.errors?.length || !body.data) {
    const reason = body.errors?.map((e) => e.message).join("; ") ?? body.message ?? "no data";
    throw new Error(`GitHub API error (HTTP ${res.status}): ${reason}`);
  }
  return body.data;
}

/** Runs a query, retrying once. Throws if GitHub returns any error. */
export async function graphql<T>(query: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");
  try {
    return await request<T>(query, token);
  } catch {
    return request<T>(query, token);
  }
}
