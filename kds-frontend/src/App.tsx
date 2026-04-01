import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { CocinaView } from './views/CocinaView';
import { CajaView } from './views/CajaView';
import { PantallaClienteView } from './views/PantallaClienteView';
import { DashboardView } from './views/DashboardView';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const HomeSelector = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6 relative overflow-x-hidden font-sans">
      
      {/* FONDO DECORATIVO SUPERIOR */}
      <div className="absolute top-0 left-0 w-full h-[45vh] bg-bk-brown rounded-b-[50px] md:rounded-b-[100px] shadow-2xl z-0"></div>

      {/* HEADER DE LA SUITE */}
      <div className="z-10 text-center mb-10 mt-8">
        <div className="bg-white inline-block p-4 rounded-full shadow-lg mb-4">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/120px-Burger_King_2020.svg.png" 
            alt="Logo" 
            className="w-16 h-16 object-contain"
          />
        </div>
        <h1 className="text-5xl md:text-6xl font-black text-white uppercase tracking-tighter drop-shadow-md">
          Burger <span className="text-bk-red">KDS</span>
        </h1>
        <p className="text-gray-300 mt-2 font-bold tracking-widest uppercase text-sm md:text-base">
          Suite Operativa Integrada
        </p>
      </div>

      {/* GRILLA DE MÓDULOS */}
      <div className="z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 w-full max-w-6xl px-4 flex-1 content-center my-8">
        
        {/* TARJETA 1: CAJA (POS) */}
        <Link 
          to="/caja" 
          className="group bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-b-8 border-bk-red flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <span className="text-7xl mb-6 group-hover:scale-110 transition-transform">💻</span>
          <h2 className="text-2xl font-black text-gray-800 uppercase tracking-wide mb-3">Terminal Caja</h2>
          <p className="text-gray-500 font-medium text-sm">
            Punto de venta táctil (POS). Toma de pedidos, gestión de carrito y envío de comandas al instante.
          </p>
          <div className="mt-8 bg-bk-red/10 text-bk-red font-bold px-6 py-2 rounded-full text-sm uppercase tracking-wider group-hover:bg-bk-red group-hover:text-white transition-colors">
            Ingresar
          </div>
        </Link>

        {/* TARJETA 2: COCINA (KDS) */}
        <Link 
          to="/cocina" 
          className="group bg-gray-900 rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-b-8 border-bk-brown flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gray-800/80 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <span className="text-7xl mb-6 group-hover:scale-110 transition-transform drop-shadow-lg">👨‍🍳</span>
          <h2 className="text-2xl font-black text-white uppercase tracking-wide mb-3">KDS Cocina</h2>
          <p className="text-gray-300 font-medium text-sm leading-relaxed">
            Pantalla operativa Dark Mode. Recepción en tiempo real, SLAs y gestión de despachos.
          </p>
          <div className="mt-8 bg-white/10 text-white border border-white/20 font-bold px-6 py-2 rounded-full text-sm uppercase tracking-wider group-hover:bg-bk-brown group-hover:border-bk-brown transition-all shadow-sm">
            Ingresar
          </div>
        </Link>

        {/* TARJETA 3: PANTALLA CLIENTES */}
        <Link 
          to="/pantalla" 
          className="group bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-b-8 border-bk-green flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <span className="text-7xl mb-6 group-hover:scale-110 transition-transform">📺</span>
          <h2 className="text-2xl font-black text-gray-800 uppercase tracking-wide mb-3">Visor Clientes</h2>
          <p className="text-gray-500 font-medium text-sm">
            Pantalla pública de alto contraste. Muestra turnos en preparación y alertas de retiro.
          </p>
          <div className="mt-8 bg-bk-green/10 text-bk-green font-bold px-6 py-2 rounded-full text-sm uppercase tracking-wider group-hover:bg-bk-green group-hover:text-white transition-colors">
            Ingresar
          </div>
        </Link>
      </div>


      {/* TARJETA 4: ADMIN / REPORTES */}
        <Link 
          to="/admin" 
          className="group bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-b-8 border-blue-600 flex flex-col items-center text-center relative overflow-hidden"
        >
          {/* Mancha de color de fondo */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          
          <span className="text-7xl mb-6 group-hover:scale-110 transition-transform">📊</span>
          
          <h2 className="text-2xl font-black text-gray-800 uppercase tracking-wide mb-3">Administración</h2>
          <p className="text-gray-500 font-medium text-sm">
            Panel de control, reportes de ventas, historial de tickets y cierre de caja.
          </p>
          
          {/* Botón dinámico azul */}
          <div className="mt-8 bg-blue-100 text-blue-700 font-bold px-6 py-2 rounded-full text-sm uppercase tracking-wider group-hover:bg-blue-600 group-hover:text-white transition-colors">
            Ingresar
          </div>
        </Link>

      
      {/* FOOTER VERSIÓN - FLUJO NORMAL */}
      <div className="z-10 mt-12 mb-4 text-gray-400 text-xs font-bold uppercase tracking-widest text-center">
        v1.0.0 | Sistema Distribuido KDS
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeSelector />} />
        <Route path="/cocina" element={<CocinaView />} />
        <Route path="/caja" element={<CajaView />} />
        <Route path="/pantalla" element={<PantallaClienteView />} />
        <Route path="/admin" element={<DashboardView />} />
      </Routes>
      <ToastContainer position="bottom-right" theme="colored" />
    </BrowserRouter>
  );
}

export default App;