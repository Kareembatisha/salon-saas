/** The server's UTC time carries no zone, and `new Date` would take it for local time. */
export function sentAt(createdAt: string): Date {
  return new Date(/(Z|[+-]\d\d:?\d\d)$/i.test(createdAt) ? createdAt : `${createdAt}Z`);
}
