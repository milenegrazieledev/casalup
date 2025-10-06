// Pré-visualizar imagem
document.getElementById("uploadPhoto").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("profileImage").src = reader.result;
      localStorage.setItem("profilePhoto", reader.result);
    };
    reader.readAsDataURL(file);
  }
});

// Carregar imagem salva
window.addEventListener("load", () => {
  const savedPhoto = localStorage.getItem("profilePhoto");
  if (savedPhoto) document.getElementById("profileImage").src = savedPhoto;
});

// Salvar dados
document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const partner1 = document.getElementById("partner1Name").value;
  const partner2 = document.getElementById("partner2Name").value;
  const email = document.getElementById("email").value;
  const newPass = document.getElementById("newPassword").value;
  const confirmPass = document.getElementById("confirmPassword").value;

  if (newPass && newPass !== confirmPass) {
    alert("As senhas não coincidem!");
    return;
  }

  localStorage.setItem("partner1Name", partner1);
  localStorage.setItem("partner2Name", partner2);
  localStorage.setItem("email", email);
  if (newPass) localStorage.setItem("password", newPass);

  alert("Perfil atualizado com sucesso!");
});
