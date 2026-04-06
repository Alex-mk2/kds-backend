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
    <div className={`px-2 py-1 rounded text-[10px] font-black shadow border flex items-center gap-1 ${colorClass}`}>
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
      debug: (str) => console.log(str), 
      onConnect: () => {
        console.log('¡Túnel KDS Operativo! ⚡');
        stompClient.subscribe('/topic/ordenes', (mensaje) => {
          const ordenActualizada = JSON.parse(mensaje.body);
          setOrdenes((ordenesActuales) => {
            const index = ordenesActuales.findIndex(o => o.id === ordenActualizada.id);
            if (index !== -1) {
              const nuevas = [...ordenesActuales];
              nuevas[index] = ordenActualizada;
              return nuevas;
            }
            return [...ordenesActuales, ordenActualizada];
          });
        });
      }
    });

    stompClient.activate();
    return () => { stompClient.deactivate(); };
  }, []);


  const cambiarEstado = async (id: number, nuevoEstado: string) => {
    const copiaOriginal = [...ordenes];
    setOrdenes(prev => prev.map(o => o.id === id ? { ...o, estado: nuevoEstado } : o));

    
    try {
      await actualizarEstadoOrden(id, nuevoEstado);
    } catch (error) {
      console.error(`Error:`, error);
      setOrdenes(copiaOriginal);
      toast.error("Error de conexión. Intenta de nuevo.");
    }
  };

  const enPreparacion = ordenes.filter(o => o.estado === 'Pendiente').sort((a, b) => (a.id || 0) - (b.id || 0)); 
  const listos = ordenes.filter(o => o.estado === 'Listo').sort((a, b) => (a.id || 0) - (b.id || 0)); 

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col overflow-hidden font-sans text-gray-200">
      
      {/* HEADER TÉCNICO */}
      <header className="bg-gray-900 py-3 px-6 border-b border-gray-800 flex justify-between items-center shadow-md z-10">
        <div className="flex items-center gap-4">
          <div onClick={() => navigate('/')} className="cursor-pointer hover:bg-gray-800 p-2 rounded-lg transition-colors">
            <span className="text-2xl">🍔</span>
          </div>
          <h1 className="text-xl font-black text-gray-400 uppercase tracking-widest">
            KDS <span className="text-white">Cocina</span>
          </h1>
        </div>
      </header>

      {/* TABS PARA MÓVIL */}
      {isMobile && (
        <div className="flex p-3 gap-2 bg-gray-900 border-b border-gray-800">
          <button 
            onClick={() => setVistaActiva('pendientes')}
            className={`flex-1 py-3 rounded-lg font-black uppercase text-xs border ${vistaActiva === 'pendientes' ? 'bg-red-900/40 text-red-400 border-red-500/50' : 'bg-gray-800 text-gray-500 border-gray-700'}`}
          >
            Preparando ({enPreparacion.length})
          </button>
          <button 
            onClick={() => setVistaActiva('listos')}
            className={`flex-1 py-3 rounded-lg font-black uppercase text-xs border ${vistaActiva === 'listos' ? 'bg-green-900/40 text-green-400 border-green-500/50' : 'bg-gray-800 text-gray-500 border-gray-700'}`}
          >
            Listos ({listos.length})
          </button>
        </div>
      )}
      
      <main className="flex-1 p-4 flex flex-col lg:flex-row gap-4 overflow-hidden">
        
        {/* COLUMNA PENDIENTES */}
        {(!isMobile || vistaActiva === 'pendientes') && (
          <div className="flex-[7] bg-gray-900/50 rounded-2xl border border-gray-800 flex flex-col overflow-hidden">
            <div className="flex-1 p-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 content-start overflow-y-auto custom-scrollbar">
              {enPreparacion.map((orden) => (
                <div key={orden.id} className="bg-gray-800 p-3 rounded-xl border-t-4 border-red-600 shadow-md flex flex-col h-full">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex gap-1">
                      <span className="bg-gray-700 text-gray-300 text-[8px] font-bold px-1.5 py-0.5 rounded">{orden.origen}</span>
                      <span className="bg-blue-900/50 text-blue-400 text-[8px] font-bold px-1.5 py-0.5 rounded">{orden.destino}</span>
                    </div>
                    <TemporizadorSLA fechaCreacion={orden.fechaCreacion} />
                  </div>
                  <div className="flex justify-between items-baseline border-b border-gray-700 pb-2 mb-2">
                    <h3 className="text-3xl font-black text-white">#{orden.numeroTicket}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase">{orden.nombreCliente}</p>
                  </div>
                  <ul className="flex-1 space-y-1 mb-3">
                    {orden.items?.map((item, idx) => (
                      <li key={idx} className="text-sm font-medium text-gray-300 flex gap-2 bg-gray-950/40 p-1.5 rounded">
                        <span className="text-red-400 font-black">{item.cantidad}x</span>
                        <span>{item.nombreProducto}</span>
                      </li>
                    ))}
                  </ul>
                  <button 
                    onClick={() => cambiarEstado(orden.id!, 'Listo')}
                    className="w-full bg-red-600 hover:bg-red-500 text-white py-3 rounded font-black uppercase text-xs tracking-widest transition-all active:scale-95"
                  >
                    TERMINAR PEDIDO
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COLUMNA LISTOS */}
        {(!isMobile || vistaActiva === 'listos') && (
          <div className="flex-[3] bg-gray-900/50 rounded-2xl border border-gray-800 flex flex-col overflow-hidden">
            <div className="flex-1 p-3 flex flex-col gap-3 overflow-y-auto">
              {listos.map((orden) => (
                <div key={orden.id} className="bg-gray-800 p-4 rounded-lg border-l-4 border-green-500 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-black text-white">#{orden.numeroTicket}</h3>
                    <p className="text-[10px] font-bold text-gray-500 uppercase">{orden.nombreCliente}</p>
                  </div>
                  <button 
                    onClick={() => cambiarEstado(orden.id!, 'Entregado')}
                    className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded font-black text-[10px] uppercase transition-all"
                  >
                    ENTREGAR
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};