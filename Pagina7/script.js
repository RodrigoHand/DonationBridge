const receptores = [
  { id: 1, nome: "ONG Mãos Solidárias", tipo: "ONG", descricao: "Recebe alimentos não perecíveis para famílias.", imagem: "imagens/perfil.svg" },
  { id: 2, nome: "Família Silva", tipo: "Receptor", descricao: "Família cadastrada para receber doações de alimentos.", imagem: "imagens/perfil.svg" },
  { id: 3, nome: "Projeto Esperança", tipo: "ONG", descricao: "Distribui cestas básicas para a comunidade.", imagem: "imagens/perfil.svg" },
  { id: 4, nome: "Família Santos", tipo: "Receptor", descricao: "Recebe doações de alimentos e produtos essenciais.", imagem: "imagens/perfil.svg" },
  { id: 5, nome: "Instituto Solidariedade", tipo: "ONG", descricao: "Arrecada e distribui alimentos.", imagem: "imagens/perfil.svg" },
  { id: 6, nome: "Família Oliveira", tipo: "Receptor", descricao: "Família cadastrada para receber doações.", imagem: "imagens/perfil.svg" },
  { id: 7, nome: "ONG Juntos pelo Bem", tipo: "ONG", descricao: "Apoia famílias em vulnerabilidade.", imagem: "imagens/perfil.svg" },
  { id: 8, nome: "Família Costa", tipo: "Receptor", descricao: "Recebe alimentos não perecíveis.", imagem: "imagens/perfil.svg" },
  { id: 9, nome: "Rede do Bem", tipo: "ONG", descricao: "Organiza campanhas de doação de alimentos.", imagem: "imagens/perfil.svg" },
  { id: 10, nome: "Família Souza", tipo: "Receptor", descricao: "Família cadastrada para receber alimentos.", imagem: "imagens/perfil.svg" }
];

const menu = document.getElementById("menu");
const hamburguer = document.getElementById("hamburguer");
const pesquisa = document.getElementById("pesquisa");
const cards = document.getElementById("cards");
const janela = document.getElementById("janela");
const tituloJanela = document.getElementById("titulo-janela");
const conteudoJanela = document.getElementById("conteudo-janela");

let filtroTipo = "Todos";
let somenteFavoritos = false;
let favoritos = [];
let tempoAviso;


try {
  favoritos = JSON.parse(localStorage.getItem("favoritos-doacoes")) || [];
  if (!Array.isArray(favoritos)) favoritos = [];
} catch {
  favoritos = [];
}

function icone(nome) {
  return '<svg aria-hidden="true"><use href="#icone-' + nome + '"></use></svg>';
}


function fecharMenu() {
  menu.classList.remove("aberto");
  hamburguer.setAttribute("aria-expanded", "false");
  hamburguer.setAttribute("aria-label", "Abrir menu");
  hamburguer.innerHTML = icone("menu");
}

hamburguer.addEventListener("click", function () {
  if (menu.classList.contains("aberto")) {
    fecharMenu();
  } else {
    menu.classList.add("aberto");
    hamburguer.setAttribute("aria-expanded", "true");
    hamburguer.setAttribute("aria-label", "Fechar menu");
    hamburguer.innerHTML = icone("fechar");
  }
});

document.addEventListener("click", function (evento) {
  if (!menu.contains(evento.target) && !hamburguer.contains(evento.target)) {
    fecharMenu();
  }
});

document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && menu.classList.contains("aberto")) {
    fecharMenu();
    hamburguer.focus();
  }
});

window.matchMedia("(min-width: 769px)").addEventListener("change", fecharMenu);

function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}


