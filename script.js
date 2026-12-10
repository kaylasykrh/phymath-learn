
/* ==================================================
   PHY MATH LEARN — SIMULASI INTERAKTIF
   ================================================== */

const $ = (id) => document.getElementById(id);

function fmt(n, digits = 2) {
    if (Math.abs(n) < 1e-10) n = 0;
    return Number(n.toFixed(digits)).toString();
}

function complexText(a, b, variable = "z") {
    if (Math.abs(b) < 1e-10) {
        return `${variable} = ${fmt(a)}`;
    }

    const imag = Math.abs(Math.abs(b) - 1) < 1e-10
        ? "i"
        : `${fmt(Math.abs(b))}i`;

    if (Math.abs(a) < 1e-10) {
        return `${variable} = ${b < 0 ? "−" : ""}${imag}`;
    }

    return `${variable} = ${fmt(a)} ${b < 0 ? "−" : "+"} ${imag}`;
}

function bind(id, event, callback) {
    const element = $(id);
    if (element) {
        element.addEventListener(event, callback);
    }
}

function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
}

/* ==================================================
   CANVAS RESPONSIF
   ================================================== */

function prepareCanvas(id, background = "#F8F4ED") {
    const canvas = $(id);
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();

    if (rect.width < 10 || rect.height < 10) return null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(rect.width * dpr);
    const pixelHeight = Math.round(rect.height * dpr);

    if (
        canvas.width !== pixelWidth ||
        canvas.height !== pixelHeight
    ) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
    }

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const width = rect.width;
    const height = rect.height;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    return { canvas, ctx, width, height };
}

function drawAxes(ctx, width, height, options = {}) {
    const {
        xmin = -4,
        xmax = 4,
        ymin = -4,
        ymax = 4,
        xLabel = "Re(z)",
        yLabel = "Im(z)",
        xStep = 1,
        yStep = 1
    } = options;

    const pad = {
        left: width < 350 ? 34 : 42,
        right: 18,
        top: 24,
        bottom: 34
    };

    const plotW = Math.max(1, width - pad.left - pad.right);
    const plotH = Math.max(1, height - pad.top - pad.bottom);

    const X = x =>
        pad.left + ((x - xmin) / (xmax - xmin)) * plotW;

    const Y = y =>
        pad.top + ((ymax - y) / (ymax - ymin)) * plotH;

    ctx.lineWidth = 1;
    ctx.strokeStyle = "#D9E2DC";

    for (
        let x = Math.ceil(xmin / xStep) * xStep;
        x <= xmax + 1e-9;
        x += xStep
    ) {
        ctx.beginPath();
        ctx.moveTo(X(x), pad.top);
        ctx.lineTo(X(x), height - pad.bottom);
        ctx.stroke();
    }

    for (
        let y = Math.ceil(ymin / yStep) * yStep;
        y <= ymax + 1e-9;
        y += yStep
    ) {
        ctx.beginPath();
        ctx.moveTo(pad.left, Y(y));
        ctx.lineTo(width - pad.right, Y(y));
        ctx.stroke();
    }

    ctx.strokeStyle = "#65736D";
    ctx.lineWidth = 1.5;

    if (xmin <= 0 && xmax >= 0) {
        ctx.beginPath();
        ctx.moveTo(X(0), pad.top);
        ctx.lineTo(X(0), height - pad.bottom);
        ctx.stroke();
    }

    if (ymin <= 0 && ymax >= 0) {
        ctx.beginPath();
        ctx.moveTo(pad.left, Y(0));
        ctx.lineTo(width - pad.right, Y(0));
        ctx.stroke();
    }

    ctx.fillStyle = "#58656A";
    ctx.font = width < 350 ? "10px Arial" : "11px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (
        let x = Math.ceil(xmin / xStep) * xStep;
        x <= xmax + 1e-9;
        x += xStep
    ) {
        if (
            Math.abs(x) < 1e-9 ||
            Math.abs((x / xStep) % 2) > 1e-9
        ) continue;

        if (ymin <= 0 && ymax >= 0) {
            ctx.fillText(fmt(x), X(x), Y(0) + 5);
        }
    }

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (
        let y = Math.ceil(ymin / yStep) * yStep;
        y <= ymax + 1e-9;
        y += yStep
    ) {
        if (
            Math.abs(y) < 1e-9 ||
            Math.abs((y / yStep) % 2) > 1e-9
        ) continue;

        if (xmin <= 0 && xmax >= 0) {
            ctx.fillText(fmt(y), X(0) - 6, Y(y));
        }
    }

    ctx.font = "bold 11px Arial";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(xLabel, width - pad.right, height - 8);

    ctx.textAlign = "left";
    ctx.fillText(yLabel, pad.left + 5, pad.top + 11);

    return {
        X, Y, pad, plotW, plotH,
        xmin, xmax, ymin, ymax
    };
}

