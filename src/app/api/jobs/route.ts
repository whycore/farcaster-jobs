import { NextRequest, NextResponse } from "next/server";
import { fetchWeb3Jobs, JobsQueryParams } from "@/lib/jobs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const params: JobsQueryParams = {
      limit: searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 50,
      remote: searchParams.get("remote") ? searchParams.get("remote") === "true" : undefined,
      country: searchParams.get("country") || undefined,
      tag: searchParams.get("tag") || undefined,
      show_description: searchParams.get("show_description") !== "false",
    };

    const jobs = await fetchWeb3Jobs(params);

    return NextResponse.json({ jobs, total: jobs.length });
  } catch (error) {
    console.error("Error in jobs API route:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}

