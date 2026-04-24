window.powerups = {
    CLEAR_SIDE: {
        id: 0,
        name: "扇区清除",
        displayName: "扇区清除!",
        icon: "CLEAR_SIDE",
        color: "#e74c3c",
        description: "清除单侧扇区"
    },
    CLEAR_LOWEST: {
        id: 1,
        name: "危险消除",
        displayName: "危险消除!",
        icon: "CLEAR_LOWEST",
        color: "#f1c40f",
        description: "消除外层危险块"
    },
    SLOW_DOWN: {
        id: 2,
        name: "时间减速",
        displayName: "时间减速!",
        icon: "SLOW_DOWN",
        color: "#3498db",
        description: "短暂减速"
    },
    RANDOM_CLEAR: {
        id: 3,
        name: "随机消除",
        displayName: "随机消除!",
        icon: "RANDOM_CLEAR",
        color: "#2ecc71",
        description: "随机消除方块"
    },
    COLOR_BOMB: {
        id: 4,
        name: "颜色炸弹",
        displayName: "颜色炸弹!",
        icon: "COLOR_BOMB",
        color: "#9b59b6",
        description: "消除同色方块"
    },
    SHIELD: {
        id: 5,
        name: "护盾",
        displayName: "护盾激活!",
        icon: "SHIELD",
        color: "#1abc9c",
        description: "自动消除危险块"
    },
    DOUBLE_SCORE: {
        id: 6,
        name: "双倍得分",
        displayName: "双倍得分!",
        icon: "DOUBLE_SCORE",
        color: "#e67e22",
        description: "得分翻倍"
    }
};

window.maxEnergy = 100;
window.energy = 0;
window.energyRate = 0.3;
window.currentPowerup = null;
window.powerupReady = false;
window.powerupParticles = [];
window.powerupEffects = {
    slowDownActive: false,
    slowDownTimer: 0,
    doubleScoreActive: false,
    doubleScoreTimer: 0,
    shieldActive: false,
    shieldTimer: 0
};
window.powerupAnimations = [];

function getPowerupById(id) {
    for (var key in powerups) {
        if (powerups[key].id === id) {
            return powerups[key];
        }
    }
    return null;
}

function getRandomPowerup() {
    var powerupList = [
        powerups.CLEAR_SIDE,
        powerups.CLEAR_LOWEST,
        powerups.SLOW_DOWN,
        powerups.RANDOM_CLEAR,
        powerups.COLOR_BOMB,
        powerups.SHIELD,
        powerups.DOUBLE_SCORE
    ];
    var index = Math.floor(Math.random() * powerupList.length);
    return powerupList[index];
}

function addEnergy(amount) {
    if (powerupReady) return;
    
    energy += amount;
    if (energy >= maxEnergy) {
        energy = maxEnergy;
        activatePowerup();
    }
}

function activatePowerup() {
    if (powerupReady) return;
    currentPowerup = getRandomPowerup();
    powerupReady = true;
    createPowerupReadyParticles();
}

function usePowerup() {
    if (!powerupReady || !currentPowerup) return false;
    
    createPowerupUseParticles();
    createPowerupTextAnimation(currentPowerup);
    
    switch (currentPowerup.id) {
        case powerups.CLEAR_SIDE.id:
            executeClearSide();
            break;
        case powerups.CLEAR_LOWEST.id:
            executeClearLowest();
            break;
        case powerups.SLOW_DOWN.id:
            executeSlowDown();
            break;
        case powerups.RANDOM_CLEAR.id:
            executeRandomClear();
            break;
        case powerups.COLOR_BOMB.id:
            executeColorBomb();
            break;
        case powerups.SHIELD.id:
            executeShield();
            break;
        case powerups.DOUBLE_SCORE.id:
            executeDoubleScore();
            break;
    }
    
    energy = 0;
    currentPowerup = null;
    powerupReady = false;
    
    return true;
}

