require("dotenv").config();
const axios = require("axios");

async function checkModels() {
  console.log("Buscando modelos liberados para a sua chave...");
  try {
    const response = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`,
    );

    // Vamos filtrar apenas os modelos que suportam geração de texto
    const models = response.data.models
      .filter((m) => m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => m.name.replace("models/", ""));

    console.log("\n✅ SUCESSO! Estes são os modelos que você pode usar:");
    console.log(models);
  } catch (error) {
    console.error(
      "❌ Erro ao buscar modelos:",
      error.response ? error.response.data : error.message,
    );
  }
}

checkModels();
