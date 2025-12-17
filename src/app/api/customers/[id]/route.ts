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

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const customer = await prisma.customer.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json(customer);
  } catch (error) {
    console.error("Error fetching customer:", error);
    return NextResponse.json(
      { error: "Failed to fetch customer" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const existingCustomer = await prisma.customer.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingCustomer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    // Build update data
    const updateData: Record<string, unknown> = {};

    // If instagramUrl is being updated, auto-update the name
    if (body.instagramUrl !== undefined) {
      updateData.instagramUrl = body.instagramUrl;
      if (body.instagramUrl) {
        updateData.name = extractInstagramHandle(body.instagramUrl);
      }
    }

    // Handle other fields
    if (body.dmSent !== undefined) updateData.dmSent = body.dmSent;
    if (body.hasImessage !== undefined) updateData.hasImessage = body.hasImessage;
    if (body.offerSent !== undefined) updateData.offerSent = body.offerSent;
    if (body.firstDmDate !== undefined) {
      updateData.firstDmDate = body.firstDmDate ? new Date(body.firstDmDate) : null;
    }
    if (body.notes !== undefined) updateData.notes = body.notes;

    const customer = await prisma.customer.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(customer);
  } catch (error) {
    console.error("Error updating customer:", error);
    return NextResponse.json(
      { error: "Failed to update customer" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existingCustomer = await prisma.customer.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingCustomer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    await prisma.customer.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Customer deleted" });
  } catch (error) {
    console.error("Error deleting customer:", error);
    return NextResponse.json(
      { error: "Failed to delete customer" },
      { status: 500 }
    );
  }
}
