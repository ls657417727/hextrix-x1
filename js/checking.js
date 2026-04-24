function search(twoD,oneD){
	for(var i=0;i<twoD.length;i++){
		if(twoD[i][0] == oneD[0] && twoD[i][1] == oneD[1]) {
			return true;
		}
	}
	return false;
}

function checkDanger(hex) {
	for (var i = 0; i < hex.sides; i++) {
		var subTotal = 0;
		for (var j = 0; j < hex.blocks[i].length; j++) {
			subTotal += hex.blocks[i][j].deleted;
		}
		if (hex.blocks[i].length - subTotal >= settings.rows - 1) {
			return true;
		}
	}
	return false;
}

function fillComboMeter(amount, color) {
	if (burstModeActive) {
		return;
	}
	
	comboMeterValue = Math.min(comboMeterMax, comboMeterValue + amount);
	
	if (comboMeterValue >= comboMeterMax) {
		triggerBurstMode();
	}
}

function triggerBurstMode() {
	burstModeActive = true;
	burstModeStartTime = MainHex.ct;
	comboMeterValue = comboMeterMax;
	
	MainHex.texts.push(new Text(
		MainHex.x, 
		MainHex.y - 50 * settings.scale, 
		"BURST MODE!", 
		"bold Q", 
		"#f39c12", 
		fadeUpAndOut
	));
}

function updateBurstMode() {
	if (burstModeActive) {
		var elapsed = MainHex.ct - burstModeStartTime;
		if (elapsed >= burstModeDuration) {
			burstModeActive = false;
			comboMeterValue = 0;
			lastEliminatedColor = null;
			consecutiveSameColorCount = 0;
		}
	}
}

function floodFill(hex, side, index, deleting) {
	if (hex.blocks[side] === undefined || hex.blocks[side][index] === undefined) return;

	//store the color
	var color = hex.blocks[side][index].color;
	//nested for loops for navigating the blocks
	for(var x =-1;x<2;x++){
		for(var y =-1;y<2;y++){
			//make sure the they aren't diagonals
			if(Math.abs(x)==Math.abs(y)){continue;}
			//calculate the side were exploring using mods
			var curSide =(side+x+hex.sides)%hex.sides;
			//calculate the index
			var curIndex = index+y;
			//making sure the block exists at this side and index
			if(hex.blocks[curSide] === undefined){continue;}
			if(hex.blocks[curSide][curIndex] !== undefined){
				// checking equivalency of color, if its already been explored, and if it isn't already deleted
				if(hex.blocks[curSide][curIndex].color == color && search(deleting,[curSide,curIndex]) === false && hex.blocks[curSide][curIndex].deleted === 0 ) {
					//add this to the array of already explored
					deleting.push([curSide,curIndex]);
					//recall with next block explored
					floodFill(hex,curSide,curIndex,deleting);
				}
			}
		}
	}
}

function consolidateBlocks(hex,side,index){
	var sidesChanged =[];
	var deleting=[];
	var deletedBlocks = [];
	deleting.push([side,index]);
	floodFill(hex,side,index,deleting);
	
	if(deleting.length<3){
		if (!burstModeActive) {
			comboMeterValue = Math.max(0, comboMeterValue - 8);
		}
		return;
	}
	
	var i;
	for(i=0; i<deleting.length;i++) {
		var arr = deleting[i];
		if(arr !== undefined && arr.length==2) {
			if(sidesChanged.indexOf(arr[0])==-1){
				sidesChanged.push(arr[0]);
			}
			hex.blocks[arr[0]][arr[1]].deleted = 1;
			deletedBlocks.push(hex.blocks[arr[0]][arr[1]]);
		}
	}

	var currentColor = deletedBlocks[0].color;
	var wasInDanger = checkDanger(hex);
	
	var now = MainHex.ct;
	var isComboElimination = (now - hex.lastCombo < settings.comboTime);
	
	if(isComboElimination){
		settings.comboTime = (1/settings.creationSpeedModifier) * (waveone.nextGen/16.666667) * 3;
		hex.comboMultiplier += 1;
		hex.lastCombo = now;
		var coords = findCenterOfBlocks(deletedBlocks);
		hex.texts.push(new Text(coords['x'],coords['y'],"x "+hex.comboMultiplier.toString(),"bold Q","#fff",fadeUpAndOut));
		
		if (currentColor === lastEliminatedColor) {
			consecutiveSameColorCount++;
		} else {
			consecutiveSameColorCount = 1;
			lastEliminatedColor = currentColor;
		}
		
		var baseFill = 40;
		var sameColorBonus = (consecutiveSameColorCount - 1) * 10;
		var dangerBonus = wasInDanger ? 25 : 0;
		var totalFill = baseFill + sameColorBonus + dangerBonus;
		
		fillComboMeter(totalFill, currentColor);
	}
	else{
		settings.comboTime = 240;
		hex.lastCombo = now;
		hex.comboMultiplier = 1;
		consecutiveSameColorCount = 1;
		lastEliminatedColor = currentColor;
		
		var baseFill = 25;
		var dangerBonus = wasInDanger ? 25 : 0;
		var totalFill = baseFill + dangerBonus;
		
		fillComboMeter(totalFill, currentColor);
	}
	
	var scoreMultiplier = burstModeActive ? burstModeScoreMultiplier : 1;
	var adder = deleting.length * deleting.length * hex.comboMultiplier * scoreMultiplier;
	
	if (burstModeActive) {
		hex.texts.push(new Text(hex.x,hex.y,"+ "+adder.toString(),"bold Q ","#f39c12",fadeUpAndOut));
	} else {
		hex.texts.push(new Text(hex.x,hex.y,"+ "+adder.toString(),"bold Q ",deletedBlocks[0].color,fadeUpAndOut));
	}
	
	hex.lastColorScored = deletedBlocks[0].color;
	score += adder;
}
