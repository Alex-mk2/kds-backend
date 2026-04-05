import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { obtenerOrdenes } from '../services/api';
import type { OrdenDto } from '../types';
import { realizarCierreCaja } from '../services/api';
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
      toast.error("Error al cargar los datos del dashboard");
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
    XLSX.writeFile(workbook, `Dashboard_Ordenes_${new Date().toISOString().slice(0,10)}.xlsx`);
    const fechaHoy = new Date().toLocaleDateString().replace(/\//g, '-');
    XLSX.writeFile(workbook, `Reporte_Ventas_${fechaHoy}.xlsx`);
    toast.success("Reporte exportado exitosamente");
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
    if (confirm('¿Estás seguro de que deseas hacer el Cierre de Caja? Esto archivará todas las órdenes del día.')) {
      realizarCierreCaja()
        .then(() => {
          toast.success('Cierre de caja realizado con éxito.');
          cargarDatos();
        })
        .catch((error) => {
          console.error("Error al realizar cierre de caja:", error);
          toast.error('Error al realizar el cierre de caja.');
        });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      
      {/* HEADER ADMIN */}
      <header className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center shadow-md z-10">
        <div className="flex items-center gap-4">
          <div 
            onClick={() => navigate('/')}
            className="cursor-pointer opacity-50 hover:opacity-100 transition-opacity"
            title="Volver al Selector"
          >
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/120px-Burger_King_2020.svg.png" 
              alt="Logo" 
              className="h-10 grayscale hover:grayscale-0"
            />
          </div>
          <h1 className="text-xl md:text-2xl font-black tracking-widest uppercase">
            Panel de <span className="text-bk-red">Administración</span>
          </h1>
        </div>
        <div className="flex gap-4 items-center">
          <button onClick={exportarExcel} className="bg-bk-red hover:bg-red-700 px-4 py-2 rounded-lg font-bold text-sm transition-colors text-white">
            📊 Exportar Excel
          </button>
          <button onClick={cargarDatos} className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-bold text-sm transition-colors border border-gray-700">
            🔄 Refrescar
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center border-b-4 border-bk-green">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-sm mb-2">Ingresos del Día</span>
            <span className="text-5xl font-black text-bk-green">${ingresosTotales}</span>
            <span className="text-xs text-gray-400 mt-2">Solo tickets entregados</span>
          </div>

          {/* Tarjeta de Tickets Completados */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center border-b-4 border-blue-500">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-sm mb-2">Tickets Completados</span>
            <span className="text-5xl font-black text-gray-800">{ticketsCompletados}</span>
            <span className="text-xs text-gray-400 mt-2">Atendidos exitosamente</span>
          </div>

          {/* Tarjeta de Tickets en Proceso */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center border-b-4 border-bk-red">
            <span className="text-gray-400 font-bold uppercase tracking-wider text-sm mb-2">En Preparación</span>
            <span className="text-5xl font-black text-bk-red">{ticketsEnProceso}</span>
            <span className="text-xs text-gray-400 mt-2">Pendientes y Listos</span>
          </div>
        </div>

        {/* ZONA INFERIOR: TABLA Y ACCIONES */}
        <div className="flex flex-col lg:flex-row gap-6 flex-1">
          
          {/* Tabla de Historial */}
          <div className="flex-[3] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="bg-gray-50 py-3 px-6 border-b border-gray-200">
              <h2 className="font-black text-gray-700 uppercase tracking-widest">Historial de Órdenes</h2>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {cargando ? (
                <p className="text-center text-gray-500 font-bold mt-10">Cargando datos...</p>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-100 text-gray-400 uppercase text-xs tracking-wider">
                      <th className="pb-3 pl-2">Ticket</th>
                      <th className="pb-3">Cliente</th>
                      <th className="pb-3">Estado</th>
                      <th className="pb-3">Total</th>
                      <th className="pb-3">Hora</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenes.slice().reverse().map(orden => {
                      const totalOrden = orden.items?.reduce((sum, item) => sum + (item.precioUnitario * item.cantidad), 0) || 0;
                      return (
                        <tr key={orden.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="py-3 pl-2 font-black text-gray-800">#{orden.numeroTicket}</td>
                          <td className="py-3 font-bold text-gray-600 uppercase">{orden.nombreCliente}</td>
                          <td className="py-3">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase
                              ${orden.estado === 'Entregado' ? 'bg-green-100 text-green-700' : 
                                orden.estado === 'Listo' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                              {orden.estado}
                            </span>
                          </td>
                          <td className="py-3 font-black text-bk-green">${totalOrden}</td>
                          <td className="py-3 text-sm text-gray-500 font-medium">
                            {orden.fechaCreacion ? new Date(orden.fechaCreacion).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Panel Lateral de Acciones (Cierre de Caja) */}
          <div className="flex-[1] flex flex-col gap-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col">
              <h2 className="font-black text-gray-700 uppercase tracking-widest mb-4 border-b border-gray-100 pb-2">Acciones de Turno</h2>
              <p className="text-sm text-gray-500 mb-6 font-medium">
                Al realizar el cierre de caja, se calcularán los totales finales y las órdenes activas se archivarán para comenzar un nuevo turno limpio.
              </p>
              <button 
                onClick={handleCierreCaja}
                className="w-full bg-bk-brown hover:bg-gray-800 text-white font-black py-4 rounded-xl uppercase tracking-widest transition-all shadow-md active:scale-95"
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