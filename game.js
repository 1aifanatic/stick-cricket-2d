// Game variables
let batsman;
let ball;
let bowler;
let score = 0;
let gameState = 'waiting'; // waiting, bowling, hit, out
let balls = 0;
let wickets = 0;
const maxBalls = 30;
const maxWickets = 3;

function setup() {
    createCanvas(800, 600);
    batsman = new Batsman();
    ball = new Ball();
    bowler = new Bowler();
}

function draw() {
    // Sky and ground
    background(135, 206, 235);
    fill(34, 139, 34);
    rect(0, 400, width, 200);

    // Cricket pitch
    fill(210, 180, 140);
    rect(250, 300, 300, 200);

    // Stumps (wickets)
    drawStumps(320, 450);

    // Display score and info
    displayInfo();

    // Game objects
    bowler.display();
    batsman.display();
    ball.update();
    ball.display();

    // Game state handling
    if (gameState === 'bowling') {
        ball.move();
        if (ball.reachedBatsman()) {
            if (!batsman.isSwinging) {
                gameState = 'out';
                wickets++;
                setTimeout(() => resetBall(), 1500);
            }
        }
    } else if (gameState === 'hit') {
        if (ball.isOffScreen()) {
            resetBall();
        }
    }

    // Game over
    if (balls >= maxBalls || wickets >= maxWickets) {
        gameState = 'gameOver';
        displayGameOver();
    }
}

function mousePressed() {
    if (gameState === 'waiting' && mouseY > 200) {
        batsman.swing();

        if (ball.isInHitZone()) {
            // Hit the ball
            let hitPower = random(50, 150);
            let hitAngle = random(-60, -30);
            ball.hit(hitAngle, hitPower);

            // Calculate runs based on distance
            let runs = floor(hitPower / 30);
            score += runs;
            gameState = 'hit';
        }
    } else if (gameState === 'gameOver') {
        // Restart game
        score = 0;
        balls = 0;
        wickets = 0;
        gameState = 'waiting';
        resetBall();
    }
}

function keyPressed() {
    if (key === ' ' && gameState === 'waiting') {
        bowlBall();
    }
}

function bowlBall() {
    gameState = 'bowling';
    balls++;
    ball.bowl();
    bowler.animate();
}

function resetBall() {
    ball.reset();
    batsman.reset();
    gameState = 'waiting';
}

function drawStumps(x, y) {
    stroke(139, 69, 19);
    strokeWeight(4);
    line(x, y, x, y - 30);
    line(x + 15, y, x + 15, y - 30);
    line(x + 30, y, x + 30, y - 30);

    // Bails
    line(x - 2, y - 30, x + 17, y - 30);
    line(x + 13, y - 30, x + 32, y - 30);
    strokeWeight(1);
}

function displayInfo() {
    fill(255);
    textSize(24);
    textAlign(LEFT);
    text(`Score: ${score}`, 20, 40);
    text(`Balls: ${balls}/${maxBalls}`, 20, 70);
    text(`Wickets: ${wickets}/${maxWickets}`, 20, 100);

    if (gameState === 'waiting') {
        textAlign(CENTER);
        textSize(16);
        text('Press SPACE to bowl | Click to bat', width / 2, 30);
    } else if (gameState === 'out') {
        textAlign(CENTER);
        textSize(32);
        fill(255, 0, 0);
        text('OUT!', width / 2, height / 2);
    }
}

function displayGameOver() {
    fill(0, 0, 0, 200);
    rect(0, 0, width, height);

    fill(255);
    textAlign(CENTER);
    textSize(48);
    text('Game Over!', width / 2, height / 2 - 50);

    textSize(32);
    text(`Final Score: ${score}`, width / 2, height / 2 + 10);
    text(`Balls: ${balls} | Wickets: ${wickets}`, width / 2, height / 2 + 50);

    textSize(20);
    text('Click to play again', width / 2, height / 2 + 100);
}

// Batsman class
class Batsman {
    constructor() {
        this.x = 350;
        this.y = 400;
        this.isSwinging = false;
        this.swingAngle = 0;
    }

    display() {
        push();
        translate(this.x, this.y);

        // Stick figure body
        stroke(0);
        strokeWeight(3);

        // Head
        fill(255, 220, 177);
        circle(0, -60, 20);

        // Body
        line(0, -50, 0, -20);

        // Legs
        line(0, -20, -10, 0);
        line(0, -20, 10, 0);

        // Arms and bat
        if (this.isSwinging) {
            this.swingAngle += 15;
            if (this.swingAngle > 90) {
                this.isSwinging = false;
                this.swingAngle = 0;
            }
        }

        push();
        rotate(radians(-45 + this.swingAngle));
        line(0, -45, 25, -45);

        // Bat
        strokeWeight(6);
        stroke(139, 69, 19);
        line(25, -45, 40, -45);
        pop();

        pop();
    }

    swing() {
        this.isSwinging = true;
        this.swingAngle = 0;
    }

    reset() {
        this.isSwinging = false;
        this.swingAngle = 0;
    }
}

// Ball class
class Ball {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 650;
        this.y = 350;
        this.vx = 0;
        this.vy = 0;
        this.active = false;
        this.hit = false;
    }

    bowl() {
        this.active = true;
        this.vx = -8;
        this.vy = 2;
    }

    move() {
        if (this.active) {
            this.x += this.vx;
            this.y += this.vy;
        }
    }

    hit(angle, power) {
        this.vx = cos(radians(angle)) * power / 10;
        this.vy = sin(radians(angle)) * power / 10;
        this.hit = true;
    }

    update() {
        if (this.hit) {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += 0.5; // Gravity
        }
    }

    display() {
        if (this.active || this.hit) {
            fill(255, 0, 0);
            noStroke();
            circle(this.x, this.y, 12);
        }
    }

    reachedBatsman() {
        return this.x <= 360 && !this.hit;
    }

    isInHitZone() {
        return this.x > 330 && this.x < 380 && this.y > 340 && this.y < 400;
    }

    isOffScreen() {
        return this.x < -50 || this.x > width + 50 || this.y > height + 50;
    }
}

// Bowler class
class Bowler {
    constructor() {
        this.x = 650;
        this.y = 400;
        this.armAngle = 0;
    }

    display() {
        push();
        translate(this.x, this.y);

        // Stick figure body
        stroke(0);
        strokeWeight(3);

        // Head
        fill(255, 220, 177);
        circle(0, -60, 20);

        // Body
        line(0, -50, 0, -20);

        // Legs
        line(0, -20, -10, 0);
        line(0, -20, 10, 0);

        // Bowling arm
        push();
        rotate(radians(this.armAngle));
        line(0, -45, -25, -45);
        pop();

        pop();
    }

    animate() {
        this.armAngle = -90;
        setTimeout(() => {
            this.armAngle = 0;
        }, 200);
    }
}
