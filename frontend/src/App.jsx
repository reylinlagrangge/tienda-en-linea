import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import CajonCarrito from './components/CajonCarrito'
import RutaProtegida from './components/RutaProtegida'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Catalogo from './pages/Catalogo'
import ProductoDetalle from './pages/ProductoDetalle'
import MisPedidos from './pages/MisPedidos'

// Marcador temporal: cada compañero lo reemplaza por su pantalla real
const Pendiente = ({ titulo }) => (
  <div>
    <h1>{titulo}</h1>
    <p>Pantalla pendiente.</p>
  </div>
)

export default function App() {
  return (
    <>
      <Navbar />
      <CajonCarrito />
      <main className="contenedor">
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/productos/:id" element={<ProductoDetalle />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          <Route element={<RutaProtegida roles={['cliente']} />}>
            <Route path="/mis-pedidos" element={<MisPedidos />} />
          </Route>

          <Route element={<RutaProtegida roles={['admin']} />}>
            <Route path="/admin" element={<Pendiente titulo="Panel de administración" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}