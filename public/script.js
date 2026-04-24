// ========================================
// VARIÁVEIS GLOBAIS
// ========================================

let produtoEmEdicao = null;

// ========================================
// FUNÇÕES AUXILIARES
// ========================================

// Mostra uma mensagem modal
function mostrarMensagem(mensagem, tipo = 'info') {
    const modal = document.getElementById('modalMessage');
    const modalText = document.getElementById('modalText');
    
    modalText.textContent = mensagem;
    modal.style.display = 'flex';
    
    // Cores de feedback (opcional baseado no tipo)
    if (tipo === 'sucesso') {
        modal.querySelector('.modal-content').style.borderTop = '5px solid #2ecc71';
    } else if (tipo === 'erro') {
        modal.querySelector('.modal-content').style.borderTop = '5px solid #e74c3c';
    }
}

// Fecha o modal de mensagens
function fecharModal() {
    document.getElementById('modalMessage').style.display = 'none';
}

// Limpa o formulário de produtos
function limparFormulario() {
    document.getElementById('productForm').reset();
    produtoEmEdicao = null;
    document.querySelector('.form-section h2').textContent = 'Adicionar ou Editar Produto';
}

// Formata preço para o padrão brasileiro (R$)
function formatarMoeda(valor) {
    return new Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

// ========================================
// OPERAÇÕES COM A API
// ========================================

// Busca todos os produtos
async function carregarProdutos() {
    const loadingMessage = document.getElementById('loadingMessage');
    const emptyMessage = document.getElementById('emptyMessage');
    const productsList = document.getElementById('productsList');
    
    loadingMessage.style.display = 'block';
    productsList.innerHTML = '';
    
    try {
        const resposta = await fetch('/produtos');
        
        if (!resposta.ok) {
            throw new Error('Erro ao buscar produtos');
        }
        
        const produtos = await resposta.json();
        loadingMessage.style.display = 'none';
        
        if (produtos.length === 0) {
            emptyMessage.style.display = 'block';
            productsList.innerHTML = '';
        } else {
            emptyMessage.style.display = 'none';
            exibirTabela(produtos);
        }
    } catch (erro) {
        loadingMessage.style.display = 'none';
        emptyMessage.style.display = 'block';
        console.error('Erro:', erro);
        mostrarMensagem('Erro ao carregar os produtos. Tente novamente.', 'erro');
    }
}

// Cria um novo produto
async function criarProduto(dados) {
    try {
        const resposta = await fetch('/produtos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dados)
        });
        
        if (!resposta.ok) {
            const erro = await resposta.json();
            throw new Error(erro.error || 'Erro ao criar produto');
        }
        
        await resposta.json();
        mostrarMensagem('Produto cadastrado com sucesso!', 'sucesso');
        limparFormulario();
        carregarProdutos();
        
    } catch (erro) {
        console.error('Erro:', erro);
        mostrarMensagem('Erro: ' + erro.message, 'erro');
    }
}

