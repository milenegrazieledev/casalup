const form = document.getElementById("form-perfis");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const perfil1 = {
    nome: document.getElementById("nome1").value,
    email: document.getElementById("email1").value,
    nascimento: document.getElementById("nascimento1").value,
    senha: document.getElementById("senha1").value,
  };

  const perfil2 = {
    nome: document.getElementById("nome2").value,
    email: document.getElementById("email2").value,
    nascimento: document.getElementById("nascimento2").value,
    senha: document.getElementById("senha2").value,
  };

  const contaCasal = { parceiro1: perfil1, parceiro2: perfil2 };

  // Salvar no navegador (simulando banco de dados)
  localStorage.setItem("contaCasalUp", JSON.stringify(contaCasal));

  alert("Perfis criados com sucesso! Agora vocês têm acesso mútuo à conta. 💑");

  form.reset();
});
