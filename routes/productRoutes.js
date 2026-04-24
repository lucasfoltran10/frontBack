const express = require('express'); 
const router = express.Router(); 
const produtoController = require('../controllers/productController'); 

router.get('/', produtoController.getProdutos); 
router.get('/buscar', produtoController.searchProdutos); 
router.post('/', produtoController.createProduto); 
router.put('/:id', produtoController.updateProduto); 
router.delete('/:id', produtoController.deleteProduto); 
 
module.exports = router;