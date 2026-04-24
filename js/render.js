function render() {
	updateBurstMode();
	
	var grey = '#bdc3c7';
	if (gameState === 0) {
		grey = "rgb(220, 223, 225)";
	}
	
	ctx.clearRect(0, 0, trueCanvas.width, trueCanvas.height);
	clearGameBoard();
	if (gameState === 1 || gameState === 2 || gameState === -1 || gameState === 0) {
		if (op < 1) {
			op += 0.01;
		}
		ctx.globalAlpha = op;
		
		if (burstModeActive) {
			var pulseAlpha = 0.3 + 0.2 * Math.sin(MainHex.ct * 0.1);
			ctx.globalAlpha = pulseAlpha;
			var outerRadius = (settings.rows * settings.blockHeight) * (2/Math.sqrt(3)) + settings.hexWidth + 20 * settings.scale;
			drawPolygon(trueCanvas.width / 2, trueCanvas.height / 2, 6, outerRadius, 30, '#f39c12', 8 * settings.scale, '#e67e22');
			ctx.globalAlpha = op;
		}
		
		drawPolygon(trueCanvas.width / 2 , trueCanvas.height / 2 , 6, (settings.rows * settings.blockHeight) * (2/Math.sqrt(3)) + settings.hexWidth, 30, grey, false,6);
		drawTimer();
		ctx.globalAlpha = 1;
		
		if (gameState === 1 || gameState === -1) {
			drawComboMeter();
		}
	}

	var i;
	for (i = 0; i < MainHex.blocks.length; i++) {
		for (var j = 0; j < MainHex.blocks[i].length; j++) {
			var block = MainHex.blocks[i][j];
			block.draw(true, j);
		}
	}
	for (i = 0; i < blocks.length; i++) {
		blocks[i].draw();
	}

	MainHex.draw();
	if (gameState ==1 || gameState ==-1 || gameState === 0) {
		drawScoreboard();
	}

	for (i = 0; i < MainHex.texts.length; i++) {
		var alive = MainHex.texts[i].draw();
		if(!alive){
			MainHex.texts.splice(i,1);
			i--;
		}
	}

	if ((MainHex.ct < 650 && (gameState !== 0) && !MainHex.playThrough)) {
		if (MainHex.ct > (650 - 50)) {
			ctx.globalAlpha = (50 - (MainHex.ct - (650 - 50)))/50;
		}

		if (MainHex.ct < 50) {
			ctx.globalAlpha = (MainHex.ct)/50;
		}

		renderBeginningText();
		ctx.globalAlpha = 1;
	}

	if (gameState == -1) {
		ctx.globalAlpha = 0.9;
		ctx.fillStyle = 'rgb(236,240,241)';
		ctx.fillRect(0, 0, trueCanvas.width, trueCanvas.height);
		ctx.globalAlpha = 1;
	}

	settings.prevScale = settings.scale;
	settings.hexWidth = settings.baseHexWidth * settings.scale;
	settings.blockHeight = settings.baseBlockHeight * settings.scale;
}

function renderBeginningText() {
	var upperheight = (trueCanvas.height/2) - ((settings.rows * settings.blockHeight) * (2/Math.sqrt(3))) * (5/6);
	var lowerheight = (trueCanvas.height/2) + ((settings.rows * settings.blockHeight) * (2/Math.sqrt(3))) * (11/16);
    var text = '';
    var mob, fontSize;
    if(/mobile|Mobile|iOS|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        mob = true;
        input_text = 'Tap the screen\'s left and right'
        action_text = 'sides to rotate the hexagon'
        score_text = 'Match 3+ blocks to score'
        fontSize = 35
    } else {
        mob = false
        input_text = 'Use the right and left arrow keys'
        action_text = 'to rotate the hexagon'
        score_text = 'Match 3+ blocks to score!'
        fontSize = 27
    }
	renderText((trueCanvas.width)/2 + 2 * settings.scale,upperheight-0*settings.scale, fontSize, '#2c3e50', input_text);
	renderText((trueCanvas.width)/2 + 2 * settings.scale,upperheight+33*settings.scale, fontSize, '#2c3e50', action_text);
    if (!mob) {
	    drawKey("",(trueCanvas.width)/2 + 2 * settings.scale-2.5,upperheight+38*settings.scale);
    }

	renderText((trueCanvas.width)/2 + 2 * settings.scale,lowerheight,fontSize, '#2c3e50', score_text);
}

