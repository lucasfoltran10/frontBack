const produtoModel = require('../models/productModels'); 

// 1. READ (GET /produtos)
exports.getProdutos = async (req, res) => { 
  try { 
    const produtos = await produtoModel.findAll(); 
    res.json(produtos);  
  } catch (err) { 
    console.error('Erro ao buscar produtos:', err); 
    res.status(500).json({ error: 'Erro interno ao buscar produtos' }); 
  } 
}; 


exports.searchProdutos = async (req, res) => {
  const { tipo, valor } = req.query;

  if (!tipo || !valor) {
    return res.status(400).json({ error: 'Parâmetros tipo e valor são obrigatórios.' });
  }

  try {
    let produtos;
    if (tipo === 'nome') {
      produtos = await produtoModel.findByName(valor);
    } else if (tipo === 'id') {
      produtos = await produtoModel.findById(parseInt(valor));
    } else {
      return res.status(400).json({ error: 'Tipo deve ser "nome" ou "id".' });
    }
    res.json(produtos);
  } catch (err) {
    console.error('Erro ao buscar produtos:', err);
    res.status(500).json({ error: 'Erro interno ao buscar produtos' });
  }
}; 


exports.createProduto = async (req, res) => { 
    const { nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall } = req.body;  
     
    if (!nome_prod || !preco || !cat_prod) { 
        return res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios.' }); 
    } 

    try { 
        const newProd = await produtoModel.create(nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall); 
        res.status(201).json(newProd);  
    } catch (err) { 
        console.error('Erro ao criar produto:', err); 
        res.status(500).json({ error: 'Erro interno ao criar produto' }); 
    } 
}; 


exports.updateProduto = async (req, res) => { 
    const id = req.params.id;
    const { nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall } = req.body; 

    try { 
        const updatedProd = await produtoModel.update(id, nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall); 
         
        if (!updatedProd) { 
            return res.status(404).json({ error: 'Produto não encontrado.' }); 
        } 
        res.json(updatedProd);  
    } catch (err) { 
        console.error('Erro ao atualizar produto:', err); 
        res.status(500).json({ error: 'Erro interno ao atualizar produto' }); 
    } 
}; 


exports.deleteProduto = async (req, res) => {
    const { id } = req.params;

    try {
        const deletedProd = await produtoModel.delete(id);
        if (!deletedProd) {
            return res.status(404).json({ error: 'Produto não encontrado.' });
        }
        res.json({ message: 'Produto removido com sucesso', produto: deletedProd });
    } catch (err) {
        console.error('Erro ao deletar produto:', err);
        res.status(500).json({ error: 'Erro interno ao deletar produto' });
    }
};