# ⚡ WooPulse Dashboard

O **WooPulse** é um ecossistema restrito e de alta segurança voltado para o monitoramento interno de vendas, métricas de faturamento e lançamentos comerciais em tempo real. Desenvolvido com uma arquitetura moderna e reativa, o projeto implementa práticas rígidas de **Segurança Ofensiva e Defensiva** no banco de dados e na aplicação cliente.

---

## 🚀 Funcionalidades Principais

*   **Autenticação Restrita:** Painel de login corporativo elegante com micro-interações fluidas e segurança em memória.
*   **Gestão de Vendas (CRUD Avançado):** Lançamento rápido de novos pedidos com atualização reativa do faturamento global, contador de ordens e triagem de pendências.
*   **Filtros Inteligentes:** Mecanismo de busca e sincronização instantânea de dados com o provedor na nuvem.
*   **Design de Elite (UI/UX):** Interface Dark Mode totalmente limpa, espaçada e focada na legibilidade de dados analíticos.

---

## 🛡️ Engenharia de Segurança & Blindagem (Cybersecurity)

O grande diferencial do WooPulse é a sua arquitetura imune às principais vulnerabilidades de aplicações SPA (*Single Page Applications*):

### 1. Camada de Banco de Dados (Supabase & PostgreSQL RLS)
Diferente de sistemas amadores onde a proteção fica apenas no código do site, o WooPulse utiliza **Row Level Security (RLS)** direto no Postgres. 
*   **Bloqueio Anônimo Geral:** Mesmo que um invasor capture a `anonKey` pública exposta no bundle JavaScript do navegador, ele **não consegue ler (SELECT), criar (INSERT) ou apagar (DELETE)** nenhuma linha do banco de dados utilizando ferramentas externas como `curl` ou Postman.
*   **Políticas Isoladas:** As permissões são aplicadas de forma granular através do escopo nativo `TO authenticated`.

### 2. Pentests Automatizados (Vitest)
O projeto conta com uma suíte de testes unitários e de integração focados em segurança (`security.test.ts`), simulando ataques reais contra o banco antes de cada build:
*   `✓ SELECT anônimo deve retornar vazio`
*   `✓ INSERT anônimo deve ser rejeitado pelo banco`
*   `✓ DELETE anônimo deve ser rejeitado`

### 3. Proteção Ativa Anti-DevTools
Em ambiente de produção, a interface conta com mecanismos para dificultar engenharia reversa no cliente:
*   Bloqueio contra clique com botão direito do mouse (`contextmenu`).
*   Intercepção de atalhos de depuração do teclado (`F12`, `Ctrl+Shift+I`, `Ctrl+Shift+J`, `Ctrl+U`).
*   Injeção cíclica de loops de `debugger` para congelar e quebrar a aba do navegador caso o DevTools seja forçado por fora.

---

## 🛠️ Tecnologias Utilizadas

*   **React + TypeScript:** Estrutura robusta, tipada e componentizada.
*   **Vite:** Ferramenta de build ultra-rápida.
*   **Supabase (PostgreSQL):** Banco de dados relacional baseado em nuvem com RLS e Auth nativo.
*   **Vitest:** Framework de testes rápidos para validação das diretrizes de segurança.
*   **Lucide React:** Conjunto de ícones minimalistas e modernos.

---

## 📦 Como Executar o Projeto Localmente

### 1. Clonar o repositório
```bash
git clone [https://github.com/rikodevstudio/woopulse.git](https://github.com/rikodevstudio/woopulse.git)
cd woopulse