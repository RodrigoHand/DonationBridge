// Espera a página carregar por completo antes de rodar o código
document.addEventListener("DOMContentLoaded", function () {

  // Pega o botão "Compartilhar Perfil"
  const btnCompartilhar = document.getElementById("btnCompartilhar");

  // Ao clicar, copia o link da página atual para a área de transferência
  btnCompartilhar.addEventListener("click", function () {
    navigator.clipboard.writeText(window.location.href)
      .then(function () {
        alert("Link do perfil copiado!");
      })
      .catch(function () {
        alert("Não foi possível copiar o link.");
      });
  });

});
