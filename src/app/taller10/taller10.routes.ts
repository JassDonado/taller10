import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const TALLER10_ROUTES: Routes = [
  { path: '', redirectTo: 'inventario', pathMatch: 'full' },
  {
    path: 'ingreso',
    loadComponent: () =>
      import('./components/ingreso/ingreso.component').then(
        (modulo) => modulo.IngresoComponent,
      ),
  },
  {
    path: 'inventario',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/inventario/inventario.component').then(
        (modulo) => modulo.InventarioComponent,
      ),
  },
  { path: '**', redirectTo: 'inventario' },
];
