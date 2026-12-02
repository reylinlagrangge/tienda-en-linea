const mongoose = require("mongoose");

const itemPedidoSchema = new mongoose.Schema(
    {
        producto: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Producto",
            required: false,
        },
        nombre: {
            type: String,
            required: true,
            trim: true,
        },
        precio: {
            type: Number,
            required: true,
            min: 0,
        },
        cantidad: {
            type: Number,
            required: true,
            min: 1,
        },
        imagen: {
            type: String,
            default: "",
        },
    },
    { _id: false }
);

const pedidoSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Usuario",
            required: false,
        },
        items: {
            type: [itemPedidoSchema],
            validate: [(arr) => arr.length > 0, "El pedido debe tener al menos un producto."],
        },
        total: {
            type: Number,
            required: true,
            min: 0,
        },
        estado: {
            type: String,
            enum: ["Pendiente", "Confirmado", "Enviado", "Entregado", "Cancelado"],
            default: "Confirmado",
        },
        notaDemo: {
            type: String,
            default: "Pedido de demostración, sin cobro ni envío real.",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Pedido", pedidoSchema);