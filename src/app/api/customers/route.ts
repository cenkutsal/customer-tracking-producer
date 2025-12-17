import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Extract Instagram handle from various URL formats
 * Handles: instagram.com/username, @username, or just username
 */
function extractInstagramHandle(url: string): string {
  const cleaned = url.trim().replace(/\/$/, ''); // Remove trailing slash
  const match = cleaned.match(/(?:(?:https?:\/\/)?(?:www\.)?instagram\.com\/)?@?([a-zA-Z0-9._]+)/);
  return match ? match[1] : cleaned;
}

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const customers = await prisma.customer.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(customers);
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { instagramUrl, dmSent, hasImessage, offerSent, firstDmDate, notes } = body;

    // Instagram URL is now required
    if (!instagramUrl) {
      return NextResponse.json(
        { error: "Instagram URL is required" },
        { status: 400 }
      );
    }

    // Check for duplicate Instagram URL
    const existing = await prisma.customer.findFirst({
      where: {
        userId: session.user.id,
        instagramUrl: instagramUrl,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A lead with this Instagram URL already exists" },
        { status: 400 }
      );
    }

    // Auto-extract name from Instagram handle
    const name = extractInstagramHandle(instagramUrl);

    // Auto-set firstDmDate to today if dmSent is true and no date provided
    let computedFirstDmDate: Date | null = firstDmDate ? new Date(firstDmDate) : null;
    if (dmSent && !computedFirstDmDate) {
      computedFirstDmDate = new Date();
    }

    const customer = await prisma.customer.create({
      data: {
        name,
        instagramUrl,
        dmSent: dmSent || false,
        hasImessage: hasImessage || false,
        offerSent: offerSent || false,
        firstDmDate: computedFirstDmDate,
        notes,
        userId: session.user.id,
      },
    });

    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { error: "Failed to create customer" },
      { status: 500 }
    );
  }
}
