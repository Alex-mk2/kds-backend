import type { OrdenDto, Producto } from '../types';


//Esto le dice al compilador de TypeScript que el archivo es un módulo, 
//lo que permite la importación y exportación de funciones, clases, interfaces, etc. 
//Sin esta declaración, el archivo se trataría como un script global, 
//lo que podría causar problemas de alcance y colisiones de nombres.


//Comunicacion con la api de Spring Boot para crear ordenes nuevas desde el frontend
const BASE_URL = import.meta.env.VITE_API_URL;
const API_URL = `${BASE_URL}/ordenes`;


export const crearOrden = async (orden: OrdenDto): Promise<OrdenDto> => {
  const response = await fetch(API_URL, {
    
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },

    body: JSON.stringify(orden),
  });

  if(!response.ok) {
    throw new Error('Error al crear la orden en el servidor');
  }

  return await response.json();
};


//Ahora para obtener esas ordenes que se ingresan
export const obtenerOrdenes = async (): Promise<OrdenDto[]> => {
    const response = await fetch(API_URL);

    if(!response.ok){
        throw new Error('Error al obtener las ordenes del servidor');
    }

    return await response.json();
}


//Ahora para actualizar el estado de las ordenes (de Pendiente a Listo)
export const actualizarEstadoOrden = async (id: number, nuevoEstado: string): Promise<OrdenDto> => {
  const response = await fetch(`${API_URL}/${id}/estado?nuevoEstado=${nuevoEstado}`, {
    method: 'PUT',
    headers: {
    'Content-Type': 'application/json',
    },
    body: JSON.stringify({ estado: nuevoEstado }),
  });

    if(!response.ok) {
        throw new Error('Error al actualizar el estado de la orden en el servidor');
    }

    return await response.json();
}


export const realizarCierreCaja = async (): Promise<void> => {
  const response = await fetch(`${API_URL}/cierre`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Error al realizar cierre de caja en el servidor');
  }
};

export const obtenerProductos = async (): Promise<Producto[]> => {
  const response = await fetch(`${BASE_URL}/productos`);

  if (!response.ok) {
    throw new Error('Error al obtener los productos del servidor');
  }
  return await response.json();
};
