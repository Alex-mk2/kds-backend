import { useEffect, useState } from 'react';
import { obtenerOrdenes } from '../services/api'; 
import type { OrdenDto } from '../types';

export const PantallaClienteView = () => {
  const [ordenes, setOrdenes] = useState<OrdenDto[]>([]);

  const cargarOrdenes = async () => {
    try {
      const data = await obtenerOrdenes();
      setOrdenes(data);
    } catch (error) {
      console.error("Error consultando al backend:", error);
    }
  };

  useEffect(() => {
    const iniciarKDS = async () => {
      await cargarOrdenes();
    };

    iniciarKDS();


    const intervalo = setInterval(() => {
      cargarOrdenes();
    }, 3000); 
    
    return () => clearInterval(intervalo);
  }, []);

  

  const enPreparacion = ordenes
    .filter(orden => orden.estado === 'Pendiente')
    .sort((a, b) => (a.id || 0) - (b.id || 0)); 
    

  const listos = ordenes
    .filter(orden => orden.estado === 'Listo')
    .sort((a, b) => (a.id || 0) - (b.id || 0)); 

  return (
    <div className="min-h-screen bg-black flex flex-col font-sans overflow-hidden">
      
      {/* HEADER GIGANTE */}
      <header className="bg-bk-brown py-4 px-8 shadow-2xl z-10 flex justify-between items-center border-b-8 border-bk-red">
        <h1 className="text-white text-4xl md:text-5xl font-black uppercase tracking-widest flex items-center gap-4">
          <span className="text-5xl">🍔</span> Pantalla de Turnos
        </h1>
        <div className="text-white/50 font-bold text-xl uppercase tracking-widest">
          Burger KDS
        </div>
      </header>

      {/* CONTENEDOR PRINCIPAL */}
      <main className="flex-1 flex flex-row">
        
        {/* COLUMNA IZQUIERDA: EN PREPARACIÓN (Gris Oscuro / Rojo) */}
        <div className="w-1/2 bg-gray-900 border-r-4 border-gray-800 flex flex-col">
          <div className="bg-bk-red py-4 shadow-md">
            <h2 className="text-center text-4xl font-black text-white uppercase tracking-widest drop-shadow-md">
              En Preparación
            </h2>
          </div>
          
          <div className="flex-1 p-8 grid grid-cols-2 gap-6 content-start overflow-hidden">
            {enPreparacion.length === 0 ? (
              <p className="text-gray-600 text-3xl font-bold col-span-full text-center mt-10">Sin órdenes en cola</p>
            ) : (
              enPreparacion.map((orden) => (
                <div key={orden.id} className="bg-gray-800 rounded-2xl p-4 border-l-8 border-bk-red flex flex-col items-center justify-center shadow-lg">
                  <span className="text-5xl font-black text-white">#{orden.numeroTicket}</span>
                  <span className="text-xl font-bold text-gray-400 mt-2 uppercase truncate w-full text-center">{orden.nombreCliente}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUMNA DERECHA: LISTOS PARA RETIRAR (Verde Brillante) */}
        <div className="w-1/2 bg-gray-900 flex flex-col">
          <div className="bg-bk-green py-4 shadow-md">
            <h2 className="text-center text-4xl font-black text-white uppercase tracking-widest drop-shadow-md">
              Listo para Retirar
            </h2>
          </div>
          
          <div className="flex-1 p-8 grid grid-cols-1 gap-6 content-start overflow-hidden">
            {listos.length === 0 ? (
              <p className="text-gray-600 text-3xl font-bold col-span-full text-center mt-10">Esperando órdenes...</p>
            ) : (
              listos.map((orden) => (
                <div key={orden.id} className="bg-white rounded-3xl p-6 border-8 border-bk-green flex items-center justify-between shadow-[0_0_30px_rgba(80,196,116,0.3)] animate-pulse-slow">
                  <span className="text-8xl font-black text-bk-brown">#{orden.numeroTicket}</span>
                  <div className="flex flex-col items-end">
                    <span className="text-4xl font-black text-bk-green uppercase">{orden.nombreCliente}</span>
                    <span className="text-2xl font-bold text-gray-500 mt-1 uppercase">¡Acércate a la barra!</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};