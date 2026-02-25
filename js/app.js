// js/app.js
import { auth, db } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";
import {
  collection, addDoc, getDocs, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";
console.log("🔥 Firebase app iniciado:", auth, db);


/* ---------------- LOGIN ---------------- */
const loginBtn = document.getElementById("loginBtn");
if (loginBtn) {
  loginBtn.addEventListener("click", async () => {
    const email = (document.getElementById("usuario") || {}).value?.trim();
    const senha = (document.getElementById("senha") || {}).value;
    const erroEl = document.getElementById("erro");
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      window.location.href = "admin.html";
    } catch (e) {
      if (erroEl) erroEl.textContent = "E-mail ou senha inválidos.";
      console.error(e);
    }
  });
}

/* --------- PROTEGE ADMIN + LIDA COM LOGOUT --------- */
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "login.html";
  });
}

if (document.body && document.body.contains(document.querySelector(".admin-panel"))) {
  // Bloqueia admin para não logado
  onAuthStateChanged(auth, (user) => {
    if (!user) window.location.href = "login.html";
  });
}

/* --------- ADMIN: SALVAR IMÓVEL (sem Storage) --------- */
const salvarBtn = document.getElementById("salvarBtn");
if (salvarBtn) {
  salvarBtn.addEventListener("click", async () => {
    const titulo = (document.getElementById("titulo") || {}).value?.trim();
    const preco = (document.getElementById("preco") || {}).value?.trim();
    const linkImagem = (document.getElementById("linkImagem") || {}).value?.trim();
    const linkPostagem = (document.getElementById("linkPostagem") || {}).value?.trim();

    if (!titulo || !preco || !linkImagem || !linkPostagem) {
      alert("Preencha todos os campos (título, preço, link da imagem e link da postagem).");
      return;
    }

    try {
      // Salva direto no Firestore
      await addDoc(collection(db, "imoveis"), {
        titulo,
        preco,
        linkImagem,
        linkPostagem,
        createdAt: serverTimestamp()
      });

      alert("Imóvel salvo com sucesso!");
      document.getElementById("titulo").value = "";
      document.getElementById("preco").value = "";
      document.getElementById("linkImagem").value = "";
      document.getElementById("linkPostagem").value = "";
      carregarListaAdmin();
    } catch (e) {
      console.error(e);
      alert("Erro ao salvar imóvel. Veja o console.");
    }
  });

  // Lista no painel admin
  async function carregarListaAdmin() {
    const listaDiv = document.getElementById("lista");
    if (!listaDiv) return;

    const q = query(collection(db, "imoveis"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);

    let html = "";
    snap.forEach(doc => {
      const i = doc.data();
      html += `
        <div>
          <img src="${i.linkImagem}" alt="Foto imóvel"
               onerror="this.src='img/semfoto.png'"
               style="width:60px;height:60px;object-fit:cover;border-radius:6px">
          <div>
            <h4 style="margin:0">${i.titulo}</h4>
            <p style="margin:2px 0">R$ ${i.preco}</p>
            <a href="${i.linkPostagem}" target="_blank" rel="noopener">Ver no Instagram/Facebook</a>
          </div>
        </div>
      `;
    });
    listaDiv.innerHTML = html || "<p>Nenhum imóvel cadastrado ainda.</p>";
  }

  // Carrega ao abrir admin
  carregarListaAdmin();
}



/* ---------- FUNÇÃO DE COMPARTILHAR ---------- */
window.compartilhar = function(link) {
  if (navigator.share) {
    navigator.share({
      title: "Imóvel disponível",
      text: "Veja este imóvel incrível com a Ayla Gadelha - Corretora de Imóveis!",
      url: link
    });
  } else {
    navigator.clipboard.writeText(link);
    alert("Link copiado! Agora é só enviar para alguém 😊");
  }
}

// === BOTÃO FLUTUANTE DE COMPARTILHAR ===
const shareBtn = document.getElementById("shareBtn");

if (shareBtn) {
  shareBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    const shareData = {
      title: "Ayla Gadelha — Corretora de Imóveis em Manaus",
      text: "Conheça os imóveis exclusivos de alto e médio padrão da corretora Ayla Gadelha!",
      url: "https://www.aylagadelhaimoveis.com.br"
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error("Erro ao compartilhar:", err);
      }
    } else {
      navigator.clipboard.writeText(shareData.url);
      alert("🔗 Link copiado! Agora é só enviar para seus amigos 😊");
    }
  });
}

/* ---------- banne cookie---------- */
document.addEventListener("DOMContentLoaded", () => {
  const banner = document.getElementById("cookieBanner");
  const choice = localStorage.getItem("cookiesAccepted");

  // Se nunca escolheu → mostra banner
  if (choice === null) {
    banner.style.display = "flex";
  } else if (choice === "true") {
    ativarCookies();
  }

  // ACEITAR
  document.getElementById("acceptCookies").onclick = () => {
    localStorage.setItem("cookiesAccepted", "true");
    banner.style.display = "none";
    ativarCookies(); // só carrega scripts após aceitar
  };

  // RECUSAR
  document.getElementById("rejectCookies").onclick = () => {
    localStorage.setItem("cookiesAccepted", "false");
    banner.style.display = "none";
    // Nenhum script de tracking será carregado
  };
});

// Função que ativa Pixel/Analytics
function ativarCookies() {
  // Aqui você coloca scripts que devem rodar apenas com consentimento
  // Exemplo: Meta Pixel
  !(function(f,b,e,v,n,t,s){
    if(f.fbq)return;n=f.fbq=function(){n.callMethod ?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)
  })(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');

  fbq('init', '832747145837611');
  fbq('track', 'PageView');
}

document.addEventListener("DOMContentLoaded", function () {

  const track = document.querySelector('.carrossel-track-v');
  const prev = document.querySelector('.btn-prev-v');
  const next = document.querySelector('.btn-next-v');
  const slides = document.querySelectorAll('.slide-v');
  const videos = document.querySelectorAll('.slide-v video');

  let index = 0;
  const total = slides.length;

  function mover(i) {
    track.style.transform = `translateX(-${i * 100}%)`;

    // Pausar todos os vídeos quando troca de slide
    videos.forEach(v => {
      v.pause();
      v.currentTime = 0;
    });

    // Iniciar o vídeo do slide atual (mudo para autoplay)
    const videoAtual = slides[i].querySelector("video");

    if (videoAtual) {
      videoAtual.muted = true;  // obrigatório para autoplay em celular
      videoAtual.play().catch(() => {});
    }
  }

  // Quando o vídeo terminar → vai para o próximo
  videos.forEach((video, i) => {
    video.addEventListener("ended", () => {
      index = (i + 1) % total;
      mover(index);
    });
  });

  // Botão next
  next.addEventListener('click', () => {
    index = (index + 1) % total;
    mover(index);
  });

  // Botão prev
  prev.addEventListener('click', () => {
    index = (index - 1 + total) % total;
    mover(index);
  });

  // Iniciar o primeiro vídeo automaticamente
  mover(0);
});
