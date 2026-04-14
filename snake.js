class Snake {
    constructor(x, y, color) {
        this.segments = [{ x, y }];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.color = color;
        this.speed = 8;
        this.growing = false;
        this.score = 0;
    }

    setDirection(dx, dy) {
        if (this.direction.x === -dx && this.direction.y === -dy) {
            return;
        }
        this.nextDirection = { x: dx, y: dy };
    }

    update(width, height, gridSize) {
        this.direction = { ...this.nextDirection };
        
        const head = { ...this.segments[0] };
        head.x += this.direction.x * gridSize;
        head.y += this.direction.y * gridSize;
        
        if (head.x >= width) head.x = 0;
        if (head.x < 0) head.x = width - gridSize;
        if (head.y >= height) head.y = 0;
        if (head.y < 0) head.y = height - gridSize;
        
        // 检查新头部位置是否会与自己的身体碰撞（排除尾部，因为尾部会移动）
        const willGrow = this.growing;
        const tailIndex = this.segments.length - 1;
        for (let i = 0; i < this.segments.length; i++) {
            // 如果蛇没有增长，跳过尾部检查（因为尾部会移走）
            if (!willGrow && i === tailIndex) continue;
            if (head.x === this.segments[i].x && head.y === this.segments[i].y) {
                return { x: head.x, y: head.y, collision: true };
            }
        }
        
        this.segments.unshift(head);
        
        if (!this.growing) {
            this.segments.pop();
        } else {
            this.growing = false;
        }
        
        return head;
    }

    checkSelfCollision() {
        const head = this.segments[0];
        for (let i = 1; i < this.segments.length; i++) {
            if (head.x === this.segments[i].x && head.y === this.segments[i].y) {
                return true;
            }
        }
        return false;
    }

    checkCollisionAtPosition(x, y) {
        for (let i = 0; i < this.segments.length; i++) {
            if (x === this.segments[i].x && y === this.segments[i].y) {
                return true;
            }
        }
        return false;
    }

    checkCollisionWith(otherSnake) {
        const head = this.segments[0];
        
        for (const segment of otherSnake.segments) {
            if (head.x === segment.x && head.y === segment.y) {
                return true;
            }
        }
        
        return false;
    }

    grow(amount) {
        this.growing = true;
        this.score += amount * 10;
        
        for (let i = 0; i < amount - 1; i++) {
            const tail = this.segments[this.segments.length - 1];
            this.segments.push({ ...tail });
        }
    }

    draw(ctx) {
        for (let i = 0; i < this.segments.length; i++) {
            const segment = this.segments[i];
            
            if (i === 0) {
                ctx.fillStyle = this.color;
            } else {
                const brightness = Math.max(0.3, 1 - i / this.segments.length * 0.5);
                ctx.fillStyle = this.adjustBrightness(this.color, brightness);
            }
            
            ctx.beginPath();
            ctx.roundRect(segment.x + 2, segment.y + 2, 14, 14, 3);
            ctx.fill();
            
            if (i === 0) {
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(segment.x + 7, segment.y + 7, 2, 0, Math.PI * 2);
                ctx.arc(segment.x + 12, segment.y + 7, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    adjustBrightness(hex, factor) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        
        const newR = Math.min(255, Math.floor(r * factor));
        const newG = Math.min(255, Math.floor(g * factor));
        const newB = Math.min(255, Math.floor(b * factor));
        
        return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
    }

    getHead() {
        return this.segments[0];
    }

    getLength() {
        return this.segments.length;
    }

    getScore() {
        return this.score;
    }

    reset(x, y) {
        this.segments = [{ x, y }];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.growing = false;
        this.score = 0;
    }
}

class BotSnake {
    constructor(x, y, color) {
        this.segments = [{ x, y }];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.color = color;
        this.growing = false;
        this.score = 0;
        this.alive = true;
        this.targetFood = null;
    }

    update(width, height, gridSize, playerSnake, foodList) {
        if (!this.alive) return;

        this.updateDirection(playerSnake, foodList);
        
        this.direction = { ...this.nextDirection };
        
        const head = { ...this.segments[0] };
        head.x += this.direction.x * gridSize;
        head.y += this.direction.y * gridSize;
        
        if (head.x >= width) head.x = 0;
        if (head.x < 0) head.x = width - gridSize;
        if (head.y >= height) head.y = 0;
        if (head.y < 0) head.y = height - gridSize;
        
        this.segments.unshift(head);
        
        if (!this.growing) {
            this.segments.pop();
        } else {
            this.growing = false;
        }
    }

    updateDirection(playerSnake, foodList) {
        const head = this.segments[0];
        
        let nearestFood = null;
        let nearestDist = Infinity;
        
        for (const food of foodList) {
            const dist = Math.abs(food.x - head.x) + Math.abs(food.y - head.y);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearestFood = food;
            }
        }
        
        if (nearestFood) {
            let dx = 0, dy = 0;
            
            if (nearestFood.x > head.x) dx = 1;
            else if (nearestFood.x < head.x) dx = -1;
            
            if (nearestFood.y > head.y) dy = 1;
            else if (nearestFood.y < head.y) dy = -1;
            
            if (Math.random() < 0.3) {
                if (dx !== 0 && this.direction.x !== -dx) {
                    this.nextDirection = { x: dx, y: 0 };
                } else if (dy !== 0 && this.direction.y !== -dy) {
                    this.nextDirection = { x: 0, y: dy };
                }
            }
        }
        
        const directions = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 }
        ];
        
        let validDirs = directions.filter(d => 
            d.x !== -this.direction.x || d.y !== -this.direction.y
        );
        
        if (Math.random() < 0.1) {
            const randDir = validDirs[Math.floor(Math.random() * validDirs.length)];
            this.nextDirection = randDir;
        }
    }

    grow(amount) {
        this.growing = true;
        this.score += amount * 10;
        
        for (let i = 0; i < amount - 1; i++) {
            const tail = this.segments[this.segments.length - 1];
            this.segments.push({ ...tail });
        }
    }

    die() {
        this.alive = false;
    }

    draw(ctx) {
        if (!this.alive) return;
        
        for (let i = 0; i < this.segments.length; i++) {
            const segment = this.segments[i];
            
            if (i === 0) {
                ctx.fillStyle = this.color;
            } else {
                const brightness = Math.max(0.3, 1 - i / this.segments.length * 0.5);
                ctx.fillStyle = this.adjustBrightness(this.color, brightness);
            }
            
            ctx.beginPath();
            ctx.roundRect(segment.x + 2, segment.y + 2, 14, 14, 3);
            ctx.fill();
        }
    }

    adjustBrightness(hex, factor) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        
        const newR = Math.min(255, Math.floor(r * factor));
        const newG = Math.min(255, Math.floor(g * factor));
        const newB = Math.min(255, Math.floor(b * factor));
        
        return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
    }

    getHead() {
        return this.segments[0];
    }

    getScore() {
        return this.score;
    }
}