import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/sesion.service';

/**
 * Protección de navegación en cliente. No reemplaza la validación del
 * servidor: únicamente evita mostrar la vista de inventario a usuarios sin
 * sesión y recuerda la ruta solicitada para volver tras el login.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const sesionService = inject(SesionService);
  const router = inject(Router);

  if (sesionService.estaAutenticado()) {
    return true;
  }

  return router.createUrlTree(['/taller10/ingreso'], {
    queryParams: { volver: state.url },
  });
};
