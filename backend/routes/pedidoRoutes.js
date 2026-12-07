const express = require("express");
const router = express.Router();
const { crearPedido, obtenerMisPedidos } = require("../controllers/pedidoController");
const { verificarToken } = require("../middlewares/auth");

router.post("/", verificarToken, crearPedido);
router.get("/mios", verificarToken, obtenerMisPedidos);

module.exports = router;