# 📋 Agenda Online - Pratique M8

Uma aplicação web simples e elegante para gerenciar contatos com persistência de dados via **IndexedDB** (com fallback para **Local Storage**).

## 🎯 Funcionalidades

- ✅ **Adicionar Contatos**: Cadastre nome e telefone via formulário
- ✅ **Visualizar Contatos**: Exibição em tabela dinamicamente renderizada
- ✅ **Remover Contatos**: Delete contatos com confirmação de segurança
- ✅ **Persistência de Dados**: Dados salvos automaticamente no IndexedDB (com fallback)
- ✅ **Máscara de Telefone**: Formato automático 11 9 1234-5678
- ✅ **Responsivo**: Layout adaptável para dispositivos móveis
- ✅ **Interface Moderna**: Design elegante com fundo texturizado

## 🛠️ Estrutura do Projeto

```
Pratique_M8/
├── index.html          # Estrutura HTML da aplicação
├── style.css           # Estilos CSS (responsivo)
├── script.js           # Lógica JavaScript (core)
├── img/
│   └── background_page.png  # Textura de fundo
└── README.md           # Este arquivo
```

## 📝 Como Usar

### 1️⃣ **Adicionar um Contato**

1. Preencha o campo "Nome"
2. Preencha o campo "Telefone"
3. Clique no botão "Adicionar"
4. O contato aparecerá automaticamente na tabela
5. Os dados serão salvos localmente no navegador (IndexedDB)

### 2️⃣ **Remover um Contato**

1. Localize o contato na tabela
2. Clique no botão "Remover"
3. Confirme a remoção
4. O contato será deletado e a tabela será atualizada

### 3️⃣ **Persistência**

- Os dados permanecem salvos mesmo após fechar o navegador
- Recarregue a página - seus contatos ainda estarão lá!
- A prioridade é IndexedDB; se não disponível, usa Local Storage

## 🔧 Detalhes Técnicos

### **Array de Contatos**

```javascript
contatos = [
  { id: 1707128400000, nome: "João Silva", telefone: "11 9 1234-5678" },
  { id: 1707128420000, nome: "Maria Santos", telefone: "21 9 9876-5432" },
];
```

### **IndexedDB (principal)**

- **Banco**: `agenda_db`
- **Store**: `contatos`
- **Chave**: `id` (timestamp)
- **Persistência**: Não expira (até ser limpo manualmente)

### **Local Storage (fallback)**

- **Chave**: `contatos_agenda`
- **Formato**: JSON
- **Capacidade**: ~5-10MB por domínio
- **Persistência**: Não expira (até ser limpo manualmente)

### **Funções Principais**

#### `adicionarContato(nome, telefone)`

- Valida os campos
- Aplica máscara e valida o formato do telefone
- Cria um objeto com ID único (timestamp)
- Adiciona ao array
- Salva no IndexedDB (ou Local Storage como fallback)
- Renderiza a tabela

#### `removerContato(id)`

- Solicita confirmação do usuário
- Remove do array baseado no ID
- Salva no IndexedDB (ou Local Storage como fallback)
- Renderiza a tabela

#### `renderizarTabela()`

- Limpa a tabela anterior
- Percorre o array de contatos
- Cria linhas dinâmicas com botão de remover
- Mostra mensagem se não há contatos

#### `salvarContatoPersistencia(contato)`

- Salva o contato no IndexedDB
- Em caso de falha, salva no Local Storage

#### `carregarContatosPersistencia()`

- Recupera dados do IndexedDB
- Em caso de falha, lê do Local Storage
- Executado ao carregar a página

### **Validação do Telefone (Regex)**

Expressão usada:

```
/^\d{2}\s\d\s\d{4}-\d{4}$/
```

Leitura técnica:

- `^` início da string
- `\d{2}` exatamente 2 dígitos
- `\s` um espaço
- `\d` um dígito
- `\s` um espaço
- `\d{4}` 4 dígitos
- `-` hífen literal
- `\d{4}` 4 dígitos
- `$` fim da string

Formato esperado: **11 9 1234-5678**.

## 🎨 Estilização

### **Cores Principais**

- Verde: `#4CAF50` (Botão adicionar, border header)
- Roxo: `#667eea` a `#764ba2` (Gradient header tabela)
- Vermelho: `#e74c3c` (Botão remover)
- Cinza: `#2c3e50` (Texto principal)

### **Componentes Estilizados**

- Container com fundo semi-transparente
- Formulário com campos focáveis
- Tabela com hover interativo
- Botões com transições suaves
- Design responsivo para mobile

## 🔍 Como Verificar os Dados

### Via DevTools:

1. Pressione **F12** para abrir o DevTools
2. Vá para **Application**
3. Selecione **Local Storage**
4. Clique no domínio atual
5. Procure pela chave `contatos_agenda`
6. Veja o JSON dos seus contatos salvos (caso esteja usando Local Storage)

### Via Console:

```javascript
// Ver todos os contatos
console.log(contatos);

// Ver dados no Local Storage (fallback)
console.log(localStorage.getItem("contatos_agenda"));

// Limpar dados (use com cuidado!)
localStorage.removeItem("contatos_agenda");
```

## 🚀 Próximas Melhorias

- [ ] Editar contatos existentes
- [ ] Busca/filtro de contatos
- [ ] Exportar contatos em CSV
- [ ] Integração com API backend
- [ ] Sincronização em nuvem

## 💡 Notas Importantes

- Cada contato recebe um **ID único** baseado no timestamp (`Date.now()`)
- O Local Storage é **específico por domínio**, dados não são compartilhados entre sites
- O IndexedDB é assíncrono e indicado para maior volume de dados
- Não há limite de contatos neste sistema, mas o Local Storage tem limite de ~5-10MB

## 📱 Compatibilidade

- ✅ Chrome/Edge (versão 4+)
- ✅ Firefox (versão 3.5+)
- ✅ Safari (versão 4+)
- ✅ Navegadores modernos em geral

## 📄 Licença

Este projeto foi desenvolvido como exercício educacional EBAC.

---

**Desenvolvido com ❤️ para Pratique M8**
