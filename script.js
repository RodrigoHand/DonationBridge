const slides = document.getElementById("slides");
const imagens = slides.querySelectorAll("img");
const bolinhas = document.getElementById("bolinhas");

let atual = 0;
let intervalo;

imagens.forEach((_, i) => {
    const bolinha = document.createElement("span");

    bolinha.onclick = () => irPara(i);

    bolinhas.appendChild(bolinha);
});

function atualizar() {
    slides.style.transform = `translateX(-${atual * 100}%)`;

    document.querySelectorAll(".bolinhas span")
        .forEach((b, i) => {
            b.classList.toggle("ativa", i === atual);
        });
}

function mudar(direcao) {
    atual = (atual + direcao + imagens.length) % imagens.length;
    atualizar();
    reiniciarIntervalo();
}

function irPara(indice) {
    atual = indice;
    atualizar();
    reiniciarIntervalo();
}

function mudarAutomatico() {
    atual = (atual + 1) % imagens.length;
    atualizar();
}

function reiniciarIntervalo() {
    clearInterval(intervalo);
    intervalo = setInterval(mudarAutomatico, 4000);
}

atualizar();
reiniciarIntervalo();
