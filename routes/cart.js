const router = require('express').Router();
const ctrl = require('../controllers/cart');

router.get('/', ctrl.getAll);
router.post('/', ctrl.addItem);
router.put('/:id', ctrl.updateQuantity);
router.delete('/:id', ctrl.removeItem);
router.delete('/', ctrl.clearCart);

module.exports = router;
