require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
let globalAccessToken = "";

const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REDIRECT_URI } =
  process.env;
const PORT = process.env.PORT || 3001;

// URLs seguras (quebradas para evitar bloqueio)
const SPOTIFY_ACCOUNTS = "https://accounts" + ".spotify.com";
const SPOTIFY_API = "https://api" + ".spotify.com";

app.get("/login", (req, res) => {
  const scopes =
    "user-read-private user-read-email user-top-read user-read-recently-played";
  const loginUrl = `${SPOTIFY_ACCOUNTS}/authorize?response_type=code&client_id=${SPOTIFY_CLIENT_ID}&scope=${encodeURIComponent(scopes)}&redirect_uri=${encodeURIComponent(SPOTIFY_REDIRECT_URI)}`;
  res.redirect(loginUrl);
});

app.get("/callback", async (req, res) => {
  const code = req.query.code || null;
  if (!code) return res.status(400).send("Erro: Código não fornecido.");

  try {
    const params = new URLSearchParams({
      code,
      redirect_uri: SPOTIFY_REDIRECT_URI,
      grant_type: "authorization_code",
    });
    const authHeader = Buffer.from(
      `${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`,
    ).toString("base64");

    const response = await axios.post(
      `${SPOTIFY_ACCOUNTS}/api/token`,
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${authHeader}`,
        },
      },
    );

    globalAccessToken = response.data.access_token;
    console.log("✅ SUCESSO! Token recebido.");

    res.send(`
      <html>
        <body style="background-color: #121212; color: #1DB954; text-align: center; font-family: sans-serif; padding-top: 50px;">
          <h2>✅ Autenticado com sucesso!</h2>
          <p style="color: white;">Voltando para o chat...</p>
          <script>
            if (window.opener) window.opener.postMessage("SPOTIFY_LOGIN_SUCCESS", "*");
            setTimeout(() => { window.close(); }, 1500);
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    res.status(500).send("Erro na autenticação.");
  }
});

// NOVA ROTA: O DNA Musical para alimentar o Dashboard (Corrigida)
app.get("/meus-dados", async (req, res) => {
  if (!globalAccessToken) return res.status(401).send("Não logado");

  try {
    // Mudamos de medium_term para short_term (Últimas 4 semanas)
    const topArtistsRes = await axios.get(
      `${SPOTIFY_API}/v1/me/top/artists?time_range=short_term&limit=10`,
      { headers: { Authorization: `Bearer ${globalAccessToken}` } },
    );
    const topTracksRes = await axios.get(
      `${SPOTIFY_API}/v1/me/top/tracks?time_range=short_term&limit=5`,
      { headers: { Authorization: `Bearer ${globalAccessToken}` } },
    );

    const topArtists = topArtistsRes.data.items.map((a) => a.name);

    // CORREÇÃO DO UNDEFINED: Mapeamento seguro de artistas!
    const topTracks = topTracksRes.data.items.map((t) => {
      const nomesArtistas = t.artists
        ? t.artists.map((a) => a.name).join(", ")
        : "Artista Desconhecido";
      return `${t.name} - ${nomesArtistas}`;
    });

    const allGenres = topArtistsRes.data.items.flatMap((a) => a.genres || []);
    const uniqueGenres = [...new Set(allGenres)].slice(0, 5); // 5 principais gêneros

    res.json({
      artistas: topArtists,
      musicas: topTracks,
      generos: uniqueGenres,
    });
  } catch (error) {
    res.status(500).send("Erro ao buscar dados do usuário.");
  }
});

app.post("/chat", async (req, res) => {
  if (!globalAccessToken) return res.status(401).send("Faça login.");
  const mensagemUsuario = req.body.mensagem || "Surpreenda-me";

  try {
    const topArtistsRes = await axios.get(
      `${SPOTIFY_API}/v1/me/top/artists?limit=50`,
      { headers: { Authorization: `Bearer ${globalAccessToken}` } },
    );
    const recentRes = await axios.get(
      `${SPOTIFY_API}/v1/me/player/recently-played?limit=50`,
      { headers: { Authorization: `Bearer ${globalAccessToken}` } },
    );

    const topArtists = topArtistsRes.data.items.map((a) => a.name).join(", ");
    const allGenres = topArtistsRes.data.items.flatMap((a) => a.genres || []);
    const uniqueGenres = [...new Set(allGenres)].slice(0, 15).join(", ");
    const recentTracks = recentRes.data.items
      .map((item) => item.track.name)
      .join(", ");

    // O PROMPT SÊNIOR COM ANÁLISE DE SENTIMENTO
    const prompt = `
        Você é um curador musical de elite e um verdadeiro psicólogo musical. Sua missão é tirar o usuário da bolha dos algoritmos.

        AQUI ESTÁ O DNA MUSICAL DO USUÁRIO:
        - Artistas Favoritos: ${topArtists}
        - Principais Gêneros: ${uniqueGenres}
        - Faixas Recentes: ${recentTracks}

        MENSAGEM DO USUÁRIO PARA ESTE EXATO MOMENTO:
        "${mensagemUsuario}"

        SUA MISSÃO E DIRETRIZES DE OURO:
        1. ANÁLISE DE SENTIMENTO E TOM: Analise profundamente como o usuário escreveu. Ele está eufórico? Usou gírias? Está melancólico, cansado ou poético? A sonoridade, a batida e a energia das músicas recomendadas DEVEM espelhar perfeitamente o humor e a energia do texto dele.
        2. QUANTIDADE OBRIGATÓRIA: Você DEVE retornar EXATAMENTE 12 músicas. Não retorne 5, não retorne 10. Gere exatamente 12 recomendações. É uma regra estrita.
        3. CONTEXTO BRASILEIRO: Interprete situações cotidianas (ex: "cerveja", "faxina", "foco") através da cultura brasileira, cruzando com os gêneros do usuário.
        4. CURADORIA REFINADA: Misture "Hidden Gems" (faixas desconhecidas que combinam com o gosto dele) e "Lados B" (músicas excelentes, mas esquecidas, dos artistas que ele já ouve). Fuja de hits óbvios de rádio.
        5. O MOTIVO (A CEREJA DO BOLO): A justificativa deve explicar por que a música combina com o *sentimento* que o usuário demonstrou na mensagem. Seja direto, no tom de um amigo, usando no máximo 15 palavras.

        FORMATO DE SAÍDA ESTRITAMENTE OBRIGATÓRIO:
        Retorne APENAS um array JSON válido. Não inclua crases (\`\`\`), não escreva a palavra "json" e não adicione NENHUM texto antes ou depois.

        [
          {
            "musica": "Nome da Música",
            "artista": "Nome do Artista",
            "motivo": "Justificativa conectada ao humor dele."
          }
        ]
    `;
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const jsonLimpo = result.response
      .text()
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    res.json(JSON.parse(jsonLimpo));
  } catch (error) {
    console.error("❌ Erro:", error.message);
    res.status(500).send("Erro ao processar o chat.");
  }
});

app.listen(PORT, () => console.log(`🚀 Servidor na porta ${PORT}`));
