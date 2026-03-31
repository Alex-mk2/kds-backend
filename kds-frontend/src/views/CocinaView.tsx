import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { OrdenDto } from '../types';
import { obtenerOrdenes, actualizarEstadoOrden } from '../services/api'; 
import { toast } from 'react-toastify';
import { useIsMobile } from '../hooks/useIsMobile';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';


const TemporizadorSLA = ({ fechaCreacion }: { fechaCreacion?: string | Date }) => {
  const [minutos, setMinutos] = useState(0);

  useEffect(() => {
    const inicio = fechaCreacion ? new Date(fechaCreacion).getTime() : Date.now();
    
    const calcularTiempo = () => {
      const ahora = Date.now();
      setMinutos(Math.floor((ahora - inicio) / 60000));
    };

    calcularTiempo(); 
    const intervalo = setInterval(calcularTiempo, 60000);
    
    return () => clearInterval(intervalo);
  }, [fechaCreacion]);

  
  let colorClass = "bg-green-600 text-white border-green-700"; 
  if (minutos >= 5 && minutos < 10) colorClass = "bg-yellow-500 text-black border-yellow-600";
  if (minutos >= 10) colorClass = "bg-red-600 text-white border-red-700 animate-pulse"; 

  return (
    <div className={`px-2 py-1 rounded text-xs font-black shadow border flex items-center gap-1 ${colorClass}`}>
      <span>⏱</span> {minutos} min
    </div>
  );
};

