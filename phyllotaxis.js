export class SunflowerSim {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.angle = options.angle ?? 137.5;
    this.count = options.count ?? 450;
    this.spread = options.spread ?? 7.5;
    this.seedRadius = options.seedRadius ?? 3.2;
    this.colorMode = options.colorMode ?? "rainbow"; // "rainbow" | "sunflower" | "mono"
    this.highlightStep = options.highlightStep ?? 0; // e.g. 13, 21, 34
    this.visibleCount = options.visibleCount ?? this.count;
  }

  setOptions(next = {}) {
    Object.assign(this, next);
    if (next.count !== undefined && next.visibleCount === undefined) {
      this.visibleCount = next.count;
    }
    this.render();
  }

  getSeedPoint(index) {
    const angleRad = (index * this.angle * Math.PI) / 180;
    const radius = this.spread * Math.sqrt(index);
    return {
      x: this.canvas.width / 2 + radius * Math.cos(angleRad),
      y: this.canvas.height / 2 + radius * Math.sin(angleRad),
    };
  }

  getSeedColor(index) {
    if (this.colorMode === "sunflower") {
      return index % 2 === 0 ? "#4a2c18" : "#e5a93c";
    }
    if (this.colorMode === "mono") {
      return "#e6e6ee";
    }
    return `hsl(${(index * 0.35) % 360}, 80%, 60%)`;
  }

  drawHighlightLines(limit) {
    const step = this.highlightStep;
    if (!step || step < 2) return;

    this.ctx.save();
    this.ctx.strokeStyle = "rgba(245, 183, 0, 0.45)";
    this.ctx.lineWidth = 1.25;

    for (let start = 0; start < step && start < limit; start++) {
      this.ctx.beginPath();
      let moved = false;
      for (let i = start; i < limit; i += step) {
        const pt = this.getSeedPoint(i);
        if (!moved) {
          this.ctx.moveTo(pt.x, pt.y);
          moved = true;
        } else {
          this.ctx.lineTo(pt.x, pt.y);
        }
      }
      this.ctx.stroke();
    }

    this.ctx.restore();
  }

  // Rough 0–100 packing score: rewards uniform nearest-neighbor spacing
  computePackingScore() {
    const n = Math.min(this.visibleCount, 220);
    if (n < 10) return 0;

    const points = [];
    for (let i = 0; i < n; i++) points.push(this.getSeedPoint(i));

    const nearest = [];
    for (let i = 0; i < n; i++) {
      let best = Infinity;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < best) best = d2;
      }
      nearest.push(Math.sqrt(best));
    }

    const mean = nearest.reduce((a, b) => a + b, 0) / nearest.length;
    const variance =
      nearest.reduce((acc, d) => acc + (d - mean) ** 2, 0) / nearest.length;
    const cv = Math.sqrt(variance) / (mean || 1); // lower = more even spacing
    return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
  }

  render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const limit = Math.min(this.count, this.visibleCount);
    this.drawHighlightLines(limit);

    for (let i = 0; i < limit; i++) {
      const { x, y } = this.getSeedPoint(i);
      ctx.beginPath();
      ctx.arc(x, y, this.seedRadius, 0, Math.PI * 2);
      ctx.fillStyle = this.getSeedColor(i);
      ctx.fill();
    }
  }
}
