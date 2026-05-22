# Guia de Desenvolvimento - EscalaCongDasa

## Stack Tecnológico

- **Next.js 14** com App Router
- **TypeScript** para tipagem segura
- **Tailwind CSS** para estilos
- **Supabase** para banco de dados PostgreSQL
- **Vercel** para deploy

## Iniciando

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Copie `.env.local.example` para `.env.local`:

```bash
cp .env.local.example .env.local
```

Edite com suas credenciais do Supabase:
- `NEXT_PUBLIC_SUPABASE_URL` - URL do seu projeto Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Chave anonimizada pública
- `SUPABASE_SERVICE_ROLE_KEY` - Chave de servidor (opcional, para API routes)

### 3. Criar Banco de Dados

No Supabase SQL Editor, copie e execute o conteúdo do arquivo:
```
supabase/migrations/001_initial_schema.sql
```

### 4. Rodar Servidor de Desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`

## Estrutura do Projeto

```
app/
├── layout.tsx           # Layout principal com navegação
├── page.tsx             # Dashboard
├── pathologists/        # Gerenciar patologistas
├── schedule/
│   └── page.tsx         # Gerar escala
├── stats/               # Estatísticas
├── settings/            # Feriados e config
└── api/                 # API routes (futuro)

components/
├── Calendar.tsx         # Calendário visual da escala
├── PathologistForm.tsx  # Formulário de patologistas
├── StatsTable.tsx       # Tabela de estatísticas
└── ConflictViewer.tsx   # Visualizador de conflitos

lib/
├── supabase.ts          # Cliente Supabase configurado
├── schedule-generator.ts # Algoritmo de geração
└── utils.ts             # Funções utilitárias

types/
└── index.ts             # Tipos TypeScript

styles/
└── globals.css          # Estilos globais
```

## Regras de Negócio Implementadas

### ✅ Tipos de Patologistas
- **Fixo**: Trabalha dias específicos, fora do rodízio
- **Rotativo**: Entra no rodízio e balanço de plantões
- **Auxiliar de FDS**: Cobre apenas fins de semana, contagem separada

### ✅ Padrão Semanal
- **Sexta + Sábado + Domingo**: Mesma pessoa em cada hospital
- **Segunda a Quinta**: Rodízio independente por hospital e dia
- **Juliana**: Quartas no HOBRA + fins de semana alternados

### ✅ Feriados
- **Seg-Qui**: Contabilizados como plantão e entrada no balanço
- **Sex-Dom**: Não computados separadamente (fazem parte do fim de semana)

### ✅ Restrições
- ✓ Nenhum plantão em dias consecutivos (mínimo 1 dia folga)
- ✓ Respeita férias dos patologistas
- ✓ Balanceamento entre rotativos
- ✓ Rodízios independentes por hospital e dia

## Algoritmo de Geração

A função `generateSchedule(year: number, month: number)` em `lib/schedule-generator.ts`:

1. **Busca dados**: Patologistas, férias, feriados
2. **Processa fins de semana**: Agrupa sexta+sábado+domingo
3. **Processa dias úteis**: Seg-Qui com rodízio independente
4. **Verifica restrições**: Dias consecutivos, férias, balanço
5. **Retorna**: Escala + conflitos detectados

## Componentes Principais

### Calendar
Exibe o calendário do mês com slots para HOBRA e HAC.

```tsx
<Calendar
  year={2024}
  month={1}
  slots={slots}
  pathologists={pathologistsMap}
  holidays={holidays}
  onSlotClick={handleSlotClick}
/>
```

### PathologistForm
Modal para adicionar/editar patologista.

```tsx
<PathologistForm
  onSubmit={handleSave}
  initialData={editingPathologist}
  onClose={handleClose}
/>
```

### StatsTable
Tabela de balanço com cores de status.

```tsx
<StatsTable stats={statsArray} period="month" />
```

## Páginas

### `/` - Dashboard
- Calendário visual do mês
- Estatísticas rápidas
- Ações rápidas para gerar escala

### `/pathologists` - Cadastro
- Lista de patologistas
- Formulário de adicionar/editar
- Gerenciamento de férias (futuro)

### `/schedule/generate` - Geração
- Seletor de mês/ano
- Preview da escala
- Visualização de conflitos
- Botão para salvar

### `/stats` - Estatísticas
- Tabela com balanço por patologista
- Filtros de período
- Cores de status (abaixo/na/acima da média)

### `/settings` - Configurações
- Cadastro de feriados
- Gerenciamento de datas especiais

## Bancos de Dados

### Tabelas Principais

**pathologists**
- id (UUID)
- name (texto)
- type (fixed | rotating | weekend_helper)
- hospitals (array)
- fixed_days (array)
- is_juliana (boolean)
- active (boolean)

**schedule_slots**
- id (UUID)
- date (data)
- hospital (HOBRA | HAC)
- pathologist_id (FK)
- slot_type (weekday | weekend | holiday)
- is_manual_override (boolean)

**vacations**
- id (UUID)
- pathologist_id (FK)
- start_date (data)
- end_date (data)

**holidays**
- id (UUID)
- date (data, unique)
- name (texto)
- type (national | district)

## Próximas Funcionalidades

- [ ] API Routes para CRUD
- [ ] Autenticação com Supabase Auth
- [ ] Trocas manuais com histórico
- [ ] Exportação para CSV
- [ ] Notificações de conflitos
- [ ] Gerenciamento de férias
- [ ] Dashboard de analytics
- [ ] Integração com WhatsApp para notificações

## Deployment no Vercel

1. Push para GitHub
2. Conecte o repositório no Vercel
3. Configure as variáveis de ambiente
4. Deploy automático

## Troubleshooting

### Erro: "Missing Supabase environment variables"
Verifique que `.env.local` está configurado com as variáveis corretas.

### Erro ao buscar patologistas
Certifique-se que as migrations foram executadas no Supabase.

### Escala não gera
Verifique que existem patologistas cadastrados e não estão todos de férias.

## Contato

Para dúvidas sobre o projeto, consulte a documentação em `CONTEXTO.md`.
