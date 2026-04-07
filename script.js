/* ============================
   IA HIBRIDA FUNCIONANDO
   Reglas + ML + LocalStorage
============================ */

// Inicializar almacenamiento si no existe
if (!localStorage.getItem("turnos")) localStorage.setItem("turnos", JSON.stringify([]));
if (!localStorage.getItem("trabajadores")) localStorage.setItem("trabajadores", JSON.stringify([]));

function cargarTurnos() { 
    return JSON.parse(localStorage.getItem("turnos")) || []; 
}
function guardarTurnos(t) {
    localStorage.setItem("turnos", JSON.stringify(t));
}

function cargarTrabajadores() {
    return JSON.parse(localStorage.getItem("trabajadores")) || [];
}
function guardarTrabajadores(t) {
    localStorage.setItem("trabajadores", JSON.stringify(t));
}

/* ============================
       MINI MODELO ML
============================ */
const training = [
    { text: "como estas", intent: "conv" },
    { text: "que puedes hacer", intent: "conv" },
    { text: "cuentame algo", intent: "conv" },
    { text: "hola", intent: "conv" },
    { text: "que tal", intent: "conv" }
];

function classify(text) {
    text = text.toLowerCase();
    let score = 0;

    training.forEach(t => {
        t.text.split(" ").forEach(w => {
            if (text.includes(w)) score++;
        });
    });

    return score >= 2 ? "conv" : "none";
}

/* ============================
       MOTOR DE REGLAS
============================ */
function procesarReglas(msg) {
    msg = msg.toLowerCase();
    let turnos = cargarTurnos();
    let trabajadores = cargarTrabajadores();

    // Agregar persona
    if (msg.includes("agrega a")) {
        let nombre = msg.replace("agrega a", "").trim();
        if (!nombre) return "No entendí el nombre 😅";

        trabajadores.push(nombre);
        guardarTrabajadores(trabajadores);

        return `¡Perfecto! Añadí a ${nombre} 😊`;
    }

    // Poner turno
    if (msg.includes("ponme turno el")) {
        let dia = msg.replace("ponme turno el", "").trim();
        if (!dia) return "Dime un día válido 😄";

        turnos.push({ persona: "usuario", dia });
        guardarTurnos(turnos);

        return `Listo, te puse turno el ${dia} 😉`;
    }

    // Quitar turno
    if (msg.includes("quita el turno de")) {
        let nombre = msg.replace("quita el turno de", "").trim();
        turnos = turnos.filter(t => t.persona !== nombre);
        guardarTurnos(turnos);
        return `Quité los turnos de ${nombre} 😊`;
    }

    // Mostrar turnos
    if (msg.includes("muestrame los turnos")) {
        if (turnos.length === 0) return "Todavía no hay turnos registrados 😅";
        return "Turnos actuales:\n" + turnos.map(t => `${t.persona} → ${t.dia}`).join("\n");
    }

    // Quién trabaja hoy
    if (msg.includes("hoy quien trabaja") || msg.includes("hoy quién trabaja")) {
        let hoy = turnos.filter(t => t.dia === "hoy");
        if (hoy.length === 0) return "Nadie tiene turno hoy 😴";
        return "Hoy trabajan:\n" + hoy.map(t => t.persona).join("\n");
    }

    return null; // nada coincide → ML decide
}

/* ============================
      RESPUESTAS IA AMIGABLE
============================ */
function respuestaConversacional() {
    const r = [
        "¡Aquí estoy! ¿Qué necesitas? 😄",
        "Soy tu IA amiga, lista para ayudarte 💙",
        "Puedes pedirme turnos o simplemente hablar conmigo 😊",
        "¡Me alegra hablar contigo! 💛"
    ];
    return r[Math.floor(Math.random() * r.length)];
}

/* ============================
       MOTOR PRINCIPAL
============================ */
function send() {
    const input = document.getElementById("userInput");
    const msg = input.value.trim().toLowerCase();

    if (!msg) return;

    let resp = procesarReglas(msg);

    if (!resp) {
        let tipo = classify(msg);
        resp = tipo === "conv"
            ? respuestaConversacional()
            : "No entendí muy bien 😅 pero sigo aprendiendo.";
    }

    document.getElementById("response").innerText = resp;
    input.value = "";
}

/* ============================
    Hacer Enter = enviar
============================ */
document.getElementById("userInput").addEventListener("keydown", e => {
    if (e.key === "Enter") send();
});
