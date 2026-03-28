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
  fechaCreacion?: string;
  items: OrdenItemDto[];
}