import { httpResource } from '@angular/common/http';
import { Injectable, computed } from '@angular/core';
import { Producto, ProductosResponse } from '../models/producto.model';

const RESPUESTA_VACIA: ProductosResponse = {
  products: [],
  total: 0,
  skip: 0,
  limit: 0,
};

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private readonly BASE_URL = 'https://dummyjson.com';

  readonly cargaInventario = httpResource<ProductosResponse>(
    () =>
      `${this.BASE_URL}/auth/products/category/groceries?limit=0&select=title,price,stock`,
    { defaultValue: RESPUESTA_VACIA },
  );

  readonly productos = computed<Producto[]>(() => {
    if (this.cargaInventario.error()) {
      return [];
    }

    return this.cargaInventario.value().products;
  });

  readonly totalProductos = computed(() => this.productos().length);

  readonly productosAReponer = computed(() =>
    this.productos().filter((producto) => producto.stock < 10),
  );

  recargar(): void {
    void this.cargaInventario.reload();
  }
}
