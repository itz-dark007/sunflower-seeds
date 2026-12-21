const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const angleInput = document.getElementById("angle");
const countInput = document.getElementById("count");
const angleVal = document.getElementById("angleVal");
const countVal = document.getElementById("countVal");
const colorModeSelect = document.getElementById("colorMode");
const resetBtn = document.getElementById("resetAngle");
const sweepBtn = document.getElementById("sweepAngle");
const takeaway = document.getElementById("takeaway");

let sweepId = null;
let sweepDir = 1;

function getSeedColor(index, mode) {
  if (mode === "sunflower") return index % 2 === 0 ? "#4a2c18" : "#e5a93c";
  if (mode === "mono") return "#e6e6ee";
  return `hsl(${(index * 0.35) % 360}, 80%, 60%)`;
}

function drawSeed(index, angleDeg, mode, spread = 7.5) {
  const angleRad = index * (angleDeg * Math.PI) / 180;
  const radius = spread * Math.sqrt(index);
  const x = canvas.width / 2 + radius * Math.cos(angleRad);
  const y = canvas.height / 2 + radius * Math.sin(angleRad);

  ctx.beginPath();
  ctx.arc(x, y, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = getSeedColor(index, mode);
  ctx.fill();
}

function updateTakeaway(angle) {
  const diff = Math.abs(angle - 137.5);
  if (diff < 0.3) {
    takeaway.innerHTML =
      "At <strong>137.5°</strong> (the golden angle), seeds pack tightly with minimal gaps.";
  } else {
    takeaway.textContent = `Off the golden angle (${diff.toFixed(1)}° away): spokes or empty lanes start forming.`;
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const angle = parseFloat(angleInput.value);
  const count = parseInt(countInput.value, 10);
  const mode = colorModeSelect.value;

  angleVal.textContent = angle.toFixed(1);
  countVal.textContent = count;

  for (let i = 0; i < count; i++) {
    drawSeed(i, angle, mode);
  }

  updateTakeaway(angle);
}

function toggleSweep() {
  if (sweepId) {
    cancelAnimationFrame(sweepId);
    sweepId = null;
    sweepBtn.textContent = "Sweep Angle";
    return;
  }

  sweepBtn.textContent = "Stop Sweep";
  const step = () => {
    let next = parseFloat(angleInput.value) + sweepDir * 0.15;
    if (next >= 145 || next <= 130) sweepDir *= -1;
    angleInput.value = Math.max(130, Math.min(145, next)).toFixed(1);
    render();
    sweepId = requestAnimationFrame(step);
  };
  sweepId = requestAnimationFrame(step);
}

angleInput.addEventListener("input", render);
countInput.addEventListener("input", render);
colorModeSelect.addEventListener("change", render);

resetBtn.addEventListener("click", () => {
  angleInput.value = "137.5";
  render();
});

sweepBtn.addEventListener("click", toggleSweep);

render();
