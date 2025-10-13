const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- Configuración ---
const NUM_OBJECTS = 20;
let objects = [];
let score = 0;

// --- Clase de objeto (ya no círculo, será un polígono/estrella aleatoria) ---
class FallingObject {
  constructor(x, y, size, color, speed) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
    this.speed = speed;
    this.shapeType = Math.random() < 0.5 ? "triangle" : "square"; // tipo aleatorio
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.fillStyle = this.color;

    if (this.shapeType === "triangle") {
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - this.size, this.y + this.size * 1.5);
      ctx.lineTo(this.x + this.size, this.y + this.size * 1.5);
      ctx.closePath();
    } else if (this.shapeType === "square") {
      ctx.rect(this.x - this.size / 1.2, this.y - this.size / 1.2, this.size * 1.5, this.size * 1.5);
    }

    ctx.fill();
  }

  update() {
    this.y += this.speed;

    // Si llega al fondo, reiniciarlo arriba
    if (this.y - this.size > canvas.height) {
      this.reset();
    }

    this.draw(ctx);
  }

  reset() {
    this.y = -this.size;
    this.x = Math.random() * canvas.width;
    this.speed = Math.random() * 3 + 2;
    this.color = getRandomColor();
  }

  isClicked(mouseX, mouseY) {
    // Detección simple de clic (bounding box)
    return (
      mouseX > this.x - this.size &&
      mouseX < this.x + this.size &&
      mouseY > this.y - this.size &&
      mouseY < this.y + this.size
    );
  }
}

// --- Generar color aleatorio ---
function getRandomColor() {
  const hue = Math.floor(Math.random() * 360);
  return `hsl(${hue}, 80%, 60%)`;
}

// --- Generar objetos ---
function generateObjects(n) {
  objects = [];
  for (let i = 0; i < n; i++) {
    const size = Math.random() * 20 + 20;
    const x = Math.random() * canvas.width;
    const y = Math.random() * -canvas.height; // salen desde arriba
    const color = getRandomColor();
    const speed = Math.random() * 3 + 2;
    objects.push(new FallingObject(x, y, size, color, speed));
  }
}

// --- Dibujo y animación ---
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  objects.forEach(obj => obj.update());
  requestAnimationFrame(animate);
}

// --- Detección de clic ---
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  for (let i = 0; i < objects.length; i++) {
    if (objects[i].isClicked(mouseX, mouseY)) {
      objects.splice(i, 1); // eliminar
      score++;
      document.getElementById("score").textContent = score;

      // crear nuevo objeto para mantener constante la cantidad
      const size = Math.random() * 20 + 20;
      const x = Math.random() * canvas.width;
      const y = Math.random() * -canvas.height;
      const color = getRandomColor();
      const speed = Math.random() * 3 + 2;
      objects.push(new FallingObject(x, y, size, color, speed));

      break;
    }
  }
});

// --- Inicializar ---
generateObjects(NUM_OBJECTS);
animate();

// Redimensionar dinámicamente
window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  generateObjects(NUM_OBJECTS);
});
