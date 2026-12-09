import { HttpErrorResponse } from '@angular/common/http';

/**
 * Extrae un mensaje legible de un error HTTP sin recurrir a `any`.
 * Prioriza el mensaje enviado por el servidor (p. ej. "Token Expired!").
 */
export function mensajeDeErrorHttp(
  error: unknown,
  mensajePorDefecto: string,
): string {
  if (error instanceof HttpErrorResponse) {
    const cuerpo: unknown = error.error;

    if (
      typeof cuerpo === 'object' &&
      cuerpo !== null &&
      'message' in cuerpo &&
      typeof cuerpo.message === 'string' &&
      cuerpo.message.trim().length > 0
    ) {
      return cuerpo.message;
    }

    if (error.status === 0) {
      return 'No hay conexión o el servidor no está disponible.';
    }
  }

  return error instanceof Error && error.message.length > 0
    ? error.message
    : mensajePorDefecto;
}
