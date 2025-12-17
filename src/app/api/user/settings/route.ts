import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// #region agent log helper
const debugLog = (location: string, message: string, data: object, hypothesisId: string) => {
  fetch('http://127.0.0.1:7242/ingest/e8c31ab9-0b23-48d4-a4a6-306e7a6237cf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location,message,data,timestamp:Date.now(),sessionId:'debug-session',hypothesisId})}).catch(()=>{});
};
// #endregion

export async function GET() {
  // #region agent log
  debugLog('settings/route.ts:GET:entry', 'GET request started', {}, 'A');
  // #endregion
  try {
    const session = await auth();
    // #region agent log
    debugLog('settings/route.ts:GET:auth', 'Auth result', { hasSession: !!session, userId: session?.user?.id ?? 'undefined' }, 'B');
    // #endregion
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // #region agent log
    debugLog('settings/route.ts:GET:beforeUserQuery', 'About to query user', { userId: session.user.id }, 'A');
    // #endregion
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { dailyDmGoal: true },
    });
    // #region agent log
    debugLog('settings/route.ts:GET:afterUserQuery', 'User query result', { user: user ?? 'null', hasDailyDmGoal: user ? 'dailyDmGoal' in user : false }, 'A,D');
    // #endregion

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get today's DM count
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    // #region agent log
    debugLog('settings/route.ts:GET:dateRange', 'Date range for query', { today: today.toISOString(), tomorrow: tomorrow.toISOString() }, 'C');
    // #endregion

    const todayDmCount = await prisma.customer.count({
      where: {
        userId: session.user.id,
        dmSent: true,
        firstDmDate: {
          gte: today,
          lt: tomorrow,
        },
      },
    });
    // #region agent log
    debugLog('settings/route.ts:GET:afterDmCount', 'DM count query result', { todayDmCount }, 'C');
    // #endregion

    // Also count customers added today (as leads)
    const todayLeadsCount = await prisma.customer.count({
      where: {
        userId: session.user.id,
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    // #region agent log
    debugLog('settings/route.ts:GET:success', 'Returning success response', { dailyDmGoal: user.dailyDmGoal, todayDmCount, todayLeadsCount }, 'A');
    // #endregion
    return NextResponse.json({
      dailyDmGoal: user.dailyDmGoal,
      todayDmCount,
      todayLeadsCount,
    });
  } catch (error) {
    // #region agent log
    debugLog('settings/route.ts:GET:error', 'Caught error', { errorMessage: error instanceof Error ? error.message : String(error), errorStack: error instanceof Error ? error.stack : 'no stack' }, 'A,B,C,D,E');
    // #endregion
    console.error("Error fetching user settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { dailyDmGoal } = body;

    if (typeof dailyDmGoal !== "number" || dailyDmGoal < 1) {
      return NextResponse.json(
        { error: "Daily goal must be a positive number" },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { dailyDmGoal },
      select: { dailyDmGoal: true },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error updating user settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}

