import * as HTTP from "./http";

/** Pull the first useful message out of a DRF error body. */
function firstError(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const body = data as Record<string, unknown>;
  for (const key of ["current_password", "new_password", "detail", "non_field_errors"]) {
    const value = body[key];
    if (typeof value === "string") return value;
    if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  }
  return null;
}

/**
 * Change the signed-in user's own password. Available to every authenticated
 * user, staff or not. The auth token stays valid, so the session continues.
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const response = await HTTP.post("/api/v1/users/me/change-password/", {
    current_password: currentPassword,
    new_password: newPassword,
  });

  if (!response.ok) {
    let message = "Could not change your password.";
    try {
      message = firstError(await response.json()) ?? message;
    } catch {
      // Not JSON — keep the generic message.
    }
    throw new Error(message);
  }
}
