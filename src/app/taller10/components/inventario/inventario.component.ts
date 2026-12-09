import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { InventarioService } from '../../services/inventario.service';
import { SesionService } from '../../services/sesion.service';
import { mensajeDeErrorHttp } from '../../utils/http-error';

@Component({
  selector: 'app-taller10-inventario',
  imports: [CurrencyPipe],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.css',
})
export class InventarioComponent {
  readonly inventario = inject(InventarioService);
  readonly sesion = inject(SesionService);

  readonly mensajeErrorCarga = computed(() => {
    const error = this.inventario.cargaInventario.error();
    return error
      ? mensajeDeErrorHttp(error, 'No se pudo cargar el inventario.')
      : '';
  });

  salir(): void {
    this.sesion.cerrar();
  }
}
