interface PgError {
  code?: string;
  cause?: PgError;
}

/** Drizzle wraps driver errors, so the Postgres code can sit on `cause`. */
export function isUniqueViolation(error: unknown): boolean {
  const pgError = error as PgError | undefined;
  return pgError?.code === "23505" || pgError?.cause?.code === "23505";
}
