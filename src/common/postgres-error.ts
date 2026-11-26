import { QueryFailedError } from 'typeorm';

export function isPostgresError(
  error: unknown,
  code: string,
  constraint: string,
): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }

  const cause: unknown = error.driverError;
  return (
    typeof cause === 'object' &&
    cause !== null &&
    'code' in cause &&
    cause.code === code &&
    'constraint' in cause &&
    cause.constraint === constraint
  );
}
