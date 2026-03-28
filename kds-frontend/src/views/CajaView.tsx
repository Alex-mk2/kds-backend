import { Header } from '../components/Header';
import { Link } from 'react-router-dom';

export const CajaView = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* El Header hermoso que construiste */}
      <Header />
      
      <main className="p-8 flex-1 flex flex-col items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl text-center border-t-8 border-bk-orange">
          <h1 className="text-3xl font-black text-bk-brown mb-4 uppercase">Simulador de Caja (POS)</h1>
          <p className="text-gray-600 mb-6 font-medium">
            Aquí conectaremos los inputs del Header con nuestro backend en Spring Boot para generar tickets reales.
          </p>
          <Link to="/" className="inline-block bg-bk-red text-white font-bold py-3 px-6 rounded-lg shadow hover:bg-red-700 transition">
            🍔 Ver Monitor de Cocina
          </Link>
        </div>
      </main>
    </div>
  );
};