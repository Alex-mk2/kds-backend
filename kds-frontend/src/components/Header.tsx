import { useState } from "react";
import type { OrdenDto } from "../types"; // <-- Usamos "type" como buenos ingenieros
import { crearOrden } from "../services/api";
import { toast } from "react-toastify";


//Este es el Header que se muestra en ambas pantallas (Cocina y Caja)
export const Header = () => {
  const [numero, setNumero] = useState('');
  const [nombre, setNombre] = useState('');
  const [origen, setOrigen] = useState('LOCAL'); 
  const [destino, setDestino] = useState('COMEDOR');

  const handleAñadir = async () => {
    if (!numero || !nombre) {
      toast.error('¡Compañero, faltan datos para crear la orden!');
      return;
    }

    const numeroInt = parseInt(numero);
    if (isNaN(numeroInt) || numeroInt <= 0) {
      toast.error('El número del ticket debe ser un entero positivo');
      return;
    }

    const nuevaOrden: OrdenDto = {
      numeroTicket: parseInt(numero),
      nombreCliente: nombre,
      estado: 'Pendiente',
      origen: origen,
      destino: destino,
      items: [
        {
          nombreProducto: 'Whopper Veggie',
          cantidad: 1,
          precioUnitario: 5990
        }
      ]
    };

    try {
      //Llamamos al backend y esperamos la respuesta
      const ordenGuardada = await crearOrden(nuevaOrden);
      console.log("✅ Orden guardada en MySQL:", ordenGuardada);
      
      toast.success(`¡Ticket #${ordenGuardada.numeroTicket} enviado a cocina con éxito!`);
      
      setNumero('');
      setNombre('');
    } catch (error) {
      console.error("❌ Error conectando al backend:", error);
      toast.error("Error: ¿Está corriendo el servidor de Spring Boot?");
    }
  };
  return (
    <header className="bg-bk-brown px-5 py-3 flex justify-between items-center shadow-md z-50 relative">
      <div className="flex gap-2 items-center">
        {/* INPUT NÚMERO */}
        <input 
          type="number" 
          placeholder="N°" 
          value={numero}
          onChange={(e) => setNumero(e.target.value)}
          className="p-3 rounded-lg border-none w-24 text-lg font-bold outline-none"
        />
        
        {/* INPUT NOMBRE */}
        <input 
          type="text" 
          placeholder="Nombre" 
          value={nombre}
          onChange={(e) => setNombre(e.target.value.toUpperCase())}
          className="p-3 rounded-lg border-none w-32 text-lg font-bold outline-none"
        />
        
        {/* SELECTOR DE ORIGEN */}
        <div className="flex gap-1 bg-black/20 p-1 rounded-xl">
          <button 
            onClick={() => setOrigen('LOCAL')}
            className={`px-3 py-2 border-none rounded-md text-xs text-white font-bold transition-all bg-color-caja ${origen === 'LOCAL' ? 'opacity-100 scale-105' : 'opacity-40'}`}
          >
            CAJA
          </button>
          <button 
            onClick={() => setOrigen('ATM')}
            className={`px-3 py-2 border-none rounded-md text-xs text-white font-bold transition-all bg-color-atm ${origen === 'ATM' ? 'opacity-100 scale-105' : 'opacity-40'}`}
          >
            ATM
          </button>
          <button 
            onClick={() => setOrigen('APP')}
            className={`px-3 py-2 border-none rounded-md text-xs text-white font-bold transition-all bg-color-app ${origen === 'APP' ? 'opacity-100 scale-105' : 'opacity-40'}`}
          >
            APP
          </button>
        </div>

        {/* SELECTOR DESTINO (Visual por ahora) */}
        <div className="flex gap-1 bg-black/20 p-1 rounded-xl">
          <button 
            onClick={() => setDestino('COMEDOR')}
            className={`px-3 py-2 border-none rounded-md text-xs font-bold bg-white text-bk-brown ${destino === 'COMEDOR' ? 'opacity-100 scale-105' : 'opacity-60'} transition-all`}
          >
            COMEDOR
          </button>
          <button 
            onClick={() => setDestino('LLEVAR')}
            className={`px-3 py-2 border-none rounded-md text-xs font-bold bg-white text-bk-brown ${destino === 'LLEVAR' ? 'opacity-100 scale-105' : 'opacity-60'} transition-all`}
          >
            LLEVAR
          </button>
        </div>

        {/* BOTÓN AÑADIR (CONECTADO AL CLICK) */}
        <button 
          onClick={handleAñadir}
          className="bg-bk-green text-white px-5 py-3 rounded-lg font-black tracking-wide hover:scale-105 transition-transform"
        >
          AÑADIR
        </button>
      </div>

      <div className="flex gap-2">
        <button className="bg-blue-500 text-white px-3 py-2 rounded text-xs font-bold hover:bg-blue-600">Dual</button>
        <button className="bg-purple-600 text-white px-3 py-2 rounded text-xs font-bold hover:bg-purple-700">Espejo</button>
        <button className="bg-white/10 text-white px-3 py-2 rounded text-xs font-bold hover:bg-white/20">Historial</button>
        <button className="bg-black text-white px-3 py-2 rounded text-xs font-bold hover:bg-gray-800">Limpiar</button>
      </div>
    </header>
  );
};