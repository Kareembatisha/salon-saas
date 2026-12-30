/**
 * `returnUrl` comes from the address bar, so anyone can write it. Only a path
 * inside this app is followed: no other host, no protocol-relative or backslash form.
 */
export function safeReturnUrl(candidate: string | null | undefined): string {
  if (!candidate || !candidate.startsWith('/') || candidate.startsWith('//')) return '/';
  if (/[\\\s\u0000-\u001f]/.test(candidate) || candidate.startsWith('/login')) return '/';
  return candidate;
}
