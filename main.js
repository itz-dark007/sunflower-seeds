import { SunflowerSim } from "./phyllotaxis.js";

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") node.textContent = v;
    else if (k === "class") node.className = v;
    else node.setAttribute(k, v);
  }
  for (const child of children) {
    if (typeof child === "string") node.append(document.createTextNode(child));
    else if (child) node.append(child);
  }
  return node;
}

function makeSlider(labelText, attrs, onInput) {
  const readout = el("span", { class: "readout", text: attrs.value });
  const input = el("input", { type: "range", ...attrs });
  input.addEventListener("input", () => {
    readout.textContent = input.value;
    onInput(parseFloat(input.value));
  });
  return el("label", {}, labelText, input, readout);
}

// Chapter 1: Bad preset angles
{
  const section = document.querySelector('[data-chapter="1"]');
  const sim = new SunflowerSim(section.querySelector(".sim"), {
    angle: 180,
    count: 260,
    colorMode: "sunflower",
  });
  const bar = section.querySelector(".bar");
  const presets = [180, 120, 90];
  const buttons = presets.map((deg) => {
    const btn = el("button", { type: "button", text: `${deg}°` });
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      sim.setOptions({ angle: deg });
    });
    bar.append(btn);
    return btn;
  });
  buttons[0].classList.add("is-active");
  sim.render();
}

// Chapter 2: Precision around the golden angle
{
  const section = document.querySelector('[data-chapter="2"]');
  const sim = new SunflowerSim(section.querySelector(".sim"), {
    angle: 137.3,
    count: 450,
    colorMode: "sunflower",
  });
  const bar = section.querySelector(".bar");
  bar.append(
    makeSlider(
      "Angle",
      { min: "137.0", max: "138.0", step: "0.01", value: "137.3" },
      (angle) => sim.setOptions({ angle })
    )
  );
  sim.render();
}

// Chapter 3: Fibonacci arm highlighter
{
  const section = document.querySelector('[data-chapter="3"]');
  const sim = new SunflowerSim(section.querySelector(".sim"), {
    angle: 137.5,
    count: 450,
    highlightStep: 13,
    colorMode: "mono",
  });
  const bar = section.querySelector(".bar");
  const steps = [0, 13, 21, 34];
  const buttons = steps.map((step) => {
    const label = step === 0 ? "Off" : `Every ${step}`;
    const btn = el("button", { type: "button", text: label });
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      sim.setOptions({ highlightStep: step });
    });
    bar.append(btn);
    return btn;
  });
  buttons[1].classList.add("is-active");
  sim.render();
}

// Chapter 4: Packing score challenge
{
  const section = document.querySelector('[data-chapter="4"]');
  const sim = new SunflowerSim(section.querySelector(".sim"), {
    angle: 135,
    count: 300,
    colorMode: "rainbow",
  });
  const bar = section.querySelector(".bar");
  const scoreEl = el("span", { class: "readout", text: "Score: --%" });
  const updateScore = () => {
    scoreEl.textContent = `Score: ${sim.computePackingScore()}%`;
  };
  bar.append(
    makeSlider(
      "Angle",
      { min: "120", max: "150", step: "0.1", value: "135" },
      (angle) => {
        sim.setOptions({ angle });
        updateScore();
      }
    ),
    scoreEl
  );
  sim.render();
  updateScore();
}

// Chapter 5: Sandbox (sweep + animated growth + palette)
{
  const section = document.querySelector('[data-chapter="5"]');
  const sim = new SunflowerSim(section.querySelector(".sim"), {
    angle: 137.5,
    count: 550,
    colorMode: "rainbow",
  });
  const bar = section.querySelector(".bar");

  let sweepId = null;
  let sweepDir = 1;
  let growId = null;

  const angleSlider = makeSlider(
    "Angle",
    { min: "130", max: "145", step: "0.1", value: "137.5" },
    (angle) => sim.setOptions({ angle })
  );
  const angleInput = angleSlider.querySelector("input");
  const angleReadout = angleSlider.querySelector(".readout");

  const countSlider = makeSlider(
    "Seeds",
    { min: "50", max: "1000", step: "10", value: "550" },
    (count) => sim.setOptions({ count, visibleCount: count })
  );

  const palette = el(
    "select",
    { "aria-label": "Color mode" },
    el("option", { value: "rainbow", text: "Rainbow" }),
    el("option", { value: "sunflower", text: "Sunflower" }),
    el("option", { value: "mono", text: "Monochrome" })
  );
  palette.addEventListener("change", () =>
    sim.setOptions({ colorMode: palette.value })
  );

  const sweepBtn = el("button", { type: "button", text: "Sweep" });
  sweepBtn.addEventListener("click", () => {
    if (sweepId) {
      cancelAnimationFrame(sweepId);
      sweepId = null;
      sweepBtn.textContent = "Sweep";
      return;
    }
    sweepBtn.textContent = "Stop";
    const tick = () => {
      let next = parseFloat(angleInput.value) + sweepDir * 0.15;
      if (next >= 145 || next <= 130) sweepDir *= -1;
      next = Math.max(130, Math.min(145, next));
      angleInput.value = next.toFixed(1);
      angleReadout.textContent = angleInput.value;
      sim.setOptions({ angle: next });
      sweepId = requestAnimationFrame(tick);
    };
    sweepId = requestAnimationFrame(tick);
  });

  const growBtn = el("button", { type: "button", text: "Animate Growth" });
  growBtn.addEventListener("click", () => {
    if (growId) cancelAnimationFrame(growId);
    let current = 1;
    const step = () => {
      current = Math.min(sim.count, current + 8);
      sim.setOptions({ visibleCount: current });
      if (current < sim.count) growId = requestAnimationFrame(step);
    };
    growId = requestAnimationFrame(step);
  });

  bar.append(angleSlider, countSlider, palette, sweepBtn, growBtn);
  sim.render();
}
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  document.body.style.setProperty("--scroll", `${pct.toFixed(1)}%`);
}, { passive: true });
