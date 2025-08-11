// Canvas setup
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Animation state
let animationId;
let isPaused = false;

// Ball class
class Ball {
    constructor(x, y, radius, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.dx = (Math.random() - 0.5) * 8; // Random horizontal velocity
        this.dy = (Math.random() - 0.5) * 8; // Random vertical velocity
        this.gravity = 0.2;
        this.friction = 0.99;
        this.bounce = 0.8;
    }

    update() {
        // Apply gravity
        this.dy += this.gravity;
        
        // Apply friction
        this.dx *= this.friction;
        this.dy *= this.friction;
        
        // Update position
        this.x += this.dx;
        this.y += this.dy;
        
        // Bounce off walls with better boundary handling
        if (this.x - this.radius <= 0) {
            this.dx = -this.dx * this.bounce;
            this.x = this.radius;
        } else if (this.x + this.radius >= canvas.width) {
            this.dx = -this.dx * this.bounce;
            this.x = canvas.width - this.radius;
        }
        
        if (this.y + this.radius >= canvas.height) {
            this.dy = -this.dy * this.bounce;
            this.y = canvas.height - this.radius;
        }
        
        // Bounce off ceiling
        if (this.y - this.radius <= 0) {
            this.dy = -this.dy * this.bounce;
            this.y = this.radius;
        }
        
        // Add some randomness to prevent balls from getting stuck
        if (Math.abs(this.dx) < 0.1 && Math.abs(this.dy) < 0.1) {
            this.dx = (Math.random() - 0.5) * 2;
            this.dy = (Math.random() - 0.5) * 2;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        // Add a subtle glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Add a highlight
        ctx.beginPath();
        ctx.arc(this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fill();
    }
}

// Create balls with specified colors
const balls = [
    new Ball(100, 100, 25, '#ff0000'),    // Red
    new Ball(200, 150, 30, '#0000ff'),    // Blue
    new Ball(300, 200, 28, '#ff8c00'),    // Orange
    new Ball(400, 250, 32, '#00ff00'),    // Green
    new Ball(500, 300, 26, '#ffffff'),    // White
    new Ball(150, 350, 27, '#00ff00'),    // Green ball 2
    new Ball(250, 400, 29, '#00ff00'),    // Green ball 3
    new Ball(350, 450, 31, '#00ff00'),    // Green ball 4
    new Ball(450, 500, 28, '#00ff00')     // Green ball 5
];

// Animation loop
function animate() {
    if (isPaused) return;
    
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw balls
    balls.forEach(ball => {
        ball.update();
        ball.draw();
    });
    
    // Check for ball collisions
    for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
            checkCollision(balls[i], balls[j]);
        }
    }
    
    animationId = requestAnimationFrame(animate);
}

// Ball collision detection and response
function checkCollision(ball1, ball2) {
    const dx = ball2.x - ball1.x;
    const dy = ball2.y - ball1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < ball1.radius + ball2.radius) {
        // Collision detected - separate balls immediately
        const overlap = (ball1.radius + ball2.radius - distance) / 2;
        const angle = Math.atan2(dy, dx);
        
        // Move balls apart to prevent overlap
        ball1.x -= overlap * Math.cos(angle);
        ball1.y -= overlap * Math.sin(angle);
        ball2.x += overlap * Math.cos(angle);
        ball2.y += overlap * Math.sin(angle);
        
        // Calculate collision response with improved physics
        const normalX = dx / distance;
        const normalY = dy / distance;
        
        // Calculate relative velocity
        const relativeVelocityX = ball1.dx - ball2.dx;
        const relativeVelocityY = ball1.dy - ball2.dy;
        
        // Calculate relative velocity along normal
        const speed = relativeVelocityX * normalX + relativeVelocityY * normalY;
        
        // Only bounce if balls are moving toward each other
        if (speed < 0) return;
        
        // Calculate impulse with better restitution
        const restitution = 0.9;
        const impulse = 2 * speed * restitution;
        
        // Apply impulse to change velocities
        ball1.dx -= impulse * normalX;
        ball1.dy -= impulse * normalY;
        ball2.dx += impulse * normalX;
        ball2.dy += impulse * normalY;
        
        // Add some energy loss to prevent infinite bouncing
        ball1.dx *= 0.98;
        ball1.dy *= 0.98;
        ball2.dx *= 0.98;
        ball2.dy *= 0.98;
    }
}

// Control functions
function toggleAnimation() {
    isPaused = !isPaused;
    if (!isPaused) {
        animate();
    }
}

function resetAnimation() {
    // Stop current animation
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Reset ball positions and velocities
    balls.forEach((ball, index) => {
        if (index < 5) {
            // Original 5 balls
            ball.x = 100 + index * 100;
            ball.y = 100 + index * 50;
        } else {
            // Additional green balls
            ball.x = 150 + (index - 5) * 100;
            ball.y = 350 + (index - 5) * 50;
        }
        ball.dx = (Math.random() - 0.5) * 8;
        ball.dy = (Math.random() - 0.5) * 8;
    });
    
    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Resume animation
    isPaused = false;
    animate();
}

// Start animation when page loads
window.addEventListener('load', () => {
    animate();
});

// Add keyboard controls
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        toggleAnimation();
    } else if (e.code === 'KeyR') {
        resetAnimation();
    }
}); 