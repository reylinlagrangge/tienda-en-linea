import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../context/CarritoContext'
import BotonTema from './BotonTema'
import BarraEnvio from './BarraEnvio'
import CarruselCategorias from './CarruselCategorias'
import Icono from './Iconos'

export default function Navbar() {
  const { usuario, estaLogueado, esAdmin, logout } = useAuth()
  const { abrirCarrito, totalCantidad } = useCarrito()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const salir = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="cabezal">
      <BarraEnvio />

      <div className="navbar">
        <div className="navbar-interior">
          <Link to="/" className="logo">stackshop<span>.</span></Link>

          <nav className="navbar-links">
            <NavLink to="/" end>Catálogo</NavLink>
            {estaLogueado && !esAdmin && <NavLink to="/mis-pedidos">Mis pedidos</NavLink>}
            {esAdmin && <NavLink to="/admin">Panel admin</NavLink>}
          </nav>

          <div className="navbar-sesion">
            <BotonTema />
            {!esAdmin && (
              <button type="button" className="btn-carrito" onClick={abrirCarrito}
                aria-label={`Abrir carrito, ${totalCantidad} ${totalCantidad === 1 ? 'producto' : 'productos'}`}>
                <Icono nombre="carrito" size={20} />
                {totalCantidad > 0 && <span key={totalCantidad} className="carrito-badge">{totalCantidad}</span>}
              </button>
            )}
            {estaLogueado ? (
              <>
                <span className="saludo">Hola, {usuario.nombre}</span>
                <button className="btn btn-claro" onClick={salir}>Cerrar sesión</button>
              </>
            ) : (
              <>
                <Link className="btn btn-claro" to="/login">Iniciar sesión</Link>
                <Link className="btn" to="/registro">Registrarse</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {!pathname.startsWith('/admin') && <CarruselCategorias />}
    </header>
  )
}