function drawKey(key, x, y) {
	ctx.save();
	switch (key) {
		case "left":
			ctx.translate(x, y + settings.scale * 13);
			ctx.rotate(3.14159);
			ctx.font = "20px Fontawesome";
			ctx.scale(settings.scale, settings.scale);
			ctx.fillText(String.fromCharCode("0xf04b"), 0, 0);
			break;
		case "right":
			ctx.font = "20px Fontawesome";
			ctx.translate(x , y + settings.scale * 27.5);
			ctx.scale(settings.scale, settings.scale);
			ctx.fillText(String.fromCharCode("0xf04b"), 0, 0);
			break;
		
		default:
			drawKey("left", x - 5, y);
			drawKey("right", x + 5, y);
	}
	ctx.restore();
}

function drawComboMeter() {
	var meterWidth = 200 * settings.scale;
	var meterHeight = 15 * settings.scale;
	var meterX = (trueCanvas.width - meterWidth) / 2;
	var meterY = trueCanvas.height - 60 * settings.scale;
	
	ctx.save();
	ctx.globalAlpha = 0.8;
	
	ctx.fillStyle = '#34495e';
	ctx.beginPath();
	ctx.roundRect(meterX, meterY, meterWidth, meterHeight, 5 * settings.scale);
	ctx.fill();
	
	var fillPercentage = comboMeterValue / comboMeterMax;
	var fillWidth = meterWidth * fillPercentage;
	
	var gradient = ctx.createLinearGradient(meterX, meterY, meterX + fillWidth, meterY);
	if (burstModeActive) {
		gradient.addColorStop(0, '#f39c12');
		gradient.addColorStop(1, '#e67e22');
		var pulse = 0.8 + 0.2 * Math.sin(MainHex.ct * 0.15);
		ctx.globalAlpha = pulse;
	} else {
		gradient.addColorStop(0, '#3498db');
		gradient.addColorStop(0.5, '#9b59b6');
		gradient.addColorStop(1, '#e74c3c');
	}
	
	if (fillWidth > 0) {
		ctx.fillStyle = gradient;
		ctx.beginPath();
		ctx.roundRect(meterX, meterY, fillWidth, meterHeight, 5 * settings.scale);
		ctx.fill();
	}
	
	ctx.strokeStyle = '#2c3e50';
	ctx.lineWidth = 2 * settings.scale;
	ctx.beginPath();
	ctx.roundRect(meterX, meterY, meterWidth, meterHeight, 5 * settings.scale);
	ctx.stroke();
	
	ctx.globalAlpha = 1;
	ctx.textAlign = 'center';
	ctx.font = (14 * settings.scale) + 'px Exo';
	ctx.fillStyle = '#2c3e50';
	
	if (burstModeActive) {
		var remaining = Math.ceil((burstModeDuration - (MainHex.ct - burstModeStartTime)) / 60);
		ctx.fillText('BURST MODE: ' + remaining + 's', trueCanvas.width / 2, meterY - 8 * settings.scale);
		
		ctx.font = (12 * settings.scale) + 'px Exo';
		ctx.fillStyle = '#e67e22';
		ctx.fillText('x' + burstModeScoreMultiplier + ' Score | Slower Speed', trueCanvas.width / 2, meterY + meterHeight + 15 * settings.scale);
	} else {
		ctx.fillText('COMBO METER', trueCanvas.width / 2, meterY - 8 * settings.scale);
		
		if (consecutiveSameColorCount > 1) {
			ctx.font = (12 * settings.scale) + 'px Exo';
			ctx.fillStyle = '#3498db';
			ctx.fillText(consecutiveSameColorCount + 'x Same Color Streak', trueCanvas.width / 2, meterY + meterHeight + 15 * settings.scale);
		}
	}
	
	ctx.restore();
}

if (!CanvasRenderingContext2D.prototype.roundRect) {
	CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
		if (width < 2 * radius) radius = width / 2;
		if (height < 2 * radius) radius = height / 2;
		this.beginPath();
		this.moveTo(x + radius, y);
		this.arcTo(x + width, y, x + width, y + height, radius);
		this.arcTo(x + width, y + height, x, y + height, radius);
		this.arcTo(x, y + height, x, y, radius);
		this.arcTo(x, y, x + width, y, radius);
		this.closePath();
		return this;
	};
}
