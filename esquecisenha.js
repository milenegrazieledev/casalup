document.getElementById("recoverForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const message = document.getElementById("message");

  // Simulação de verificação no "banco"
  const registeredEmail = localStorage.getItem("email");

  if (registeredEmail && email === registeredEmail) {
    message.textContent = "Um link de recuperação foi enviado para seu e-mail!";
    message.style.color = "#28a745";
    message.classList.remove("hidden");

    // Simula envio
    setTimeout(() => {
      alert("E-mail de recuperação enviado com sucesso!");
      window.location.href = "../html/index.html";
    }, 2000);
  } else {
    message.textContent = "E-mail não encontrado. Verifique e tente novamente.";
    message.style.color = "#e74c3c";
    message.classList.remove("hidden");
  }
});
