<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<title>Skew-T / Stüve Generator</title>

<style>
    body {
        font-family: Arial, sans-serif;
        background: #eef2f7;
        margin: 0; padding: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: 40px;
        animation: fadeIn 1.2s ease;
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    h1 {
        font-size: 26px;
        margin-bottom: 20px;
        color: #333;
    }

    #dropzone {
        width: 70%;
        max-width: 500px;
        height: 150px;
        border: 3px dashed #5a78f0;
        background: white;
        border-radius: 20px;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #5a78f0;
        font-size: 20px;
        text-align: center;
        transition: 0.25s;
        cursor: pointer;
    }

    #dropzone:hover {
        transform: scale(1.03);
        background: #f0f4ff;
    }

    #dropzone.dragover {
        background: #dce6ff;
        border-color: #3253c8;
        transform: scale(1.05);
    }

    #startBtn {
        margin-top: 20px;
        padding: 14px 28px;
        background: #5a78f0;
        color: white;
        border: none;
        border-radius: 10px;
        font-size: 18px;
        cursor: pointer;
        transition: 0.2s;
    }

    #startBtn:hover {
        background: #3f59d1;
        transform: scale(1.05);
    }

    canvas {
        margin-top: 40px;
        background: white;
        box-shadow: 0 0 20px rgba(0,0,0,0.15);
        border-radius: 8px;
    }
</style>

</head>
<body>

<h1>Generator Diagramów Skew-T / Stüve</h1>

<div id="dropzone">Upuść plik tutaj</div>
<button id="startBtn">START PROCES</button>

<canvas id="skewtCanvas" width="700" height="700"></canvas>

<script>
let fileContent = "";

const dropzone = document.getElementById("dropzone");
dropzone.addEventListener("dragover", e => {
    e.preventDefault();
    dropzone.classList.add("dragover");
});

dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
});

dropzone.addEventListener("drop", e => {
    e.preventDefault();
    dropzone.classList.remove("dragover");

    const file = e.dataTransfer.files[0];
    readFile(file);
});

dropzone.addEventListener("click", () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".txt";
    input.onchange = () => readFile(input.files[0]);
    input.click();
});

function readFile(file) {
    const reader = new FileReader();
    reader.onload = e => fileContent = e.target.result;
    reader.readAsText(file);
}

document.getElementById("startBtn").addEventListener("click", () => {
    if (!fileContent) {
        alert("Najpierw wgraj plik!");
        return;
    }
    drawSkewT(parseData(fileContent));
});

function parseData(text) {
    // Oczekiwany format: każda linia: "pressure temperature"
    // np. "1000 15"
    const lines = text.split("\n");
    const data = [];

    for (const line of lines) {
        const p = line.trim().split(/\s+/);
        if (p.length >= 2) {
            data.push({
                pressure: parseFloat(p[0]),
                temp: parseFloat(p[1])
            });
        }
    }
    return data;
}

function drawSkewT(data) {
    const canvas = document.getElementById("skewtCanvas");
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const w = canvas.width;
    const h = canvas.height;

    // Siatka
    ctx.strokeStyle = "#ccc";
    ctx.lineWidth = 1;

    // Log-P (vertical)
    for (let p = 100; p <= 1000; p += 100) {
        const y = mapLogP(p, h);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }

    // Temperatura skewowana
    for (let t = -40; t <= 40; t += 10) {
        ctx.beginPath();
        const x1 = mapSkewT(t, 1000, w, h);
        const y1 = mapLogP(1000, h);
        const x2 = mapSkewT(t, 100, w, h);
        const y2 = mapLogP(100, h);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    // Profil temperatury
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;

    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
        const x = mapSkewT(data[i].temp, data[i].pressure, w, h);
        const y = mapLogP(data[i].pressure, h);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
}

function mapLogP(pressure, h) {
    const logMin = Math.log(100);
    const logMax = Math.log(1000);
    const v = (Math.log(pressure) - logMin) / (logMax - logMin);
    return h - v * h;
}

function mapSkewT(temp, pressure, w) {
    const skew = 30; // stopień skręcenia
    return (temp + (pressure / 10) * skew) + 200;
}
</script>

</body>
</html>
