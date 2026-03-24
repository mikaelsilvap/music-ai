# 🎧 AI Music Sommelier

Aplicação Full-Stack que atua como um verdadeiro "Sommelier Musical". Ela tira o usuário da bolha dos algoritmos recomendando músicas com base na Análise de Sentimento do humor atual cruzado com o "DNA Musical" (histórico real) do Spotify.

## 🚀 Tecnologias

- **Frontend:** React + Vite + CSS Flexbox
- **Backend:** Node.js + Express + Axios
- **Integrações:** Spotify Web API (OAuth 2.0) + Google Gemini API (Prompt Engineering)

## 🧠 Como funciona

1. Autenticação segura com Spotify via OAuth 2.0.
2. Coleta do "DNA musical" do usuário (Gêneros e Top Artistas dos últimos meses) para alimentar um Dashboard.
3. Entrada de texto livre informando o contexto ou humor atual (Ex: "Bora treinar, preciso de energia!").
4. A IA (Gemini) faz a Análise de Sentimento e cruza com o perfil do usuário.
5. Retorna 12 recomendações personalizadas ("Hidden Gems" e "Lados B") com um link direto para ouvir no Spotify.

## ⚙️ Pré-requisitos e Configuração

Para rodar este projeto localmente, você precisará de:

- [Node.js](https://nodejs.org/) instalado.
- Uma chave de API do [Google AI Studio (Gemini)](https://aistudio.google.com/).
- Um app criado no [Spotify Developer Dashboard](https://developer.spotify.com/) para obter o Client ID e Client Secret.

### 🔑 Variáveis de Ambiente

Crie um arquivo `.env` na pasta `backend` e adicione as suas credenciais:

\`\`\`env
SPOTIFY_CLIENT_ID=seu_client_id_aqui
SPOTIFY_CLIENT_SECRET=seu_client_secret_aqui
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3001/callback
GEMINI_API_KEY=sua_chave_gemini_aqui
PORT=3001
\`\`\`

## ▶️ Como rodar

### Backend

\`\`\`bash
cd backend
npm install
node index.js
\`\`\`

### Frontend (em outro terminal)

\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

## 🎥 Demo

Confira o vídeo da aplicação em funcionamento: [Insira o link do seu vídeo do LinkedIn ou YouTube aqui]

## 💡 Aprendizados

- Implementação do fluxo de autorização OAuth 2.0 na prática com janelas comunicantes (postMessage).
- Integração de IA generativa em aplicações reais.
- Engenharia de Prompt focada em Análise de Sentimento e injeção de contexto dinâmico.
- Gerenciamento de estado e chamadas assíncronas no React.
