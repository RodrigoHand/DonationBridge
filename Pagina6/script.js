const botaoMenu = document.getElementById("botaoMenu");
const menuMobile = document.getElementById("menuMobile");

function fecharMenu() {
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.setAttribute("aria-label", "Abrir menu");
}

botaoMenu.addEventListener("click", function () {
    if (botaoMenu.getAttribute("aria-expanded") === "false") {
        botaoMenu.setAttribute("aria-expanded", "true");
        botaoMenu.setAttribute("aria-label", "Fechar menu");
    } else {
        fecharMenu();
    }
});


menuMobile.querySelector(".historico-perfil").addEventListener("click", fecharMenu);


document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && botaoMenu.getAttribute("aria-expanded") === "true") {
        fecharMenu();
        botaoMenu.focus();
    }
});


window.addEventListener("resize", function () {
    if (window.innerWidth > 700) {
        fecharMenu();
    }
});