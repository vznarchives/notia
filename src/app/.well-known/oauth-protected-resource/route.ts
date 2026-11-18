import { baseUrl, resource } from "@/server/connect/oauth";
export async function GET() { return Response.json({ resource: resource(), authorization_servers: [baseUrl()], scopes_supported: ["learning"], bearer_methods_supported: ["header"] }); }
