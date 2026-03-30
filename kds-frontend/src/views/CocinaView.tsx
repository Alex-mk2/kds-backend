import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { OrdenDto } from '../types';
import { obtenerOrdenes, actualizarEstadoOrden } from '../services/api'; 
import { toast } from 'react-toastify';
import { useIsMobile } from '../hooks/useIsMobile';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export const CocinaView = () => {
  const [ordenes, setOrdenes] = useState<OrdenDto[]>([]);
  const isMobile = useIsMobile();
  const [vistaActiva, setVistaActiva] = useState<'pendientes' | 'listos'>('pendientes');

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

  const marcarComoEntregado = async (id: number) => {
    try {
      await actualizarEstadoOrden(id, 'Entregado'); 
      toast.success('¡Orden marcada como entregada!');
      await cargarOrdenes(); 
    } catch (error) {
      console.error("Error actualizando el estado de la orden:", error);
      toast.error("Error al actualizar el estado de la orden");
    }
  };

  useEffect(() => {
    const iniciarKDS = async () => {
      await cargarOrdenes();
    };
    
    iniciarKDS(); 

    //Inicio del WebSocket para recibir actualizaciones en tiempo real desde Spring Boot
    const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '');
    const socketUrl = `${baseUrl}/kds-websocket`;


    //Configuración del cliente STOMP para conectarse al WebSocket de Spring Boot
    const stompClient = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      debug: (str) => console.log(str),
      onConnect: () => {
        console.log('¡Conectado al túnel de Spring Boot! ⚡');
        stompClient.subscribe('/topic/ordenes', (mensaje) => {
          const ordenActualizada = JSON.parse(mensaje.body);
          setOrdenes((ordenesActuales) => {
            const existe = ordenesActuales.find(o => o.id === ordenActualizada.id);
            if (existe) {
              return ordenesActuales.map(o => 
                o.id === ordenActualizada.id ? ordenActualizada : o
              );
            }
            return [...ordenesActuales, ordenActualizada];
          });
        });
      },
      onStompError: (frame) => {
        console.error('Error de Broker:', frame.headers['message']);
      }
    });
    stompClient.activate();

    
    return () => {
      stompClient.deactivate();
    };
  }, []);

  const enPreparacion = ordenes
    .filter(orden => orden.estado === 'Pendiente')
    .sort((a, b) => (a.id || 0) - (b.id || 0)); 
    
  const listos = ordenes
    .filter(orden => orden.estado === 'Listo')
    .sort((a, b) => (a.id || 0) - (b.id || 0)); 

  return (
    <div className="min-h-screen bg-bk-cream flex flex-col overflow-hidden relative font-sans">
      
      <img 
        src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/1200px-Burger_King_2020.svg.png" 
        className="absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[45vh] opacity-10 pointer-events-none z-0"
        alt="Logo fondo" 
      />

      {/* PESTAÑAS MÓVILES */}
      {isMobile && (
        <div className="flex p-4 gap-2 z-10 relative bg-white/30 backdrop-blur-sm border-b border-gray-200 shadow-sm">
          <button 
            onClick={() => setVistaActiva('pendientes')}
            className={`flex-1 py-3 rounded-xl font-black uppercase tracking-wider transition-all ${vistaActiva === 'pendientes' ? 'bg-bk-red text-white shadow-lg scale-105' : 'bg-white text-gray-500 border border-gray-200'}`}
          >
            En Preparación ({enPreparacion.length})
          </button>
          <button 
            onClick={() => setVistaActiva('listos')}
            className={`flex-1 py-3 rounded-xl font-black uppercase tracking-wider transition-all ${vistaActiva === 'listos' ? 'bg-bk-green text-white shadow-lg scale-105' : 'bg-white text-gray-500 border border-gray-200'}`}
          >
            Listos ({listos.length})
          </button>
        </div>
      )}
      
      <main className="flex-1 p-5 flex flex-col lg:flex-row gap-5 z-10 overflow-hidden">
        
        {/* COLUMNA: EN PREPARACIÓN (ROJAS) */}
        {(!isMobile || vistaActiva === 'pendientes') && (
          <div className="flex-1 bg-white/50 backdrop-blur-md rounded-3xl p-4 border border-white/40 shadow-sm flex flex-col overflow-hidden">
            {!isMobile && (
              <h2 className="text-center text-3xl font-black text-bk-red uppercase tracking-tight mb-4 drop-shadow-sm">
                En Preparación
              </h2>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 content-start overflow-y-auto pr-2 pb-2 h-full">
              {enPreparacion.length === 0 ? (
                <p className="text-center text-gray-500 font-bold col-span-full mt-10">No hay órdenes pendientes</p>
              ) : (
                enPreparacion.map((orden) => (
                  <div 
                    key={orden.id} 
                    onClick={() => orden.id !== undefined && marcarComoListo(orden.id)} 
                    className="bg-white p-4 rounded-2xl shadow-md border-t-8 border-bk-red relative cursor-pointer hover:scale-105 transition-transform flex flex-col h-full"
                  >
                    <span className="absolute top-0 left-0 bg-bk-brown text-white text-[10px] font-bold px-2 py-1 rounded-br-lg rounded-tl-xl uppercase">
                      {orden.origen}
                    </span>
                    <span className={`absolute top-0 right-0 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg rounded-tr-xl uppercase ${orden.destino === 'LLEVAR' ? 'bg-blue-500' : 'bg-gray-400'}`}>
                      {orden.destino || 'COMEDOR'}
                    </span>
                    <div className="text-center mt-3">
                      <h3 className="text-5xl font-black text-bk-brown">#{orden.numeroTicket}</h3>
                      <p className="text-xl font-black text-bk-red uppercase truncate mt-1">{orden.nombreCliente}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t-2 border-dashed border-gray-200 text-left flex-1">
                      <ul className="space-y-2">
                        {orden.items && orden.items.map((item, idx) => (
                          <li key={idx} className="text-sm font-bold text-gray-700 flex gap-2 items-start">
                            <span className="text-bk-red min-w-[20px]">{item.cantidad}x</span>
                            <span className="leading-tight">{item.nombreProducto}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}


        {/* COLUMNA: LISTOS (VERDES) */}
        {(!isMobile || vistaActiva === 'listos') && (
          <div className="flex-1 bg-white/50 backdrop-blur-md rounded-3xl p-4 border border-white/40 shadow-sm flex flex-col overflow-hidden">
            {!isMobile && (
              <h2 className="text-center text-3xl font-black text-bk-green uppercase tracking-tight mb-4 drop-shadow-sm">
                Listo para Retirar
              </h2>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 content-start overflow-y-auto pr-2 pb-2 h-full">
              {listos.length === 0 ? (
                <p className="text-center text-gray-500 font-bold col-span-full mt-10">No hay órdenes listas</p>
              ) : (
                listos.map((orden) => (
                  <div 
                    key={orden.id}
                    onClick={() => orden.id !== undefined && marcarComoEntregado(orden.id)}
                    className="bg-white p-4 rounded-2xl shadow-md border-4 border-bk-green text-center relative cursor-pointer hover:scale-105 transition-transform hover:opacity-80 flex flex-col justify-center min-h-[150px]"
                  >
                    <h3 className="text-6xl font-black text-bk-brown mt-1 drop-shadow-sm">#{orden.numeroTicket}</h3>
                    <p className="text-2xl font-black text-bk-green uppercase truncate mt-2">{orden.nombreCliente}</p>
                    <span className="text-xs text-gray-400 font-bold mt-2 bg-gray-100 rounded-full px-3 py-1 self-center">Tocar para Entregar</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
      <Link to="/caja" className="absolute bottom-4 right-4 bg-black/10 text-bk-brown px-5 py-3 rounded-xl font-bold hover:bg-black/20 hover:scale-105 transition-all z-50 flex items-center gap-2">
        <span className="text-xl">💻</span> Ir al Terminal Caja
      </Link>
    </div>
  );
};