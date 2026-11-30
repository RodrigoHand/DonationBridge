// ELEMENTOS DO HTML
const campoMensagem = document.getElementById("campo-mensagem");
const botaoEnviar = document.getElementById("botao-enviar");
const areaMensagens = document.querySelector(".mensagens");
const contatos = document.querySelectorAll(".contato");
const nomeContato = document.querySelector(".topo-chat h2");
const tipoContato = document.querySelector(".topo-chat p");
const campoPesquisa = document.getElementById("campo-pesquisa");
const campoAnexo = document.getElementById("campo-anexo");
const botaoAnexo = document.getElementById("botao-anexo");
const previaAnexo = document.getElementById("previa-anexo");
const aviso = document.getElementById("aviso-armazenamento");
const containerChat = document.querySelector(".container-chat");
const voltarLista = document.getElementById("voltar-lista");

// CONVERSAS INICIAIS DO PROTÓTIPO
const conversas = {
    ong: {
        nome: "ONG Esperança",
        tipo: "Organização",
        mensagens: [
            { texto: "Olá! Bem-vindo ao Donation Bridge!", remetente: "recebida", dataHora: "2026-11-10T10:20:00-03:00" },
            { texto: "Gostaria de doar algumas roupas.", remetente: "enviada", dataHora: "2026-11-10T10:20:00-03:00" },
            { texto: "Que ótimo! Podemos combinar a entrega.", remetente: "recebida", dataHora: "2026-11-10T10:20:00-03:00" }
        ]
    },
    maria: {
        nome: "Maria",
        tipo: "Beneficiária",
        mensagens: [
            { texto: "Olá! A doação ainda está disponível?", remetente: "recebida", dataHora: "2026-11-10T10:20:00-03:00" }
        ]
    }
};

let conversaAtual = "ong";
let arquivoSelecionado = null;
let enviando = false;
const CHAVE = "donationbridge.pagina5.v1";
const LIMITE_ARQUIVO = 1024 * 1024; // 1 MiB por anexo
const TIPOS = {
    png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
    gif: "image/gif", webp: "image/webp", pdf: "application/pdf",
    txt: "text/plain", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
};
let erroArmazenamento = "";
let avisoAnexo = "";

// Mostra erros sem interromper o restante do chat.
function mostrarAviso() {
    aviso.textContent = [erroArmazenamento, avisoAnexo].filter(Boolean).join(" ");
    aviso.hidden = !aviso.textContent;
}

// LOCALSTORAGE: salva apenas neste navegador, sem servidor.
function salvarConversas() {
    try {
        localStorage.setItem(CHAVE, JSON.stringify(conversas));
        erroArmazenamento = "";
    } catch (erro) {
        erroArmazenamento = "Não foi possível salvar o histórico (armazenamento indisponível ou cheio). As novas mensagens podem ser perdidas ao atualizar.";
    }
    mostrarAviso();
}

function anexoValido(anexo) {
    if (!anexo || typeof anexo.nome !== "string" || typeof anexo.dados !== "string") return false;
    const extensao = anexo.nome.split(".").pop().toLowerCase();
    const tipo = TIPOS[extensao];
    return Boolean(tipo && anexo.tipo === tipo && anexo.dados.startsWith(`data:${tipo};base64,`));
}

function carregarConversas() {
    try {
        const salvo = localStorage.getItem(CHAVE);
        if (!salvo) return;
        const dados = JSON.parse(salvo);
        Object.keys(conversas).forEach(function(id) {
            if (!Array.isArray(dados?.[id]?.mensagens)) return;
            conversas[id].mensagens = dados[id].mensagens.filter(function(m) {
                return m && typeof m.texto === "string" &&
                    ["enviada", "recebida"].includes(m.remetente) &&
                    Number.isFinite(new Date(m.dataHora).getTime()) &&
                    (!m.anexo || anexoValido(m.anexo));
            });
        });
    } catch (erro) {
        erroArmazenamento = "Não foi possível recuperar o histórico local. Exibindo as conversas de exemplo.";
        mostrarAviso();
    }
}

