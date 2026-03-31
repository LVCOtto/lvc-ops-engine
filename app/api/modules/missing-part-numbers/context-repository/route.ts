import { NextResponse } from "next/server";
import {
  getContextModules,
  addContextModule,
  deleteContextModule,
  toggleContextModule,
} from "@/core/context-store";

export async function GET() {
  try {
    const modules = getContextModules();
    return NextResponse.json({
      ok: true,
      modules,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Failed to load modules",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, module, id } = body;

    if (action === "add") {
      if (!module.title || !module.type) {
        return NextResponse.json(
          { ok: false, message: "Title and type are required" },
          { status: 400 }
        );
      }

      const newModule = addContextModule(
        module.title,
        module.type,
        module.content,
        module.fileUrl,
        module.description,
        module.diagrams
      );

      return NextResponse.json({
        ok: true,
        message: "Context module added",
        module: newModule,
      });
    }

    if (action === "delete") {
      if (!id) {
        return NextResponse.json(
          { ok: false, message: "Module ID is required" },
          { status: 400 }
        );
      }

      const deleted = deleteContextModule(id);
      if (!deleted) {
        return NextResponse.json(
          { ok: false, message: "Module not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        message: "Context module deleted",
      });
    }

    if (action === "toggle") {
      if (!id) {
        return NextResponse.json(
          { ok: false, message: "Module ID is required" },
          { status: 400 }
        );
      }

      const toggled = toggleContextModule(id);
      if (!toggled) {
        return NextResponse.json(
          { ok: false, message: "Module not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        message: "Context module toggled",
        module: toggled,
      });
    }

    return NextResponse.json(
      { ok: false, message: "Unknown action" },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Request failed",
      },
      { status: 500 }
    );
  }
}
