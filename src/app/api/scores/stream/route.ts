import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tournamentId = url.searchParams.get("tournamentId");

  if (!tournamentId) {
    return new Response("tournamentId is required", { status: 400 });
  }

  const encoder = new TextEncoder();
  let intervalId: ReturnType<typeof setInterval>;

  const stream = new ReadableStream({
    start(controller) {
      // Send initial data immediately
      sendScores(controller, encoder, tournamentId);

      // Send heartbeat every 20s to keep connection alive on Vercel
      intervalId = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        } catch {
          clearInterval(intervalId);
        }
      }, 20000);
    },
    cancel() {
      clearInterval(intervalId);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

async function sendScores(
  controller: ReadableStreamDefaultController,
  encoder: TextEncoder,
  tournamentId: string
) {
  try {
    const golfers = await prisma.golfer.findMany({
      where: { tournamentId },
      include: { tournamentScore: true },
      orderBy: { tournamentScore: { toPar: "asc" } },
    });

    const data = golfers.map((g) => ({
      id: g.id,
      name: `${g.firstName} ${g.lastName}`,
      tier: g.tier,
      toPar: g.tournamentScore?.toPar ?? null,
      totalStrokes: g.tournamentScore?.totalStrokes ?? null,
      position: g.tournamentScore?.position ?? null,
      currentRound: g.tournamentScore?.currentRound ?? null,
      thru: g.tournamentScore?.thru ?? null,
      status: g.tournamentScore?.status ?? "ACTIVE",
    }));

    controller.enqueue(
      encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
    );
  } catch (error) {
    console.error("SSE send error:", error);
  }
}