function formatarHorario(dataHora) {
    return new Date(dataHora).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

// ATUALIZA A ÚLTIMA MENSAGEM E O HORÁRIO DOS CONTATOS.
function atualizarPrevia() {
    contatos.forEach(function(contato) {
        const mensagens = conversas[contato.dataset.contato].mensagens;
        const ultima = mensagens[mensagens.length - 1];
        const previa = contato.querySelector(".ultima-mensagem");
        const horario = contato.querySelector(".horario-contato");
        previa.textContent = ultima ? (ultima.anexo ? "📎 " + (ultima.texto || ultima.anexo.nome) : ultima.texto) : "Nenhuma mensagem";
        horario.textContent = ultima ? formatarHorario(ultima.dataHora) : "";
    });
}

// CRIA A REPRESENTAÇÃO VISUAL DE UM ANEXO.
function exibirAnexo(anexo, balao) {
    if (!anexoValido(anexo)) return;
    if (anexo.tipo.startsWith("image/")) {
        const imagem = document.createElement("img");
        imagem.className = "imagem-anexo";
        imagem.src = anexo.dados;
        imagem.alt = anexo.nome;
        imagem.addEventListener("load", function() {
            areaMensagens.scrollTop = areaMensagens.scrollHeight;
        });
        balao.appendChild(imagem);
    }
    const link = document.createElement("a");
    link.className = "arquivo-anexo";
    link.href = anexo.dados;
    link.download = anexo.nome;
    link.textContent = "📎 " + anexo.nome + " ↓";
    balao.appendChild(link);
}

// MOSTRA A CONVERSA SELECIONADA.
function mostrarConversa(id) {
    conversaAtual = id;
    const conversa = conversas[id];
    nomeContato.textContent = conversa.nome;
    tipoContato.textContent = conversa.tipo;
    areaMensagens.replaceChildren();

    conversa.mensagens.forEach(function(mensagem) {
        const div = document.createElement("div");
        div.classList.add("mensagem", mensagem.remetente);
        // textContent impede que o texto digitado seja interpretado como HTML.
        if (mensagem.texto) {
            const paragrafo = document.createElement("p");
            paragrafo.textContent = mensagem.texto;
            div.appendChild(paragrafo);
        }
        if (mensagem.anexo) exibirAnexo(mensagem.anexo, div);

        const rodape = document.createElement("div");
        rodape.className = "rodape-mensagem";
        const horario = document.createElement("span");
        horario.className = "horario-mensagem";
        horario.textContent = formatarHorario(mensagem.dataHora);
        rodape.appendChild(horario);

        // Os vistos são somente uma simulação do protótipo.
        if (mensagem.remetente === "enviada") {
            const visto = document.createElement("span");
            visto.className = "visto";
            visto.textContent = "✓✓";
            visto.title = "Visualização simulada";
            visto.setAttribute("aria-label", "Visualização simulada");
            rodape.appendChild(visto);
        }
        div.appendChild(rodape);
        areaMensagens.appendChild(div);
    });

    contatos.forEach(function(contato) {
        const ativo = contato.dataset.contato === id;
        contato.classList.toggle("ativo", ativo);
        contato.setAttribute("aria-pressed", String(ativo));
    });
    atualizarPrevia();
    areaMensagens.scrollTop = areaMensagens.scrollHeight;
}

// ANEXOS: seleciona, valida e permite cancelar antes de enviar.
function limparAnexo() {
    arquivoSelecionado = null;
    campoAnexo.value = "";
    previaAnexo.hidden = true;
}

botaoAnexo.addEventListener("click", function() { campoAnexo.click(); });
campoAnexo.addEventListener("change", function() {
    const arquivo = campoAnexo.files[0];
    limparAnexo();
    avisoAnexo = "";
    if (arquivo) {
        const extensao = arquivo.name.split(".").pop().toLowerCase();
        if (!Object.hasOwn(TIPOS, extensao)) {
            avisoAnexo = "Formato não permitido. Use imagens PNG, JPG, GIF, WebP, PDF, TXT, DOCX ou XLSX.";
        } else if (arquivo.size > LIMITE_ARQUIVO) {
            avisoAnexo = "O arquivo ultrapassa o limite de 1 MB.";
        } else {
            arquivoSelecionado = arquivo;
            document.getElementById("nome-anexo").textContent = "📎 " + arquivo.name;
            previaAnexo.hidden = false;
        }
    }
    mostrarAviso();
});
document.getElementById("remover-anexo").addEventListener("click", limparAnexo);

// FileReader converte o arquivo para texto Base64, que pode ser salvo localmente.
function lerAnexo(arquivo) {
    return new Promise(function(resolve, reject) {
        const leitor = new FileReader();
        const tipo = TIPOS[arquivo.name.split(".").pop().toLowerCase()];
        leitor.onload = function() {
            const base64 = String(leitor.result).split(",")[1];
            resolve({ nome: arquivo.name, tipo: tipo, dados: `data:${tipo};base64,${base64}` });
        };
        leitor.onerror = reject;
        leitor.onabort = reject;
        leitor.readAsDataURL(arquivo);
    });
}

// ENVIA TEXTO, ANEXO OU AMBOS.
async function enviarMensagem() {
    if (enviando) return;
    const texto = campoMensagem.value.trim();
    const arquivo = arquivoSelecionado;
    if (!texto && !arquivo) return;
    const id = conversaAtual;
    enviando = true;
    botaoEnviar.disabled = true;
    botaoAnexo.disabled = true;
    campoMensagem.disabled = true;
    contatos.forEach(c => c.disabled = true);
    voltarLista.disabled = true;
    document.getElementById("remover-anexo").disabled = true;
    avisoAnexo = "";
    try {
        const mensagem = { texto, remetente: "enviada", dataHora: new Date().toISOString() };
        if (arquivo) mensagem.anexo = await lerAnexo(arquivo);
        conversas[id].mensagens.push(mensagem);
        salvarConversas();
        limparAnexo();
        campoMensagem.value = "";
        mostrarConversa(id);
    } catch (erro) {
        avisoAnexo = "Não foi possível ler ou enviar o anexo. Tente novamente.";
        mostrarAviso();
    } finally {
        enviando = false;
        botaoEnviar.disabled = false;
        botaoAnexo.disabled = false;
        campoMensagem.disabled = false;
        contatos.forEach(c => c.disabled = false);
        voltarLista.disabled = false;
        document.getElementById("remover-anexo").disabled = false;
        campoMensagem.focus();
    }
}

// EVENTOS DE CLIQUE E TECLADO.
contatos.forEach(function(contato) {
    contato.addEventListener("click", function() {
        if (conversaAtual !== contato.dataset.contato) {
            // Evita enviar um rascunho ou anexo para o contato errado.
            campoMensagem.value = "";
            limparAnexo();
            avisoAnexo = "";
            mostrarAviso();
        }
        mostrarConversa(contato.dataset.contato);
        containerChat.classList.add("chat-aberto");
        areaMensagens.scrollTop = areaMensagens.scrollHeight;
    });
});
voltarLista.addEventListener("click", function() {
    containerChat.classList.remove("chat-aberto");
    campoPesquisa.focus();
});
botaoEnviar.addEventListener("click", enviarMensagem);
campoMensagem.addEventListener("keydown", function(evento) {
    if (evento.key === "Enter" && !evento.isComposing) {
        evento.preventDefault();
        enviarMensagem();
    }
});

// PESQUISA: ignora maiúsculas, espaços externos e acentos.
function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}
campoPesquisa.addEventListener("input", function() {
    const pesquisa = normalizar(campoPesquisa.value);
    let encontrados = 0;
    contatos.forEach(function(contato) {
        const nome = normalizar(conversas[contato.dataset.contato].nome);
        contato.hidden = !nome.includes(pesquisa);
        if (!contato.hidden) encontrados++;
    });
    document.getElementById("sem-resultados").hidden = encontrados !== 0;
});

carregarConversas();
mostrarConversa(conversaAtual);
