export interface OrdenItemDto {
  id?: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
}

export interface OrdenDto {
  id?: number;
  numeroTicket: number;
  nombreCliente: string;
  estado: string;
  origen: string;
  destino: string;
  fechaCreacion?: string;
  items: OrdenItemDto[];
}

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  categoria: string;
}