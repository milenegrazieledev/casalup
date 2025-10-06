// Exemplo inicial de dados (pode vir do localStorage no futuro)
let partner1Completed = Number(localStorage.getItem("partner1Completed")) || 0;
let partner2Completed = Number(localStorage.getItem("partner2Completed")) || 0;

const ctx = document.getElementById("tasksChart");

const tasksChart = new Chart(ctx, {
  type: "bar",
  data: {
    labels: ["💙 Parceiro", "💖 Parceira"],
    datasets: [{
      label: "Tarefas Concluídas",
      data: [partner1Completed, partner2Completed],
      backgroundColor: ["#4a90e2", "#ff69b4"],
      borderWidth: 1,
      borderColor: "#ccc"
    }]
  },
  options: {
    responsive: true,
    scales: {
      y: { beginAtZero: true }
    },
    plugins: {
      legend: { display: false }
    }
  }
});

// Atualiza contagem visual
document.getElementById("partner1Count").textContent = partner1Completed;
document.getElementById("partner2Count").textContent = partner2Completed;

// Atualiza automaticamente se algo mudar no localStorage
window.addEventListener("storage", () => {
  partner1Completed = Number(localStorage.getItem("partner1Completed")) || 5;
  partner2Completed = Number(localStorage.getItem("partner2Completed")) || 3;

  tasksChart.data.datasets[0].data = [partner1Completed, partner2Completed];
  tasksChart.update();

  document.getElementById("partner1Count").textContent = partner1Completed;
  document.getElementById("partner2Count").textContent = partner2Completed;
});