function mostrarCards() {
  cards.innerHTML = "";
  const busca = normalizar(pesquisa.value.trim());
  const resultados = receptores.filter(function (receptor) {
    const encontrado = normalizar(receptor.nome + " " + receptor.tipo).includes(busca);
    const tipoCorreto = filtroTipo === "Todos" || receptor.tipo === filtroTipo;
    const favoritoCorreto = !somenteFavoritos || favoritos.includes(receptor.id);
    return encontrado && tipoCorreto && favoritoCorreto;
  });

  resultados.forEach(function (receptor) {
    const favorito = favoritos.includes(receptor.id);
    const card = document.createElement("article");
    card.className = "card";
    card.setAttribute("aria-label", receptor.nome);

    card.innerHTML = `
      <img class="foto-card" src="${receptor.imagem}" alt="${receptor.nome}" title="${receptor.nome}">
      <div class="acoes-card">
        <a class="botao-icone" href="../Pagina2/index.html" aria-label="Ver perfil de exemplo" title="Informações">
          ${icone("info")}
        </a>
        <button class="botao-icone favorito ${favorito ? "ativo" : ""}" data-acao="favorito" data-id="${receptor.id}" type="button" aria-label="Favoritar ${receptor.nome}" aria-pressed="${favorito}" title="${favorito ? "Remover dos favoritos" : "Favoritar"}">
          ${icone(favorito ? "coracao-cheio" : "coracao")}
        </button>
        <a class="botao-icone" href="../Pagina5/index.html" aria-label="Abrir página de conversas" title="Conversar">
          ${icone("chat")}
        </a>
      </div>
    `;

    cards.appendChild(card);
  });

  document.getElementById("sem-resultados").hidden = resultados.length !== 0;
}

pesquisa.addEventListener("input", mostrarCards);
pesquisa.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") fecharMenu();
});

function abrirJanela(titulo, conteudo) {
  fecharMenu();
  tituloJanela.textContent = titulo;
  conteudoJanela.innerHTML = conteudo;
  if (!janela.open) janela.showModal();
}

document.getElementById("fechar-janela").addEventListener("click", function () {
  janela.close();
});

janela.addEventListener("click", function (evento) {
  if (evento.target === janela) {
    const limite = janela.getBoundingClientRect();
    if (evento.clientX < limite.left || evento.clientX > limite.right ||
        evento.clientY < limite.top || evento.clientY > limite.bottom) {
      janela.close();
    }
  }
});

function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(tempoAviso);
  tempoAviso = setTimeout(function () {
    aviso.classList.remove("visivel");
  }, 2300);
}


cards.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  const id = Number(botao.dataset.id);

  if (botao.dataset.acao === "favorito") {
    if (favoritos.includes(id)) {
      favoritos = favoritos.filter(function (item) { return item !== id; });
      mostrarAviso("Removido dos favoritos.");
    } else {
      favoritos.push(id);
      mostrarAviso("Adicionado aos favoritos!");
    }

    try {
      localStorage.setItem("favoritos-doacoes", JSON.stringify(favoritos));
    } catch {
      
    }

    if (somenteFavoritos) {
      mostrarCards();
    } else {
      const ativo = favoritos.includes(id);
      botao.classList.toggle("ativo", ativo);
      botao.setAttribute("aria-pressed", ativo);
      botao.title = ativo ? "Remover dos favoritos" : "Favoritar";
      botao.innerHTML = icone(ativo ? "coracao-cheio" : "coracao");
    }
  }


});


document.getElementById("abrir-filtro").addEventListener("click", function () {
  abrirJanela("Filtrar resultados", `
    <form id="form-filtro">
      <label for="tipo">Tipo de cadastro</label>
      <select id="tipo">
        <option value="Todos">Todos</option>
        <option value="ONG">ONGs</option>
        <option value="Receptor">Receptores</option>
      </select>
      <label><input type="checkbox" id="filtro-favoritos"> Mostrar somente favoritos</label>
      <button class="botao-principal" type="submit">Aplicar filtros</button>
    </form>
  `);

  document.getElementById("tipo").value = filtroTipo;
  document.getElementById("filtro-favoritos").checked = somenteFavoritos;

  document.getElementById("form-filtro").addEventListener("submit", function (evento) {
    evento.preventDefault();
    filtroTipo = document.getElementById("tipo").value;
    somenteFavoritos = document.getElementById("filtro-favoritos").checked;
    mostrarCards();
    janela.close();
  });
});


mostrarCards();



