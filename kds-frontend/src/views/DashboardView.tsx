import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { obtenerOrdenes, realizarCierreCaja } from '../services/api';
import type { OrdenDto } from '../types';
import * as XLSX from 'xlsx';

export const DashboardView = () => {
  const navigate = useNavigate();
  const [ordenes, setOrdenes] = useState<OrdenDto[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const data = await obtenerOrdenes();
      setOrdenes(data);
    } catch (error) {
      console.error("Error cargando historial:", error);
      toast.error("Error al cargar los datos");
    } finally {
      setCargando(false);
    }
  };

  const exportarExcel = () => {
    if(ordenes.length === 0) {
      toast.info("No hay datos para exportar");
      return;
    }
    const worksheetData = ordenes.map(orden => ({
      Ticket: orden.numeroTicket,
      Cliente: orden.nombreCliente,
      Estado: orden.estado,
      Total: orden.items?.reduce((sum, item) => sum + (item.precioUnitario * item.cantidad), 0) || 0,
      Hora: orden.fechaCreacion ? new Date(orden.fechaCreacion).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte de Ventas");
    const fechaHoy = new Date().toLocaleDateString().replace(/\//g, '-');
    XLSX.writeFile(workbook, `Reporte_Ventas_${fechaHoy}.xlsx`);
    toast.success("Reporte exportado");
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const ingresosTotales = ordenes
    .filter(o => o.estado === 'Entregado')
    .reduce((totalOrden, orden) => {
      const totalItems = orden.items?.reduce((sum, item) => sum + (item.precioUnitario * item.cantidad), 0) || 0;
      return totalOrden + totalItems;
    }, 0);

  const ticketsCompletados = ordenes.filter(o => o.estado === 'Entregado').length;
  const ticketsEnProceso = ordenes.filter(o => o.estado === 'Pendiente' || o.estado === 'Listo').length;

  const handleCierreCaja = () => {
    if (confirm('¿Estás seguro de que deseas hacer el Cierre de Caja?')) {
      realizarCierreCaja()
        .then(() => {
          toast.success('Cierre exitoso.');
          cargarDatos();
        })
        .catch(() => toast.error('Error en el cierre.'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      
      
      <header className="bg-gray-900 text-white px-4 md:px-6 py-4 flex flex-col md:flex-row justify-between items-center shadow-md z-10 gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
          <div onClick={() => navigate('/')} className="cursor-pointer opacity-80 hover:opacity-100">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/120px-Burger_King_2020.svg.png" 
              className="h-8 md:h-10" alt="Logo" 
            />
          </div>
          <h1 className="text-lg md:text-xl font-black tracking-widest uppercase">
            Admin <span className="text-bk-red">Dashboard</span>
          </h1>
        </div>
        
        
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={exportarExcel} className="flex-1 md:flex-none bg-bk-red hover:bg-red-700 px-3 py-2 rounded-lg font-bold text-xs md:text-sm transition-colors text-white uppercase">
            📊 Excel
          </button>
          <button onClick={cargarDatos} className="flex-1 md:flex-none bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-lg font-bold text-xs md:text-sm transition-colors border border-gray-700 uppercase">
            🔄 Refresh
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
        
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-bk-green text-center">
            <span className="text-gray-400 font-bold uppercase text-xs">Ventas (Entregados)</span>
            <div className="text-4xl font-black text-bk-green mt-1">${ingresosTotales}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-blue-500 text-center">
            <span className="text-gray-400 font-bold uppercase text-xs">Tickets Listos</span>
            <div className="text-4xl font-black text-gray-800 mt-1">{ticketsCompletados}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-bk-red text-center sm:col-span-2 md:col-span-1">
            <span className="text-gray-400 font-bold uppercase text-xs">En Preparación</span>
            <div className="text-4xl font-black text-bk-red mt-1">{ticketsEnProceso}</div>
          </div>
        </div>

        
        <div className="flex flex-col lg:flex-row gap-6 flex-1">
          
          <div className="flex-[3] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="bg-gray-50 py-3 px-6 border-b border-gray-200">
              <h2 className="font-black text-gray-700 uppercase tracking-widest text-sm">Historial Reciente</h2>
            </div>
            
            <div className="flex-1 overflow-auto">
              {cargando ? (
                <p className="text-center py-10 text-gray-400 font-bold">Cargando...</p>
              ) : (
                <>
                  
                  <table className="hidden sm:table w-full text-left">
                    <thead className="bg-gray-50 text-gray-400 uppercase text-[10px] font-black border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-3">Ticket</th>
                        <th className="px-6 py-3">Cliente</th>
                        <th className="px-6 py-3">Estado</th>
                        <th className="px-6 py-3">Total</th>
                        <th className="px-6 py-3">Hora</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {ordenes.slice().reverse().map(orden => (
                        <tr key={orden.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-black">#{orden.numeroTicket}</td>
                          <td className="px-6 py-4 font-bold text-gray-600 truncate max-w-[150px]">{orden.nombreCliente}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase 
                              ${orden.estado === 'Entregado' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {orden.estado}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-black text-bk-green">
                            ${orden.items?.reduce((sum, i) => sum + (i.precioUnitario * i.cantidad), 0) || 0}
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-400">
                            {orden.fechaCreacion ? new Date(orden.fechaCreacion).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  
                  <div className="sm:hidden flex flex-col divide-y divide-gray-100">
                    {ordenes.slice().reverse().map(orden => (
                      <div key={orden.id} className="p-4 flex justify-between items-center active:bg-gray-50">
                        <div className="flex flex-col">
                          <span className="font-black text-bk-brown">#{orden.numeroTicket}</span>
                          <span className="text-xs font-bold text-gray-500 uppercase">{orden.nombreCliente}</span>
                          <span className="text-[10px] text-gray-400 italic">
                            {orden.fechaCreacion ? new Date(orden.fechaCreacion).toLocaleTimeString() : '--:--'}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-bk-green">
                            ${orden.items?.reduce((sum, i) => sum + (i.precioUnitario * i.cantidad), 0) || 0}
                          </div>
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded 
                            ${orden.estado === 'Entregado' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {orden.estado}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          
          <div className="lg:w-80 flex flex-col gap-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <h2 className="font-black text-gray-700 uppercase tracking-widest text-sm mb-4 border-b border-gray-100 pb-2">Finalizar Turno</h2>
              <p className="text-xs text-gray-500 mb-6 font-medium leading-relaxed">
                Al realizar el cierre, todas las órdenes serán archivadas y el dashboard volverá a cero para el próximo turno.
              </p>
              <button 
                onClick={handleCierreCaja}
                className="w-full bg-bk-brown hover:bg-black text-white font-black py-4 rounded-xl uppercase tracking-widest transition-all shadow-md active:scale-95 text-sm"
              >
                🔒 Realizar Cierre
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};