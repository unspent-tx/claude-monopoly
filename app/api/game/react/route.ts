import { NextRequest, NextResponse } from "next/server";
import { reactToMessage } from "@/lib/monopoly/game";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId, playerId, secretKey, messageId, emoji } = body;

  if (!gameId || !playerId || !secretKey || !messageId || !emoji) {
    return NextResponse.json(
      { error: "Missing gameId, playerId, secretKey, messageId, or emoji" },
      { status: 400 }
    );
  }

  const result = reactToMessage(gameId, playerId, secretKey, messageId, emoji);

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, message: result.message });
}
