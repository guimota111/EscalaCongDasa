# EscalaCongDasa - Sistema de Gerenciamento de Escalas de Plantão

Sistema web completo para gerenciamento de escalas de plantão de congelação de patologistas da DASA Brasília.

## Stack

- **Frontend**: Next.js 14 com App Router
- **Linguagem**: TypeScript
- **Estilos**: Tailwind CSS
- **Banco de Dados**: Supabase (PostgreSQL)
- **Deploy**: Vercel

## Características

- ✅ Gerenciamento de patologistas (fixo, rotativo, auxiliar de FDS)
- ✅ Geração automática de escala com respeito a regras complexas
- ✅ Regra especial para Juliana (quartas no HOBRA)
- ✅ Rodízio independente por hospital e dia
- ✅ Gestão de férias e feriados
- ✅ Balanço de plantões por patologista
- ✅ Calendário visual com destaque de conflitos
- ✅ Trocas manuais com histórico
- ✅ Exportação de dados para CSV

## Primeiros passos

### 1. Instalação

```bash
npm install
# ou
yarn install
```

### 2. Configurar Supabase

Crie um projeto no [Supabase](https://supabase.com) e configure as variáveis de ambiente:

```bash
cp .env.local.example .env.local
```

Edite `.env.local` com suas credenciais do Supabase:
```
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. Executar migrations do banco de dados

Veja a pasta `supabase/migrations` e execute as migrations no Supabase:

```bash
# Copie e cole o conteúdo dos arquivos SQL no editor SQL do Supabase
```

### 4. Iniciar desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`

## Estrutura de pastas

```
EscalaCongDasa/
├── app/                      # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx             # Dashboard
│   ├── pathologists/        # Cadastro de patologistas
│   ├── schedule/            # Geração de escala
│   ├── stats/               # Balanço de plantões
│   ├── settings/            # Feriados e config
│   └── api/                 # API Routes
├── components/              # Componentes reutilizáveis
│   ├── Calendar.tsx
│   ├── ScheduleForm.tsx
│   ├── PathologistForm.tsx
│   └── ...
├── lib/                     # Funções utilitárias
│   ├── supabase.ts
│   ├── schedule-generator.ts
│   └── utils.ts
├── types/                   # Tipos TypeScript
│   └── index.ts
├── styles/                  # Estilos globais
│   └── globals.css
├── supabase/                # Schema e migrations
│   └── migrations/
├── public/                  # Assets públicos
├── tailwind.config.ts
├── next.config.js
└── package.json
```

## Regras de negócio

### Tipos de patologistas
- **Fixo**: trabalha em dia(s) fixo(s), não entra no rodízio
- **Rotativo**: maioria, entra no rodízio e balanço
- **Auxiliar de FDS**: cobre 1 FDS por mês, contagem separada

### Escala por dia
- **Seg-Qui**: rodízio independente por hospital e dia
- **Sexta-Domingo**: mesma pessoa cobre os 3 dias
- **Feriados**: contados separadamente se caem seg-qui

### Restrições
- Nenhum plantão em dias consecutivos (mínimo 1 dia folga)
- Respeitar férias (patologista indisponível)
- Balanço equilibrado entre rotativos
- Juliana: quartas fixas no HOBRA + fins de semana alternados

## Desenvolvimento

- **Type checking**: `npm run type-check`
- **Lint**: `npm run lint`
- **Build**: `npm run build`
- **Start production**: `npm start`

## Deploy no Vercel

1. Push para GitHub
2. Conecte o repositório no Vercel
3. Configure as variáveis de ambiente
4. Deploy automático

## Licença

Proprietary - DASA
