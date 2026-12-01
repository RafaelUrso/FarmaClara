# FarmaClara - Consulta de Registros Sanitários e Preços Máximos (ANVISA / CMED)

## Sumário

1. [Problema](#problema)
2. [Público-alvo](#público-alvo)
3. [Acesso e entregáveis](#acesso-e-entregáveis)
4. [Funcionalidades principais](#funcionalidades-principais)
5. [Fontes de dados e níveis](#fontes-de-dados-e-níveis)
6. [Arquitetura e banco de dados](#arquitetura-e-banco-de-dados)
7. [Como instalar e executar localmente](#como-instalar-e-executar-localmente)
8. [Limitações conhecidas](#limitações-conhecidas)
9. [Uso de IA, prompts e correções realizadas](#uso-de-ia-prompts-e-correções-realizadas)
10. [Autores](#autores)

---

## Problema

Cidadãos e pacientes frequentemente desconhecem se um medicamento comercializado possui registro sanitário válido na ANVISA, qual é o teto legal de preço permitido para venda ao consumidor (PMC) e quais alternativas genéricas ou similares de menor custo compartilham o mesmo princípio ativo. Essa assimetria de informação gera gastos desnecessários, dificulta a identificação de cobranças abusivas em farmácias e aumenta o risco de duplicidade terapêutica acidental.

## Público-alvo

Consumidores, pacientes do Sistema Único de Saúde (SUS) e profissionais de farmácia que necessitam de consulta rápida, acessível e transparente sobre regularidade sanitária, teto de preços e equivalência de princípios ativos.

## Acesso e entregáveis

- **Aplicação publicada (Vercel):** [Inserir link funcional da Vercel]
- **Repositório GitHub:** https://github.com/RafaelUrso/FarmaClara
- **Vídeo / Apresentação (até 5 min):** [Inserir link do vídeo ou apresentação, se aplicável]
- **Página "Sobre os dados":** disponível diretamente na barra de navegação da aplicação, informando fontes, classificação de nível, data da última atualização, limitações e avisos legais de uso.

---

## Funcionalidades principais

- **Busca com autocompletar tolerante a erros de digitação:** pesquisa simultânea por nome comercial e princípio ativo, ignorando acentos, caixa e pequenos desvios de escrita (ex.: `losartna`, `omeprasol`), com filtros por categoria (Referência, Genérico, Similar).
- **Ficha do medicamento:** exibe situação do registro ANVISA, fabricante, apresentação, classe terapêutica, PF, PMC, data da lista e explicação objetiva das diferenças entre Referência, Genérico e Similar.
- **Alternativas pelo menor PMC:** lista automaticamente medicamentos com o mesmo princípio ativo, ordenados do menor para o maior preço máximo permitido.
- **Comparador de preço da farmácia:** calcula no navegador se o valor informado pelo usuário está abaixo ou acima do teto legal (PMC).
- **Verificador de duplicidade de princípio ativo (desafio extra):** lista mantida exclusivamente no navegador (`localStorage`) que emite alerta imediato quando dois ou mais medicamentos adicionados contêm o mesmo princípio ativo.
- **Página "Sobre os dados" e avisos fixos:** exibe fontes, data de atualização, limitações e avisos obrigatórios em todas as telas:
  - "Informativo. Não substitui atendimento de saúde. Emergência: SAMU 192."
  - "Consulte um médico ou farmacêutico antes de trocar um medicamento."

---

## Fontes de dados e níveis

Todos os dados armazenados e exibidos são estritamente públicos e agregados, em conformidade com a LGPD (nenhum dado pessoal de pacientes é coletado, trafegado ou gravado).

| Fonte | Nível | Tipo | URL oficial |
| :--- | :---: | :--- | :--- |
| Lista de Preços de Medicamentos (CMED / ANVISA) | **Nível C** | Arquivo aberto (`.xls`/`.csv`), exige tratamento e carga em banco | `https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/precos` |
| Consultas de Registros Sanitários (ANVISA) | **Nível C** | Portal de consulta pública para validação de registro, fabricante e categoria | `https://consultas.anvisa.gov.br` |

### Registro da fonte, parâmetros e exemplo de resposta (Plano B)

- **Arquivo oficial coletado:** `Lista_PMC_20261109` (26.694 registros brutos, data de referência `2026-11-09`).
- **Parâmetros de extração / filtragem:** seleção de apresentações comerciais padrão de 5 princípios ativos de alta demanda no SUS (Referência, Similar e Genérico), extraindo `SUBSTÂNCIA`, `APRESENTAÇÃO`, `CLASSE TERAPÊUTICA` e `PF Sem Impostos`.
- **Amostra real (Plano B offline):** versionada em `public/data/amostra.json` (utilizada automaticamente pela aplicação com o aviso `"Dados de 09/11/2026 (modo offline)"` caso a conexão com o Supabase falhe) e amostra tabular em `/dados/amostras/cmed_amostra.csv`.

**Exemplo de registro bruto extraído da tabela CMED (`Lista_PMC_20261109`):**

```csv
SUBSTÂNCIA,APRESENTAÇÃO,CLASSE TERAPÊUTICA,PF Sem Impostos
LOSARTANA POTÁSSICA,"50 MG COM REV CT BL AL PLAS PVC OPC X 30","C9C - ANTAGONISTAS DA ANGIOTENSINA II PUROS","9,73"
```

**Exemplo de resposta estruturada (consulta Supabase / `public/data/amostra.json`):**

```json
{
  "id": 3,
  "nome_comercial": "Losartana Potássica (Genérico)",
  "principio_ativo": "Losartana Potássica",
  "principio_ativo_norm": "losartana potassica",
  "tipo": "Genérico",
  "numero_registro": "1832601540021",
  "situacao_registro": "Válido",
  "apresentacao": "50 MG COM REV CT BL AL PLAS PVC OPC X 30",
  "classe_terapeutica": "C9C - ANTAGONISTAS DA ANGIOTENSINA II PUROS",
  "fonte_dados": "ANVISA / CMED",
  "data_atualizacao": "2026-11-09",
  "is_dados_teste": false,
  "fabricantes": {
    "nome": "Medley Farmacêutica Ltda.",
    "cnpj": "10.588.595/0007-97"
  },
  "precos_cmed": [
    {
      "preco_fabrica": 9.73,
      "preco_maximo_consumidor": 16.81,
      "data_lista": "2026-11-09",
      "is_dados_teste": false
    }
  ]
}
```

---

## Arquitetura e banco de dados

- **Frontend:** React, Vite e Tailwind CSS (mobile first, contraste WCAG AA, navegação por teclado).
- **Banco de dados:** PostgreSQL hospedado no Supabase, consumido via `@supabase/supabase-js`.
- **Justificativa da escolha do banco:** optou-se pelo PostgreSQL gerenciado no Supabase por oferecer persistência real em nuvem compatível com hospedagem serverless (Vercel), evitando perda de dados em discos efêmeros, que ocorreria com SQLite local em produção.
- **Segurança:** Row Level Security (RLS) ativado nas 3 tabelas, com permissão restrita a leitura pública (`GRANT SELECT` para `anon`). Credenciais gerenciadas exclusivamente por variáveis de ambiente (`.env` fora do repositório).

### Esquema relacional (3 tabelas)

**Relacionamentos:** `fabricantes` (1) → (N) `medicamentos` (1) → (N) `precos_cmed`.

#### `fabricantes`

| Campo | Tipo | Observação |
| :--- | :--- | :--- |
| `id` | BIGINT | PK |
| `nome` | TEXT | UNIQUE |
| `cnpj` | TEXT | |

#### `medicamentos`

| Campo | Tipo | Observação |
| :--- | :--- | :--- |
| `id` | BIGINT | PK |
| `nome_comercial` | TEXT | |
| `principio_ativo` | TEXT | |
| `principio_ativo_norm` | TEXT | Indexado para busca normalizada |
| `tipo` | TEXT | CHECK: `'Referência'`, `'Genérico'`, `'Similar'` |
| `numero_registro` | TEXT | |
| `situacao_registro` | TEXT | |
| `apresentacao` | TEXT | |
| `classe_terapeutica` | TEXT | |
| `fabricante_id` | BIGINT | FK → `fabricantes.id` |
| `fonte_dados` | TEXT | |
| `data_atualizacao` | DATE | |
| `is_dados_teste` | BOOLEAN | |

#### `precos_cmed`

| Campo | Tipo | Observação |
| :--- | :--- | :--- |
| `id` | BIGINT | PK |
| `medicamento_id` | BIGINT | FK → `medicamentos.id` |
| `preco_fabrica` | NUMERIC(10, 2) | |
| `preco_maximo_consumidor` | NUMERIC(10, 2) | |
| `data_lista` | DATE | |
| `is_dados_teste` | BOOLEAN | |

---

## Como instalar e executar localmente

### Pré-requisitos

- Node.js v18 ou superior e npm.
- Conta e projeto ativo no Supabase (opcional para modo offline via Plano B).

### Passo a passo

1. Clone o repositório e acesse a pasta do projeto:

   ```bash
   git clone https://github.com/RafaelUrso/FarmaClara.git
   cd FarmaClara
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Configure o banco de dados no Supabase:
   - Acesse o SQL Editor do seu projeto no Supabase.
   - Execute o script de criação das 3 tabelas (`fabricantes`, `medicamentos`, `precos_cmed`), políticas RLS, concessão de permissão `GRANT SELECT` para o papel `anon` e carga dos 15 registros reais (`is_dados_teste = FALSE`).

4. Configure as variáveis de ambiente. Copie o arquivo de exemplo:

   ```bash
   cp .env.example .env
   ```

   Depois preencha o `.env`:

   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-publica-anon
   ```

   > **Observação:** caso o arquivo `.env` não seja configurado ou o banco esteja inacessível, o sistema aciona automaticamente o Plano B (`public/data/amostra.json`) e exibe o aviso de modo offline.

5. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   Acesse a URL exibida no terminal (por padrão `http://localhost:3000` ou `http://localhost:5173`).

6. Build de produção (opcional):

   ```bash
   npm run build
   ```

---

## Limitações conhecidas

- **Recorte curado do catálogo:** dos 26.694 registros brutos da tabela CMED (2026-11-09), foi carregado um recorte tratado e deduplicado de 15 apresentações comerciais padrão (5 princípios ativos × 3 categorias regulatórias), evitando embalagens hospitalares e redundância de registros.
- **Estimativa de PMC sobre PF Sem Impostos:** o campo `preco_maximo_consumidor` foi padronizado pela alíquota de 20% de ICMS a partir do PF Sem Impostos oficial da CMED, utilizando o fator regulatório padrão: `PF / 0,80 * 1,3824`.
- **Atualização periódica:** os dados não são consultados em tempo real nos portais governamentais devido a restrições de CORS e instabilidade das APIs públicas, sendo persistidos previamente no Supabase.
- **Fora do escopo:** o sistema não exibe bula completa, não realiza venda de medicamentos, não consulta estoque de farmácias e não recomenda posologia ou substituição terapêutica.
- **Persistência local:** a Lista de Verificação de duplicidade utiliza `localStorage`; a limpeza de dados do navegador remove os itens salvos.

---

## Uso de IA, prompts e correções realizadas

A interface foi prototipada com apoio do Google AI Studio, a partir de prompts estruturados especificando o esquema relacional do Supabase, a busca tolerante a erros, o comparador de preços, o verificador de duplicidade, o Plano B em `public/data/amostra.json`, a aba "Sobre os dados" e os avisos obrigatórios.

### Problemas identificados e corrigidos manualmente pela dupla

1. **Conflito de dependências no `npm install` (ERESOLVE):** o `package.json` gerado fixava `esbuild@^0.25.0`, incompatível com `vite@8.4.0`. A dependência foi ajustada para compatibilidade com o build local e da Vercel.
2. **Permissão de leitura no Supabase (`permission denied for table medicamentos`):** além das políticas RLS, foi necessário conceder explicitamente `GRANT USAGE ON SCHEMA public` e `GRANT SELECT` nas três tabelas para os papéis `anon` e `authenticated`.
3. **Variáveis de ambiente na Vercel:** ajuste das chaves de ambiente para o prefixo obrigatório do Vite (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`) sem marcação *Sensitive*, seguido de redeploy sem cache.
4. **Estrutura de diretórios no deploy:** correção do envio da pasta `src/` e de `public/data/amostra.json` ao GitHub (excluindo `node_modules/` e `.env`) para resolução correta do ponto de entrada `/src/main.tsx` pelo Vite na Vercel.

---

## Autores

- Nichollas Guimaraes Singh
- Rafael Ursulino da Silva
