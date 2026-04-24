const pool = require('../db'); 

// 1. GET (Listar todos)
exports.findAll = async () => { 
    const text = 'SELECT * FROM produtosInfo ORDER BY id'; 
    const result = await pool.query(text); 
    return result.rows;  
};

// 1.1 GET (Buscar por nome)
exports.findByName = async (nome) => {
    const text = 'SELECT * FROM produtosInfo WHERE LOWER(nome_prod) LIKE LOWER($1) ORDER BY id';
    const values = [`%${nome}%`];
    const result = await pool.query(text, values);
    return result.rows;
};

// 1.2 GET (Buscar por id)
exports.findById = async (id) => {
    const text = 'SELECT * FROM produtosInfo WHERE id = $1';
    const values = [id];
    const result = await pool.query(text, values);
    return result.rows;
};

// 2. POST (Criar novo)
exports.create = async (nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall) => { 
    const text = `
        INSERT INTO produtosInfo (nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall) 
        VALUES($1, $2, $3, $4, $5, $6, $7) 
        RETURNING *`; 
    const values = [nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall];  
    const result = await pool.query(text, values); 
    return result.rows[0]; 
};

// 3. PUT (Atualizar existente)
exports.update = async (id, nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall) => {
    const text = `
        UPDATE produtosInfo 
        SET nome_prod = $1, preco = $2, cat_prod = $3, modelo = $4, fabricante = $5, estoque = $6, locall = $7 
        WHERE id = $8 
        RETURNING *`;
    const values = [nome_prod, preco, cat_prod, modelo, fabricante, estoque, locall, id];
    const result = await pool.query(text, values);
    return result.rows[0];
};

// 4. DELETE (Remover registro)
exports.delete = async (id) => {
    const text = 'DELETE FROM produtosInfo WHERE id = $1 RETURNING *';
    const values = [id];
    const result = await pool.query(text, values);
    return result.rows[0];
};