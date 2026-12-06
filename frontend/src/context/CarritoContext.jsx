import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { peticion } from "../api";

const CarritoContext = createContext(null);

const STORAGE_KEY = "stackshop_carrito";

const limiteDe = (producto) => {
    const stock = Number(producto.stock);
    return Number.isFinite(stock) ? Math.max(0, stock) : Infinity;
};
const topeDe = (item) => (item.stock == null ? Infinity : item.stock);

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
        const limite = limiteDe(producto);
        if (limite <= 0) return;
        const stock = Number.isFinite(limite) ? limite : null;

        setErrorPedido("");
        setItems((prev) => {
            const existe = prev.some((e) => (e.productoId || e.id) === idProducto);
            if (existe) {
                return prev.map((e) =>
                    (e.productoId || e.id) === idProducto
                        ? { ...e, stock, cantidad: Math.min(e.cantidad + cantidadSumar, limite) }
                        : e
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
                    stock,
                    cantidad: Math.min(cantidadSumar, limite),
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
                    ? { ...entry, cantidad: Math.min(nuevaCantidad, topeDe(entry)) }
                    : entry
            )
        );
    };

    const cantidadDe = (idProducto) =>
        items.find((entry) => (entry.productoId || entry.id) === idProducto)?.cantidad || 0;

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
        cantidadDe,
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