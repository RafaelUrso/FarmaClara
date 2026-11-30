# FarmaClara - Consulta de Registros Sanitários e Preços Máximos (ANVISA / CMED)

Aplicação web de consulta pública voltada à assistência farmacêutica e ao uso seguro de medicamentos no contexto do SUS. O sistema integra dados abertos da ANVISA e da tabela CMED armazenados no Supabase, permitindo verificar a regularidade do registro sanitário, consultar alternativas terapêuticas (Referência, Genérico e Similar) ordenadas pelo menor preço máximo permitido, comparar valores cobrados em farmácias com o teto legal e identificar risco de duplicidade de princípio ativo.

## Acesso Público

- **Aplicação em produção:** [Inserir link do deploy na Vercel]
- **Repositório:** [Inserir link do repositório no GitHub]

---

## Fontes de Dados Abertos

Os dados armazenados são estritamente públicos e agregados, provenientes das bases oficiais da Agência Nacional de Vigilância Sanitária (ANVISA):

1. **Lista de Preços de Medicamentos — CMED / ANVISA:** Arquivo oficial de preços máximos (`Lista_PMC_20261109`), utilizado para extração de substância (princípio ativo), apresentação, classe terapêutica e Preço Fábrica (PF Sem Impostos).
   - Portal oficial: `https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/precos`
2. **Consultas de Registros Sanitários — ANVISA:** Referência utilizada para validação de número de registro, fabricante, situação do registro e classificação regulatória (Referência, Genérico e Similar).
   - Portal oficial: `https://consultas.anvisa.gov.br`

### Contingência (Plano B)
Uma amostra reduzida extraída do arquivo oficial da CMED está versionada em `/dados/amostras/cmed_amostra.csv` para fins de auditoria e reprodutibilidade, evitando o versionamento do arquivo bruto integral (26.694 registros).

---

## Funcionalidades Implementadas

1. **Busca com autocompletar tolerante a erros de digitação:** Pesquisa simultânea por nome comercial e princípio ativo com normalização de acentos, caixa e tolerância a desvios de escrita, além de filtros por categoria (Todos, Referência, Genérico e Similar).
2. **Ficha do medicamento:** Exibição de nome comercial, princípio ativo, apresentação, classe terapêutica, fabricante, número de registro na ANVISA, situação do registro, categoria regulatória, Preço Fábrica (PF), Preço Máximo ao Consumidor (PMC) e data da lista de preços. Inclui resumo explicativo sobre as diferenças entre Referência, Genérico e Similar.
3. **Alternativas ordenadas pelo menor PMC:** Listagem automática de medicamentos com o mesmo princípio ativo normalizado, ordenados do menor para o maior preço máximo permitido.
4. **Comparador de preço da farmácia:** Cálculo executado integralmente no navegador que compara o valor informado pelo usuário contra o PMC da CMED, indicando se o preço está dentro ou acima do teto legal.
5. **Verificador de duplicidade de princípio ativo (desafio extra):** Lista de verificação mantida exclusivamente no navegador (`localStorage`) que emite alerta imediato quando o usuário inclui dois ou mais medicamentos com o mesmo princípio ativo.
6. **Conformidade e acessibilidade:** Aviso fixo em todas as telas informando que o sistema não substitui médico ou farmacêutico e não recomenda dose nem substituição; tratamento explícito de estados de carregamento, vazio e erro; banner automático para sinalização de dados de teste (`is_dados_teste = true`); interface responsiva e acessível em alto contraste.

---

## Arquitetura e Stack Tecnológica

- **Frontend:** React, Vite e Tailwind CSS.
- **Banco de Dados e API:** Supabase (PostgreSQL) consumido via `@supabase/supabase-js`.
- **Hospedagem:** Vercel.
- **Segurança e Privacidade:**
  - Nenhum dado pessoal é coletado, trafegado ou gravado no banco de dados.
  - A Lista de Verificação de duplicidade persiste apenas no navegador do cliente (`localStorage`).
  - O acesso ao banco é restrito à operação `SELECT` pública via Row Level Security (RLS) e `GRANT SELECT` para o papel `anon`.
  - Credenciais gerenciadas exclusivamente por variáveis de ambiente (`.env`), sem chaves expostas no código-fonte.

---

## Esquema do Banco de Dados

O modelo relacional no Supabase é composto por 3 tabelas interligadas:

1. **`fabricantes`**
   - `id` (BIGINT, PK)
   - `nome` (TEXT, UNIQUE)
   - `cnpj` (TEXT)

