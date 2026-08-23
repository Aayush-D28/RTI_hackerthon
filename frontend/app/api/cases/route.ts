import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { session_id, title, category, description } = body;

    if (!session_id || !title) {
      return NextResponse.json(
        { error: "session_id and title are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("cases")
      .insert({
        session_id,
        title,
        category: category || "General",
        description: description || "",
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("session_id");

    if (!sessionId) {
      return NextResponse.json(
        { error: "session_id is required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("cases")
      .select("*")
      .eq("session_id", sessionId)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
