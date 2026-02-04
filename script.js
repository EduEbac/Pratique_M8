// Array para armazenar os contatos
let contatos = [];

// Chave para o Local Storage (fallback)
const STORAGE_KEY = 'contatos_agenda';

// Configuração do IndexedDB
const DB_NAME = 'agenda_db';
const DB_VERSION = 1;
const STORE_NAME = 'contatos';

// Elementos do DOM
const form = document.getElementById('form-contatos');
const inputNome = document.getElementById('input-nome');
const inputTelefone = document.getElementById('input-telefone');
const tbody = document.querySelector('tbody');

// ==========================================
// FUNÇÕES DE PERSISTÊNCIA (IndexedDB + fallback Local Storage)
// ==========================================

function abrirDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB não disponível'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function salvarContatoNoDB(contato) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(contato);

    tx.oncomplete = () => {
      db.close();
      resolve();
    };

    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function removerContatoNoDB(id) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);

    tx.oncomplete = () => {
      db.close();
      resolve();
    };

    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function carregarContatosDoDB() {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => {
      const resultados = request.result || [];
      db.close();
      resolve(resultados);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

// Salvar no Local Storage
function salvarNoStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contatos));
  console.log('✅ Dados salvos no Local Storage:', contatos);
}

// Carregar do Local Storage
function carregarDoStorage() {
  const dados = localStorage.getItem(STORAGE_KEY);
  if (dados) {
    contatos = JSON.parse(dados);
    console.log('✅ Dados carregados do Local Storage:', contatos);
  }
}

async function salvarContatoPersistencia(contato) {
  try {
    await salvarContatoNoDB(contato);
    console.log('✅ Contato salvo no IndexedDB');
  } catch (error) {
    console.warn('⚠️ IndexedDB indisponível, salvando no Local Storage.', error);
    salvarNoStorage();
  }
}

async function removerContatoPersistencia(id) {
  try {
    await removerContatoNoDB(id);
    console.log('✅ Contato removido do IndexedDB');
  } catch (error) {
    console.warn('⚠️ IndexedDB indisponível, salvando no Local Storage.', error);
    salvarNoStorage();
  }
}

async function carregarContatosPersistencia() {
  try {
    contatos = await carregarContatosDoDB();
    console.log('✅ Dados carregados do IndexedDB:', contatos);
  } catch (error) {
    console.warn('⚠️ IndexedDB indisponível, carregando do Local Storage.', error);
    carregarDoStorage();
  }
}

// ==========================================
// FUNÇÕES DE GERENCIAMENTO DE CONTATOS
// ==========================================

function formatarTelefone(valor) {
  const digits = valor.replace(/\D/g, '').slice(0, 11);
  const parte1 = digits.slice(0, 2);
  const parte2 = digits.slice(2, 3);
  const parte3 = digits.slice(3, 7);
  const parte4 = digits.slice(7, 11);

  let formatado = '';
  if (parte1) formatado += parte1;
  if (parte2) formatado += ` ${parte2}`;
  if (parte3) formatado += ` ${parte3}`;
  if (parte4) formatado += `-${parte4}`;

  return formatado.trim();
}

function telefoneValido(telefone) {
  return /^\d{2}\s\d\s\d{4}-\d{4}$/.test(telefone);
}

// Adicionar novo contato
async function adicionarContato(nome, telefone) {
  // Validar dados
  if (!nome.trim() || !telefone.trim()) {
    alert('⚠️ Por favor, preencha todos os campos!');
    return;
  }

  if (!telefoneValido(telefone)) {
    alert('⚠️ Telefone inválido. Use o formato 11 9 1234-5678.');
    return;
  }

  // Criar objeto de contato
  const contato = {
    id: Date.now(), // ID único baseado em timestamp
    nome: nome.trim(),
    telefone: telefone.trim(),
  };

  // Adicionar ao array
  contatos.push(contato);

  // Salvar na persistência (IndexedDB + fallback)
  await salvarContatoPersistencia(contato);

  // Atualizar tabela
  renderizarTabela();

  // Limpar formulário
  form.reset();

  console.log('✅ Contato adicionado:', contato);
}

// Remover contato
async function removerContato(id) {
  // Confirmar remoção
  if (confirm('Tem certeza que deseja remover este contato?')) {
    // Filtrar o array removendo o contato com o id especificado
    contatos = contatos.filter((contato) => contato.id !== id);

    // Salvar na persistência (IndexedDB + fallback)
    await removerContatoPersistencia(id);

    // Atualizar tabela
    renderizarTabela();

    console.log('✅ Contato removido. ID:', id);
  }
}

// ==========================================
// FUNÇÕES DE RENDERIZAÇÃO
// ==========================================

// Renderizar contatos na tabela
function renderizarTabela() {
  // Limpar tbody (mantendo apenas o cabeçalho)
  tbody.innerHTML = '';

  // Se não há contatos, mostrar mensagem
  if (contatos.length === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td colspan="3" style="text-align: center; color: #999;">Nenhum contato cadastrado</td>';
    tbody.appendChild(tr);
    return;
  }

  // Adicionar cada contato à tabela
  contatos.forEach((contato) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${contato.nome}</td>
      <td>${contato.telefone}</td>
      <td>
        <button class="btn-remover" onclick="removerContato(${contato.id})">
          Remover
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  console.log('✅ Tabela atualizada');
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Evento de submissão do formulário
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nome = inputNome.value;
  const telefone = inputTelefone.value;

  await adicionarContato(nome, telefone);
});

inputTelefone.addEventListener('input', (e) => {
  e.target.value = formatarTelefone(e.target.value);
});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

// Carregar dados ao iniciar a página
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 Aplicação iniciada');

  // Carregar dados da persistência (IndexedDB + fallback)
  await carregarContatosPersistencia();

  // Renderizar tabela com dados carregados
  renderizarTabela();
});
