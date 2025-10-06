function login() {
  const usuario = document.getElementById("usuario").value;
  const senha = document.getElementById("senha").value;

  if (usuario && senha) {
    // Simulação simples de login
    window.location.href = "dashboard.html";
  } else {
    alert("Preencha usuário e senha!");
  }
}
