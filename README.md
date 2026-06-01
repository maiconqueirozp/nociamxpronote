# ✦ Nociam X PRO — Next Generation Smart Notes

> Editor de notas premium com interface futurista, suporte offline total, múltiplas abas, 5 temas e PWA instalável.

---

## 🚀 Deploy rápido na Vercel

### 1. Clone e instale

```bash
git clone https://github.com/seu-usuario/nociam-x-pro.git
cd nociam-x-pro
npm install
```

### 2. Rode localmente

```bash
npm run dev
# Acesse: http://localhost:3000
```

### 3. Deploy na Vercel

```bash
npm install -g vercel
vercel
# Siga o wizard — framework detectado automaticamente como Next.js
```

Ou conecte o repositório diretamente em [vercel.com](https://vercel.com) para deploy automático a cada push.

---

## 📦 Stack

| Tecnologia | Função |
|---|---|
| Next.js 15 | Framework React com App Router |
| TypeScript | Tipagem estática |
| TailwindCSS | Utilitários CSS |
| Zustand | Estado global |
| IndexedDB (idb) | Armazenamento offline |
| next-pwa | Service Worker + PWA |
| Framer Motion | Animações (preparado) |

---

## 📁 Estrutura

```
nociam-x-pro/
├── app/
│   ├── components/
│   │   ├── AppShell.tsx      # Shell principal
│   │   ├── Header.tsx        # Barra superior + menus
│   │   ├── TabBar.tsx        # Sistema de abas
│   │   ├── Editor.tsx        # Editor com nº de linhas
│   │   ├── Toolbar.tsx       # Barra de ferramentas
│   │   ├── StatusBar.tsx     # Rodapé com stats
│   │   ├── LoadingScreen.tsx # Tela de boot
│   │   └── FileImport.tsx    # Input de arquivos
│   ├── hooks/
│   │   ├── useAutoSave.ts    # Autosave inteligente
│   │   └── useKeyboardShortcuts.ts
│   ├── lib/
│   │   ├── themes.ts         # 5 temas completos
│   │   └── fileUtils.ts      # Download, leitura, stats
│   ├── services/
│   │   └── storage.ts        # IndexedDB + localStorage
│   ├── store/
│   │   └── useAppStore.ts    # Zustand store global
│   ├── types/
│   │   └── index.ts          # Tipos TypeScript
│   ├── layout.tsx            # Metadata + PWA
│   ├── page.tsx              # Página raiz
│   └── globals.css           # CSS vars + animações
├── public/
│   ├── manifest.json         # PWA manifest
│   └── icons/                # Ícones (gerar com script)
├── scripts/
│   └── generate-icons.js     # Gerador de ícones SVG
├── next.config.js            # Config PWA + headers
├── tailwind.config.ts
├── tsconfig.json
└── vercel.json
```

---

## ⌨️ Atalhos

| Atalho | Ação |
|---|---|
| `Ctrl+N` | Nova aba |
| `Ctrl+S` | Salvar como TXT |
| `Ctrl+O` | Abrir arquivo |
| `Ctrl+W` | Fechar aba ativa |
| `Tab` | Inserir 2 espaços |
| Duplo clique na aba | Renomear aba |

---

## 🎨 Temas

- **Dark** — Cyber escuro (padrão)
- **Light** — Premium claro
- **Midnight** — Azul profundo
- **Neon Cyber** — Roxo neon
- **AMOLED** — Preto puro

---

## 📱 PWA / Mobile

Para gerar ícones reais para o PWA:

```bash
node scripts/generate-icons.js
```

Para produção, substitua os SVGs por PNGs reais usando:
- [realfavicongenerator.net](https://realfavicongenerator.net)
- [maskable.app](https://maskable.app)

---

## 🔮 Roadmap

- [ ] Markdown preview
- [ ] Sincronização em nuvem
- [ ] Contas de usuário
- [ ] IA integrada (Claude API)
- [ ] Organização por pastas
- [ ] Colaboração em tempo real
- [ ] Modo foco / Zen mode
- [ ] Formatação rich text

---

## 👤 Créditos

Desenvolvido por **Maicon Queiroz**  
Design system: Nociam X PRO v3 → Next.js PWA

---

*Nociam X PRO — © 2025. Todos os direitos reservados.*
