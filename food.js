class Food {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type || 'normal';
        this.size = 15;
        this.pulsePhase = Math.random() * Math.PI * 2;
        
        if (this.type === 'speed') {
            this.color = '#ffeb3b';
            this.value = 1;
        } else if (this.type === 'growth') {
            this.color = '#e91e63';
            this.value = 3;
        } else {
            this.color = '#4CAF50';
            this.value = 1;
        }
    }

    update() {
        this.pulsePhase += 0.1;
    }

    draw(ctx) {
        const pulse = Math.sin(this.pulsePhase) * 0.2 + 1;
        const size = this.size * pulse;
        
        ctx.save();
        
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        
        if (this.type === 'speed') {
            ctx.moveTo(this.x + size, this.y);
            for (let i = 1; i < 5; i++) {
                const angle = (i * 2 * Math.PI) / 5;
                ctx.lineTo(
                    this.x + Math.cos(angle) * size,
                    this.y + Math.sin(angle) * size
                );
            }
            ctx.closePath();
        } else if (this.type === 'growth') {
            ctx.moveTo(this.x, this.y - size);
            ctx.quadraticCurveTo(this.x + size, this.y - size, this.x + size, this.y);
            ctx.quadraticCurveTo(this.x + size, this.y + size, this.x, this.y + size);
            ctx.quadraticCurveTo(this.x - size, this.y + size, this.x - size, this.y);
            ctx.quadraticCurveTo(this.x - size, this.y - size, this.x, this.y - size);
        } else {
            ctx.arc(this.x + 7, this.y + 7, size, 0, Math.PI * 2);
        }
        
        ctx.fill();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y + 5, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

class FoodManager {
    constructor() {
        this.foods = [];
        this.maxFoods = 20;
    }

    init(width, height, gridSize, playerSnake, bots) {
        this.foods = [];
        for (let i = 0; i < this.maxFoods; i++) {
            this.spawnFood(width, height, gridSize, playerSnake, bots);
        }
    }

    isValidPosition(x, y, playerSnake, bots) {
        if (playerSnake) {
            for (const segment of playerSnake.segments) {
                if (segment.x === x && segment.y === y) {
                    return false;
                }
            }
        }
        
        if (bots) {
            for (const bot of bots) {
                if (bot.alive) {
                    for (const segment of bot.segments) {
                        if (segment.x === x && segment.y === y) {
                            return false;
                        }
                    }
                }
            }
        }
        
        return true;
    }

    spawnFood(width, height, gridSize, playerSnake, bots) {
        let x, y;
        let attempts = 0;
        const maxAttempts = 100;
        
        do {
            x = Math.floor(Math.random() * (width / gridSize)) * gridSize;
            y = Math.floor(Math.random() * (height / gridSize)) * gridSize;
            attempts++;
        } while (!this.isValidPosition(x, y, playerSnake, bots) && attempts < maxAttempts);
        
        let type = 'normal';
        const rand = Math.random();
        if (rand < 0.1) type = 'speed';
        else if (rand < 0.2) type = 'growth';
        
        this.foods.push(new Food(x + 7, y + 7, type));
    }

    update() {
        for (const food of this.foods) {
            food.update();
        }
    }

    draw(ctx) {
        for (const food of this.foods) {
            food.draw(ctx);
        }
    }

    checkCollision(snake) {
        const head = snake.getHead();
        
        for (let i = this.foods.length - 1; i >= 0; i--) {
            const food = this.foods[i];
            
            if (Math.abs(head.x - food.x) < 15 && Math.abs(head.y - food.y) < 15) {
                snake.grow(food.value);
                this.foods.splice(i, 1);
                return true;
            }
        }
        
        return false;
    }

    checkBotCollision(bot) {
        const head = bot.getHead();
        
        for (let i = this.foods.length - 1; i >= 0; i--) {
            const food = this.foods[i];
            
            if (Math.abs(head.x - food.x) < 15 && Math.abs(head.y - food.y) < 15) {
                bot.grow(food.value);
                this.foods.splice(i, 1);
                return true;
            }
        }
        
        return false;
    }

    getFoods() {
        return this.foods;
    }
}