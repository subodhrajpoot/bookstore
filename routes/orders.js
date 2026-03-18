const router = require('express').Router();
const ctrl = require('../controllers/orders');

router.get('/', ctrl.getAll);
router.post('/', ctrl.placeOrder);
router.get('/:id', ctrl.getOne);

module.exports = router;
