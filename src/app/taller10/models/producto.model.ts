export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
}

export interface ProductosResponse {
  products: Producto[];
  total: number;
  skip: number;
  limit: number;
}
