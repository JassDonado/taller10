import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { LoginRequest, UsuarioSesion } from '../models/auth.model';
import { mensajeDeErrorHttp } from '../utils/http-error';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly plataforma = inject(PLATFORM_ID);
  private readonly BASE_URL = 'https://dummyjson.com';
  private readonly CLAVE_SESION = 'taller10.sesion';

  readonly #sesion = signal<UsuarioSesion | null>(this.cargarDesdeStorage());

  readonly usuario = computed(() => this.#sesion());

  readonly nombreCompleto = computed(() => {
    const sesion = this.#sesion();
    return sesion ? `${sesion.firstName} ${sesion.lastName}` : '';
  });

  readonly token = computed(() => this.#sesion()?.accessToken ?? null);

  readonly estaAutenticado = computed(() =>
    Boolean(this.#sesion()?.accessToken),
  );

  iniciar(credenciales: LoginRequest): Observable<UsuarioSesion> {
    return this.http
      .post<UsuarioSesion>(`${this.BASE_URL}/auth/login`, credenciales)
      .pipe(
        tap((usuario) => {
          this.#sesion.set(usuario);
          this.guardarEnStorage(usuario);
        }),
        catchError((error: unknown) =>
          throwError(
            () =>
              new Error(
                mensajeDeErrorHttp(
                  error,
                  'No fue posible iniciar sesión. Inténtalo de nuevo.',
                ),
              ),
          ),
        ),
      );
  }

  cerrar(motivo?: string): void {
    this.#sesion.set(null);
    this.eliminarDeStorage();
    void this.router.navigate(['/taller10/ingreso'], {
      queryParams: motivo ? { motivo } : {},
    });
  }

  private cargarDesdeStorage(): UsuarioSesion | null {
    if (!isPlatformBrowser(this.plataforma)) {
      return null;
    }

    try {
      const crudo = localStorage.getItem(this.CLAVE_SESION);
      if (!crudo) {
        return null;
      }

      const datos: unknown = JSON.parse(crudo);
      return esUsuarioSesion(datos) ? datos : null;
    } catch {
      return null;
    }
  }

  private guardarEnStorage(usuario: UsuarioSesion): void {
    if (!isPlatformBrowser(this.plataforma)) {
      return;
    }

    localStorage.setItem(this.CLAVE_SESION, JSON.stringify(usuario));
  }

  private eliminarDeStorage(): void {
    if (!isPlatformBrowser(this.plataforma)) {
      return;
    }

    localStorage.removeItem(this.CLAVE_SESION);
  }
}

function esUsuarioSesion(valor: unknown): valor is UsuarioSesion {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }

  const candidato = valor as Record<string, unknown>;
  return (
    typeof candidato['id'] === 'number' &&
    typeof candidato['username'] === 'string' &&
    typeof candidato['email'] === 'string' &&
    typeof candidato['firstName'] === 'string' &&
    typeof candidato['lastName'] === 'string' &&
    typeof candidato['gender'] === 'string' &&
    typeof candidato['image'] === 'string' &&
    typeof candidato['accessToken'] === 'string' &&
    typeof candidato['refreshToken'] === 'string'
  );
}