/* ==================================================
   1. BILANGAN KOMPLEKS
   ================================================== */

function initComplex() {
    const real = $("realSlider");
    const imag = $("imagSlider");

    if (!real || !imag || !$("complexCanvas")) return;

    function update() {
        const a = Number(real.value);
        const b = Number(imag.value);
        const modulus = Math.hypot(a, b);
        const angle = Math.atan2(b, a) * 180 / Math.PI;

        setText("realValue", fmt(a));
        setText("imagValue", fmt(b));
        setText("complexValue", complexText(a, b));
        setText("modulusValue", modulus.toFixed(2));

        setText(
            "argumentValue",
            a === 0 && b === 0
                ? "Tidak terdefinisi"
                : `${angle.toFixed(2)}°`
        );

        setText("formulaComplex", complexText(a, b));

        setText(
            "formulaModulus",
            `|z| = √(${fmt(a)}² + ${fmt(b)}²) = ${modulus.toFixed(2)}`
        );

        setText(
            "formulaArgument",
            a === 0 && b === 0
                ? "θ tidak terdefinisi karena z = 0."
                : `θ = atan2(${fmt(b)}, ${fmt(a)}) = ${angle.toFixed(2)}°`
        );

        const graph = prepareCanvas("complexCanvas");
        if (!graph) return;

        const { ctx, width, height } = graph;
        const axes = drawAxes(ctx, width, height, {
            xmin: -5, xmax: 5,
            ymin: -4, ymax: 4
        });

        const px = axes.X(a);
        const py = axes.Y(b);
        const ox = axes.X(0);
        const oy = axes.Y(0);

        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "#9EBBAF";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, oy);
        ctx.lineTo(ox, oy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = "#6A8EAE";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = "#6A8EAE";
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#34495E";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = px > width - 50 ? "right" : "left";
        ctx.fillText("z", px + (px > width - 50 ? -9 : 9), py - 9);
    }

    bind("realSlider", "input", update);
    bind("imagSlider", "input", update);

    bind("resetSimulation", "click", () => {
        real.value = 2;
        imag.value = 3;
        update();
    });

    update();
}

/* ==================================================
   2. BARISAN DAN DERET GEOMETRI
   ================================================== */

function initSequence() {
    const sliderA = $("sequenceA");
    const sliderR = $("sequenceR");
    const sliderN = $("sequenceN");

    if (!sliderA || !sliderR || !sliderN || !$("sequenceCanvas")) return;

    function update() {
        const a = Number(sliderA.value);
        const r = Number(sliderR.value);
        const n = Number(sliderN.value);

        setText("sequenceAValue", fmt(a));
        setText("sequenceRValue", fmt(r));
        setText("sequenceNValue", n);

        const terms = Array.from(
            { length: n },
            (_, i) => a * r ** i
        );

        const sum = terms.reduce((total, value) => total + value, 0);

        setText("sequenceFormula", `Uₙ = ${fmt(a)} × (${fmt(r)})ⁿ⁻¹`);
        setText("sequenceTerms", "Suku: " + terms.map(fmt).join(", "));
        setText("sequenceSum", fmt(sum, 3));

        setText(
            "sequenceExplanation",
            Math.abs(r) < 1
                ? "Karena |r| < 1, suku-suku mendekati nol saat n bertambah."
                : Math.abs(r) === 1
                    ? "Untuk |r| = 1, suku tidak selalu mendekati nol."
                    : "Karena |r| > 1, besar suku umumnya bertambah."
        );

        const graph = prepareCanvas("sequenceCanvas");
        if (!graph) return;

        const { ctx, width, height } = graph;
        const maxAbs = Math.max(1, ...terms.map(Math.abs));
        const yLimit = Math.max(2, maxAbs * 1.2);

        const axes = drawAxes(ctx, width, height, {
            xmin: 0, xmax: n + 1,
            ymin: -yLimit, ymax: yLimit,
            xLabel: "Suku ke-n", yLabel: "Uₙ",
            xStep: 1,
            yStep: yLimit > 10 ? Math.ceil(yLimit / 4) : 1
        });

        const zeroY = axes.Y(0);
        const barWidth = Math.max(
            2,
            Math.min(22, axes.plotW / (n + 1) * 0.55)
        );

        terms.forEach((value, i) => {
            const x = axes.X(i + 1);
            const y = axes.Y(value);

            ctx.fillStyle = value >= 0 ? "#6A8EAE" : "#9EBBAF";
            ctx.fillRect(
                x - barWidth / 2,
                Math.min(y, zeroY),
                barWidth,
                Math.max(1, Math.abs(zeroY - y))
            );
        });
    }

    bind("sequenceA", "input", update);
    bind("sequenceR", "input", update);
    bind("sequenceN", "input", update);

    update();
}

