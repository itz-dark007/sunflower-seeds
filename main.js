const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const angleInput = document.getElementById("angle");
const countInput = document.getElementById("count");

console.log("main.js loaded", document.getElementById("canvas"));

function drawSeed(index, angleDeg, spread = 7.5) {
  const angleRad = index * (angleDeg * Math.PI) / 180;
  const radius = spread * Math.sqrt(index);
  const x = canvas.width / 2 + radius * Math.cos(angleRad);
  const y = canvas.height / 2 + radius * Math.sin(angleRad);

  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = `hsl(${(index * 0.35) % 360}, 80%, 60%)`;
  ctx.fill();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const angle = parseFloat(angleInput.value);
  const count = parseInt(countInput.value, 10);

  document.getElementById("angleVal").textContent = angle.toFixed(1);
  document.getElementById("countVal").textContent = count;

  for (let i = 0; i < count; i++) drawSeed(i, angle);
}

angleInput.addEventListener("input", render);
countInput.addEventListener("input", render);
render();
