import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarrito } from "../context/CarritoContext";
import { useAuth } from "../context/AuthContext";
import { urlImagen } from "../api";
import Icono from "./Iconos";

function formatearTotal(monto) {
    return `${Number(monto || 0).toFixed(2).replace(".", ",")} $`;
}

export default function CajonCarrito() {
    const {
        items,
        carritoAbierto,
        enviandoPedido,
        errorPedido,
        totalMonto,
        totalCantidad,
        cerrarCarrito,
        cambiarCantidad,
        eliminarDelCarrito,
        vaciarCarrito,
        realizarPedido,
        ultimoPedidoCreado,
    } = useCarrito();
    const { estaLogueado } = useAuth();
    const navigate = useNavigate();
    const [confirmando, setConfirmando] = useState(false);
    const [compraExitosa, setCompraExitosa] = useState(false);

    useEffect(() => {
        if (!carritoAbierto) return;
        const alPresionarTecla = (e) => {
            if (e.key === "Escape") cerrarCarrito();
        };
        window.addEventListener("keydown", alPresionarTecla);
        return () => window.removeEventListener("keydown", alPresionarTecla);
    }, [carritoAbierto, cerrarCarrito]);

    // Escape también cierra la ventana de confirmación
    useEffect(() => {
        if (!confirmando) return;
        const alPresionarTecla = (e) => {
            if (e.key === "Escape" && !enviandoPedido) setConfirmando(false);
        };
        window.addEventListener("keydown", alPresionarTecla);
        return () => window.removeEventListener("keydown", alPresionarTecla);
    }, [confirmando, enviandoPedido]);

    // Tras comprar, el carrito se cierra pero la ventana de "compra exitosa" sigue visible
    if (!carritoAbierto && !compraExitosa) return null;

    const carritoVacio = items.length === 0;

    const pedir = () => {
        if (!estaLogueado) {
            cerrarCarrito();
            navigate("/login");
            return;
        }
        setConfirmando(true);
    };

    const confirmarCompra = async () => {
        const pedido = await realizarPedido();
        setConfirmando(false);
        if (pedido) setCompraExitosa(true);
    };

    const cerrarExito = () => setCompraExitosa(false);

    const irAMisPedidos = () => {
        setCompraExitosa(false);
        navigate("/mis-pedidos");
    };

    const modalExito = compraExitosa && (
        <div className="modal-fondo" role="dialog" aria-modal="true" aria-label="Compra confirmada">
            <div className="modal modal-chico modal-compra">
                <div className="modal-compra-icono exito"><Icono nombre="check" size={26} /></div>
                <h2>¡Compra confirmada!</h2>
                <p className="modal-texto">
                    Tu pedido fue registrado y está pendiente de revisión por la tienda.
                    {ultimoPedidoCreado ? ` Total: ${formatearTotal(ultimoPedidoCreado.total)}.` : ""}
                </p>
                <div className="modal-acciones">
                    <button type="button" className="btn btn-claro" onClick={cerrarExito}>Seguir comprando</button>
                    <button type="button" className="btn" onClick={irAMisPedidos}>Ver mis pedidos</button>
                </div>
            </div>
        </div>
    );

    if (!carritoAbierto) return modalExito;

    const modalConfirmar = confirmando && (
        <div
            className="modal-fondo"
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar compra"
            onClick={(e) => {
                if (e.target === e.currentTarget && !enviandoPedido) setConfirmando(false);
            }}
        >
            <div className="modal modal-chico modal-compra">
                <div className="modal-compra-icono"><Icono nombre="carrito" size={24} /></div>
                <h2>¿Deseas confirmar la compra?</h2>
                <p className="modal-texto">
                    Vas a comprar {totalCantidad} {totalCantidad === 1 ? "producto" : "productos"} por un total de{" "}
                    <strong>{formatearTotal(totalMonto)}</strong>. Es una compra de demostración, sin cobro ni envío real.
                </p>
                <div className="modal-acciones">
                    <button type="button" className="btn btn-claro" onClick={() => setConfirmando(false)} disabled={enviandoPedido}>
                        Cancelar
                    </button>
                    <button type="button" className="btn" onClick={confirmarCompra} disabled={enviandoPedido}>
                        {enviandoPedido ? "Procesando..." : "Confirmar compra"}
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <>
        <div
            className="carrito-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Tu carrito"
            onClick={(e) => {
                if (e.target === e.currentTarget) cerrarCarrito();
            }}
        >
            <aside className="carrito-cajon">
                <div className="carrito-cabecera">
                    <h2>Tu carrito{totalCantidad > 0 && <span className="carrito-cuenta"> ({totalCantidad})</span>}</h2>
                    <button type="button" onClick={cerrarCarrito} aria-label="Cerrar carrito" className="carrito-cerrar">
                        ✕
                    </button>
                </div>

                <div className="carrito-cuerpo">
                    {carritoVacio ? (
                        <div className="carrito-vacio">
                            <div className="carrito-vacio-icono"><Icono nombre="carrito" size={22} /></div>
                            <p>Tu carrito está vacío.</p>
                        </div>
                    ) : (
                        <ul className="carrito-lista">
                            {items.map((item) => {
                                const itemId = item.productoId || item.id;
                                const img = urlImagen(item.imagen);
                                const enTope = item.stock != null && item.cantidad >= item.stock;
                                return (
                                    <li key={itemId} className="carrito-item">
                                        <div className="carrito-item-img">
                                            {img && <img src={img} alt="" />}
                                        </div>
                                        <div className="carrito-item-info">
                                            <p className="carrito-item-nombre">{item.nombre}</p>
                                            <p className="carrito-item-precio">
                                                {formatearTotal(item.precio)} c/u
                                            </p>
                                            <div className="carrito-controles">
                                                <button
                                                    type="button"
                                                    onClick={() => cambiarCantidad(itemId, item.cantidad - 1)}
                                                    className="carrito-btn-cant"
                                                    aria-label={`Disminuir cantidad de ${item.nombre}`}
                                                >
                                                    <Icono nombre="menos" size={14} />
                                                </button>
                                                <span className="carrito-cant">{item.cantidad}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => cambiarCantidad(itemId, item.cantidad + 1)}
                                                    className="carrito-btn-cant"
                                                    disabled={enTope}
                                                    title={enTope ? "Alcanzaste el stock disponible" : undefined}
                                                    aria-label={`Aumentar cantidad de ${item.nombre}`}
                                                >
                                                    <Icono nombre="mas" size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => eliminarDelCarrito(itemId)}
                                                    aria-label={`Quitar ${item.nombre}`}
                                                    title="Quitar del carrito"
                                                    className="carrito-btn-quitar"
                                                >
                                                    <Icono nombre="basura" size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        <p className="carrito-item-subtotal">{formatearTotal(item.precio * item.cantidad)}</p>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    {errorPedido && (
                        <p className="alerta-error carrito-error" role="alert">
                            {errorPedido}
                        </p>
                    )}
                </div>

                <div className="carrito-pie">
                    <div className="carrito-total-fila">
                        <span className="carrito-total-label">Total</span>
                        <span className="carrito-total-valor">{formatearTotal(totalMonto)}</span>
                    </div>

                    <button
                        type="button"
                        disabled={carritoVacio || enviandoPedido}
                        onClick={pedir}
                        className="btn carrito-btn-pedido"
                    >
                        <span>
                            {enviandoPedido ? "Procesando..." : estaLogueado ? "Realizar pedido" : "Inicia sesión para pedir"}
                        </span>
                        <span aria-hidden="true">→</span>
                    </button>

                    {!carritoVacio && (
                        <button type="button" className="carrito-vaciar" onClick={vaciarCarrito}>
                            Vaciar carrito
                        </button>
                    )}

                    <p className="carrito-nota-demo">
                        Pedido de demostración, sin cobro ni envío real.
                    </p>
                </div>
            </aside>
        </div>
        {modalConfirmar}
        {modalExito}
        </>
    );
}
