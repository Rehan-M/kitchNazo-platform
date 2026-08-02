type ClerkUserLike = {
  publicMetadata?: Record<string, unknown>;
} | null;

export type AdminMetadata = {
  role?: string;
};

export function isAdminDevMode(): boolean {
  return process.env.NEXT_PUBLIC_ADMIN_DEV_MODE === 'true';
}

export function getAdminMetadata(user: ClerkUserLike): AdminMetadata {
  const metadata = user?.publicMetadata as AdminMetadata | undefined;
  return metadata ?? {};
}

export function isAdmin(user: ClerkUserLike): boolean {
  if (!user) return false;
  if (isAdminDevMode()) return true;
  return getAdminMetadata(user).role === 'admin';
}
