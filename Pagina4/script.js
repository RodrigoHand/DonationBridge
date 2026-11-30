const campanhas = [
    {
        titulo: "Campanha para ajudar a ong",
        descricao: "Doe alimentos para ajudar famílias em vulnerabilidade",
        ong: "ONG Esperança Viva",
        meta: "Meta: 300Kg de alimento"
    },
    {
        titulo: "Campanha de Doação de Roupas",
        descricao: "Doe roupas em bom estado para crianças e adultos em situação de vulnerabilidade",
        ong: "Instituto Mãos Solidárias",
        meta: "Meta: 500 peças de roupa"
    },
    {
        titulo: "Campanha Fraldas Geriátricas",
        descricao: "Ajude idosos acamados doando pacotes de fraldas geriátricas",
        ong: "Lar dos Idosos São Vicente",
        meta: "Meta: 200 pacotes de fraldas"
    },
    {
        titulo: "Campanha do Agasalho",
        descricao: "Doar aquece o coração: contribua com cobertores e agasalhos para o inverno",
        ong: "Projeto Acolher",
        meta: "Meta: 250 agasalhos e cobertores"
    }
];

let indiceAtual = 0;

const tituloElemento = document.getElementById("campanha-titulo");
const descricaoElemento = document.getElementById("campanha-descricao");
const ongElemento = document.getElementById("campanha-ong");
const metaElemento = document.getElementById("campanha-meta");
const cards = document.querySelectorAll(".card-campanha");
const botaoProxima = document.getElementById("btn-proxima");
const botaoDoar = document.getElementById("btn-quero-doar");
const inputBusca = document.getElementById("input-busca");
const formBusca = document.getElementById("form-busca");
const mensagemVazia = document.getElementById("mensagem-vazia");

function selecionarCampanha(indice) {
    indiceAtual = indice;
    const campanha = campanhas[indice];

    tituloElemento.textContent = campanha.titulo;
    descricaoElemento.textContent = campanha.descricao;
    ongElemento.textContent = campanha.ong;
    metaElemento.textContent = campanha.meta;

    for (let i = 0; i < cards.length; i++) {
        if (i === indice) {
            cards[i].classList.add("ativo");
        } else {
            cards[i].classList.remove("ativo");
        }
    }
}

for (let i = 0; i < cards.length; i++) {
    cards[i].addEventListener("click", function () {
        selecionarCampanha(i);
    });
}

botaoProxima.addEventListener("click", function () {
    let proximoIndice = indiceAtual + 1;
    if (proximoIndice >= campanhas.length) {
        proximoIndice = 0;
    }
    selecionarCampanha(proximoIndice);
});

function filtrarCampanhas() {
    const termo = inputBusca.value.toLowerCase().trim();
    let encontrouAlguma = false;

    for (let i = 0; i < cards.length; i++) {
        const colunaCard = cards[i].parentElement;
        const textoCampanha = campanhas[i].titulo.toLowerCase() + " " + campanhas[i].descricao.toLowerCase();

        if (textoCampanha.includes(termo)) {
            colunaCard.classList.remove("d-none");
            encontrouAlguma = true;
        } else {
            colunaCard.classList.add("d-none");
        }
    }

    if (encontrouAlguma) {
        mensagemVazia.classList.add("d-none");
    } else {
        mensagemVazia.classList.remove("d-none");
    }
}

inputBusca.addEventListener("input", filtrarCampanhas);

formBusca.addEventListener("submit", function (evento) {
    evento.preventDefault();
    filtrarCampanhas();
});

botaoDoar.addEventListener("click", function () {
    const campanhaSelecionada = campanhas[indiceAtual];
    localStorage.setItem("campanhaSelecionada", JSON.stringify(campanhaSelecionada));
    window.location.href = "../Pagina3/index.html";
});

