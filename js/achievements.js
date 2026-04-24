window.achievements = [
	{
		id: "first_game",
		name: "初次尝试",
		description: "完成第一局游戏",
		icon: "gamepad",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "score_1000",
		name: "入门玩家",
		description: "单局得分达到 1000 分",
		icon: "star",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "score_5000",
		name: "得分达人",
		description: "单局得分达到 5000 分",
		icon: "trophy",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "score_10000",
		name: "高分大师",
		description: "单局得分达到 10000 分",
		icon: "certificate",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "combo_3",
		name: "连击新手",
		description: "达成 3 连击",
		icon: "fire",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "combo_5",
		name: "连击达人",
		description: "达成 5 连击",
		icon: "bolt",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "combo_10",
		name: "连击之王",
		description: "达成 10 连击",
		icon: "bomb",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "play_60s",
		name: "坚持不懈",
		description: "单局游戏持续 60 秒以上",
		icon: "clock",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "new_highscore",
		name: "新纪录",
		description: "刷新个人最高分",
		icon: "flag",
		unlocked: false,
		unlockedAt: null
	},
	{
		id: "play_10_games",
		name: "忠实玩家",
		description: "游玩超过 10 局游戏",
		icon: "heart",
		unlocked: false,
		unlockedAt: null
	}
];

window.achievementPopup = null;
window.achievementPopupTimer = 0;
window.achievementStats = {
	gamesPlayed: 0,
	totalScore: 0,
	highestCombo: 0,
	longestGameTime: 0
};
window.beforeAchievementsState = null;

function loadAchievements() {
	var saved = localStorage.getItem("achievements");
	if (saved) {
		try {
			var loaded = JSON.parse(saved);
			for (var i = 0; i < achievements.length; i++) {
				for (var j = 0; j < loaded.length; j++) {
					if (achievements[i].id === loaded[j].id) {
						achievements[i].unlocked = loaded[j].unlocked;
						achievements[i].unlockedAt = loaded[j].unlockedAt;
						break;
					}
				}
			}
		} catch (e) {
			console.error("Failed to load achievements:", e);
		}
	}
	
	var stats = localStorage.getItem("achievementStats");
	if (stats) {
		try {
			achievementStats = JSON.parse(stats);
		} catch (e) {
			console.error("Failed to load achievement stats:", e);
		}
	}
}

function saveAchievements() {
	localStorage.setItem("achievements", JSON.stringify(achievements));
	localStorage.setItem("achievementStats", JSON.stringify(achievementStats));
}

function unlockAchievement(achievementId) {
	for (var i = 0; i < achievements.length; i++) {
		if (achievements[i].id === achievementId && !achievements[i].unlocked) {
			achievements[i].unlocked = true;
			achievements[i].unlockedAt = Date.now();
			saveAchievements();
			showAchievementPopup(achievements[i]);
			return true;
		}
	}
	return false;
}

function showAchievementPopup(achievement) {
	achievementPopup = {
		achievement: achievement,
		startTime: Date.now(),
		duration: 3000,
		opacity: 0,
		particles: []
	};
	
	for (var i = 0; i < 30; i++) {
		achievementPopup.particles.push({
			angle: Math.random() * Math.PI * 2,
			speed: 1 + Math.random() * 3,
			size: 3 + Math.random() * 5,
			life: 1,
			decay: 0.01 + Math.random() * 0.02,
			color: getAchievementIconColor(achievement.icon)
		});
	}
}

function getAchievementIconColor(icon) {
	var colors = {
		"gamepad": "#3498db",
		"star": "#f1c40f",
		"trophy": "#e67e22",
		"certificate": "#e74c3c",
		"fire": "#e74c3c",
		"bolt": "#f1c40f",
		"bomb": "#9b59b6",
		"clock": "#2ecc71",
		"flag": "#3498db",
		"heart": "#e74c3c"
	};
	return colors[icon] || "#3498db";
}