// Atualiza um produto existente
async function atualizarProduto(id, dados) {
    try {
        const resposta = await fetch(`/produtos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dados)
        });
        
        if (!resposta.ok) {
            const erro = await resposta.json();
            throw new Error(erro.error || 'Erro ao atualizar produto');
        }
        
        await resposta.json();
        mostrarMensagem('Produto atualizado com sucesso!', 'sucesso');
        limparFormulario();
        carregarProdutos();
        
    } catch (erro) {
        console.error('Erro:', erro);
        mostrarMensagem('Erro: ' + erro.message, 'erro');
    }
}

// Deleta um produto
async function deletarProduto(id) {
    if (!confirm('Tem certeza que deseja deletar este produto?')) {
        return;
    }
    
    try {
        const resposta = await fetch(`/produtos/${id}`, {
            method: 'DELETE'
        });
        
        if (!resposta.ok) {
            const erro = await resposta.json();
            throw new Error(erro.error || 'Erro ao deletar produto');
        }
        
        mostrarMensagem('Produto removido com sucesso!', 'sucesso');
        carregarProdutos();
        
    } catch (erro) {
        console.error('Erro:', erro);
        mostrarMensagem('Erro: ' + erro.message, 'erro');
    }
}

// ========================================
// EXIBIÇÃO DE DADOS
// ========================================

// Exibe a tabela de produtos
function exibirTabela(produtos) {
    const productsList = document.getElementById('productsList');
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Preço</th>
                    <th>Categoria</th>
                    <th>Estoque</th>
                    <th>Localização</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    produtos.forEach(produto => {
        html += `
            <tr>
                <td>#${produto.id}</td>
                <td>
                    <strong>${produto.nome_prod}</strong><br>
                    <small>${produto.fabricante} | ${produto.modelo}</small>
                </td>
                <td>${formatarMoeda(produto.preco)}</td>
                <td>${produto.cat_prod}</td>
                <td>${produto.estoque} un.</td>
                <td>${produto.locall}</td>
                <td class="acoes">
                    <button class="btn btn-edit" onclick="editarProduto(
                        ${produto.id}, 
                        '${produto.nome_prod}', 
                        ${produto.preco}, 
                        '${produto.cat_prod}', 
                        '${produto.modelo}', 
                        '${produto.fabricante}', 
                        ${produto.estoque}, 
                        '${produto.locall}'
                    )">✏️ Editar</button>
                    <button class="btn btn-danger" onclick="deletarProduto(${produto.id})">🗑️ Deletar</button>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    productsList.innerHTML = html;
}

// Carrega os dados do produto no formulário para edição
function editarProduto(id, nome, preco, cat, modelo, fabricante, estoque, local) {
    produtoEmEdicao = id;
    
    document.getElementById('nome_prod').value = nome;
    document.getElementById('preco').value = preco;
    document.getElementById('cat_prod').value = cat;
    document.getElementById('modelo').value = modelo;
    document.getElementById('fabricante').value = fabricante;
    document.getElementById('estoque').value = estoque;
    document.getElementById('locall').value = local;
    
    document.querySelector('.form-section h2').textContent = `Editando Produto #${id}`;
    
    // Scroll suave até o formulário
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// ========================================
// BUSCA E FILTRO
// ========================================

// Busca produtos no backend
async function buscarProdutos(tipo, valor) {
    const loadingMessage = document.getElementById('loadingMessage');
    const emptyMessage = document.getElementById('emptyMessage');
    const productsList = document.getElementById('productsList');
    
    loadingMessage.style.display = 'block';
    productsList.innerHTML = '';
    
    try {
        const resposta = await fetch(`/produtos/buscar?tipo=${tipo}&valor=${encodeURIComponent(valor)}`);
        
        if (!resposta.ok) {
            throw new Error('Erro ao buscar produtos');
        }
        
        const produtos = await resposta.json();
        loadingMessage.style.display = 'none';
        
        if (produtos.length === 0) {
            emptyMessage.style.display = 'block';
            productsList.innerHTML = '';
        } else {
            emptyMessage.style.display = 'none';
            exibirTabela(produtos);
        }
    } catch (erro) {
        loadingMessage.style.display = 'none';
        emptyMessage.style.display = 'block';
        console.error('Erro:', erro);
        mostrarMensagem('Erro ao buscar os produtos. Tente novamente.', 'erro');
    }
}

// Lógica disparada pelo botão de busca
function filtrarProdutos() {
    const searchInput = document.getElementById('searchInput');
    const searchType = document.getElementById('searchType');
    const valor = searchInput.value.trim();
    
    if (valor === '') {
        carregarProdutos();
    } else {
        buscarProdutos(searchType.value, valor);
    }
}

// ========================================
// EVENT LISTENERS
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Carrega a lista inicial
    carregarProdutos();
    
    // Intercepta o envio do formulário
    document.getElementById('productForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Coleta de dados com conversão de tipos
        const dados = {
            nome_prod: document.getElementById('nome_prod').value.trim(),
            preco: parseFloat(document.getElementById('preco').value),
            cat_prod: document.getElementById('cat_prod').value.trim(),
            modelo: document.getElementById('modelo').value.trim(),
            fabricante: document.getElementById('fabricante').value.trim(),
            estoque: parseInt(document.getElementById('estoque').value),
            locall: document.getElementById('locall').value.trim()
        };
        
        // Validação básica obrigatória (conforme a tabela do banco)
        if (!dados.nome_prod || isNaN(dados.preco) || !dados.cat_prod) {
            mostrarMensagem('Nome, Preço e Categoria são obrigatórios!', 'erro');
            return;
        }
        
        if (produtoEmEdicao) {
            atualizarProduto(produtoEmEdicao, dados);
        } else {
            criarProduto(dados);
        }
    });
    
    // Botão Limpar
    document.getElementById('btnLimpar').addEventListener('click', limparFormulario);
    
    // Botão Recarregar
    document.getElementById('btnRecarregar').addEventListener('click', carregarProdutos);
    
    // Botão Buscar
    document.getElementById('btnBuscar').addEventListener('click', filtrarProdutos);
    
    // Atalho Enter no campo de busca
    document.getElementById('searchInput').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            filtrarProdutos();
        }
    });
    
    // Fecha o modal ao clicar no fundo escuro
    document.getElementById('modalMessage').addEventListener('click', function(e) {
        if (e.target === this) {
            fecharModal();
        }
    });
});