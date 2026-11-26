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

function isLevelRoleList(
  value: unknown,
): value is Array<{ level: number; roleId: string }> {
  if (!Array.isArray(value) || value.length > 100) {
    return false;
  }

  const roleIds = new Set<string>();
  return value.every((entry) => {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("level" in entry) ||
      typeof entry.level !== "number" ||
      !Number.isInteger(entry.level) ||
      entry.level < 1 ||
      entry.level > 1000 ||
      !("roleId" in entry) ||
      typeof entry.roleId !== "string" ||
      entry.roleId.length === 0 ||
      roleIds.has(entry.roleId)
    ) {
      return false;
    }

    roleIds.add(entry.roleId);
    return true;
  });
}

function isSelfRolePanelList(
  value: unknown,
): value is Array<{ channelId: string; messageId: string; roleIds: string[] }> {
  if (!Array.isArray(value) || value.length > 100) {
    return false;
  }

  const messageIds = new Set<string>();
  return value.every((entry) => {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("channelId" in entry) ||
      typeof entry.channelId !== "string" ||
      entry.channelId.length === 0 ||
      !("messageId" in entry) ||
      typeof entry.messageId !== "string" ||
      entry.messageId.length === 0 ||
      messageIds.has(entry.messageId) ||
      !("roleIds" in entry) ||
      !Array.isArray(entry.roleIds) ||
      entry.roleIds.length < 1 ||
      entry.roleIds.length > 20 ||
      !isRoleIdList(entry.roleIds)
    ) {
      return false;
    }

    messageIds.add(entry.messageId);
    return true;
  });
}

type SpamProtection = {
  messagesPerMinute: number;
  muteRoleId: string | null;
  muteRoleName: string;
  mutedMemberIds: string[];
};

function isSpamProtection(value: unknown): value is SpamProtection | null {
  if (value === null) return true;
  if (typeof value !== "object" || value === null) return false;
  if (
    !("messagesPerMinute" in value) ||
    typeof value.messagesPerMinute !== "number" ||
    !Number.isInteger(value.messagesPerMinute) ||
    value.messagesPerMinute < 1 ||
    value.messagesPerMinute > 120 ||
    !("muteRoleId" in value) ||
    (value.muteRoleId !== null &&
      (typeof value.muteRoleId !== "string" || value.muteRoleId.length === 0)) ||
    !("muteRoleName" in value) ||
    typeof value.muteRoleName !== "string" ||
    value.muteRoleName.trim().length === 0 ||
    value.muteRoleName.length > 100 ||
    !("mutedMemberIds" in value) ||
    !Array.isArray(value.mutedMemberIds) ||
    value.mutedMemberIds.length > 10000 ||
    !isRoleIdList(value.mutedMemberIds)
  ) {
    return false;
  }
  return true;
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
      !Number.isInteger(body.xp) ||
      body.xp < 0
    ) {
      return null;
    }

    const level = "level" in body ? body.level : undefined;
    if (
      level !== undefined &&
      (typeof level !== "number" || !Number.isInteger(level) || level < 1)
    ) {
      return null;
    }
    if (typeof level === "number" && body.xp >= level * 100) {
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
    const managementRoleIds =
      "managementRoleIds" in body ? body.managementRoleIds : [];
    const levelRoles = "levelRoles" in body ? body.levelRoles : [];
    const selfRolePanels = "selfRolePanels" in body ? body.selfRolePanels : [];
    const welcomeChannelId =
      "welcomeChannelId" in body ? body.welcomeChannelId : null;
    const welcomeMessage = "welcomeMessage" in body ? body.welcomeMessage : null;
    const welcomeImageUrl =
      "welcomeImageUrl" in body ? body.welcomeImageUrl : null;
    const spamProtection =
      "spamProtection" in body ? body.spamProtection : null;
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
      !isRoleIdList(createAllowedRoleIds) ||
      !isRoleIdList(managementRoleIds) ||
      managementRoleIds.length > 25 ||
      !isLevelRoleList(levelRoles) ||
      !isSelfRolePanelList(selfRolePanels) ||
      (welcomeChannelId !== null &&
        (typeof welcomeChannelId !== "string" || welcomeChannelId.length === 0)) ||
      (welcomeMessage !== null &&
        (typeof welcomeMessage !== "string" || welcomeMessage.length > 1800)) ||
      ((welcomeChannelId === null) !== (welcomeMessage === null)) ||
      (welcomeImageUrl !== null &&
        (typeof welcomeImageUrl !== "string" ||
          welcomeImageUrl.length > 1000 ||
          welcomeChannelId === null)) ||
      !isSpamProtection(spamProtection)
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
    if (typeof welcomeImageUrl === "string") {
      try {
        if (new URL(welcomeImageUrl).protocol !== "https:") {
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
      managementRoleIds,
      levelRoles,
      selfRolePanels,
      welcomeChannelId,
      welcomeMessage,
      welcomeImageUrl,
      spamProtection,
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
