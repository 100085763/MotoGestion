const express = require('express');
const controller = require('../controllers/repuestosController');
const router = express.Router();

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);

module.exports = router;
