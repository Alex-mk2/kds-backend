import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CocinaView } from './views/CocinaView';
import { CajaView } from './views/CajaView';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PantallaClienteView } from './views/PantallaClienteView';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pantalla de cocina */}
        <Route path="/" element={<CocinaView />} />
        
        {/* Ruta para los pedidos*/}
        <Route path="/caja" element={<CajaView />} />

        {/* Ruta para la pantalla de turnos */}
        <Route path="/pantalla" element={<PantallaClienteView />} />
      </Routes>
      <ToastContainer position="bottom-right" theme="colored" />
    </BrowserRouter>
  );
}

export default App;