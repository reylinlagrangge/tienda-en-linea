const mongoose = require("mongoose");
const Pedido = require("../models/Pedido");
const Producto = require("../models/Producto");

// POST /pedidos -> Crea un pedido a partir de los productos enviados desde el carrito
const crearPedido = async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: "Tu carrito está vacío. Añade al menos un producto antes de realizar el pedido.",
            });
        }

        const itemsNormalizados = [];
        for (const item of items) {
            const cantidad = Number(item.cantidad);
            if (!Number.isInteger(cantidad) || cantidad < 1) {
                return res.status(400).json({ mensaje: "La cantidad de cada producto debe ser al menos 1." });
            }

            const productoId = item.productoId || item._id || item.id;
            let productoDB = null;
            if (productoId && mongoose.Types.ObjectId.isValid(productoId)) {
                productoDB = await Producto.findById(productoId);
            }

            itemsNormalizados.push({
                producto: productoDB ? productoDB._id : undefined,
                nombre: productoDB ? productoDB.nombre : item.nombre || "Producto",
                precio: productoDB ? productoDB.precio : Math.max(0, Number(item.precio) || 0),
                cantidad,
                imagen: productoDB ? productoDB.imagen : item.imagen || "",
            });
        }

        const totalCalculado = itemsNormalizados.reduce(
            (acumulado, item) => acumulado + item.precio * item.cantidad,
            0
        );

        const nuevoPedido = new Pedido({
            usuario: req.usuario.id,
            items: itemsNormalizados,
            total: Number(totalCalculado.toFixed(2)),
            estado: "Confirmado",
        });

        const pedidoGuardado = await nuevoPedido.save();
        return res.status(201).json(pedidoGuardado);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al registrar el pedido en la base de datos.",
            error: error.message,
        });
    }
};

// GET /pedidos/mios -> Devuelve el historial de pedidos del usuario autenticado
const obtenerMisPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ createdAt: -1 });
        return res.status(200).json(pedidos);
    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al consultar los pedidos.",
            error: error.message,
        });
    }
};

module.exports = {
    crearPedido,
    obtenerMisPedidos,
};