export const CocinaView = () => {
  const [ordenes, setOrdenes] = useState<OrdenDto[]>([]);
  const isMobile = useIsMobile();
  const [vistaActiva, setVistaActiva] = useState<'pendientes' | 'listos'>('pendientes');
  const navigate = useNavigate();

  
  useEffect(() => {
    const cargarOrdenes = async () => {
      try {
        const data = await obtenerOrdenes();
        setOrdenes(data);
      } catch (error) {
        console.error("Error consultando al backend:", error);
        toast.error("Error al cargar las órdenes");
      }
    };
    
    cargarOrdenes(); 

    const baseUrl = import.meta.env.VITE_API_URL.replace('/api/v1', '');
    const socketUrl = `${baseUrl}/kds-websocket`;

    const stompClient = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      debug: () => {}, 
      onConnect: () => {
        console.log('¡Túnel KDS Operativo! ⚡');
        stompClient.subscribe('/topic/ordenes', (mensaje) => {
          const ordenActualizada = JSON.parse(mensaje.body);
          setOrdenes((ordenesActuales) => {
            const existe = ordenesActuales.find(o => o.id === ordenActualizada.id);
            if (existe) {
              return ordenesActuales.map(o => o.id === ordenActualizada.id ? ordenActualizada : o);
            }
            return [...ordenesActuales, ordenActualizada];
          });
        });
      }
    });

    stompClient.activate();
    return () =>{ 
      stompClient.deactivate();
    };
  }, []);

  
  const cambiarEstado = async (id: number, nuevoEstado: string) => {
    try {
      await actualizarEstadoOrden(id, nuevoEstado); 
    } catch (error) {
      console.error(`Error actualizando a ${nuevoEstado}:`, error);
      toast.error("Error de conexión con la cocina");
    }
  };

  
  const enPreparacion = ordenes
    .filter(orden => orden.estado === 'Pendiente')
    .sort((a, b) => (a.id || 0) - (b.id || 0)); 
    
  const listos = ordenes
    .filter(orden => orden.estado === 'Listo')
    .sort((a, b) => (a.id || 0) - (b.id || 0)); 

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col overflow-hidden relative font-sans text-gray-200">
      
      {/* HEADER TÉCNICO OSCURO */}
      <header className="bg-gray-900 py-3 px-6 border-b border-gray-800 flex justify-between items-center shadow-md z-10">
        <div className="flex items-center gap-4">
          <div 
            onClick={() => navigate('/')}
            className="cursor-pointer hover:bg-gray-800 p-2 rounded-lg transition-colors"
            title="Volver al Menú"
          >
            <span className="text-2xl grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all">🍔</span>
          </div>
          <h1 className="text-xl font-black text-gray-400 uppercase tracking-widest">
            KDS <span className="text-white">Cocina</span>
          </h1>
        </div>
      </header>

      {/* PESTAÑAS MÓVILES */}
      {isMobile && (
        <div className="flex p-3 gap-2 z-10 relative bg-gray-900 border-b border-gray-800 shadow-sm">
          <button 
            onClick={() => setVistaActiva('pendientes')}
            className={`flex-1 py-3 rounded-lg font-black uppercase text-sm tracking-wider transition-all border ${vistaActiva === 'pendientes' ? 'bg-red-900/40 text-red-400 border-red-500/50 shadow-lg' : 'bg-gray-800 text-gray-500 border-gray-700'}`}
          >
            Preparando ({enPreparacion.length})
          </button>
          <button 
            onClick={() => setVistaActiva('listos')}
            className={`flex-1 py-3 rounded-lg font-black uppercase text-sm tracking-wider transition-all border ${vistaActiva === 'listos' ? 'bg-green-900/40 text-green-400 border-green-500/50 shadow-lg' : 'bg-gray-800 text-gray-500 border-gray-700'}`}
          >
            Listos ({listos.length})
          </button>
        </div>
      )}
      
      <main className="flex-1 p-4 flex flex-col lg:flex-row gap-4 z-10 overflow-hidden">
        
        {/* COLUMNA: EN PREPARACIÓN */}
        {(!isMobile || vistaActiva === 'pendientes') && (
          <div className="flex-[7] bg-gray-900/50 rounded-2xl border border-gray-800 flex flex-col overflow-hidden">
            {!isMobile && (
              <div className="bg-gray-800/80 py-2 border-b border-gray-700">
                <h2 className="text-center text-sm font-black text-gray-400 uppercase tracking-widest">
                  Comandas en Preparación
                </h2>
              </div>
            )}
            
            <div className="flex-1 p-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 content-start overflow-y-auto custom-scrollbar">
              {enPreparacion.length === 0 ? (
                <p className="text-center text-gray-600 font-bold col-span-full mt-10 uppercase text-sm">Sin órdenes pendientes</p>
              ) : (
                enPreparacion.map((orden) => (
                  <div 
                    key={orden.id} 
                    className="bg-gray-800 p-3 rounded-xl border-t-4 border-red-600 shadow-md flex flex-col h-full hover:border-red-400 transition-colors"
                  >
                    {/* Fila superior: Origen, Destino y Timer */}
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex gap-2">
                        <span className="bg-gray-700 text-gray-300 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                          {orden.origen}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${orden.destino === 'LLEVAR' ? 'bg-blue-900/50 text-blue-400' : 'bg-gray-700 text-gray-300'}`}>
                          {orden.destino || 'COMEDOR'}
                        </span>
                      </div>
                      <TemporizadorSLA fechaCreacion={orden.fechaCreacion} />
                    </div>

                    {/* Fila media: Ticket y Cliente */}
                    <div className="flex justify-between items-baseline border-b border-gray-700 pb-2 mb-2">
                      <h3 className="text-3xl font-black text-white">#{orden.numeroTicket}</h3>
                      <p className="text-sm font-bold text-gray-400 uppercase truncate max-w-[120px]">{orden.nombreCliente}</p>
                    </div>

                    {/* Lista de Items */}
                    <div className="flex-1 overflow-y-auto">
                      <ul className="space-y-1">
                        {orden.items && orden.items.map((item, idx) => (
                          <li key={idx} className="text-sm font-medium text-gray-300 flex gap-2 items-start bg-gray-900/30 p-1.5 rounded">
                            <span className="text-red-400 font-black min-w-[20px]">{item.cantidad}x</span>
                            <span className="leading-tight">{item.nombreProducto}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Botón de Acción */}
                    <button 
                      onClick={() => orden.id !== undefined && cambiarEstado(orden.id, 'Listo')}
                      className="mt-3 w-full bg-gray-700 hover:bg-green-600 text-gray-300 hover:text-white py-2 rounded border border-gray-600 hover:border-green-500 font-black uppercase text-xs tracking-wider transition-all"
                    >
                      Marcar como Listo
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* COLUMNA: LISTOS */}
        {(!isMobile || vistaActiva === 'listos') && (
          <div className="flex-[3] bg-gray-900/50 rounded-2xl border border-gray-800 flex flex-col overflow-hidden">
            {!isMobile && (
              <div className="bg-gray-800/80 py-2 border-b border-gray-700">
                <h2 className="text-center text-sm font-black text-gray-400 uppercase tracking-widest">
                  Listos / Esperando Retiro
                </h2>
              </div>
            )}
            
            <div className="flex-1 p-3 flex flex-col gap-3 overflow-y-auto custom-scrollbar">
              {listos.length === 0 ? (
                <p className="text-center text-gray-600 font-bold col-span-full mt-10 uppercase text-sm">Sin órdenes listas</p>
              ) : (
                listos.map((orden) => (
                  <div 
                    key={orden.id}
                    className="bg-gray-800 p-3 rounded-lg border-l-4 border-green-500 flex justify-between items-center shadow-md"
                  >
                    <div>
                      <h3 className="text-xl font-black text-white">#{orden.numeroTicket}</h3>
                      <p className="text-xs font-bold text-gray-400 uppercase truncate max-w-[100px]">{orden.nombreCliente}</p>
                    </div>
                    
                    <button 
                      onClick={() => orden.id !== undefined && cambiarEstado(orden.id, 'Entregado')}
                      className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-2 rounded font-black text-[10px] uppercase transition-colors"
                    >
                      Entregar
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};