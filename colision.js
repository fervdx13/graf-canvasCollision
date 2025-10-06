const canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

// Ajustar el tamaño del canvas a la ventana
const window_height = window.innerHeight;
const window_width = window.innerWidth;
canvas.height = window_height;
canvas.width = window_width;
canvas.style.background = "#ff8";

class Circle {
  constructor(x, y, radius, color, text, speed) {
    this.posX = x;
    this.posY = y;
    this.radius = radius;
    this.color = color;
    this.originalColor = color; // Guardamos el color original
    this.text = text;
    this.speed = speed;
    this.dx = 1 * this.speed;
    this.dy = 1 * this.speed;
    this.isColliding = false; // Nuevo: Para el control de flash
  }

  draw(context) {
    context.beginPath();
    // Usa el color actual (puede ser original o azul)
    context.strokeStyle = this.color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "16px Arial";
    context.fillText(this.text, this.posX, this.posY);
    context.lineWidth = 2;
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
    context.stroke();
    context.closePath();
  }

  update(context) {
    this.draw(context);
    this.posX += this.dx;
    this.posY += this.dy;

    // Lógica para que el color vuelva al original después de 1 frame de colisión
    // Esto crea el efecto de "flash"
    if (this.color === "#0000FF" && !this.isColliding) {
      this.color = this.originalColor;
    }
    // Restablece el flag de colisión para el siguiente frame
    this.isColliding = false;

    // Rebote en bordes
    if (this.posX + this.radius > window_width || this.posX - this.radius < 0) {
      this.dx = -this.dx;
      // Ajuste para evitar que se pegue al borde
      if (this.posX + this.radius > window_width) {
        this.posX = window_width - this.radius;
      } else if (this.posX - this.radius < 0) {
        this.posX = this.radius;
      }
    }
    if (this.posY + this.radius > window_height || this.posY - this.radius < 0) {
      this.dy = -this.dy;
      // Ajuste para evitar que se pegue al borde
      if (this.posY + this.radius > window_height) {
        this.posY = window_height - this.radius;
      } else if (this.posY - this.radius < 0) {
        this.posY = this.radius;
      }
    }
  }

  // Verifica colisión con otro círculo y devuelve la distancia y el desplazamiento
  checkCollision(other) {
    const dx = this.posX - other.posX;
    const dy = this.posY - other.posY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const overlap = this.radius + other.radius - distance;
    return {
      collided: overlap > 0,
      distance: distance,
      overlap: overlap,
      dx: dx,
      dy: dy,
    };
  }

  // Nuevo: Resuelve la colisión y aplica el rebote (POO)
  resolveCollision(other, collisionInfo) {
    if (!collisionInfo.collided) return;

    // 1. Mover círculos para que ya no se superpongan (evita que se peguen)
    const angle = Math.atan2(collisionInfo.dy, collisionInfo.dx);
    // El desplazamiento de corrección se divide entre los dos círculos
    const moveX = Math.cos(angle) * (collisionInfo.overlap / 2);
    const moveY = Math.sin(angle) * (collisionInfo.overlap / 2);

    this.posX += moveX;
    this.posY += moveY;
    other.posX -= moveX;
    other.posY -= moveY;

    // 2. Intercambio simple de direcciones (rebote)
    // Para un rebote más realista, se usaría la conservación del momento y la energía,
    // pero para un "rebote en dirección contraria a la que colisionaron" simple:
    // Simplemente invertimos ambas velocidades.
    // Otra opción común es invertir la componente de velocidad a lo largo del eje de la colisión.
    // Haremos la inversión simple (funciona bien para el requisito):
    [this.dx, other.dx] = [other.dx, this.dx];
    [this.dy, other.dy] = [other.dy, this.dy];

    // 3. Aplicar "flash" azul y marcar estado de colisión (POO)
    this.flashColor();
    other.flashColor();
  }

  // Nuevo: Método para aplicar el color de colisión temporal (POO)
  flashColor() {
    this.color = "#0000FF"; // Azul
    this.isColliding = true; // Marca que ha colisionado
  }
}

// Crear un array de círculos
let circles = [];

// Generar 20 círculos con velocidades entre 1 y 5
function generateCircles(n) {
  for (let i = 0; i < n; i++) {
    let radius = Math.random() * 30 + 20;
    let x = Math.random() * (window_width - radius * 2) + radius;
    let y = Math.random() * (window_height - radius * 2) + radius;
    let color = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
    let speed = Math.random() * 2 + 1; // 1 a 3 unidades (velocidad reducida para mejor visualización)
    let text = `C${i + 1}`;
    circles.push(new Circle(x, y, radius, color, text, speed));
  }
}

// Detectar y resolver colisiones entre todos los pares de círculos
function detectCollisions() {
  for (let i = 0; i < circles.length; i++) {
    let circleA = circles[i];

    // Recorrer solo los círculos restantes (j = i + 1) para evitar duplicar comprobaciones
    // y para asegurar que la colisión se resuelva solo una vez por par.
    for (let j = i + 1; j < circles.length; j++) {
      let circleB = circles[j];
      const collisionInfo = circleA.checkCollision(circleB);

      if (collisionInfo.collided) {
        // Llama al nuevo método para manejar el rebote y el flash de color.
        circleA.resolveCollision(circleB, collisionInfo);
      }
    }
  }
}

// Animación
function animate() {
  ctx.clearRect(0, 0, window_width, window_height);
  detectCollisions();
  circles.forEach(circle => circle.update(ctx));
  requestAnimationFrame(animate);
}

// Iniciar con 20 círculos
generateCircles(20);
animate();