2. **`medicamentos`**
   - `id` (BIGINT, PK)
   - `nome_comercial` (TEXT)
   - `principio_ativo` (TEXT)
   - `principio_ativo_norm` (TEXT) — versão normalizada (minúsculas, sem acento) indexada para busca.
   - `tipo` (TEXT) — restrição `CHECK` para `'Referência'`, `'Genérico'` ou `'Similar'`.
   - `numero_registro` (TEXT)
   - `situacao_registro` (TEXT)
   - `apresentacao` (TEXT)
   - `classe_terapeutica` (TEXT)
   - `fabricante_id` (BIGINT, FK -> `fabricantes.id`)
   - `fonte_dados` (TEXT)
   - `data_atualizacao` (DATE)
   - `is_dados_teste` (BOOLEAN)

3. **`precos_cmed`**
   - `id` (BIGINT, PK)
   - `medicamento_id` (BIGINT, FK -> `medicamentos.id`)
   - `preco_fabrica` (NUMERIC(10, 2))
   - `preco_maximo_consumidor` (NUMERIC(10, 2))
   - `data_lista` (DATE)
   - `is_dados_teste` (BOOLEAN)

### Relacionamentos
- `fabricantes` (1) ---> (N) `medicamentos`
- `medicamentos` (1) ---> (N) `precos_cmed`

---

## Como Executar Localmente

### Pré-requisitos
- Node.js (v18 ou superior) e npm.
- Projeto ativo no Supabase.

### Passo a passo

1. Clone o repositório e acesse o diretório do projeto:

Instale as dependências:

Bash
npm install
Configure o banco de dados no Supabase:

No SQL Editor do Supabase, execute o script de criação das tabelas (fabricantes, medicamentos, precos_cmed), políticas RLS, permissões GRANT SELECT para anon e carga de dados.

Configure as variáveis de ambiente:

Crie o arquivo .env a partir do modelo:

Bash
cp .env.example .env
Preencha o .env com as credenciais públicas do projeto Supabase:

Snippet de código
VITE_SUPABASE_URL=[https://seu-projeto.supabase.co](https://seu-projeto.supabase.co)
VITE_SUPABASE_ANON_KEY=sua-chave-publica
Inicie o servidor de desenvolvimento:

Bash
npm run dev
Limitações Conhecidas
Recorte curado do catálogo: O banco contém um recorte tratado e deduplicado de 15 apresentações comerciais padrão (5 princípios ativos x 3 categorias regulatórias: Referência, Similar e Genérico) extraído dos 26.694 registros brutos da tabela CMED, evitando embalagens hospitalares e redundância de registros.

Estimativa de PMC sobre o PF Sem Impostos: A partir do campo PF Sem Impostos extraído da lista CMED (2026-11-09), o preco_maximo_consumidor foi padronizado pela alíquota de 20% de ICMS utilizando o fator regulatório padrão da CMED (PF / 0,80 * 1,3824).

Atualização não simultânea: Os dados são persistidos no Supabase por carga prévia e não consultados em tempo real nos portais governamentais devido a restrições de CORS e instabilidade das APIs públicas.

Escopo estritamente informativo: O sistema não exibe bula completa, não realiza vendas, não consulta estoque de farmácias e não fornece recomendação de dose ou substituição terapêutica.

Persistência local: A Lista de Verificação de duplicidade utiliza localStorage; a limpeza de dados do navegador remove os itens salvos.

Prompts Utilizados
O desenvolvimento assistido da aplicação foi conduzido no Google AI Studio a partir do seguinte prompt estruturado:

Desenvolver o MVP completo do sistema web FarmaClara em React, Vite, Tailwind CSS e @supabase/supabase-js, conectado às tabelas fabricantes, medicamentos e precos_cmed do Supabase via variáveis de ambiente (VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY), restrito a leitura pública (SELECT). Implementar: (1) busca com autocompletar por nome comercial e princípio ativo tolerante a erros de digitação e filtros por tipo; (2) ficha completa com situação do registro ANVISA, fabricante, PF, PMC, data da lista e explicação das diferenças entre Referência, Genérico e Similar; (3) listagem de alternativas com o mesmo princípio ativo ordenadas pelo menor PMC; (4) comparador de preço da farmácia calculado no navegador contra o teto legal; (5) verificador local de duplicidade de princípio ativo via localStorage. Incluir aviso fixo obrigatório em todas as telas informando que o sistema não substitui médico ou farmacêutico e não recomenda dose nem substituição, banner automático para is_dados_teste = true, tratamento de estados de carregamento, vazio e erro, rodapé fixo com fonte oficial e data da lista, e layout acessível em azul e branco sem emojis.

Autores
[Nome do Integrante 1] — [Link do GitHub]

[Nome do Integrante 2] — [Link do GitHub]
   ```bash
   git clone [URL_DO_REPOSITORIO]
   cd farmaclara
