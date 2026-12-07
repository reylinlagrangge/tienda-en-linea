import { useEffect } from "react";
import { useCarrito } from "../context/CarritoContext";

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
        cerrarCarrito,
        cambiarCantidad,
        eliminarDelCarrito,
        realizarPedido,
    } = useCarrito();

    useEffect(() => {
        if (!carritoAbierto) return;
        const alPresionarTecla = (e) => {
            if (e.key === "Escape") cerrarCarrito();
        };
        window.addEventListener("keydown", alPresionarTecla);
        return () => window.removeEventListener("keydown", alPresionarTecla);
    }, [carritoAbierto, cerrarCarrito]);

    if (!carritoAbierto) return null;

    const carritoVacio = items.length === 0;

    return (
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
                    <h2>Tu carrito</h2>
                    <button
                        type="button"
                        onClick={cerrarCarrito}
                        aria-label="Cerrar carrito"
                        className="carrito-cerrar"
                    >
                        ✕
                    </button>
                </div>

                <div className="carrito-cuerpo">
                    {carritoVacio ? (
                        <div className="carrito-vacio">
                            <div className="carrito-vacio-icono" aria-hidden="true">
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="8" cy="21" r="1" />
                                    <circle cx="19" cy="21" r="1" />
                                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                                </svg>
                            </div>
                            <p>Tu carrito está vacío.</p>
                        </div>
                    ) : (
                        <ul className="carrito-lista">
                            {items.map((item) => {
                                const itemId = item.productoId || item.id;
                                return (
                                    <li key={itemId} className="carrito-item">
                                        <div className="carrito-item-info">
                                            <p className="carrito-item-nombre">{item.nombre}</p>
                                            <p className="carrito-item-precio">
                                                {formatearTotal(item.precio)} c/u
                                            </p>
                                        </div>

                                        <div className="carrito-controles">
                                            <button
                                                type="button"
                                                onClick={() => cambiarCantidad(itemId, item.cantidad - 1)}
                                                className="carrito-btn-cant"
                                                aria-label={`Disminuir cantidad de ${item.nombre}`}
                                            >
                                                -
                                            </button>
                                            <span className="carrito-cant">{item.cantidad}</span>
                                            <button
                                                type="button"
                                                onClick={() => cambiarCantidad(itemId, item.cantidad + 1)}
                                                className="carrito-btn-cant"
                                                aria-label={`Aumentar cantidad de ${item.nombre}`}
                                            >
                                                +
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => eliminarDelCarrito(itemId)}
                                                aria-label={`Eliminar ${item.nombre}`}
                                                className="carrito-btn-quitar"
                                            >
                                                Quitar
                                            </button>
                                        </div>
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
                        onClick={realizarPedido}
                        className="btn carrito-btn-pedido"
                    >
                        <span>{enviandoPedido ? "Procesando..." : "Realizar pedido"}</span>
                        <span aria-hidden="true">→</span>
                    </button>

                    <p className="carrito-nota-demo">
                        Pedido de demostración, sin cobro ni envío real.
                    </p>
                </div>
            </aside>
        </div>
    );
}