import { AuthService } from "./classes/auth.service.ts";

const authService = new AuthService();

export function initAuthenticatedPage(): void {
  authService.checkToken().catch(() => location.assign("login.html"));

  document.getElementById("logout")?.addEventListener("click", () => {
    authService.logout();
    location.assign("login.html");
  });
}

export const distanceFormat = new Intl.NumberFormat("es-Es", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const dateFormat = new Intl.DateTimeFormat("es-Es", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function getErrorMessage(error: unknown, defaultMsg: string): string {
  const message = (error as { message?: string | string[] }).message;
  return Array.isArray(message) ? message.join("\n") : (message ?? defaultMsg);
}