function executeClearSide() {
    var sideToClear = randInt(0, 6);
    var blocksToClear = MainHex.blocks[sideToClear];
    
    for (var j = 0; j < blocksToClear.length; j++) {
        blocksToClear[j].deleted = 1;
    }
    
    var angle = 30 + sideToClear * 60;
    createExplosionAtAngle(angle);
}

function executeClearLowest() {
    var blocksCleared = 0;
    for (var i = 0; i < MainHex.blocks.length; i++) {
        var sideBlocks = MainHex.blocks[i];
        if (sideBlocks.length > 0) {
            var lowestBlock = sideBlocks[sideBlocks.length - 1];
            lowestBlock.deleted = 1;
            blocksCleared++;
            var angle = 30 + i * 60;
            createSmallExplosionAtAngle(angle);
        }
    }
    
    if (blocksCleared === 0) {
        executeRandomClear();
    }
}

function executeSlowDown() {
    powerupEffects.slowDownActive = true;
    powerupEffects.slowDownTimer = 300;
    settings.creationSpeedModifier = settings.creationSpeedModifier * 0.5;
    waveone.nextGen = waveone.nextGen * 2;
}

function executeRandomClear() {
    var totalBlocks = 0;
    for (var i = 0; i < MainHex.blocks.length; i++) {
        totalBlocks += MainHex.blocks[i].length;
    }
    
    if (totalBlocks === 0) return;
    
    var blocksToClear = Math.min(3 + randInt(3, 8), totalBlocks);
    var cleared = 0;
    
    while (cleared < blocksToClear) {
        var side = randInt(0, MainHex.blocks.length);
        if (MainHex.blocks[side].length > 0) {
            var idx = randInt(0, MainHex.blocks[side].length);
            MainHex.blocks[side][idx].deleted = 1;
            var angle = 30 + side * 60;
            createSmallExplosionAtAngle(angle);
            cleared++;
        } else {
            break;
        }
    }
}

function executeColorBomb() {
    var randomColor = colors[randInt(0, colors.length)];
    
    for (var i = 0; i < MainHex.blocks.length; i++) {
        for (var j = 0; j < MainHex.blocks[i].length; j++) {
            if (MainHex.blocks[i][j].color === randomColor) {
                MainHex.blocks[i][j].deleted = 1;
                var angle = 30 + i * 60;
                createSmallExplosionAtAngle(angle);
            }
        }
    }
}

function executeShield() {
    powerupEffects.shieldActive = true;
    powerupEffects.shieldTimer = 600;
}

function executeDoubleScore() {
    powerupEffects.doubleScoreActive = true;
    powerupEffects.doubleScoreTimer = 300;
}

function updatePowerupEffects(dt) {
    if (powerupEffects.slowDownActive) {
        powerupEffects.slowDownTimer -= dt;
        if (powerupEffects.slowDownTimer <= 0) {
            powerupEffects.slowDownActive = false;
            settings.creationSpeedModifier = settings.creationSpeedModifier * 2;
            waveone.nextGen = waveone.nextGen * 0.5;
        }
    }
    
    if (powerupEffects.doubleScoreActive) {
        powerupEffects.doubleScoreTimer -= dt;
        if (powerupEffects.doubleScoreTimer <= 0) {
            powerupEffects.doubleScoreActive = false;
        }
    }
    
    if (powerupEffects.shieldActive) {
        powerupEffects.shieldTimer -= dt;
        if (powerupEffects.shieldTimer <= 0) {
            powerupEffects.shieldActive = false;
        }
        
        for (var i = 0; i < MainHex.blocks.length; i++) {
            if (MainHex.blocks[i].length > settings.rows - 2) {
                var block = MainHex.blocks[i][MainHex.blocks[i].length - 1];
                block.deleted = 1;
                var angle = 30 + i * 60;
                createSmallExplosionAtAngle(angle);
            }
        }
    }
}