function getAchievementIconUnicode(icon) {
	var icons = {
		"gamepad": "f11b",
		"star": "f005",
		"trophy": "f091",
		"certificate": "f0a3",
		"fire": "f06d",
		"bolt": "f0e7",
		"bomb": "f1e2",
		"clock": "f017",
		"flag": "f024",
		"heart": "f004"
	};
	return icons[icon] || "f005";
}

function renderAchievementPopup() {
	if (!achievementPopup) return;
	
	var now = Date.now();
	var elapsed = now - achievementPopup.startTime;
	var progress = elapsed / achievementPopup.duration;
	
	if (progress >= 1) {
		achievementPopup = null;
		return;
	}
	
	var ctx = window.ctx;
	var trueCanvas = window.trueCanvas;
	var settings = window.settings;
	
	ctx.save();
	
	if (progress < 0.1) {
		achievementPopup.opacity = progress / 0.1;
	} else if (progress > 0.8) {
		achievementPopup.opacity = (1 - progress) / 0.2;
	} else {
		achievementPopup.opacity = 1;
	}
	
	ctx.globalAlpha = achievementPopup.opacity;
	
	var centerX = trueCanvas.width / 2;
	var centerY = trueCanvas.height * 0.3;
	var bgWidth = 300 * settings.scale;
	var bgHeight = 120 * settings.scale;
	
	ctx.fillStyle = "rgba(44, 62, 80, 0.95)";
	var x = centerX - bgWidth / 2;
	var y = centerY - bgHeight / 2;
	var r = 15 * settings.scale;
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + bgWidth - r, y);
	ctx.quadraticCurveTo(x + bgWidth, y, x + bgWidth, y + r);
	ctx.lineTo(x + bgWidth, y + bgHeight - r);
	ctx.quadraticCurveTo(x + bgWidth, y + bgHeight, x + bgWidth - r, y + bgHeight);
	ctx.lineTo(x + r, y + bgHeight);
	ctx.quadraticCurveTo(x, y + bgHeight, x, y + bgHeight - r);
	ctx.lineTo(x, y + r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.closePath();
	ctx.fill();
	
	ctx.strokeStyle = getAchievementIconColor(achievementPopup.achievement.icon);
	ctx.lineWidth = 3 * settings.scale;
	ctx.stroke();
	
	for (var i = 0; i < achievementPopup.particles.length; i++) {
		var p = achievementPopup.particles[i];
		p.life -= p.decay;
		if (p.life <= 0) continue;
		
		var dist = (1 - p.life) * 80 * settings.scale;
		var px = centerX + Math.cos(p.angle) * dist;
		var py = centerY + Math.sin(p.angle) * dist;
		
		ctx.globalAlpha = p.life * achievementPopup.opacity;
		ctx.fillStyle = p.color;
		ctx.beginPath();
		ctx.arc(px, py, p.size * settings.scale, 0, Math.PI * 2);
		ctx.fill();
	}
	
	ctx.globalAlpha = achievementPopup.opacity;
	
	var iconSize = 50 * settings.scale;
	ctx.font = iconSize + "px FontAwesome";
	ctx.fillStyle = getAchievementIconColor(achievementPopup.achievement.icon);
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	
	var iconUnicode = getAchievementIconUnicode(achievementPopup.achievement.icon);
	ctx.fillText(String.fromCharCode(parseInt(iconUnicode, 16)), centerX, centerY - 15 * settings.scale);
	
	ctx.font = (16 * settings.scale) + "px Exo";
	ctx.fillStyle = "#bdc3c7";
	ctx.fillText("成就解锁!", centerX, centerY + 25 * settings.scale);
	
	ctx.font = (20 * settings.scale) + "px Exo";
	ctx.fillStyle = "#ecf0f1";
	ctx.fillText(achievementPopup.achievement.name, centerX, centerY + 50 * settings.scale);
	
	ctx.restore();
}

