import { AuthUser } from "../../../shared/auth/AuthContext";

export function getUserDisplayName(user: AuthUser | null): string {
  if (!user) return "Гость";
  const first = user.given_name?.trim() || "";
  const last = user.family_name?.trim() || "";
  const full = `${first} ${last}`.trim();
  if (full) return full;
  if (user.name?.trim()) return user.name.trim();
  if (user.email) return user.email.split("@")[0] ?? user.email;
  return "Пользователь";
}

/** Две буквы: фамилия + имя */
export function getUserInitials(user: AuthUser | null): string {
  if (!user) return "?";
  const first = user.given_name?.trim();
  const last = user.family_name?.trim();
  if (first && last) {
    return `${last[0]}${first[0]}`.toUpperCase();
  }
  if (first) return first.slice(0, 2).toUpperCase();
  if (user.name?.trim()) {
    const parts = user.name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (user.email) return user.email.slice(0, 2).toUpperCase();
  return "BB";
}

/** Фамилия И. О. */
export function getUserFioWithInitials(user: AuthUser | null): string {
  if (!user) return "";
  const last = user.family_name?.trim() || "";
  const first = user.given_name?.trim() || "";
  const nameParts = user.name?.trim().split(/\s+/).filter(Boolean) ?? [];

  let middle = "";
  if (nameParts.length >= 3) {
    middle = nameParts[2];
  }

  if (last && first) {
    const firstPart = `${first[0]}.`;
    const middlePart = middle ? ` ${middle[0]}.` : "";
    return `${last} ${firstPart}${middlePart}`;
  }

  return getUserDisplayName(user);
}

export function getUserRoleLabel(isAdmin: boolean): string {
  return isAdmin ? "Администратор" : "Пользователь";
}