import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { peticion } from "../api";

const CarritoContext = createContext(null);

const STORAGE_KEY = "stackshop_carrito";

export function CarritoProvider({ children }) {
    const [items, setItems] = useState(() => {
        try {
            const guardado = localStorage.getItem(STORAGE_KEY);
            return guardado ? JSON.parse(guardado) : [];
        } catch {
            return [];
        }
    });

    const [carritoAbierto, setCarritoAbierto] = useState(false);
    const [enviandoPedido, setEnviandoPedido] = useState(false);
    const [errorPedido, setErrorPedido] = useState("");
    const [ultimoPedidoCreado, setUltimoPedidoCreado] = useState(null);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch {
            // Ignorar errores de almacenamiento local
        }
    }, [items]);

    const abrirCarrito = () => {
        setErrorPedido("");
        setCarritoAbierto(true);
    };

    const cerrarCarrito = () => {
        setCarritoAbierto(false);
    };

    const agregarAlCarrito = (producto, cantidad = 1) => {
        const idProducto = producto._id || producto.id;
        const cantidadSumar = Math.max(1, Number(cantidad) || 1);

        setErrorPedido("");
        setItems((prev) => {
            const indiceExistente = prev.findIndex(
                (entry) => (entry.productoId || entry.id) === idProducto
            );

            if (indiceExistente > -1) {
                return prev.map((entry, idx) =>
                    idx === indiceExistente
                        ? { ...entry, cantidad: entry.cantidad + cantidadSumar }
                        : entry
                );
            }

            return [
                ...prev,
                {
                    id: idProducto,
                    productoId: idProducto,
                    nombre: producto.nombre || producto.titulo || "Producto",
                    precio: Number(producto.precio) || 0,
                    imagen: producto.imagen || "",
                    cantidad: cantidadSumar,
                },
            ];
        });
    };

    const cambiarCantidad = (idProducto, nuevaCantidad) => {
        if (nuevaCantidad <= 0) {
            eliminarDelCarrito(idProducto);
            return;
        }

        setItems((prev) =>
            prev.map((entry) =>
                (entry.productoId || entry.id) === idProducto
                    ? { ...entry, cantidad: nuevaCantidad }
                    : entry
            )
        );
    };

    const eliminarDelCarrito = (idProducto) => {
        setItems((prev) =>
            prev.filter((entry) => (entry.productoId || entry.id) !== idProducto)
        );
    };

    const vaciarCarrito = () => {
        setItems([]);
    };

    const totalCantidad = useMemo(
        () => items.reduce((acc, item) => acc + item.cantidad, 0),
        [items]
    );

    const totalMonto = useMemo(
        () => items.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
        [items]
    );

    const realizarPedido = async () => {
        if (items.length === 0) return null;

        setEnviandoPedido(true);
        setErrorPedido("");

        try {
            const token = localStorage.getItem("token");
            const datos = await peticion("/pedidos", {
                metodo: "POST",
                body: { items },
                token,
            });

            setUltimoPedidoCreado(datos);
            setItems([]);
            setCarritoAbierto(false);
            return datos;
        } catch (error) {
            setErrorPedido(error.message || "Error de conexión con el servidor.");
            return null;
        } finally {
            setEnviandoPedido(false);
        }
    };

    const value = {
        items,
        carritoAbierto,
        enviandoPedido,
        errorPedido,
        ultimoPedidoCreado,
        totalCantidad,
        totalMonto,
        abrirCarrito,
        cerrarCarrito,
        agregarAlCarrito,
        cambiarCantidad,
        eliminarDelCarrito,
        vaciarCarrito,
        realizarPedido,
    };

    return <CarritoContext.Provider value={value}>{children}</CarritoContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCarrito() {
    const contexto = useContext(CarritoContext);
    if (!contexto) {
        throw new Error("useCarrito debe usarse dentro de un CarritoProvider.");
    }
    return contexto;
}