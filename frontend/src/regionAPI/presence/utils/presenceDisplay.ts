import type { PresenceUser } from '../queries';

export type PresenceIdentity = {
  code?: string;
  displayName: string;
};

export function parsePresenceName(name: string): PresenceIdentity {
  const trimmed = name.trim();
  const bracketMatch = trimmed.match(/^\[([^\]]+)\]\s*(.+)$/);
  if (bracketMatch && bracketMatch[1] !== undefined && bracketMatch[2] !== undefined) {
    return {
      code: bracketMatch[1].trim(),
      displayName: bracketMatch[2].trim(),
    };
  }

  if (/^\d+$/.test(trimmed)) {
    return { code: trimmed, displayName: trimmed };
  }

  return { displayName: trimmed };
}

export function resolvePresenceIdentity(
  user: PresenceUser,
  options: {
    isMe: boolean;
    myCode?: string;
    myDisplayName?: string;
  },
): PresenceIdentity {
  const apiCode = user.employee_code?.trim();
  const apiName = user.display_name?.trim() || user.name.trim();

  if (apiCode && apiName && apiCode !== apiName) {
    return { code: apiCode, displayName: apiName };
  }

  if (options.isMe) {
    const displayName = options.myDisplayName?.trim() || apiName;
    const code = options.myCode?.trim();
    if (code && code !== displayName) {
      return { code, displayName };
    }
    return parsePresenceName(displayName);
  }

  return parsePresenceName(apiName);
}

export function formatPresenceLabel(identity: PresenceIdentity): string {
  const code = identity.code?.trim();
  const name = identity.displayName.trim();
  if (code && code !== name) return `${code} ${name}`;
  return name;
}

export function getPresenceDedupeKey(identity: PresenceIdentity): string {
  const code = identity.code?.trim().toLowerCase();
  const name = identity.displayName.trim().toLowerCase().replace(/\s+/g, ' ');

  if (code) return `code:${code}`;
  return `name:${name}`;
}

export function isSamePresencePerson(
  user: PresenceUser,
  context: { myId?: string; myCode?: string; myDisplayName?: string },
): boolean {
  if (context.myId && user.id === context.myId) return true;

  const userName = (user.display_name || user.name).trim().toLowerCase();
  if (context.myDisplayName && userName === context.myDisplayName.trim().toLowerCase()) {
    return true;
  }

  if (!context.myCode) return false;

  const identity = resolvePresenceIdentity(user, {
    isMe: false,
    myCode: context.myCode,
    myDisplayName: context.myDisplayName,
  });

  return identity.code?.toLowerCase() === context.myCode.trim().toLowerCase();
}

export function buildEmployeeCodeLookup(
  users: Array<{
    username?: string | null;
    first_name?: string | null;
    last_name?: string | null;
  }>,
): Map<string, string> {
  const lookup = new Map<string, string>();

  for (const user of users) {
    const code = user.username?.trim();
    if (!code) continue;

    const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
    if (fullName) {
      lookup.set(fullName.toLowerCase(), code);
    }

    lookup.set(code.toLowerCase(), code);
  }

  return lookup;
}

// ลำดับความน่าเชื่อถือ: 1) employee_code ที่ backend ส่งมาตรงๆ (client เวอร์ชันใหม่ส่งมาแล้ว)
// 2) รหัสที่ฝังในวงเล็บของ name เช่น "[69***] ******" (client เก่าที่ encode ไว้ในชื่อ)
// 3) หา match จาก lookup (rbacAPI.listUsers()) ด้วยชื่อ — ทางสุดท้ายเมื่อ client ไม่ส่ง code มาเลย
export function enrichPresenceUser(
  user: PresenceUser,
  lookup: Map<string, string>,
): PresenceUser {
  if (user.employee_code?.trim()) {
    return {
      ...user,
      display_name: user.display_name?.trim() || user.name.trim(),
    };
  }

  const rawName = (user.display_name || user.name).trim();
  const parsed = parsePresenceName(rawName);

  if (parsed.code && parsed.code !== parsed.displayName) {
    return {
      ...user,
      employee_code: parsed.code,
      display_name: parsed.displayName,
    };
  }

  const code = lookup.get(rawName.toLowerCase()) || lookup.get(parsed.displayName.toLowerCase());
  if (code) {
    return {
      ...user,
      employee_code: code,
      display_name: parsed.displayName,
    };
  }

  return user;
}

export function enrichPresenceUsers(
  users: PresenceUser[],
  lookup: Map<string, string>,
): PresenceUser[] {
  return users.map((user) => enrichPresenceUser(user, lookup));
}

export function dedupePresenceUsers(
  users: PresenceUser[],
  context?: { myId?: string; myCode?: string; myDisplayName?: string },
): PresenceUser[] {
  const map = new Map<string, { user: PresenceUser; identity: PresenceIdentity }>();

  for (const user of users) {
    const isMe = isSamePresencePerson(user, context ?? {});
    const identity = resolvePresenceIdentity(user, {
      isMe,
      myCode: context?.myCode,
      myDisplayName: context?.myDisplayName,
    });
    const key = getPresenceDedupeKey(identity);
    const updatedAt = user.updatedAt ?? user.updated_at ?? 0;
    const existing = map.get(key);

    const shouldReplace = !existing
      || updatedAt > (existing.user.updatedAt ?? existing.user.updated_at ?? 0)
      || (
        identity.displayName.length > existing.identity.displayName.length
        && identity.displayName !== identity.code
      );

    if (shouldReplace) {
      map.set(key, { user: { ...user, updatedAt }, identity });
    }
  }

  return [...map.values()]
    .map((entry) => entry.user)
    .sort((a, b) => (b.updatedAt ?? b.updated_at ?? 0) - (a.updatedAt ?? a.updated_at ?? 0));
}

export function getPresenceInitials(identity: PresenceIdentity): string {
  const name = identity.displayName.trim();
  const parts = name.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return parts
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  if (/^\d+$/.test(name)) {
    return name.slice(-2);
  }

  return name.slice(0, 2).toUpperCase();
}
