import { NextResponse } from "next/server";
import { getGitHubData } from "@/lib/github";

export const revalidate = 3600;

export async function GET() {
  const data = await getGitHubData();
  const response = NextResponse.json(data);
  response.headers.set("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  return response;
}
