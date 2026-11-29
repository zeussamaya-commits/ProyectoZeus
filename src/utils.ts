import { AuthService } from "./classes/auth.service.ts";

const authService = new AuthService();

export function initAuthenticatedPage(): void {
  authService.checkToken().catch(() => location.assign("login.html"));

  document.getElementById("logout")?.addEventListener("click", () => {
    authService.logout();
    location.assign("login.html");
  });
}

export const distanceFormat = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const dateFormat = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * Devuelve una puntuación de 0 a 5 como estrellas llenas y vacías (★★★☆☆).
 */
export function formatStars(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

export function getErrorMessage(error: unknown, defaultMsg: string): string {
  const message = (error as { message?: string | string[] }).message;
  return Array.isArray(message) ? message.join("\n") : (message ?? defaultMsg);
}
