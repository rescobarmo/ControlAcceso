const express = require('express');
const entradaSalidaController = require('../controllers/entradaSalidaController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Rutas de entrada/salida
router.get('/', entradaSalidaController.getAll);
router.get('/stats', entradaSalidaController.getStats);
router.get('/rut/:rut', entradaSalidaController.getByRut);
router.get('/:id', entradaSalidaController.getById);
router.post('/', entradaSalidaController.create);
router.delete('/:id', entradaSalidaController.delete);

module.exports = router;

