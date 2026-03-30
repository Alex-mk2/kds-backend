import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { OrdenDto, OrdenItemDto } from '../types';
import { crearOrden } from '../services/api';
import { toast } from 'react-toastify';

const MENU = [
  { id: 1, nombre: 'Whopper Clásica', precio: 5990 },
  { id: 2, nombre: 'Whopper Veggie', precio: 6490 },
  { id: 3, nombre: 'Papas Fritas Grandes', precio: 2500 },
  { id: 4, nombre: 'Aros de Cebolla', precio: 2800 },
  { id: 5, nombre: 'Bebida Coca-Cola', precio: 1900 },
  { id: 6, nombre: 'Helado Sundae', precio: 1500 },
];

export const CajaView = () => {
  const [numero, setNumero] = useState('');
  const [nombre, setNombre] = useState('');
  const [origen, setOrigen] = useState('LOCAL');
  const [destino, setDestino] = useState('COMEDOR');
  
  const [carrito, setCarrito] = useState<OrdenItemDto[]>([]);

  const agregarAlCarrito = (producto: typeof MENU[0]) => {
    const itemExistente = carrito.find(item => item.nombreProducto === producto.nombre);
    if (itemExistente) {
      setCarrito(carrito.map(item => 
        item.nombreProducto === producto.nombre 
          ? { ...item, cantidad: item.cantidad + 1 } 
          : item
      ));
    } else {
      setCarrito([...carrito, { nombreProducto: producto.nombre, cantidad: 1, precioUnitario: producto.precio }]);
    }
  };

  const vaciarCarrito = () => setCarrito([]);

  const totalCarrito = carrito.reduce((total, item) => total + (item.precioUnitario * item.cantidad), 0);

  const handleAñadir = async () => {
    const numeroParsed = parseInt(numero);

    if (!numero || numeroParsed <= 0 || !nombre) {
      toast.error('Faltan datos del cliente o el ticket es inválido.');
      return;
    }

    if (carrito.length === 0) {
      toast.error('¡El carrito está vacío! Agrega productos antes de enviar.');
      return;
    }

    const nuevaOrden: OrdenDto = {
      numeroTicket: numeroParsed,
      nombreCliente: nombre,
      estado: 'Pendiente',
      origen: origen,
      destino: destino,
      items: carrito
    };

    try {
      const ordenGuardada = await crearOrden(nuevaOrden);
      toast.success(`¡Ticket #${ordenGuardada.numeroTicket} enviado a cocina con éxito!`);
      setNumero('');
      setNombre('');
      vaciarCarrito();
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
      toast.error(`Error de red: ${errorMessage}`);
    }
  };

  return (
    <div className="min-h-screen bg-bk-cream flex flex-col font-sans">
      
      <header className="bg-bk-brown px-5 py-4 flex justify-between items-center shadow-md z-10">
        <h1 className="text-white text-xl md:text-2xl font-black tracking-widest uppercase">Terminal Caja 01</h1>
        <Link to="/" className="bg-white/10 text-white px-3 py-2 md:px-4 text-sm md:text-base rounded-lg font-bold hover:bg-white/20 transition border border-white/20">
          👀 Ver Cocina
        </Link>
      </header>

      {/* AQUÍ ESTÁ LA MAGIA RESPONSIVA DEL MAIN */}
      <main className="flex-1 flex flex-col lg:flex-row p-4 gap-4 overflow-hidden overflow-y-auto lg:overflow-y-hidden">
        
        {/* LADO IZQUIERDO: EL MENÚ GRID (W-FULL EN MÓVIL) */}
        <div className="w-full lg:w-2/3 bg-white rounded-2xl shadow-md p-5 flex flex-col min-h-[400px] lg:min-h-0">
          <h2 className="text-2xl font-black text-bk-brown mb-4 uppercase tracking-tight">Menú</h2>
          {/* Grid de productos: 1 col en móvil muy chico, 2 en pantallas medias, 3 en grandes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-2">
            {MENU.map(prod => (
              <button 
                key={prod.id} 
                onClick={() => agregarAlCarrito(prod)}
                className="bg-bk-cream border-2 border-transparent hover:border-bk-red rounded-xl p-4 text-center transition-all active:scale-95 shadow-sm flex flex-col justify-center min-h-[120px]"
              >
                <h3 className="font-bold text-bk-brown text-lg leading-tight">{prod.nombre}</h3>
                <p className="text-bk-red font-black mt-2 text-xl">${prod.precio}</p>
              </button>
            ))}
          </div>
        </div>

        {/* LADO DERECHO: LA BOLETA (W-FULL EN MÓVIL CON BORDE ARRIBA) */}
        <div className="w-full lg:w-1/3 bg-white rounded-2xl shadow-md flex flex-col border-t-8 lg:border-t-0 lg:border-l-8 border-bk-red overflow-hidden lg:h-full">
          
          <div className="p-4 bg-gray-50 border-b border-gray-200 shadow-sm z-10">
            <h2 className="text-sm font-black text-gray-400 mb-3 uppercase tracking-wider">Datos de la Orden</h2>
            <div className="flex gap-2 mb-3">
              <input type="number" placeholder="N°" value={numero} onChange={e => setNumero(e.target.value)} className="w-1/4 p-3 border-none shadow-inner rounded-md font-bold outline-none text-center text-lg" />
              <input type="text" placeholder="Nombre Cliente" value={nombre} onChange={e => setNombre(e.target.value.toUpperCase())} className="w-3/4 p-3 border-none shadow-inner rounded-md font-bold outline-none text-lg" />
            </div>
            
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2">
              <div className="flex rounded-md overflow-hidden flex-1 shadow-inner bg-gray-200 p-1 gap-1">
                <button onClick={() => setOrigen('LOCAL')} className={`flex-1 text-xs font-bold py-2 rounded ${origen === 'LOCAL' ? 'bg-color-caja text-white shadow' : 'text-gray-500 hover:bg-gray-300'}`}>CAJA</button>
                <button onClick={() => setOrigen('APP')} className={`flex-1 text-xs font-bold py-2 rounded ${origen === 'APP' ? 'bg-color-app text-white shadow' : 'text-gray-500 hover:bg-gray-300'}`}>APP</button>
              </div>
              <div className="flex rounded-md overflow-hidden flex-1 shadow-inner bg-gray-200 p-1 gap-1">
                <button onClick={() => setDestino('COMEDOR')} className={`flex-1 text-xs font-bold py-2 rounded ${destino === 'COMEDOR' ? 'bg-gray-600 text-white shadow' : 'text-gray-500 hover:bg-gray-300'}`}>COMEDOR</button>
                <button onClick={() => setDestino('LLEVAR')} className={`flex-1 text-xs font-bold py-2 rounded ${destino === 'LLEVAR' ? 'bg-blue-500 text-white shadow' : 'text-gray-500 hover:bg-gray-300'}`}>LLEVAR</button>
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-white min-h-[200px]">
            {carrito.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-50">
                <span className="text-4xl mb-2">🛒</span>
                <p className="font-bold text-gray-400 text-center text-sm md:text-base">Bandeja vacía.<br/>Selecciona productos.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {carrito.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-center bg-bk-cream/50 p-3 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <span className="bg-bk-brown text-white text-sm font-bold w-7 h-7 flex items-center justify-center rounded-md shadow-sm">{item.cantidad}</span>
                      <span className="font-bold text-gray-700 text-sm md:text-base">{item.nombreProducto}</span>
                    </div>
                    <span className="font-black text-bk-red text-sm md:text-base">${item.precioUnitario * item.cantidad}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <div className="flex justify-between items-end mb-4 px-2">
              <span className="text-sm md:text-lg font-bold text-gray-500 uppercase">Total a pagar</span>
              <span className="text-3xl md:text-4xl font-black text-bk-red">${totalCarrito}</span>
            </div>
            <button 
              onClick={handleAñadir}
              className="w-full bg-bk-green text-white py-3 md:py-4 rounded-xl font-black text-lg md:text-xl hover:scale-[1.02] transition-transform shadow-lg tracking-wide"
            >
              CONFIRMAR Y ENVIAR
            </button>
            <button 
              onClick={vaciarCarrito}
              className="w-full mt-3 text-gray-400 font-bold py-2 hover:text-red-500 transition-colors text-xs md:text-sm"
            >
              Cancelar orden actual
            </button>
          </div>

        </div>
      </main>
    </div>
  );
};