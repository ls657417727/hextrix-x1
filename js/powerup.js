window.powerups = {
    CLEAR_SIDE: {
        id: 0,
        name: "CLEAR SIDE",
        icon: "S",
        color: "#e74c3c",
        description: "清除单侧扇区"
    },
    CLEAR_LOWEST: {
        id: 1,
        name: "CLEAR LOWEST",
        icon: "L",
        color: "#f1c40f",
        description: "随机消除最低层危险块"
    },
    SLOW_DOWN: {
        id: 2,
        name: "SLOW DOWN",
        icon: "D",
        color: "#3498db",
        description: "短暂减速"
    },
    RANDOM_CLEAR: {
        id: 3,
        name: "RANDOM CLEAR",
        icon: "R",
        color: "#2ecc71",
        description: "随机消除"
    },
    COLOR_BOMB: {
        id: 4,
        name: "COLOR BOMB",
        icon: "C",
        color: "#9b59b6",
        description: "颜色炸弹"
    },
    SHIELD: {
        id: 5,
        name: "SHIELD",
        icon: "H",
        color: "#1abc9c",
        description: "护盾"
    },
    DOUBLE_SCORE: {
        id: 6,
        name: "DOUBLE SCORE",
        icon: "2",
        color: "#e67e22",
        description: "双倍得分"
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

function getPowerupById(id) {
    for (var key in powerups) {
        if (powerups[key].id === id) {
            return powerups[key];
        }
    }
    return null;
}

function getRandomPowerup() {
    var keys = Object.keys(powerups);
    var randomKey = keys[randInt(0, keys.length)];
    return powerups[randomKey];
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
    
    this.update = function(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;
        this.alpha = this.life / this.maxLife;
        this.vy += 0.1 * dt;
    };
    
    this.draw = function() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + gdx, this.y + gdy, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    };
    
    this.isAlive = function() {
        return this.life > 0;
    };
}

function createPowerupReadyParticles() {
    var centerX = trueCanvas.width / 2;
    var centerY = trueCanvas.height / 2;
    
    for (var i = 0; i < 30; i++) {
        var angle = (Math.PI * 2 * i) / 30;
        var speed = 1 + Math.random() * 2;
        var vx = Math.cos(angle) * speed;
        var vy = Math.sin(angle) * speed;
        var color = currentPowerup ? currentPowerup.color : "#fff";
        powerupParticles.push(new PowerupParticle(centerX, centerY, color, vx, vy, 3 + Math.random() * 3, 60));
    }
}

function createPowerupUseParticles() {
    var centerX = trueCanvas.width / 2;
    var centerY = trueCanvas.height / 2;
    
    for (var i = 0; i < 50; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 2 + Math.random() * 4;
        var vx = Math.cos(angle) * speed;
        var vy = Math.sin(angle) * speed;
        var color = currentPowerup ? currentPowerup.color : "#fff";
        powerupParticles.push(new PowerupParticle(centerX, centerY, color, vx, vy, 4 + Math.random() * 4, 80));
    }
}

function createExplosionAtAngle(angleDeg) {
    var radius = (settings.rows * settings.blockHeight) * (2 / Math.sqrt(3)) + settings.hexWidth;
    var angleRad = angleDeg * Math.PI / 180;
    var x = trueCanvas.width / 2 + Math.cos(angleRad) * radius * 0.7;
    var y = trueCanvas.height / 2 + Math.sin(angleRad) * radius * 0.7;
    
    for (var i = 0; i < 40; i++) {
        var pAngle = Math.random() * Math.PI * 2;
        var speed = 1 + Math.random() * 3;
        var vx = Math.cos(pAngle) * speed;
        var vy = Math.sin(pAngle) * speed;
        powerupParticles.push(new PowerupParticle(x, y, currentPowerup ? currentPowerup.color : "#fff", vx, vy, 2 + Math.random() * 3, 60));
    }
}

function createSmallExplosionAtAngle(angleDeg) {
    var radius = (settings.rows * settings.blockHeight) * (2 / Math.sqrt(3)) + settings.hexWidth;
    var angleRad = angleDeg * Math.PI / 180;
    var x = trueCanvas.width / 2 + Math.cos(angleRad) * radius * 0.6;
    var y = trueCanvas.height / 2 + Math.sin(angleRad) * radius * 0.6;
    
    for (var i = 0; i < 15; i++) {
        var pAngle = Math.random() * Math.PI * 2;
        var speed = 0.5 + Math.random() * 2;
        var vx = Math.cos(pAngle) * speed;
        var vy = Math.sin(pAngle) * speed;
        powerupParticles.push(new PowerupParticle(x, y, "#fff", vx, vy, 1 + Math.random() * 2, 40));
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
}

function drawParticles() {
    for (var i = 0; i < powerupParticles.length; i++) {
        powerupParticles[i].draw();
    }
}

function drawEnergyBar() {
    var barWidth = 200 * settings.scale;
    var barHeight = 15 * settings.scale;
    var barX = trueCanvas.width / 2 - barWidth / 2;
    var barY = trueCanvas.height / 2 + 130 * settings.scale;
    
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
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
    
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
    
    if (settings.platform != 'mobile') {
        if (powerupReady) {
            renderText(trueCanvas.width / 2 + gdx, barY - 20 * settings.scale, 14, "#fff", "按空格释放道具", "bold Exo");
        } else {
            renderText(trueCanvas.width / 2 + gdx, barY - 20 * settings.scale, 12, "rgba(255,255,255,0.7)", "能量", "Exo");
        }
    }
}

function drawPowerupIcon() {
    if (!powerupReady || !currentPowerup) return;
    
    var iconX = trueCanvas.width / 2;
    var iconY = trueCanvas.height / 2 + 80 * settings.scale;
    var iconRadius = 30 * settings.scale;
    
    var pulse = 1 + Math.sin(MainHex.ct * 0.05) * 0.1;
    var radius = iconRadius * pulse;
    
    ctx.globalAlpha = 0.3 + Math.sin(MainHex.ct * 0.08) * 0.2;
    ctx.fillStyle = currentPowerup.color;
    ctx.beginPath();
    ctx.arc(iconX + gdx, iconY + gdy, radius * 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.globalAlpha = 1;
    
    ctx.fillStyle = currentPowerup.color;
    ctx.beginPath();
    ctx.arc(iconX + gdx, iconY + gdy, radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3 * settings.scale;
    ctx.stroke();
    
    ctx.fillStyle = "#fff";
    renderText(iconX + gdx, iconY + gdy, 24, "#fff", currentPowerup.icon, "bold Exo");
    
    renderText(iconX + gdx, iconY + radius + 20 * settings.scale, 12, "#fff", currentPowerup.description, "Exo");
}

function drawActivePowerupEffects() {
    var effectY = trueCanvas.height / 2 - 200 * settings.scale;
    var spacing = 25 * settings.scale;
    
    if (powerupEffects.slowDownActive) {
        var timeLeft = Math.ceil(powerupEffects.slowDownTimer / 60);
        renderText(trueCanvas.width / 2 + gdx, effectY, 16, powerups.SLOW_DOWN.color, "减速中... " + timeLeft + "s", "bold Exo");
        effectY += spacing;
    }
    
    if (powerupEffects.doubleScoreActive) {
        var timeLeft = Math.ceil(powerupEffects.doubleScoreTimer / 60);
        renderText(trueCanvas.width / 2 + gdx, effectY, 16, powerups.DOUBLE_SCORE.color, "双倍得分! " + timeLeft + "s", "bold Exo");
        effectY += spacing;
    }
    
    if (powerupEffects.shieldActive) {
        var timeLeft = Math.ceil(powerupEffects.shieldTimer / 60);
        renderText(trueCanvas.width / 2 + gdx, effectY, 16, powerups.SHIELD.color, "护盾激活! " + timeLeft + "s", "bold Exo");
        effectY += spacing;
    }
}

function resetPowerupSystem() {
    energy = 0;
    currentPowerup = null;
    powerupReady = false;
    powerupParticles = [];
    powerupEffects = {
        slowDownActive: false,
        slowDownTimer: 0,
        doubleScoreActive: false,
        doubleScoreTimer: 0,
        shieldActive: false,
        shieldTimer: 0
    };
}
