import type { Guild, Level } from "@/generated/api";

export type { Guild, Level };

const DEFAULT_MAX_COLOR_ROLES = 100;
const MAX_COLOR_ROLES = 250;

function isRoleIdList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((roleId) => typeof roleId === "string" && roleId.length > 0) &&
    new Set(value).size === value.length
  );
}

export function isAuthorized(request: Request): boolean {
  const expectedKey = process.env.API_KEY;
  return Boolean(expectedKey && request.headers.get("X-API-Key") === expectedKey);
}

export async function readLevel(request: Request): Promise<Level | null> {
  try {
    const body: unknown = await request.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("guildId" in body) ||
      !("userId" in body) ||
      !("xp" in body) ||
      typeof body.guildId !== "string" ||
      typeof body.userId !== "string" ||
      typeof body.xp !== "number" ||
      !Number.isInteger(body.xp)
    ) {
      return null;
    }

    const level = "level" in body ? body.level : undefined;
    if (level !== undefined && (typeof level !== "number" || !Number.isInteger(level))) {
      return null;
    }

    return {
      guildId: body.guildId,
      userId: body.userId,
      xp: body.xp,
      ...(typeof level === "number" ? { level } : {}),
    };
  } catch {
    return null;
  }
}

export async function readGuild(request: Request): Promise<Guild | null> {
  try {
    const body: unknown = await request.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("guildId" in body) ||
      typeof body.guildId !== "string" ||
      !("name" in body) ||
      typeof body.name !== "string" ||
      body.name.trim().length === 0
    ) {
      return null;
    }

    const colorsEnabled =
      "colorsEnabled" in body ? body.colorsEnabled : undefined;
    const iconUrl = "iconUrl" in body ? body.iconUrl : null;
    const maxColorRoles =
      "maxColorRoles" in body ? body.maxColorRoles : DEFAULT_MAX_COLOR_ROLES;
    const createAllowedRoleIds =
      "createAllowedRoleIds" in body ? body.createAllowedRoleIds : [];
    if (
      colorsEnabled !== undefined &&
      typeof colorsEnabled !== "boolean"
    ) {
      return null;
    }
    if (
      typeof maxColorRoles !== "number" ||
      !Number.isInteger(maxColorRoles) ||
      maxColorRoles < 1 ||
      maxColorRoles > MAX_COLOR_ROLES ||
      !isRoleIdList(createAllowedRoleIds)
    ) {
      return null;
    }
    if (iconUrl !== null && typeof iconUrl !== "string") {
      return null;
    }
    if (typeof iconUrl === "string") {
      try {
        if (new URL(iconUrl).protocol !== "https:") {
          return null;
        }
      } catch {
        return null;
      }
    }

    return {
      guildId: body.guildId,
      name: body.name.trim(),
      iconUrl,
      colorsEnabled: colorsEnabled === true,
      maxColorRoles,
      createAllowedRoleIds,
    };
  } catch {
    return null;
  }
}

export function unauthorizedResponse(): Response {
  return Response.json({ error: "Fehlender oder ungültiger API-Key" }, { status: 401 });
}

export function internalErrorResponse(): Response {
  return Response.json({ error: "Interner Serverfehler" }, { status: 500 });
}
