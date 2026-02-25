// js/facebook-feed.js
// === Script temporário para exibir postagens da página do Facebook ===

// ID da página da Ayla Gadelha
const pageId = "4113764305538922";

// ⚠️ Token de acesso temporário (use o que está funcionando atualmente)
const accessToken = "EAAhHmM05htwBP9z0nG68ZAoMYmBC3Jzh0IMVbw97exABw8ZAm6u9aLH1wVZBoeqS9d15TR0EOQDmUGSoT6jMmNMYopTbitBe6ZBb7V0H6kTyqLcWlB4pkZAHqf7H1PdhkjFKZBL5ZBTPXS09OguZBqRsGbL94S7vYPa1aPMaGHEIiEqoMPPfHI0TnUDbds2pxy3y8suA9UNS8THZBpSSMZAX7MTJZAYy1qPYlR31i2q5ijYZA7VByRFmYB9RPfwhnjNIEyN1Vz8plyKV3xsBXCIcMTxa";

// === Seleciona container dos cards ===
const container = document.getElementById("cardsContainer");

// Função para carregar postagens
async function carregarPostsFacebook() {
  try {
    const url = `https://graph.facebook.com/v19.0/${pageId}/posts?fields=message,permalink_url,full_picture,created_time&access_token=${accessToken}&limit=5`;
    const response = await fetch(url);
    const data = await response.json();

    if (!data || !data.data) {
      container.innerHTML = "<p>Não foi possível carregar as postagens no momento.</p>";
      console.error("Resposta inesperada:", data);
      return;
    }

    let html = "";
    data.data.forEach(post => {
      // Filtra apenas posts com imagem
      if (post.full_picture) {
        const dataFormatada = new Date(post.created_time).toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "long",
          year: "numeric"
        });

        html += `
          <div class="card">
            <img src="${post.full_picture}" alt="Imagem do post">
            <div class="card-content">
              <p class="data-post">${dataFormatada}</p>
              <p>${post.message ? post.message.slice(0, 120) + "..." : ""}</p>
              <a href="${post.permalink_url}" target="_blank" class="verPost">Ver no Facebook</a>
            </div>
          </div>
        `;
      }
    });

    container.innerHTML = html || "<p>Nenhuma postagem recente encontrada.</p>";

  } catch (error) {
    console.error("Erro ao carregar postagens:", error);
    container.innerHTML = "<p>Erro ao conectar com o Facebook.</p>";
  }
}

// Carrega os posts quando o DOM estiver pronto
if (container) carregarPostsFacebook();
