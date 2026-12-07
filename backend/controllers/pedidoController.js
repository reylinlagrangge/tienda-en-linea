const mongoose = require("mongoose");
const Pedido = require("../models/Pedido");
const Producto = require("../models/Producto");

// Revierte descuentos de stock aplicados si falla un producto posterior o al guardar el pedido
const revertirStock = async (descontados) => {
    await Promise.all(
        descontados.map(({ id, cantidad }) =>
            Producto.updateOne({ _id: id }, { $inc: { stock: cantidad } })
        )
    );
};

// POST /pedidos -> Valida productos y stock, descuenta inventario y crea el pedido
const crearPedido = async (req, res) => {
    const descontados = [];
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: "Tu carrito está vacío. Añade al menos un producto antes de realizar el pedido.",
            });
        }

        const cantidadesPorProducto = new Map();
        for (const item of items) {
            const productoId = item.productoId || item._id || item.id;
            if (!productoId || !mongoose.Types.ObjectId.isValid(productoId)) {
                return res.status(400).json({ mensaje: "ID de producto inválido." });
            }

            const cantidad = Number(item.cantidad);
            if (!Number.isInteger(cantidad) || cantidad < 1) {
                return res.status(400).json({
                    mensaje: "La cantidad de cada producto debe ser un entero mayor o igual a 1.",
                });
            }

            const clave = String(productoId);
            cantidadesPorProducto.set(clave, (cantidadesPorProducto.get(clave) || 0) + cantidad);
        }

        const ids = [...cantidadesPorProducto.keys()];
        const productosDB = await Producto.find({ _id: { $in: ids } });
        const mapaProductos = new Map(productosDB.map((p) => [String(p._id), p]));

        for (const [id, cantidad] of cantidadesPorProducto) {
            const producto = mapaProductos.get(id);
            if (!producto) {
                return res.status(404).json({ mensaje: "Uno de los productos del carrito ya no existe." });
            }
            if (producto.stock < cantidad) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}.`,
                });
            }
        }

        const itemsNormalizados = [];
        for (const [id, cantidad] of cantidadesPorProducto) {
            const actualizado = await Producto.findOneAndUpdate(
                { _id: id, stock: { $gte: cantidad } },
                { $inc: { stock: -cantidad } },
                { new: true }
            );

            if (!actualizado) {
                await revertirStock(descontados);
                const producto = mapaProductos.get(id);
                return res.status(400).json({
                    mensaje: `Stock insuficiente para "${producto.nombre}".`,
                });
            }

            descontados.push({ id: actualizado._id, cantidad });
            itemsNormalizados.push({
                producto: actualizado._id,
                nombre: actualizado.nombre,
                precio: actualizado.precio,
                cantidad,
                imagen: actualizado.imagen,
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
        if (descontados.length > 0) {
            await revertirStock(descontados).catch(() => {});
        }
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