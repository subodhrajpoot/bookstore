const router = require('express').Router();
const ctrl = require('../controllers/books');
const upload = require('../middleware/upload');

router.get('/', ctrl.getAll);
router.post('/', upload.single('image'), ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', upload.single('image'), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