function createPowerupTextAnimation(powerup) {
    var animation = {
        text: powerup.displayName,
        color: powerup.color,
        x: trueCanvas.width / 2,
        y: trueCanvas.height / 2,
        scale: 0.1,
        targetScale: 1.5,
        life: 120,
        maxLife: 120,
        alpha: 1,
        rotation: 0
    };
    powerupAnimations.push(animation);
}

function updatePowerupAnimations(dt) {
    for (var i = 0; i < powerupAnimations.length; i++) {
        var anim = powerupAnimations[i];
        anim.scale += (anim.targetScale - anim.scale) * 0.15;
        if (anim.life < 40) {
            anim.alpha = anim.life / 40;
        }
        anim.life -= dt;
        anim.rotation += 0.05;
        
        if (anim.life <= 0) {
            powerupAnimations.splice(i, 1);
            i--;
        }
    }
}

function drawPowerupAnimations() {
    for (var i = 0; i < powerupAnimations.length; i++) {
        var anim = powerupAnimations[i];
        ctx.save();
        ctx.globalAlpha = anim.alpha;
        ctx.translate(anim.x + gdx, anim.y + gdy);
        ctx.scale(anim.scale, anim.scale);
        
        ctx.strokeStyle = anim.color;
        ctx.lineWidth = 8 * settings.scale;
        ctx.beginPath();
        for (var j = 0; j < 8; j++) {
            var angle = (Math.PI * 2 * j) / 8 + anim.rotation;
            var radius = 80 + Math.sin(anim.rotation * 2 + j) * 20;
            var x = Math.cos(angle) * radius * settings.scale;
            var y = Math.sin(angle) * radius * settings.scale;
            if (j === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.stroke();
        
        ctx.shadowColor = anim.color;
        ctx.shadowBlur = 30;
        
        renderText(0, -20, 48, anim.color, anim.text, "bold Exo");
        
        ctx.restore();
    }
}

function PowerupParticle(x, y, color, vx, vy, size, life) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.alpha = 1;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.2;
    
    this.update = function(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;
        this.alpha = this.life / this.maxLife;
        this.vy += 0.08 * dt;
        this.vx *= 0.99;
        this.rotation += this.rotationSpeed * dt;
    };
    
    this.draw = function() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x + gdx, this.y + gdy);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        
        ctx.beginPath();
        for (var i = 0; i < 5; i++) {
            var angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            var radius = this.size;
            if (i % 2 === 1) radius *= 0.5;
            var px = Math.cos(angle) * radius;
            var py = Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    };
    
    this.isAlive = function() {
        return this.life > 0;
    };
}

function createPowerupReadyParticles() {
    var centerX = trueCanvas.width / 2;
    var centerY = trueCanvas.height / 2;
    
    for (var i = 0; i < 50; i++) {
        var angle = (Math.PI * 2 * i) / 50;
        var speed = 1 + Math.random() * 3;
        var vx = Math.cos(angle) * speed;
        var vy = Math.sin(angle) * speed;
        var color = currentPowerup ? currentPowerup.color : "#fff";
        powerupParticles.push(new PowerupParticle(centerX, centerY, color, vx, vy, 3 + Math.random() * 4, 80));
    }
}

function createPowerupUseParticles() {
    var centerX = trueCanvas.width / 2;
    var centerY = trueCanvas.height / 2;
    var savedPowerup = currentPowerup;
    
    for (var wave = 0; wave < 3; wave++) {
        (function(waveNum, powerup) {
            setTimeout(function() {
                for (var i = 0; i < 40; i++) {
                    var angle = Math.random() * Math.PI * 2;
                    var speed = 3 + Math.random() * 6;
                    var vx = Math.cos(angle) * speed;
                    var vy = Math.sin(angle) * speed;
                    var color = powerup ? powerup.color : "#fff";
                    powerupParticles.push(new PowerupParticle(centerX, centerY, color, vx, vy, 4 + Math.random() * 6, 100));
                }
            }, waveNum * 50);
        })(wave, savedPowerup);
    }
}

