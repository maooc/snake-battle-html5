class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.gridSize = 16;
        
        this.player = null;
        this.bots = [];
        this.foodManager = null;
        
        this.keys = {};
        this.running = false;
        this.frameCount = 0;
        
        this.setupControls();
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (this.keys[e.key]) return;
            this.keys[e.key] = true;
            
            switch(e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    this.player.setDirection(0, -1);
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    this.player.setDirection(0, 1);
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    this.player.setDirection(-1, 0);
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    this.player.setDirection(1, 0);
                    break;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }

    start() {
        this.player = new Snake(400, 300, '#4CAF50');
        
        this.bots = [];
        const botColors = ['#e91e63', '#9c27b0', '#3f51b5', '#00bcd4', '#ff9800'];
        const botPositions = [
            { x: 100, y: 100 },
            { x: 700, y: 100 },
            { x: 100, y: 500 },
            { x: 700, y: 500 },
            { x: 400, y: 100 }
        ];
        
        for (let i = 0; i < 3; i++) {
            const bot = new BotSnake(botPositions[i].x, botPositions[i].y, botColors[i]);
            bot.direction = { x: Math.random() > 0.5 ? 1 : -1, y: 0 };
            this.bots.push(bot);
        }
        
        this.foodManager = new FoodManager();
        this.foodManager.init(this.width, this.height, this.gridSize, this.getAllSnakes());
        
        this.running = true;
        this.frameCount = 0;
        
        document.getElementById('startScreen').classList.add('hidden');
        document.getElementById('gameOverScreen').classList.add('hidden');
        
        this.gameLoop();
    }

    restart() {
        this.start();
    }

    update() {
        if (!this.running) return;
        
        this.frameCount++;
        
        if (this.frameCount % 8 === 0) {
            const head = this.player.update(this.width, this.height, this.gridSize);
            
            if (this.player.checkSelfCollision()) {
                this.gameOver();
                return;
            }
            
            for (const bot of this.bots) {
                if (bot.checkCollisionWith(this.player)) {
                    this.gameOver();
                    return;
                }
            }
            
            this.foodManager.checkCollision(this.player);
        }
        
        for (const bot of this.bots) {
            if (bot.alive && this.frameCount % 8 === 0) {
                bot.update(this.width, this.height, this.gridSize, this.player, this.foodManager.getFoods());
                
                if (bot.checkCollisionWith(this.player)) {
                    this.gameOver();
                    return;
                }
                
                for (const otherBot of this.bots) {
                    if (otherBot !== bot && otherBot.alive) {
                        if (bot.checkCollisionWith(otherBot)) {
                            bot.die();
                        }
                    }
                }
                
                if (bot.alive && this.frameCount % 8 === 0) {
                    this.foodManager.checkBotCollision(bot);
                }
            }
        }
        
        if (this.foodManager.getFoods().length < this.foodManager.maxFoods) {
            if (Math.random() < 0.05) {
                this.foodManager.spawnFood(this.width, this.height, this.gridSize, this.getAllSnakes());
            }
        }
        
        this.foodManager.update();
        this.updateUI();
    }

    draw() {
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.drawGrid();
        
        this.foodManager.draw(this.ctx);
        
        for (const bot of this.bots) {
            bot.draw(this.ctx);
        }
        
        if (this.player) {
            this.player.draw(this.ctx);
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x < this.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y < this.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }

    updateUI() {
        if (this.player) {
            document.getElementById('score').textContent = this.player.getScore();
            document.getElementById('length').textContent = this.player.getLength();
        }
    }

    getAllSnakes() {
        const snakes = [];
        if (this.player) {
            snakes.push(this.player);
        }
        for (const bot of this.bots) {
            if (bot.alive) {
                snakes.push(bot);
            }
        }
        return snakes;
    }

    gameOver() {
        this.running = false;
        
        const finalScore = this.player ? this.player.getScore() : 0;
        document.getElementById('finalScore').textContent = finalScore;
        
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }

    gameLoop() {
        if (!this.running) return;
        
        this.update();
        this.draw();
        
        requestAnimationFrame(() => this.gameLoop());
    }
}

const game = new Game();