/* ==================================================
   3. TURUNAN FUNGSI ANALITIK
   f(z) = z², f'(z) = 2z
   ================================================== */

function initDerivative() {
    const sliderX = $("derivativeX");
    const sliderY = $("derivativeY");

    if (!sliderX || !sliderY) return;

    function update() {
        const x = Number(sliderX.value);
        const y = Number(sliderY.value);

        const fx = x * x - y * y;
        const fy = 2 * x * y;

        setText("derivativeXValue", fmt(x));
        setText("derivativeYValue", fmt(y));
        setText("derivativeZ", complexText(x, y).replace("z = ", ""));
        setText("derivativeF", complexText(fx, fy, "f(z)").replace("f(z) = ", ""));
        setText("derivativeResult", complexText(2 * x, 2 * y, "f'(z)").replace("f'(z) = ", ""));
    }

    bind("derivativeX", "input", update);
    bind("derivativeY", "input", update);

    update();
}

/* ==================================================
   4. INTEGRAL KONTUR
   ∮ dz/z = 2πi
   ================================================== */

function initCauchy() {
    const radiusSlider = $("cauchyRadius");
    const canvas = $("cauchyCanvas");

    if (!radiusSlider || !canvas) return;

    function update() {
        const radius = Number(radiusSlider.value);

        setText("cauchyRadiusValue", fmt(radius));

        const graph = prepareCanvas("cauchyCanvas");
        if (!graph) return;

        const { ctx, width, height } = graph;
        const axes = drawAxes(ctx, width, height, {
            xmin: -5, xmax: 5,
            ymin: -4, ymax: 4,
            xLabel: "Re(z)", yLabel: "Im(z)"
        });

        const cx = axes.X(0);
        const cy = axes.Y(0);

        const rx = Math.abs(axes.X(radius) - cx);
        const ry = Math.abs(axes.Y(radius) - cy);

        // Gambar ulang lingkaran berdasarkan nilai slider.
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#6A8EAE";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Penanda arah lintasan.
        const angle = -0.4;
        const px = cx + rx * Math.cos(angle);
        const py = cy + ry * Math.sin(angle);

        ctx.fillStyle = "#527665";
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#34495E";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "left";
        ctx.fillText("0 (pole)", cx + 7, cy + 16);

        setText("cauchyIntegralResult", "∮ dz/z = 2πi");
    }

    // PENTING: slider radius wajib terhubung ke update.
    radiusSlider.addEventListener("input", update);
    radiusSlider.addEventListener("change", update);

    update();
}

/* ==================================================
   5. INTEGRASI KOMPLEKS
   z(t) = t(1+i), ∫z dz = it²
   ================================================== */

function initPath() {
    const slider = $("pathProgress");

    if (!slider || !$("pathCanvas")) return;

    function update() {
        const t = Number(slider.value) / 100;

        setText("pathProgressValue", `${Math.round(t * 100)}%`);
        setText("pathPoint", complexText(t, t).replace("z = ", "z(t) = "));
        setText("pathIntegral", t === 0 ? "0" : `${fmt(t * t)}i`);

        const graph = prepareCanvas("pathCanvas");
        if (!graph) return;

        const { ctx, width, height } = graph;
        const axes = drawAxes(ctx, width, height, {
            xmin: -1, xmax: 2,
            ymin: -1, ymax: 2,
            xLabel: "Re(z)", yLabel: "Im(z)"
        });

        const ox = axes.X(0);
        const oy = axes.Y(0);
        const ex = axes.X(1);
        const ey = axes.Y(1);
        const px = axes.X(t);
        const py = axes.Y(t);

        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = "#D0D8D3";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(px, py);
        ctx.strokeStyle = "#6A8EAE";
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = "#6A8EAE";
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#34495E";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "left";
        ctx.fillText("z(t)", px + 8, py - 8);
    }

    bind("pathProgress", "input", update);
    update();
}

