import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { OrdenDto } from '../types';
import { obtenerOrdenes, actualizarEstadoOrden } from '../services/api'; // Imports agrupados
import { toast } from 'react-toastify';

export const CocinaView = () => {
  const [ordenes, setOrdenes] = useState<OrdenDto[]>([]);

  //Función que carga las órdenes desde el backend y las guarda en el estado local
  const cargarOrdenes = async () => {
    try {
      const data = await obtenerOrdenes();
      setOrdenes(data);
    } catch (error) {
      console.error("Error consultando al backend:", error);
      toast.error("Error al cargar las órdenes");
    }
  };

  const marcarComoListo = async (id: number) => {
    try {
      await actualizarEstadoOrden(id, 'Listo'); 
      toast.success('¡Orden marcada como lista!');
      await cargarOrdenes(); 
    } catch (error) {
      console.error("Error actualizando el estado de la orden:", error);
      toast.error("Error al actualizar el estado de la orden");
    }
  };

  useEffect(() => {
    (async () => {
      await cargarOrdenes();
    })();

    const intervalo = setInterval(() => {
      cargarOrdenes();
    }, 3000);
    
    return () => clearInterval(intervalo);
  }, []);
  
  const enPreparacion = ordenes.filter(orden => orden.estado === 'Pendiente').sort((a, b) => (a.id || 0) - (b.id || 0)); 
  const listos = ordenes.filter(orden => orden.estado === 'Listo').sort((a, b) => (a.id || 0) - (b.id || 0)); 

  return (
    <div className="min-h-screen bg-bk-cream flex flex-col overflow-hidden relative">
      <img 
        src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/1200px-Burger_King_2020.svg.png" 
        className="absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[45vh] opacity-10 pointer-events-none z-0"
        alt="Logo fondo" 
      />

      <main className="flex-1 p-5 flex gap-5 z-10 mt-4">
        {/* COLUMNA: EN PREPARACIÓN (ROJAS) */}
        <div className="flex-1 bg-white/50 backdrop-blur-md rounded-3xl p-4 border border-white/40 shadow-sm flex flex-col">
          <h2 className="text-center text-3xl font-black text-bk-red uppercase tracking-tight mb-4">En Preparación</h2>
          
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 content-start overflow-y-auto pr-2 pb-2">
            {enPreparacion.length === 0 ? (
              <p className="text-center text-gray-500 font-bold col-span-full mt-10">No hay órdenes pendientes</p>
            ) : (
              enPreparacion.map((orden) => (
                <div 
                  key={orden.id} 
                  onClick={() => orden.id !== undefined && marcarComoListo(orden.id)} // <-- AQUÍ ESTÁ EL CLICK AHORA
                  className="bg-white p-4 rounded-2xl shadow-md border-t-8 border-bk-red text-center relative cursor-pointer hover:scale-105 transition-transform"
                >
                  <span className="absolute top-0 left-0 bg-bk-brown text-white text-[10px] font-bold px-2 py-1 rounded-br-lg rounded-tl-xl uppercase">
                    {orden.origen}
                  </span>
                  <h3 className="text-5xl font-black text-bk-brown mt-3">#{orden.numeroTicket}</h3>
                  <p className="text-xl font-black text-bk-red uppercase truncate mt-1">{orden.nombreCliente}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUMNA: LISTOS (VERDES) */}
        <div className="flex-1 bg-white/50 backdrop-blur-md rounded-3xl p-4 border border-white/40 shadow-sm flex flex-col">
          <h2 className="text-center text-3xl font-black text-bk-green uppercase tracking-tight mb-4">Listo para Retirar</h2>
          
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 content-start overflow-y-auto pr-2 pb-2">
            {listos.length === 0 ? (
              <p className="text-center text-gray-500 font-bold col-span-full mt-10">No hay órdenes listas</p>
            ) : (
              listos.map((orden) => (
                <div 
                  key={orden.id}
                  // Ya no hay onClick aquí, así evitamos accidentes
                  className="bg-white p-4 rounded-2xl shadow-md border-4 border-bk-green text-center relative hover:scale-105 transition-transform"
                >
                  <h3 className="text-5xl font-black text-bk-brown mt-1">#{orden.numeroTicket}</h3>
                  <p className="text-xl font-black text-bk-green uppercase truncate mt-1">{orden.nombreCliente}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      <Link to="/caja" className="absolute bottom-4 right-4 bg-black/10 text-bk-brown px-4 py-2 rounded-lg font-bold hover:bg-black/20 transition z-50">
        💻 Ir al POS (Caja)
      </Link>
    </div>
  );
};