function checkAchievements(type, value) {
	switch (type) {
		case "score":
			if (value >= 1000) unlockAchievement("score_1000");
			if (value >= 5000) unlockAchievement("score_5000");
			if (value >= 10000) unlockAchievement("score_10000");
			break;
		case "combo":
			if (value > achievementStats.highestCombo) {
				achievementStats.highestCombo = value;
				saveAchievements();
			}
			if (value >= 3) unlockAchievement("combo_3");
			if (value >= 5) unlockAchievement("combo_5");
			if (value >= 10) unlockAchievement("combo_10");
			break;
		case "game_time":
			if (value > achievementStats.longestGameTime) {
				achievementStats.longestGameTime = value;
				saveAchievements();
			}
			if (value >= 60) unlockAchievement("play_60s");
			break;
		case "game_over":
			achievementStats.gamesPlayed++;
			achievementStats.totalScore += value;
			saveAchievements();
			
			unlockAchievement("first_game");
			
			if (achievementStats.gamesPlayed >= 10) {
				unlockAchievement("play_10_games");
			}
			break;
		case "new_highscore":
			unlockAchievement("new_highscore");
			break;
	}
}

function showAchievementsPage() {
	if (gameState == 1 || gameState == 2) {
		pause();
	}
	
	beforeAchievementsState = gameState;
	gameState = 5;
	
	var achievementsHtml = generateAchievementsPageHtml();
	
	$("#gameoverscreen").hide();
	$("#achievementsPage").remove();
	
	var pageHtml = '<div id="achievementsPage" class="unselectable" style="display:none;">' +
		'<div id="achievementsContainer">' +
		'<div id="achievementsHeader">' +
		'<div id="achievementsTitle">成就</div>' +
		'<div id="achievementsCount">' + getUnlockedCount() + '/' + achievements.length + ' 已解锁</div>' +
		'</div>' +
		'<div id="achievementsList">' + achievementsHtml + '</div>' +
		'<div id="achievementsCloseBtn">返回</div>' +
		'</div>' +
		'</div>';
	
	$("body").append(pageHtml);
	$("#achievementsPage").fadeIn(300);
	
	$("#achievementsCloseBtn").off("click").on("click", function() {
		$("#achievementsPage").fadeOut(300, function() {
			$("#achievementsPage").remove();
			gameState = beforeAchievementsState;
			if (gameState === null || gameState === undefined) {
				gameState = 0;
			}
		});
	});
}

function getUnlockedCount() {
	var count = 0;
	for (var i = 0; i < achievements.length; i++) {
		if (achievements[i].unlocked) count++;
	}
	return count;
}

function generateAchievementsPageHtml() {
	var html = '';
	for (var i = 0; i < achievements.length; i++) {
		var a = achievements[i];
		var unlockedClass = a.unlocked ? 'achievement-unlocked' : 'achievement-locked';
		var iconColor = a.unlocked ? getAchievementIconColor(a.icon) : '#7f8c8d';
		var iconUnicode = getAchievementIconUnicode(a.icon);
		
		html += '<div class="achievement-item ' + unlockedClass + '">';
		html += '<div class="achievement-icon" style="color: ' + iconColor + ';">';
		html += '&#x' + iconUnicode + ';';
		html += '</div>';
		html += '<div class="achievement-info">';
		html += '<div class="achievement-name">' + a.name + '</div>';
		html += '<div class="achievement-desc">' + a.description + '</div>';
		html += '</div>';
		if (a.unlocked && a.unlockedAt) {
			html += '<div class="achievement-date">' + formatDate(a.unlockedAt) + '</div>';
		}
		html += '</div>';
	}
	return html;
}

function formatDate(timestamp) {
	var date = new Date(timestamp);
	var hours = date.getHours();
	var minutes = date.getMinutes();
	return date.getFullYear() + '/' + 
		   (date.getMonth() + 1) + '/' + 
		   date.getDate() + ' ' + 
		   (hours < 10 ? '0' + hours : hours) + ':' + 
		   (minutes < 10 ? '0' + minutes : minutes);
}