/* ==================================================
   6. PERSAMAAN DIFERENSIAL
   dy/dt = -ky
   ================================================== */

function initDecay() {
    const sliderK = $("decayK");
    const sliderY0 = $("decayY0");

    if (!sliderK || !sliderY0 || !$("decayCanvas")) return;

    function update() {
        const k = Number(sliderK.value);
        const y0 = Number(sliderY0.value);

        setText("decayKValue", fmt(k));
        setText("decayY0Value", fmt(y0));
        setText("decayFormula", `y(t) = ${fmt(y0)}e^(-${fmt(k)}t)`);
        setText("decayAtFive", `Pada t = 5, y(5) = ${(y0 * Math.exp(-5 * k)).toFixed(3)}`);

        const graph = prepareCanvas("decayCanvas");
        if (!graph) return;

        const { ctx, width, height } = graph;
        const axes = drawAxes(ctx, width, height, {
            xmin: 0, xmax: 10,
            ymin: 0, ymax: Math.max(5, y0 * 1.2),
            xLabel: "t", yLabel: "y(t)",
            xStep: 2,
            yStep: Math.max(1, Math.ceil(y0 / 4))
        });

        ctx.beginPath();

        for (let i = 0; i <= 200; i++) {
            const t = 10 * i / 200;
            const y = y0 * Math.exp(-k * t);

            if (i === 0) {
                ctx.moveTo(axes.X(t), axes.Y(y));
            } else {
                ctx.lineTo(axes.X(t), axes.Y(y));
            }
        }

        ctx.strokeStyle = "#6A8EAE";
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    bind("decayK", "input", update);
    bind("decayY0", "input", update);

    update();
}

/* ==================================================
   7. TEOREMA RESIDU
   f(z) = 1/(z-a)
   ================================================== */

function initResidue() {
    const slider = $("residueA");

    if (!slider || !$("residueCanvas")) return;

    function update() {
        const a = Number(slider.value);
        const contourRadius = 2.5;

        setText("residueAValue", fmt(a));
        setText("residueValue", "Res(f, a) = 1");

        const inside = Math.abs(a) < contourRadius;
        const onContour = Math.abs(Math.abs(a) - contourRadius) < 1e-9;

        setText(
            "residueExplanation",
            onContour
                ? "Pole berada tepat pada kontur. Teorema residu biasa tidak dapat langsung diterapkan."
                : inside
                    ? `Pole z = ${fmt(a)} berada di dalam kontur. Integral kontur positif = 2πi.`
                    : `Pole z = ${fmt(a)} berada di luar kontur. Integral kontur ini = 0.`
        );

        const graph = prepareCanvas("residueCanvas");
        if (!graph) return;

        const { ctx, width, height } = graph;
        const axes = drawAxes(ctx, width, height, {
            xmin: -4, xmax: 4,
            ymin: -4, ymax: 4,
            xLabel: "Re(z)", yLabel: "Im(z)"
        });

        const cx = axes.X(0);
        const cy = axes.Y(0);
        const rx = Math.abs(axes.X(contourRadius) - cx);
        const ry = Math.abs(axes.Y(contourRadius) - cy);

        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#6A8EAE";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const px = axes.X(a);
        const py = axes.Y(0);

        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#C17C66";
        ctx.fill();

        ctx.fillStyle = "#34495E";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = px > width - 65 ? "right" : "left";
        ctx.fillText(`a = ${fmt(a)}`, px + (px > width - 65 ? -9 : 9), py - 10);
    }

    bind("residueA", "input", update);
    update();
}

/* ==================================================
   INISIALISASI SATU KALI
   ================================================== */

function initSimulations() {
    initComplex();
    initSequence();
    initDerivative();
    initCauchy();
    initPath();
    initDecay();
    initResidue();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSimulations, { once: true });
} else {
    initSimulations();
}

/* ==================================================
   RESPONSIF SAAT UKURAN LAYAR BERUBAH
   ================================================== */

let resizeFrame = null;

window.addEventListener("resize", () => {
    if (resizeFrame !== null) {
        cancelAnimationFrame(resizeFrame);
    }

    resizeFrame = requestAnimationFrame(() => {
        [
            "realSlider",
            "sequenceA",
            "derivativeX",
            "cauchyRadius",
            "pathProgress",
            "decayK",
            "residueA"
        ].forEach(id => {
            const slider = $(id);

            if (slider) {
                slider.dispatchEvent(new Event("input"));
            }
        });

        resizeFrame = null;
    });
});
