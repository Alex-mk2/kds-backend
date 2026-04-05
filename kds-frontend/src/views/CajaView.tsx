import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { OrdenDto, OrdenItemDto, Producto } from '../types';
import { crearOrden, obtenerProductos } from '../services/api';
import { toast } from 'react-toastify';

export const CajaView = () => {
  const navigate = useNavigate();
  const [numero, setNumero] = useState('');
  const [nombre, setNombre] = useState('');
  const [origen, setOrigen] = useState('LOCAL');
  const [destino, setDestino] = useState('COMEDOR');
  const [carrito, setCarrito] = useState<OrdenItemDto[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [menu, setMenu] = useState<Producto[]>([]);
  const [cargandoMenu, setCargandoMenu] = useState(true);
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');


  useEffect(() => {
    const cargarMenu = async () => {
      try {
        const productosDB = await obtenerProductos();
        setMenu(productosDB);
      } catch (error) {
        console.error("Error al cargar el menú:", error);
        toast.error("Error al cargar el menú desde el servidor.");
      } finally {
        setCargandoMenu(false);
      }
    };
    cargarMenu();
  }, []);

  
  const categoriasUnicas = ['Todas', ...Array.from(new Set(menu.map(p => p.categoria)))];
  const menuFiltrado = categoriaActiva === 'Todas' 
    ? menu 
    : menu.filter(p => p.categoria === categoriaActiva);

  
  const agregarAlCarrito = (producto: Producto) => {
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

  const quitarDelCarrito = (nombreProducto: string) => {
    setCarrito(carrito.filter(item => item.nombreProducto !== nombreProducto));
  };

  const vaciarCarrito = () => setCarrito([]);

  const totalCarrito = carrito.reduce((total, item) => total + (item.precioUnitario * item.cantidad), 0);

  const handleAñadir = async () => {
    const numeroParsed = parseInt(numero);

    if (!numero || numeroParsed <= 0 || !nombre) {
      toast.warning('Faltan datos del cliente o el ticket es inválido.');
      return;
    }

    if (carrito.length === 0) {
      toast.warning('¡El carrito está vacío! Agrega productos antes de enviar.');
      return;
    }

    setEnviando(true);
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
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-bk-cream flex flex-col font-sans selection:bg-bk-red selection:text-white">
      
      
      <header className="bg-bk-brown px-6 py-3 flex justify-between items-center shadow-lg z-20 border-b-4 border-bk-red">
        <div className="flex items-center gap-4">
          <div 
            onClick={() => navigate('/')}
            className="cursor-pointer opacity-40 hover:opacity-100 transition-opacity"
            title="Volver al Selector"
          >
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/120px-Burger_King_2020.svg.png" 
              alt="BK Logo" 
              className="h-10 grayscale hover:grayscale-0"
            />
          </div>
          <h1 className="text-white text-xl md:text-2xl font-black tracking-widest uppercase">
            Terminal <span className="text-bk-red">Caja 01</span>
          </h1>
        </div>
        <div className="text-gray-400 font-bold text-sm hidden md:block">
          Sesión Activa | Turno Día
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row p-4 gap-4 overflow-hidden overflow-y-auto lg:overflow-y-hidden">
        
        
        <div className="w-full lg:w-[65%] bg-white rounded-2xl shadow-md p-5 flex flex-col min-h-[400px] lg:min-h-0 border border-gray-100">
          <div className="flex justify-between items-end mb-4 border-b-2 border-gray-100 pb-2">
            <h2 className="text-2xl font-black text-bk-brown uppercase tracking-tight">Menú de Productos</h2>
          </div>
          
          
          {!cargandoMenu && (
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2 custom-scrollbar">
              {categoriasUnicas.map(categoria => (
                <button
                  key={categoria}
                  onClick={() => setCategoriaActiva(categoria)}
                  className={`px-4 py-2 rounded-full font-bold text-sm transition-colors whitespace-nowrap border-2 
                    ${categoriaActiva === categoria 
                      ? 'bg-bk-red text-white border-bk-red' 
                      : 'bg-white text-gray-500 border-gray-200 hover:border-bk-red hover:text-bk-red'}`}
                >
                  {categoria}
                </button>
              ))}
            </div>
          )}
          
          
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-2 custom-scrollbar">
            {cargandoMenu ? (
              <div className="col-span-full text-center text-gray-400 font-bold py-10">
                Cargando menú desde el servidor... 🍔
              </div>
            ) : (
              menuFiltrado.map(prod => (
                <button 
                  key={prod.id} 
                  onClick={() => agregarAlCarrito(prod)}
                  className="bg-white border-2 border-gray-200 hover:border-bk-red hover:bg-red-50 rounded-2xl p-4 text-center transition-all active:scale-95 shadow-sm hover:shadow-md flex flex-col justify-center min-h-[130px] group"
                >
                  <h3 className="font-black text-gray-700 group-hover:text-bk-brown text-lg leading-tight">{prod.nombre}</h3>
                  <p className="bg-gray-100 group-hover:bg-white text-gray-600 font-black mt-3 px-3 py-1 rounded-full text-sm self-center border border-gray-200">
                    ${prod.precio}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
        <div className="w-full lg:w-[35%] bg-white rounded-2xl shadow-xl flex flex-col border border-gray-200 overflow-hidden lg:h-full relative">
          
          <div className="p-4 bg-gray-50 border-b-2 border-dashed border-gray-300 z-10">
            <h2 className="text-center text-lg font-black text-gray-800 uppercase tracking-widest mb-4">
              Ticket de Orden
            </h2>
            
            <div className="flex gap-2 mb-3">
              <input type="number" placeholder="N°" value={numero} onChange={e => setNumero(e.target.value)} className="w-1/4 p-3 border border-gray-300 focus:border-bk-red rounded-lg font-black outline-none text-center text-lg transition-colors bg-white" />
              <input type="text" placeholder="Nombre Cliente" value={nombre} onChange={e => setNombre(e.target.value.toUpperCase())} className="w-3/4 p-3 border border-gray-300 focus:border-bk-red rounded-lg font-bold outline-none text-lg transition-colors bg-white uppercase placeholder:normal-case" />
            </div>
            
            <div className="flex flex-col xl:flex-row gap-2">
              <div className="flex rounded-lg overflow-hidden flex-1 shadow-sm border border-gray-300">
                <button onClick={() => setOrigen('LOCAL')} className={`flex-1 text-xs font-black py-2.5 transition-colors ${origen === 'LOCAL' ? 'bg-bk-brown text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>CAJA</button>
                <button onClick={() => setOrigen('APP')} className={`flex-1 text-xs font-black py-2.5 transition-colors ${origen === 'APP' ? 'bg-bk-brown text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>APP</button>
              </div>
              <div className="flex rounded-lg overflow-hidden flex-1 shadow-sm border border-gray-300">
                <button onClick={() => setDestino('COMEDOR')} className={`flex-1 text-xs font-black py-2.5 transition-colors ${destino === 'COMEDOR' ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>COMEDOR</button>
                <button onClick={() => setDestino('LLEVAR')} className={`flex-1 text-xs font-black py-2.5 transition-colors ${destino === 'LLEVAR' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>LLEVAR</button>
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-[#fafafa]">
            {carrito.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-40">
                <span className="text-6xl mb-4 grayscale">🍔</span>
                <p className="font-black text-gray-500 text-center uppercase tracking-wider">Orden Vacía</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {carrito.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-start bg-white p-3 rounded-xl border border-gray-200 shadow-sm group">
                    <div className="flex items-start gap-3">
                      <span className="bg-bk-red text-white text-sm font-black w-7 h-7 flex items-center justify-center rounded-lg shadow-sm shrink-0">
                        {item.cantidad}
                      </span>
                      <div>
                        <p className="font-bold text-gray-800 leading-tight">{item.nombreProducto}</p>
                        <p className="text-xs text-gray-400 font-bold mt-0.5">${item.precioUnitario} c/u</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-gray-700">${item.precioUnitario * item.cantidad}</span>
                      <button 
                        onClick={() => quitarDelCarrito(item.nombreProducto)}
                        className="text-gray-300 hover:text-red-500 transition-colors bg-gray-50 hover:bg-red-50 rounded p-1 opacity-0 group-hover:opacity-100"
                        title="Quitar"
                      >
                        ❌
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-5 bg-white border-t-2 border-dashed border-gray-300 shadow-[0_-10px_15px_-5px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-end mb-4">
              <span className="text-sm font-black text-gray-400 uppercase tracking-widest">Total a pagar</span>
              <span className="text-4xl font-black text-bk-green">${totalCarrito}</span>
            </div>
            
            <button 
              onClick={handleAñadir}
              disabled={enviando || carrito.length === 0}
              className={`w-full py-4 rounded-xl font-black text-xl uppercase tracking-widest transition-all flex items-center justify-center gap-2
                ${enviando || carrito.length === 0 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'bg-bk-green hover:bg-green-600 text-white shadow-lg active:scale-95 hover:-translate-y-1'
                }`}
            >
              {enviando ? 'PROCESANDO...' : '💰 CONFIRMAR Y ENVIAR'}
            </button>
            
            <button 
              onClick={vaciarCarrito}
              disabled={carrito.length === 0}
              className="w-full mt-3 text-gray-400 hover:text-red-500 font-bold py-2 transition-colors text-xs uppercase tracking-wider disabled:opacity-50"
            >
              Cancelar orden actual
            </button>
          </div>

        </div>
      </main>
    </div>
  );
};