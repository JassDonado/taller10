import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { SesionService } from '../services/sesion.service';
import { mensajeDeErrorHttp } from '../utils/http-error';

/**
 * Único punto de la aplicación que escribe la cabecera `Authorization`.
 *
 * Solo agrega el token a peticiones de la API autenticada (`/auth/...`),
 * excluyendo `/auth/login` para que el inicio de sesión nunca envíe un token
 * (caso C7) y evitando fugas de credenciales hacia APIs de terceros.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sesionService = inject(SesionService);
  const token = sesionService.token();

  const esLogin = req.url.endsWith('/auth/login');
  const esApiAutenticada = req.url.includes('/auth/') && !esLogin;

  const peticion =
    token && esApiAutenticada
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      const esNoAutorizado = error.status === 401 && req.url.includes('/auth/');

      if (esNoAutorizado) {
        const mensaje = mensajeDeErrorHttp(error, 'Sesión expirada');
        sesionService.cerrar(mensaje);
      }

      return throwError(() => error);
    }),
  );
};
