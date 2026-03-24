import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [mensagem, setMensagem] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const receiveMessage = (event) => {
      if (event.data === "SPOTIFY_LOGIN_SUCCESS") {
        setIsLoggedIn(true);
      }
    };
    window.addEventListener("message", receiveMessage, false);
    return () => window.removeEventListener("message", receiveMessage);
  }, []);

  // Assim que logar, busca o DNA Musical
  useEffect(() => {
    if (isLoggedIn) {
      axios
        .get("http://127.0.0.1:3001/meus-dados")
        .then((response) => setUserData(response.data))
        .catch((err) => console.error("Erro ao buscar DNA:", err));
    }
  }, [isLoggedIn]);

  const handleLogin = () => {
    window.open(
      "http://127.0.0.1:3001/login",
      "SpotifyLogin",
      "width=500,height=600",
    );
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!mensagem.trim()) return;

    const novoChat = [...chatHistory, { role: "user", content: mensagem }];
    setChatHistory(novoChat);
    setMensagem("");
    setLoading(true);

    try {
      const response = await axios.post("http://127.0.0.1:3001/chat", {
        mensagem,
      });
      setChatHistory([...novoChat, { role: "ai", content: response.data }]);
    } catch (error) {
      alert("Erro! Lembre-se de clicar em 'Conectar com Spotify' primeiro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      {/* Layout Principal dividindo a tela */}
      <div className={`main-layout ${isLoggedIn ? "logged-in-layout" : ""}`}>
        {/* LADO ESQUERDO: CHAT */}
        <div className="chat-container">
          <header className="chat-header">
            <div className="header-titles">
              <h1>🎵 Music AI</h1>
              <p>O seu Sommelier Musical</p>
            </div>
            <button
              onClick={handleLogin}
              className={`login-btn ${isLoggedIn ? "logged" : ""}`}
              disabled={isLoggedIn}
            >
              {isLoggedIn ? "🟢 Spotify Conectado" : "⚪ Conectar Spotify"}
            </button>
          </header>

          <div className="chat-box">
            {chatHistory.length === 0 && (
              <div className="empty-state">
                <h2>Saia da sua bolha 🎧</h2>
                <p>
                  Conecte seu Spotify e me diga o que você quer ouvir agora.
                </p>
              </div>
            )}

            {chatHistory.map((msg, index) => (
              <div key={index} className={`message-row ${msg.role}`}>
                <div className={`message-bubble ${msg.role}`}>
                  {msg.role === "user" ? (
                    <p>{msg.content}</p>
                  ) : (
                    <div className="ai-response">
                      <p className="ai-intro">
                        Aqui estão as recomendações do Sommelier:
                      </p>
                      <div className="track-list">
                        {msg.content.map((track, i) => {
                          const termoBusca = encodeURIComponent(
                            `${track.musica} ${track.artista}`,
                          );
                          const linkDireto =
                            "https://open.s-p-o-t-i-f-y.com/search/".replace(
                              /-/g,
                              "",
                            ) + termoBusca;

                          return (
                            <div key={i} className="track-card">
                              <div className="track-info">
                                <strong>{track.musica}</strong>
                                <span>{track.artista}</span>
                                <p>"{track.motivo}"</p>
                              </div>
                              <a
                                href={linkDireto}
                                target="_blank"
                                rel="noreferrer"
                                className="play-btn"
                              >
                                ▶ Ouvir
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="message-row ai">
                <div className="message-bubble ai loading-bubble">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="input-area">
            <input
              type="text"
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              placeholder={
                isLoggedIn
                  ? "Ex: Vou cozinhar com amigos..."
                  : "Faça login primeiro..."
              }
              disabled={loading || !isLoggedIn}
            />
            <button
              type="submit"
              disabled={loading || !mensagem || !isLoggedIn}
            >
              Enviar
            </button>
          </form>
        </div>

        {/* LADO DIREITO: DASHBOARD MUSICAL (Aparece só depois de logar) */}
        {isLoggedIn && userData && (
          <aside className="dashboard-sidebar">
            <div className="dashboard-header">
              <h2>🧬 Seu DNA Musical</h2>
              <p>Últimas 4 semanas</p>
            </div>
            <div className="dashboard-section">
              <h3>Top Gêneros</h3>
              <div className="badges-container">
                {userData.generos.map((g, i) => (
                  <span key={i} className="genre-badge">
                    {g}
                  </span>
                ))}
              </div>
            </div>

            <div className="dashboard-section">
              <h3>Artistas Mais Ouvidos</h3>
              <ol className="ranking-list">
                {userData.artistas.map((art, i) => (
                  <li key={i}>{art}</li>
                ))}
              </ol>
            </div>

            <div className="dashboard-section">
              <h3>Músicas no Replay</h3>
              <ol className="ranking-list">
                {userData.musicas.map((mus, i) => (
                  <li key={i}>{mus}</li>
                ))}
              </ol>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