function createExplosionAtAngle(angleDeg) {
    var radius = (settings.rows * settings.blockHeight) * (2 / Math.sqrt(3)) + settings.hexWidth;
    var angleRad = angleDeg * Math.PI / 180;
    var x = trueCanvas.width / 2 + Math.cos(angleRad) * radius * 0.7;
    var y = trueCanvas.height / 2 + Math.sin(angleRad) * radius * 0.7;
    
    for (var i = 0; i < 60; i++) {
        var pAngle = Math.random() * Math.PI * 2;
        var speed = 1.5 + Math.random() * 4;
        var vx = Math.cos(pAngle) * speed;
        var vy = Math.sin(pAngle) * speed;
        powerupParticles.push(new PowerupParticle(x, y, currentPowerup ? currentPowerup.color : "#fff", vx, vy, 3 + Math.random() * 4, 80));
    }
}

function createSmallExplosionAtAngle(angleDeg) {
    var radius = (settings.rows * settings.blockHeight) * (2 / Math.sqrt(3)) + settings.hexWidth;
    var angleRad = angleDeg * Math.PI / 180;
    var x = trueCanvas.width / 2 + Math.cos(angleRad) * radius * 0.6;
    var y = trueCanvas.height / 2 + Math.sin(angleRad) * radius * 0.6;
    
    for (var i = 0; i < 20; i++) {
        var pAngle = Math.random() * Math.PI * 2;
        var speed = 0.8 + Math.random() * 2.5;
        var vx = Math.cos(pAngle) * speed;
        var vy = Math.sin(pAngle) * speed;
        powerupParticles.push(new PowerupParticle(x, y, "#fff", vx, vy, 2 + Math.random() * 3, 50));
    }
}

function updateParticles(dt) {
    for (var i = 0; i < powerupParticles.length; i++) {
        powerupParticles[i].update(dt);
        if (!powerupParticles[i].isAlive()) {
            powerupParticles.splice(i, 1);
            i--;
        }
    }
    updatePowerupAnimations(dt);
}

function drawParticles() {
    for (var i = 0; i < powerupParticles.length; i++) {
        powerupParticles[i].draw();
    }
    drawPowerupAnimations();
}

