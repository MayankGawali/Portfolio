import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/auth";
import { revalidatePortfolio } from "@/lib/portfolio-data";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashIp } from "@/lib/security";
import { slugify } from "@/lib/utils";
import { skillCategorySchema, skillSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const categories = await prisma.skillCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      skills: {
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      },
    },
  });

  return jsonOk(categories);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const kind = body.entity === "category" ? "category" : "skill";

    if (kind === "category") {
      const parsed = skillCategorySchema.parse(body);
      const slug = slugify(parsed.slug || parsed.name);
      const created = await prisma.skillCategory.create({
        data: {
          name: parsed.name,
          slug,
          description: parsed.description || null,
          sortOrder: parsed.sortOrder,
          isPublished: parsed.isPublished,
        },
      });
      await recordAuditLog({
        userId: auth.admin.userId,
        action: "CREATE_SKILL_CATEGORY",
        entity: "SkillCategory",
        entityId: created.id,
        ipAddress: hashIp(getClientIp(request)),
      });
      revalidatePortfolio();
      return jsonOk(created, 201);
    }

    const parsed = skillSchema.parse(body);
    const created = await prisma.skill.create({
      data: {
        categoryId: parsed.categoryId,
        name: parsed.name,
        iconKey: parsed.iconKey,
        summary: parsed.summary || null,
        proficiency: parsed.proficiency ?? null,
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });
    await recordAuditLog({
      userId: auth.admin.userId,
      action: "CREATE_SKILL",
      entity: "Skill",
      entityId: created.id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return jsonError("Missing record id.", 400);

    if (body.entity === "category") {
      const parsed = skillCategorySchema.partial().parse(body);
      const updated = await prisma.skillCategory.update({
        where: { id },
        data: {
          ...(parsed.name !== undefined ? { name: parsed.name } : {}),
          ...(parsed.description !== undefined
            ? { description: parsed.description || null }
            : {}),
          ...(parsed.sortOrder !== undefined
            ? { sortOrder: parsed.sortOrder }
            : {}),
          ...(parsed.isPublished !== undefined
            ? { isPublished: parsed.isPublished }
            : {}),
        },
      });
      revalidatePortfolio();
      return jsonOk(updated);
    }

    const parsed = skillSchema.partial().parse(body);
    const updated = await prisma.skill.update({
      where: { id },
      data: {
        ...(parsed.categoryId !== undefined
          ? { categoryId: parsed.categoryId }
          : {}),
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(parsed.iconKey !== undefined ? { iconKey: parsed.iconKey } : {}),
        ...(parsed.summary !== undefined
          ? { summary: parsed.summary || null }
          : {}),
        ...(parsed.proficiency !== undefined
          ? { proficiency: parsed.proficiency }
          : {}),
        ...(parsed.sortOrder !== undefined
          ? { sortOrder: parsed.sortOrder }
          : {}),
        ...(parsed.isPublished !== undefined
          ? { isPublished: parsed.isPublished }
          : {}),
      },
    });
    revalidatePortfolio();
    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") || "";
    const entity = searchParams.get("entity") || "skill";
    if (!id) return jsonError("Missing id parameter.", 400);

    if (entity === "category") {
      await prisma.skillCategory.delete({ where: { id } });
    } else {
      await prisma.skill.delete({ where: { id } });
    }

    await recordAuditLog({
      userId: auth.admin.userId,
      action:
        entity === "category" ? "DELETE_SKILL_CATEGORY" : "DELETE_SKILL",
      entity: entity === "category" ? "SkillCategory" : "Skill",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
