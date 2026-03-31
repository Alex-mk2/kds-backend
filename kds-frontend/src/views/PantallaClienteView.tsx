import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerOrdenes } from '../services/api'; 
import type { OrdenDto } from '../types';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';


export const PantallaClienteView = () => {
  const [ordenes, setOrdenes] = useState<OrdenDto[]>([]);
  const navigate = useNavigate(); 


  const reproducirSonido = () => {
    const audio = new Audio('https://actions.google.com/sounds/v1/alarms/ding_dong.ogg');
    audio.play().catch(e => console.log('El navegador bloqueó el audio automático', e));
  };


  useEffect(() => {
    const cargarOrdenes = async () => {
      try {
        const data = await obtenerOrdenes();
        setOrdenes(data);
      } catch (error) {
        console.error("Error consultando al backend:", error);
      }
    };
    cargarOrdenes();

    
    const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '');
    const socketUrl = `${baseUrl}/kds-websocket`;


    const stompClient = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      debug: (str) => console.log(str),
      onConnect: () => {
        console.log('¡Conectado al túnel de Spring Boot! ⚡');
        
        stompClient.subscribe('/topic/ordenes', (mensaje) => {
          const ordenActualizada = JSON.parse(mensaje.body);
          setOrdenes((ordenesActuales) => {
            const existe = ordenesActuales.find(o => o.id === ordenActualizada.id);
            
            
            if(ordenActualizada.estado === 'Listo' && (!existe || existe.estado !== 'Listo')) {
              reproducirSonido();
            }

            if (existe) {
              return ordenesActuales.map(o => 
                o.id === ordenActualizada.id ? ordenActualizada : o
              );
            }
            return [...ordenesActuales, ordenActualizada];
          });
        });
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
    .sort((a, b) => (b.id || 0) - (a.id || 0)); 

    
  return (
    <div className="min-h-screen bg-black flex flex-col font-sans overflow-hidden relative">
      
      {/* HEADER GIGANTE */}
      <header className="bg-bk-brown py-4 px-8 shadow-2xl z-10 flex justify-between items-center border-b-8 border-bk-red">
        <h1 className="text-white text-4xl md:text-5xl font-black uppercase tracking-widest flex items-center gap-4">
          <span className="text-5xl">🍔</span> Pantalla de Turnos
        </h1>
        
        {/* BOTÓN SECRETO (Logo del restaurante) */}
        <div 
          onClick={() => navigate('/')}
          className="cursor-pointer opacity-30 hover:opacity-100 transition-opacity"
          title="Volver al Selector"
        >
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/120px-Burger_King_2020.svg.png" 
            alt="BK Logo" 
            className="h-10 grayscale hover:grayscale-0"
          />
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