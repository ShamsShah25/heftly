import { ADS } from "@/lib/site";
export const dynamic = "force-static";
export function GET() {
  const pub = ADS.client.replace(/^ca-/, "");
  if (!pub) return new Response("Not found\n", { status: 404, headers: { "Content-Type": "text/plain" } });
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, { headers: { "Content-Type": "text/plain" } });
}
