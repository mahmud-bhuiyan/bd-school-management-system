import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteManagedUser, updateManagedUser } from "@/lib/user-mutations";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function PUT(request: Request, context: Context) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    isActive?: boolean;
  };

  const result = await updateManagedUser({
    session,
    id,
    patch: body,
    request,
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ message: "User updated" });
}

export async function DELETE(request: Request, context: Context) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await deleteManagedUser({ session, id, request });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ message: "User deleted" });
}