function drawEnergyBar() {
    var barWidth = 180 * settings.scale;
    var barHeight = 12 * settings.scale;
    var barX = trueCanvas.width / 2 - barWidth / 2;
    var barY = trueCanvas.height / 2 + 140 * settings.scale;
    
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    var energyPercent = energy / maxEnergy;
    var fillWidth = barWidth * energyPercent;
    
    var gradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
    if (powerupReady) {
        gradient.addColorStop(0, currentPowerup.color);
        gradient.addColorStop(1, currentPowerup.color);
    } else {
        gradient.addColorStop(0, "#3498db");
        gradient.addColorStop(0.5, "#9b59b6");
        gradient.addColorStop(1, "#e74c3c");
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(barX, barY, fillWidth, barHeight);
    
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
    
    if (settings.platform != 'mobile') {
        if (powerupReady) {
            renderText(trueCanvas.width / 2 + gdx, barY - 18 * settings.scale, 13, "#fff", "按空格释放", "bold Exo");
        } else {
            var percentText = Math.floor(energy) + "%";
            renderText(trueCanvas.width / 2 + gdx, barY - 16 * settings.scale, 11, "rgba(255,255,255,0.8)", "能量 " + percentText, "Exo");
        }
    }
}

function drawPowerupIcon() {
    if (!powerupReady || !currentPowerup) return;
    
    var iconX = trueCanvas.width - 100 * settings.scale;
    var iconY = trueCanvas.height / 2;
    var iconRadius = 40 * settings.scale;
    
    var pulse = 1 + Math.sin(MainHex.ct * 0.06) * 0.15;
    var radius = iconRadius * pulse;
    
    ctx.globalAlpha = 0.25 + Math.sin(MainHex.ct * 0.08) * 0.15;
    ctx.fillStyle = currentPowerup.color;
    ctx.beginPath();
    ctx.arc(iconX + gdx, iconY + gdy, radius * 1.6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = currentPowerup.color;
    ctx.beginPath();
    ctx.arc(iconX + gdx, iconY + gdy, radius * 1.2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.globalAlpha = 1;
    
    ctx.fillStyle = currentPowerup.color;
    ctx.beginPath();
    ctx.arc(iconX + gdx, iconY + gdy, radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4 * settings.scale;
    ctx.stroke();
    
    drawCustomPowerupIcon(iconX + gdx, iconY + gdy, radius * 0.6, currentPowerup);
    
    renderText(iconX + gdx, iconY + radius + 15 * settings.scale, 12, "#fff", currentPowerup.name, "bold Exo");
    renderText(iconX + gdx, iconY + radius + 32 * settings.scale, 10, "rgba(255,255,255,0.7)", currentPowerup.description, "Exo");
}

function drawCustomPowerupIcon(x, y, size, powerup) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3 * settings.scale;
    
    switch (powerup.id) {
        case powerups.CLEAR_SIDE.id:
            ctx.beginPath();
            ctx.moveTo(0, -size);
            ctx.lineTo(size * 0.7, size * 0.5);
            ctx.lineTo(-size * 0.7, size * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = powerup.color;
            ctx.beginPath();
            ctx.moveTo(0, -size * 0.5);
            ctx.lineTo(size * 0.35, size * 0.25);
            ctx.lineTo(-size * 0.35, size * 0.25);
            ctx.closePath();
            ctx.fill();
            break;
            
        case powerups.CLEAR_LOWEST.id:
            ctx.beginPath();
            ctx.moveTo(0, size * 0.8);
            ctx.lineTo(-size * 0.6, 0);
            ctx.lineTo(-size * 0.3, 0);
            ctx.lineTo(-size * 0.3, -size * 0.8);
            ctx.lineTo(size * 0.3, -size * 0.8);
            ctx.lineTo(size * 0.3, 0);
            ctx.lineTo(size * 0.6, 0);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(0, size * 0.6);
            ctx.lineTo(-size * 0.4, size * 0.1);
            ctx.lineTo(size * 0.4, size * 0.1);
            ctx.closePath();
            ctx.fillStyle = powerup.color;
            ctx.fill();
            break;
            
        case powerups.SLOW_DOWN.id:
            ctx.beginPath();
            ctx.arc(0, 0, size, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -size * 0.6);
            ctx.moveTo(0, 0);
            ctx.lineTo(size * 0.4, 0);
            ctx.stroke();
            ctx.fillStyle = powerup.color;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.15, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case powerups.RANDOM_CLEAR.id:
            for (var i = 0; i < 5; i++) {
                var angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                ctx.beginPath();
                ctx.arc(Math.cos(angle) * size * 0.5, Math.sin(angle) * size * 0.5, size * 0.25, 0, Math.PI * 2);
                if (i % 2 === 0) {
                    ctx.fillStyle = "#fff";
                } else {
                    ctx.fillStyle = powerup.color;
                }
                ctx.fill();
            }
            break;
            
        case powerups.COLOR_BOMB.id:
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = powerup.color;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
            ctx.fill();
            for (var i = 0; i < 8; i++) {
                var angle = (Math.PI * 2 * i) / 8;
                ctx.beginPath();
                ctx.moveTo(Math.cos(angle) * size * 0.65, Math.sin(angle) * size * 0.65);
                ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
                ctx.strokeStyle = "#fff";
                ctx.lineWidth = 2 * settings.scale;
                ctx.stroke();
            }
            break;
            
        case powerups.SHIELD.id:
            ctx.beginPath();
            ctx.moveTo(0, -size);
            ctx.lineTo(size * 0.8, -size * 0.4);
            ctx.lineTo(size * 0.8, size * 0.2);
            ctx.lineTo(0, size);
            ctx.lineTo(-size * 0.8, size * 0.2);
            ctx.lineTo(-size * 0.8, -size * 0.4);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = powerup.color;
            ctx.beginPath();
            ctx.moveTo(0, -size * 0.5);
            ctx.lineTo(size * 0.4, -size * 0.2);
            ctx.lineTo(size * 0.4, size * 0.1);
            ctx.lineTo(0, size * 0.5);
            ctx.lineTo(-size * 0.4, size * 0.1);
            ctx.lineTo(-size * 0.4, -size * 0.2);
            ctx.closePath();
            ctx.fill();
            break;
            
        case powerups.DOUBLE_SCORE.id:
            ctx.font = "bold " + (size * 1.2) + "px Exo";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#fff";
            ctx.fillText("×2", 0, 0);
            ctx.fillStyle = powerup.color;
            ctx.font = "bold " + (size * 0.8) + "px Exo";
            ctx.fillText("×2", size * 0.1, size * 0.1);
            break;
            
        default:
            ctx.font = "bold " + size + "px Exo";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#fff";
            ctx.fillText("?", 0, 0);
            break;
    }
    
    ctx.restore();
}

function drawActivePowerupEffects() {
    var effectX = 100 * settings.scale;
    var effectY = trueCanvas.height / 2 - 100 * settings.scale;
    var spacing = 70 * settings.scale;
    
    if (powerupEffects.slowDownActive) {
        var timeLeft = Math.ceil(powerupEffects.slowDownTimer / 60);
        drawSmallPowerupIcon(effectX, effectY, powerups.SLOW_DOWN, timeLeft);
        effectY += spacing;
    }
    
    if (powerupEffects.doubleScoreActive) {
        var timeLeft = Math.ceil(powerupEffects.doubleScoreTimer / 60);
        drawSmallPowerupIcon(effectX, effectY, powerups.DOUBLE_SCORE, timeLeft);
        effectY += spacing;
    }
    
    if (powerupEffects.shieldActive) {
        var timeLeft = Math.ceil(powerupEffects.shieldTimer / 60);
        drawSmallPowerupIcon(effectX, effectY, powerups.SHIELD, timeLeft);
        effectY += spacing;
    }
}

function drawSmallPowerupIcon(x, y, powerup, timeLeft) {
    var radius = 25 * settings.scale;
    var pulse = 1 + Math.sin(MainHex.ct * 0.1) * 0.05;
    
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = powerup.color;
    ctx.beginPath();
    ctx.arc(x + gdx, y + gdy, radius * pulse * 1.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.globalAlpha = 1;
    ctx.fillStyle = powerup.color;
    ctx.beginPath();
    ctx.arc(x + gdx, y + gdy, radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2 * settings.scale;
    ctx.stroke();
    
    drawCustomPowerupIcon(x + gdx, y + gdy, radius * 0.5, powerup);
    
    renderText(x + gdx + 40 * settings.scale, y + gdy - 10 * settings.scale, 12, powerup.color, powerup.name, "bold Exo");
    renderText(x + gdx + 40 * settings.scale, y + gdy + 10 * settings.scale, 11, "rgba(255,255,255,0.7)", "剩余 " + timeLeft + "s", "Exo");
}

function resetPowerupSystem() {
    energy = 0;
    currentPowerup = null;
    powerupReady = false;
    powerupParticles = [];
    powerupAnimations = [];
    powerupEffects = {
        slowDownActive: false,
        slowDownTimer: 0,
        doubleScoreActive: false,
        doubleScoreTimer: 0,
        shieldActive: false,
        shieldTimer: 0
    };
}
