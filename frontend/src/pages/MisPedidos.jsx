import { useEffect, useState } from "react";
import { peticion } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCarrito } from "../context/CarritoContext";

function formatearTotal(monto) {
    return `${Number(monto || 0).toFixed(2).replace(".", ",")} $`;
}

function formatearFecha(fechaIso) {
    if (!fechaIso) return "";
    return new Date(fechaIso).toLocaleDateString("es-DO", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function MisPedidos() {
    const { token } = useAuth();
    const { ultimoPedidoCreado } = useCarrito();
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function cargarPedidos() {
            setCargando(true);
            setError("");

            try {
                const datos = await peticion("/pedidos/mios", { token });
                if (activo) {
                    setPedidos(Array.isArray(datos) ? datos : []);
                }
            } catch (err) {
                if (activo) {
                    setError(err.message || "Error al obtener el historial de pedidos.");
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarPedidos();
        return () => {
            activo = false;
        };
    }, [token, ultimoPedidoCreado]);

    return (
        <section className="pedidos-seccion">
            <p className="pedidos-eyebrow">TUS COMPRAS</p>
            <h1 className="pedidos-titulo">Mis pedidos</h1>
            <p className="pedidos-subtitulo">
                Consulta los pedidos creados en este prototipo.
            </p>

            <div className="pedidos-contenedor">
                {cargando ? (
                    <div className="pedidos-estado">Cargando tus pedidos...</div>
                ) : error ? (
                    <div className="alerta-error">{error}</div>
                ) : pedidos.length === 0 ? (
                    <div className="pedidos-estado">
                        Aún no hay pedidos. Explora el catálogo y añade algo al carrito.
                    </div>
                ) : (
                    <div className="pedidos-lista">
                        {pedidos.map((pedido) => (
                            <article key={pedido._id} className="pedido-tarjeta">
                                <div className="pedido-cabecera">
                                    <div>
                                        <span className="pedido-codigo">
                                            Pedido #{String(pedido._id).slice(-6).toUpperCase()}
                                        </span>
                                        <p className="pedido-meta">
                                            {formatearFecha(pedido.createdAt)} · Estado:{" "}
                                            <span className="pedido-estado-texto">
                                                {pedido.estado || "Confirmado"}
                                            </span>
                                        </p>
                                    </div>
                                    <p className="pedido-total">
                                        Total: {formatearTotal(pedido.total)}
                                    </p>
                                </div>

                                <ul className="pedido-items">
                                    {(pedido.items || []).map((item, index) => (
                                        <li key={`${pedido._id}-${index}`} className="pedido-item">
                                            <span>
                                                {item.nombre}{" "}
                                                <span className="pedido-item-cant">
                                                    x{item.cantidad}
                                                </span>
                                            </span>
                                            <span className="pedido-item-subtotal">
                                                {formatearTotal(item.precio * item.cantidad)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}