import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-taller10-ingreso',
  imports: [ReactiveFormsModule],
  templateUrl: './ingreso.component.html',
  styleUrl: './ingreso.component.css',
})
export class IngresoComponent {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = inject(FormBuilder).nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    expiresInMins: [60, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    const motivo = this.ruta.snapshot.queryParamMap.get('motivo');
    if (motivo) {
      this.error.set(motivo);
    }
  }

  enviar(): void {
    if (this.form.invalid || this.cargando()) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password, expiresInMins } = this.form.getRawValue();
    this.cargando.set(true);
    this.error.set(null);

    this.sesion.iniciar({ username, password, expiresInMins }).subscribe({
      next: () => {
        this.cargando.set(false);
        void this.router.navigateByUrl(this.rutaDeRetorno());
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.error.set(
          error instanceof Error
            ? error.message
            : 'No fue posible iniciar sesión. Inténtalo de nuevo.',
        );
      },
    });
  }

  private rutaDeRetorno(): string {
    const volver = this.ruta.snapshot.queryParamMap.get('volver');
    return volver?.startsWith('/taller10') ? volver : '/taller10/inventario';
  }
}
