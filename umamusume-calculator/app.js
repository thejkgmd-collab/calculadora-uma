let baseDatosUmas = [];
let baseDatosCartas = [];

// Guarda las cartas elegidas en los 6 slots
let mazoSeleccionado = ["", "", "", "", "", ""];
let umaSeleccionadaId = "";

const metasPorRango = {
  "A": { speed: 800, stamina: 600, power: 700, guts: 400, wiz: 450 },
  "S": { speed: 1050, stamina: 800, power: 900, guts: 500, wiz: 600 },
  "UG": { speed: 1200, stamina: 950, power: 1100, guts: 600, wiz: 800 }
};

window.onload = async function() {
  try {
    const resUmas = await fetch('./data/umas.json');
    baseDatosUmas = await resUmas.json();

    const resCartas = await fetch('./data/cartas.json');
    baseDatosCartas = await resCartas.json();

    crearBuscadoresCartas();

  } catch (error) {
    console.error("Error al cargar la base de datos:", error);
  }
};

// --- LÓGICA BUSCADOR DE UMA MUSUME ---
function filtrarUmas() {
  const input = document.getElementById("umaInput");
  const list = document.getElementById("umaList");
  const filtro = input.value.toLowerCase();
  
  list.innerHTML = "";
  if (!filtro) {
    list.style.display = "none";
    umaSeleccionadaId = "";
    return;
  }

  const filtradas = baseDatosUmas.filter(u => u.nombre.toLowerCase().includes(filtro));

  if (filtradas.length === 0) {
    list.style.display = "none";
    return;
  }

  filtradas.forEach(uma => {
    const item = document.createElement("div");
    item.className = "autocomplete-item";
    item.textContent = `${uma.nombre} (${uma.distancia_favorita || 'Medium'})`;
    item.onclick = () => {
      input.value = uma.nombre;
      umaSeleccionadaId = uma.id;
      list.style.display = "none";
    };
    list.appendChild(item);
  });

  list.style.display = "block";
}

// --- LÓGICA BUSCADORES DE CARTAS (6 SLOTS) ---
function crearBuscadoresCartas() {
  const container = document.getElementById("cartasContainer");
  if (!container) return;
  container.innerHTML = "";

  for (let i = 0; i < 6; i++) {
    const slotDiv = document.createElement("div");
    slotDiv.style.position = "relative";

    slotDiv.innerHTML = `
      <input type="text" id="cartaInput_${i}" 
             placeholder="Slot ${i + 1} ${i === 5 ? '(Friend/Prestada)' : ''}: Busca una carta..." 
             autocomplete="off" 
             oninput="filtrarCartas(${i})" 
             onfocus="filtrarCartas(${i})">
      <div id="cartaList_${i}" class="autocomplete-list"></div>
    `;

    container.appendChild(slotDiv);
  }
}

function filtrarCartas(slotIndex) {
  const input = document.getElementById(`cartaInput_${slotIndex}`);
  const list = document.getElementById(`cartaList_${slotIndex}`);
  const filtro = input.value.toLowerCase();

  list.innerHTML = "";

  const filtradas = baseDatosCartas.filter(c => 
    c.nombre.toLowerCase().includes(filtro) || c.tipo.toLowerCase().includes(filtro)
  );

  filtradas.forEach(carta => {
    const yaElegidaEnOtroSlot = mazoSeleccionado.includes(carta.id) && mazoSeleccionado[slotIndex] !== carta.id;
    
    const item = document.createElement("div");
    item.className = `autocomplete-item ${yaElegidaEnOtroSlot ? 'disabled' : ''}`;
    
    if (yaElegidaEnOtroSlot) {
      item.textContent = `[${carta.tipo}] ${carta.nombre} (${carta.rarezca}) - (Ya en el mazo)`;
    } else {
      item.textContent = `[${carta.tipo}] ${carta.nombre} (${carta.rarezca})`;
      item.onclick = () => {
        input.value = `[${carta.tipo}] ${carta.nombre} (${carta.rarezca})`;
        mazoSeleccionado[slotIndex] = carta.id;
        list.style.display = "none";
      };
    }

    list.appendChild(item);
  });

  list.style.display = "block";
}

// Ocultar listas al hacer clic fuera
document.addEventListener("click", function (e) {
  if (!e.target.closest(".form-group")) {
    document.querySelectorAll(".autocomplete-list").forEach(el => el.style.display = "none");
  }
});

// --- GENERAR GUÍA Y OBJETIVO ---
function calcularGuia() {
  const rango = document.getElementById("rankSelect").value;
  const divResultado = document.getElementById("resultado");

  if (!umaSeleccionadaId || !rango) {
    alert("Por favor, busca y selecciona una Uma Musume y elige un Rango.");
    return;
  }

  const umaInfo = baseDatosUmas.find(u => u.id === umaSeleccionadaId);
  const stats = metasPorRango[rango];

  const cartasElegidasInfo = mazoSeleccionado
    .filter(id => id !== "")
    .map(id => {
      const c = baseDatosCartas.find(carta => carta.id === id);
      return c ? `${c.nombre} (${c.tipo})` : null;
    })
    .filter(c => c !== null);

  divResultado.style.display = "block";
  divResultado.innerHTML = `
    <h3>Guía para ${umaInfo.nombre} - Rango ${rango}</h3>
    <p><strong>Estrategia recomendada:</strong> ${umaInfo.estrategia}</p>

    <h4>Stats Objetivos:</h4>
    <ul>
      <li><strong>Speed:</strong> ${stats.speed}</li>
      <li><strong>Stamina:</strong> ${stats.stamina}</li>
      <li><strong>Power:</strong> ${stats.power}</li>
      <li><strong>Guts:</strong> ${stats.guts}</li>
      <li><strong>Wisdom:</strong> ${stats.wiz}</li>
    </ul>

    <hr style="border: 0; border-top: 1px solid #ccc; margin: 15px 0;">

    <h4>Mazo de Soporte (${cartasElegidasInfo.length}/6):</h4>
    ${cartasElegidasInfo.length > 0 
      ? `<ul>${cartasElegidasInfo.map(nombre => `<li>${nombre}</li>`).join('')}</ul>` 
      : `<p style="color: #e67e22;">⚠️ No has seleccionado cartas en tu mazo.</p>`
    }
  `;
}