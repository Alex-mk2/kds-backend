import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { CocinaView } from './views/CocinaView';
import { CajaView } from './views/CajaView';
import { PantallaClienteView } from './views/PantallaClienteView';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


const HomeSelector = () => {
  return (
    <div className="min-h-screen bg-bk-cream flex flex-col items-center justify-center p-5 gap-4 font-sans">
      <h1 className="text-4xl font-black text-bk-brown mb-8 uppercase tracking-widest text-center">
        Burger KDS <br/> <span className="text-xl text-bk-red">Selector de Módulo</span>
      </h1>
      
      <Link to="/caja" className="w-full max-w-md bg-white border-4 border-bk-red text-bk-red hover:bg-bk-red hover:text-white py-4 rounded-2xl font-black text-2xl text-center shadow-md transition-all">
        🍔 TERMINAL CAJA
      </Link>
      
      <Link to="/cocina" className="w-full max-w-md bg-white border-4 border-bk-brown text-bk-brown hover:bg-bk-brown hover:text-white py-4 rounded-2xl font-black text-2xl text-center shadow-md transition-all">
        👨‍🍳 PANTALLA COCINA
      </Link>
      
      <Link to="/pantalla" className="w-full max-w-md bg-white border-4 border-bk-green text-bk-green hover:bg-bk-green hover:text-white py-4 rounded-2xl font-black text-2xl text-center shadow-md transition-all">
        📺 PANTALLA CLIENTES
      </Link>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 2. Asignamos el selector a la ruta principal */}
        <Route path="/" element={<HomeSelector />} />
        
        <Route path="/cocina" element={<CocinaView />} />
        <Route path="/caja" element={<CajaView />} />
        <Route path="/pantalla" element={<PantallaClienteView />} />
      </Routes>
      <ToastContainer position="bottom-right" theme="colored" />
    </BrowserRouter>
  );
}

export default App;