const botaoPerfil = document.getElementById("abrir-perfil");
const janelaPerfil = document.getElementById("janela-perfil");
const formPerfil = document.getElementById("form-perfil");
const fotoPreview = document.getElementById("foto-perfil-preview");
const arquivoFoto = document.getElementById("arquivo-foto");
const descricaoPerfil = document.getElementById("descricao-perfil");
const tipoUsuario = document.getElementById("tipo-usuario");
const confirmarPerfil = document.getElementById("confirmar-perfil");
const erroFoto = document.getElementById("erro-foto");
const fotoPadrao = "imagens/perfil-edicao.svg";
let perfil = { foto: "", descricao: "", tipo: "" };
let fotoRascunho = "";
let leituraFoto = 0;

try {
  const salvo = JSON.parse(localStorage.getItem("donationbridge.perfil"));
  if (salvo && typeof salvo === "object") {
    perfil = {
      foto: typeof salvo.foto === "string" && salvo.foto.startsWith("data:image/") ? salvo.foto : "",
      descricao: typeof salvo.descricao === "string" ? salvo.descricao : "",
      tipo: ["Doador", "Receptor", "ONG"].includes(salvo.tipo) ? salvo.tipo : ""
    };
  }
} catch {
}


botaoPerfil.addEventListener("click", function () {
  fecharMenu();
  fotoRascunho = perfil.foto;
  fotoPreview.src = fotoRascunho || fotoPadrao;
  descricaoPerfil.value = perfil.descricao;
  tipoUsuario.value = perfil.tipo;
  arquivoFoto.value = "";
  erroFoto.hidden = true;
  confirmarPerfil.disabled = false;

  janelaPerfil.querySelectorAll("details").forEach(function (opcao) {
    opcao.open = false;
  });

  if (!janelaPerfil.open) janelaPerfil.showModal();
});

document.getElementById("fechar-perfil").addEventListener("click", function () {
  janelaPerfil.close();
});


janelaPerfil.addEventListener("click", function (evento) {
  if (evento.target === janelaPerfil) {
    const limite = janelaPerfil.getBoundingClientRect();
    if (evento.clientX < limite.left || evento.clientX > limite.right ||
        evento.clientY < limite.top || evento.clientY > limite.bottom) {
      janelaPerfil.close();
    }
  }
});

janelaPerfil.addEventListener("close", function () {
  leituraFoto++;
  if (window.matchMedia("(max-width: 768px)").matches) {
    hamburguer.focus();
  } else {
    botaoPerfil.focus();
  }
});


document.getElementById("editar-foto").addEventListener("click", function () {
  arquivoFoto.click();
});

arquivoFoto.addEventListener("change", function () {
  const arquivo = arquivoFoto.files[0];
  if (!arquivo) return;

  const leituraAtual = ++leituraFoto;
  erroFoto.hidden = true;
  confirmarPerfil.disabled = false;
  if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(arquivo.type) || arquivo.size > 1024 * 1024) {
    erroFoto.textContent = "Escolha uma imagem PNG, JPG, WEBP ou GIF de até 1 MB.";
    erroFoto.hidden = false;
    return;
  }

  confirmarPerfil.disabled = true;
  const leitor = new FileReader();

  leitor.onload = function () {
    if (leituraAtual !== leituraFoto || !janelaPerfil.open) return;
    fotoRascunho = leitor.result;
    fotoPreview.src = fotoRascunho;
    confirmarPerfil.disabled = false;
  };

  leitor.onerror = function () {
    if (leituraAtual !== leituraFoto) return;
    erroFoto.textContent = "Não foi possível abrir essa imagem.";
    erroFoto.hidden = false;
    confirmarPerfil.disabled = false;
  };

  leitor.readAsDataURL(arquivo);
});


formPerfil.addEventListener("submit", function (evento) {
  evento.preventDefault();
  if (confirmarPerfil.disabled) return;

  perfil = {
    foto: fotoRascunho,
    descricao: descricaoPerfil.value.trim(),
    tipo: tipoUsuario.value
  };

  let salvou = true;
  try {
    localStorage.setItem("donationbridge.perfil", JSON.stringify(perfil));
  } catch {
    salvou = false;
  }

  janelaPerfil.close();
  mostrarAviso(salvou ? "Perfil atualizado!" : "Perfil atualizado nesta sessão.");
});