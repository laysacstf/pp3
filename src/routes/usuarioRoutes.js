const router = require("express").Router();
const usuarioController = require("../controllers/usuarioController");
const auth = require("../midlleware/auth");
const permit = require("../midlleware/autorizacao");

router.post("/cadastro", usuarioController.cadastrar);
router.post("/login", usuarioController.login);
router.get("/", auth, permit("admin"), usuarioController.listar);
router.get("/:id", auth, usuarioController.buscar);
router.put("/:id", auth, usuarioController.editar);
router.delete("/:id", auth, permit("admin"), usuarioController.excluir);

module.exports = router;