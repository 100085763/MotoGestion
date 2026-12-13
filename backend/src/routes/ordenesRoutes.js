const express = require('express');
const controller = require('../controllers/ordenesController');
const router = express.Router();

router.get('/historial/:motocicletaId', controller.history);
router.get('/', controller.list);
router.get('/:id', controller.get);
router.post('/', controller.create);
router.patch('/:id/estado', controller.updateStatus);
router.post('/:id/trabajos', controller.addWork);
router.post('/:id/repuestos', controller.addPart);

module.exports = router;
