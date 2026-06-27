document.addEventListener('DOMContentLoaded', () => {
	const canvas = document.getElementById('gameCanvas');
	const ctx = canvas.getContext('2d');
	ctx.imageSmoothingEnabled = false;

	const ui = {
		time: document.getElementById('time-value'),
		level: document.getElementById('level-value'),
		score: document.getElementById('score-value'),
		energy: document.getElementById('energy-value'),
		stress: document.getElementById('stress-value'),
		portrait: document.getElementById('portrait'),
		characterName: document.getElementById('character-name'),
		characterState: document.getElementById('character-state'),
		missionTitle: document.getElementById('mission-title'),
		missionAction: document.getElementById('mission-action'),
		missionReward: document.getElementById('mission-reward'),
		toast: document.getElementById('toast'),
		restartBtn: document.getElementById('restartBtn'),
		helpBtn: document.getElementById('helpBtn'),
		musicBtn: document.getElementById('musicBtn'),
		skipBtn: document.getElementById('skipBtn'),
		bossName: document.getElementById('boss-name'),
		bossHp: document.getElementById('boss-hp'),
		levelTarget: document.getElementById('level-target'),
		moveButtons: document.querySelectorAll('[data-move]'),
		interactButtons: document.querySelectorAll('[data-action="interact"]')
	};

	const TILE = 32;
	const MAP = [
		'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
		'w...........s......c.....t....gw',
		'w..wwwww.................wwww..w',
		'w..w...w.....l..................w',
		'w..w...w..................ww....w',
		'w..w...w....d.......t......w....w',
		'w..w...w....................w....w',
		'w..w...w..........wwwwww....w....w',
		'w..w..............w....w....w....w',
		'w....k............w....w.........w',
		'w.................w....w.........w',
		'w....g............w....w....m....w',
		'w..................w....w....b....w',
		'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww'
	];

	const SYMBOLS = {
		w: '#1e293b',
		'.': '#0f172a',
		s: '#334155',
		c: '#065f46',
		t: '#7c3aed',
		g: '#0f766e',
		l: '#b45309',
		d: '#1d4ed8',
		m: '#be123c',
		k: '#15803d'
	};

	const missions = [
		{ id: 'class', title: 'Masuk Kelas Algoritma', location: 'Gedung Kuliah', action: 'Pergi ke ruang kelas lalu tekan Space.', reward: '+10 Skor, -5 Energi', tile: 'c', points: 10, energy: -5, stress: -2, time: 1, icon: '📚' },
		{ id: 'task', title: 'Kerjakan Tugas Praktikum', location: 'Lab Komputer', action: 'Dekati meja lab dan tekan Space.', reward: '+15 Skor, -8 Energi', tile: 'l', points: 15, energy: -8, stress: -1, time: 2, icon: '🧪' },
		{ id: 'dorm', title: 'Istirahat di Kost', location: 'Kamar Mahasiswa', action: 'Masuk area kamar untuk pulih.', reward: '+10 Energi, -6 Stres', tile: 'd', points: 0, energy: 10, stress: -6, time: 1, icon: '🛏️' },
		{ id: 'canteen', title: 'Makan Siang di Kantin', location: 'Kantin Kampus', action: 'Dekati kantin lalu tekan Space.', reward: '+8 Energi, +1 Skor', tile: 'k', points: 1, energy: 8, stress: -2, time: 1, icon: '🍜' },
		{ id: 'library', title: 'Belajar di Perpustakaan', location: 'Perpustakaan', action: 'Masuk area perpustakaan dan tekan Space.', reward: '+12 Skor, -3 Stres', tile: 't', points: 12, energy: -4, stress: -3, time: 2, icon: '📖' },
		{ id: 'gym', title: 'Olahraga Ringan', location: 'Lapangan', action: 'Dekati lapangan untuk memulihkan ritme.', reward: '+6 Energi, -4 Stres', tile: 'g', points: 2, energy: 6, stress: -4, time: 1, icon: '🏃' },
		{ id: 'admin', title: 'Urus Administrasi', location: 'Kantor Admin', action: 'Dekati loket admin dan tekan Space.', reward: '+5 Skor, -2 Waktu', tile: 'm', points: 5, energy: -2, stress: 1, time: 1, icon: '🗂️' }
	];

	const levels = [
		{ name: 'Level 1 - Rutinitas Pagi', targetScore: 20, missionQuota: 3, bossName: 'Pak Deadline', bossHp: 3, bossTile: 'b', bossReward: 18 },
		{ name: 'Level 2 - Tugas Tengah Hari', targetScore: 45, missionQuota: 4, bossName: 'Monster Tugas', bossHp: 4, bossTile: 'b', bossReward: 25 },
		{ name: 'Level 3 - Sprint Malam', targetScore: 70, missionQuota: 5, bossName: 'Raja Revisi', bossHp: 5, bossTile: 'b', bossReward: 35 }
	];

	const player = {
		x: 5 * TILE,
		y: 9 * TILE,
		w: 20,
		h: 24,
		speed: 2,
		face: 'down',
		frame: 0,
		bob: 0,
		step: 0,
		moving: false,
		walkTimer: 0
	};

	const state = {
		level: 1,
		gameWon: false,
		time: 24,
		score: 0,
		energy: 100,
		stress: 0,
		combo: 0,
		missionIndex: 0,
		missionsDone: 0,
		bossActive: false,
		bossHp: 0,
		bossHpMax: 0,
		bossName: '',
		completed: 0,
		message: 'Jelajahi map untuk menyelesaikan misi.',
		shake: 0,
		missionFlash: 0,
		musicEnabled: false,
		musicArmed: false,
		musicMode: 'normal'
	};

	let audioContext = null;
	let musicTimerId = null;
	let musicStep = 0;

	const keys = { up: false, down: false, left: false, right: false };

	function clamp(value, min, max) {
		return Math.min(Math.max(value, min), max);
	}

	function tileAt(px, py) {
		const row = Math.floor(py / TILE);
		const col = Math.floor(px / TILE);
		if (row < 0 || row >= MAP.length || col < 0 || col >= MAP[0].length) return 'w';
		return MAP[row][col];
	}

	function isWalkable(tile) {
		return tile !== 'w';
	}

	function rectHitsWall(x, y, w, h) {
		const padding = 2;
		const samples = [
			[x + padding, y + padding],
			[x + w - padding, y + padding],
			[x + padding, y + h - padding],
			[x + w - padding, y + h - padding]
		];

		return samples.some(([sx, sy]) => !isWalkable(tileAt(sx, sy)));
	}

	function currentMission() {
		return missions[state.missionIndex % missions.length];
	}

	function currentLevel() {
		return levels[state.level - 1] || levels[levels.length - 1];
	}

	function currentObjectiveText() {
		if (state.gameWon) {
			return 'Semua level selesai';
		}
		const level = currentLevel();
		if (state.bossActive) {
			return `Boss: ${level.bossName}`;
		}
		return `${level.name} - ${state.missionsDone}/${level.missionQuota} misi`;
	}

	function updateHud() {
		ui.time.textContent = `${String(state.time).padStart(2, '0')}:00`;
		ui.level.textContent = state.gameWon ? `${levels.length}*` : String(state.level);
		ui.score.textContent = String(state.score);
		ui.energy.textContent = `${Math.round(clamp(state.energy, 0, 100))}%`;
		ui.stress.textContent = `${Math.round(clamp(state.stress, 0, 100))}%`;
		ui.characterState.textContent = state.message;
		ui.characterName.textContent = state.stress >= 70 ? 'Naya - Panik' : state.energy <= 35 ? 'Naya - Lelah' : 'Naya - Fokus';
		ui.portrait.textContent = state.energy <= 35 ? '😴' : state.stress >= 70 ? '😵‍💫' : '🧑‍🎓';
		ui.levelTarget.textContent = currentObjectiveText();
		ui.bossName.textContent = state.bossActive ? state.bossName : 'Belum muncul';
		ui.bossHp.textContent = state.bossActive ? `${state.bossHp} / ${state.bossHpMax}` : '0 / 0';
		ui.musicBtn.textContent = state.musicEnabled ? 'Music Off' : 'Music On';
		ui.skipBtn.textContent = state.bossActive ? 'Boss Skip' : 'Skip Level';

		const mission = currentMission();
		if (state.bossActive) {
			ui.missionTitle.textContent = `${currentLevel().bossName} Muncul`;
			ui.missionAction.textContent = 'Masuk ke arena dan tekan Space untuk menyerang.';
			ui.missionReward.textContent = `HP Boss: ${state.bossHpMax}`;
		} else {
			ui.missionTitle.textContent = mission.title;
			ui.missionAction.textContent = mission.action;
			ui.missionReward.textContent = mission.reward;
		}
	}

	function shakeScreen(amount = 8) {
		state.shake = amount;
	}

	function pulseMission() {
		state.missionFlash = 28;
	}

	function getTileCenter(tileChar) {
		for (let row = 0; row < MAP.length; row += 1) {
			for (let col = 0; col < MAP[row].length; col += 1) {
				if (MAP[row][col] === tileChar) {
					return { x: col * TILE + TILE / 2, y: row * TILE + TILE / 2 };
				}
			}
		}
		return null;
	}

	function armMusic() {
		if (state.musicArmed) return;
		const Context = window.AudioContext || window.webkitAudioContext;
		if (!Context) return;
		audioContext = new Context();
		state.musicArmed = true;
	}

	function stopMusic() {
		if (musicTimerId) {
			clearInterval(musicTimerId);
			musicTimerId = null;
		}
		if (audioContext && audioContext.state !== 'closed') {
			audioContext.close();
		}
		audioContext = null;
		state.musicArmed = false;
	}

	function playTone(frequency, duration, type = 'square', volume = 0.04) {
		if (!audioContext || audioContext.state === 'closed') return;
		const oscillator = audioContext.createOscillator();
		const gain = audioContext.createGain();
		oscillator.type = type;
		oscillator.frequency.value = frequency;
		gain.gain.value = 0;
		oscillator.connect(gain);
		gain.connect(audioContext.destination);
		const now = audioContext.currentTime;
		gain.gain.setValueAtTime(0, now);
		gain.gain.linearRampToValueAtTime(volume, now + 0.01);
		gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
		oscillator.start(now);
		oscillator.stop(now + duration + 0.02);
	}

	function startMusic() {
		armMusic();
		if (!audioContext) return;
		if (audioContext.state === 'suspended') {
			audioContext.resume();
		}
		if (musicTimerId) return;
		const normalMelody = [262, 294, 330, 392, 330, 294, 262, 196];
		const bossMelody = [196, 220, 247, 262, 247, 220, 196, 164];
		musicTimerId = setInterval(() => {
			const melody = state.musicMode === 'boss' ? bossMelody : normalMelody;
			const bass = state.musicMode === 'boss' ? 82 : 110;
			const note = melody[musicStep % melody.length];
			playTone(note, 0.18, 'square', 0.035);
			if (musicStep % 2 === 0) {
				playTone(bass, 0.26, 'triangle', 0.03);
			}
			musicStep += 1;
		}, state.musicMode === 'boss' ? 240 : 320);
		state.musicEnabled = true;
		updateHud();
	}

	function toggleMusic() {
		if (state.musicEnabled) {
			state.musicEnabled = false;
			stopMusic();
			ui.musicBtn.textContent = 'Music On';
			showToast('MUSIC OFF');
			return;
		}
		state.musicEnabled = true;
		startMusic();
		ui.musicBtn.textContent = 'Music Off';
		showToast('MUSIC ON');
	}

	function enterBossMode() {
		const level = currentLevel();
		state.bossActive = true;
		state.bossHpMax = level.bossHp;
		state.bossHp = level.bossHp;
		state.bossName = level.bossName;
		state.musicMode = 'boss';
		if (state.musicEnabled) {
			stopMusic();
			startMusic();
		}
		setMessage(`Boss muncul: ${level.bossName}`);
		shakeScreen(12);
		showToast('BOSS READY');
		updateHud();
	}

	function completeLevel() {
		const level = currentLevel();
		state.bossActive = false;
		state.missionsDone = 0;
		state.combo = 0;
		state.score += level.bossReward;
		state.energy = clamp(state.energy + 12, 0, 100);
		state.stress = clamp(state.stress - 8, 0, 100);
		state.level = Math.min(state.level + 1, levels.length + 1);
		state.gameWon = state.level > levels.length;
		state.bossHp = 0;
		state.bossHpMax = 0;
		state.bossName = '';
		state.musicMode = 'normal';
		if (state.musicEnabled) {
			stopMusic();
			startMusic();
		}
		setMessage(state.gameWon ? 'Semua level selesai. Kamu menang!' : `Level selesai: ${level.name}`);
		showToast(state.gameWon ? 'GAME CLEAR' : `LEVEL UP +${level.bossReward}`);
		shakeScreen(14);
		pulseMission();
		updateHud();
	}

	function showToast(text) {
		ui.toast.textContent = text;
		ui.toast.classList.remove('hidden');
		clearTimeout(showToast.timerId);
		showToast.timerId = setTimeout(() => ui.toast.classList.add('hidden'), 1800);
	}

	function setMessage(text) {
		state.message = text;
		updateHud();
	}

	function consumeTime(amount) {
		state.time = clamp(state.time - amount, 0, 24);
		shakeScreen(3);
		if (state.time <= 0) {
			setMessage('Hari selesai. Reset untuk mulai lagi.');
			showToast('WAKTU HABIS');
		}
	}

	function checkLevelProgress() {
		const level = currentLevel();
		if (!state.bossActive && state.missionsDone >= level.missionQuota) {
			enterBossMode();
		}
	}

	function completeMission() {
		const mission = currentMission();
		state.score += mission.points;
		state.energy = clamp(state.energy + mission.energy, 0, 100);
		state.stress = clamp(state.stress + mission.stress, 0, 100);
		consumeTime(mission.time);
		state.combo += 1;
		state.completed += 1;
		state.missionIndex += 1;
		state.missionsDone += 1;
		pulseMission();
		setMessage(`Misi selesai: ${mission.title}`);
		showToast(`+${mission.points} SKOR`);
		shakeScreen(10);
		checkLevelProgress();
		updateHud();
	}

	function nearbyMissionTile() {
		const mission = currentMission();
		const tile = mission.tile;
		const playerTiles = [
			tileAt(player.x + player.w / 2, player.y + player.h / 2),
			tileAt(player.x + player.w / 2, player.y + player.h / 2 - TILE),
			tileAt(player.x + player.w / 2 + TILE, player.y + player.h / 2),
			tileAt(player.x + player.w / 2 - TILE, player.y + player.h / 2),
			tileAt(player.x + player.w / 2, player.y + player.h / 2 + TILE)
		];
		return playerTiles.includes(tile);
	}

	function interact() {
		if (state.gameWon) return;
		const tile = tileAt(player.x + player.w / 2, player.y + player.h / 2);
		const mission = currentMission();
		const bossTile = currentLevel().bossTile;

		if (state.bossActive && (tile === bossTile || nearbyMissionTile())) {
			state.bossHp -= 1;
			state.score += 4;
			state.energy = clamp(state.energy - 4, 0, 100);
			state.stress = clamp(state.stress + 3, 0, 100);
			consumeTime(1);
			state.combo += 1;
			setMessage(`Menyerang boss ${state.bossName}`);
			showToast('HIT BOSS');
			shakeScreen(14);
			if (state.bossHp <= 0) {
				completeLevel();
			}
			updateHud();
			return;
		}

		if (!state.bossActive && (tile === mission.tile || nearbyMissionTile())) {
			completeMission();
			return;
		}

		if (tile === 's') {
			state.energy = clamp(state.energy + 8, 0, 100);
			state.stress = clamp(state.stress - 5, 0, 100);
			consumeTime(1);
			setMessage('Istirahat singkat.');
			showToast('REST +8');
			updateHud();
			return;
		}

		setMessage('Tidak ada aksi di sini. Cari lokasi misi.');
		showToast('CARI AREA MISI');
	}

	function move(dx, dy) {
		if (state.time <= 0 || state.gameWon) return;

		const nextX = player.x + dx;
		const nextY = player.y + dy;

		if (!rectHitsWall(nextX, player.y, player.w, player.h)) {
			player.x = nextX;
		}

		if (!rectHitsWall(player.x, nextY, player.w, player.h)) {
			player.y = nextY;
		}

		if (dx < 0) player.face = 'left';
		if (dx > 0) player.face = 'right';
		if (dy < 0) player.face = 'up';
		if (dy > 0) player.face = 'down';

		state.energy = clamp(state.energy - 0.12, 0, 100);
		state.stress = clamp(state.stress + 0.04, 0, 100);
		player.step += 1;
		player.bob = Math.sin(player.step / 4) * 2.5;
		player.moving = true;
		player.walkTimer = 12;
	}

	function drawTile(x, y, color) {
		ctx.fillStyle = color;
		ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
	}

	function drawStars() {
		ctx.save();
		ctx.fillStyle = 'rgba(255,255,255,0.35)';
		for (let i = 0; i < 30; i += 1) {
			const px = (i * 97 + Math.floor(performance.now() / 50)) % canvas.width;
			const py = (i * 53) % 180;
			ctx.fillRect(px, py, 2, 2);
		}
		ctx.restore();
	}

	function drawMap() {
		for (let row = 0; row < MAP.length; row += 1) {
			for (let col = 0; col < MAP[row].length; col += 1) {
				const tile = MAP[row][col];
				drawTile(col, row, SYMBOLS[tile] || '#0f172a');

				if (tile === 'w') {
					ctx.fillStyle = 'rgba(255,255,255,0.05)';
					ctx.fillRect(col * TILE + 2, row * TILE + 2, TILE - 4, 4);
				}

				if (tile !== 'w' && tile !== '.') {
					ctx.fillStyle = 'rgba(255,255,255,0.06)';
					ctx.fillRect(col * TILE + 8, row * TILE + 8, TILE - 16, TILE - 16);
				}
			}
		}
	}

	function drawBoss() {
		if (!state.bossActive) return;
		const center = getTileCenter(currentLevel().bossTile);
		if (!center) return;
		const bob = Math.sin(performance.now() / 180) * 3;
		const x = Math.floor(center.x - 16);
		const y = Math.floor(center.y - 18 + bob);

		ctx.fillStyle = 'rgba(127,29,29,0.5)';
		ctx.fillRect(x - 8, y + 34, 32, 6);
		ctx.fillStyle = '#ef4444';
		ctx.fillRect(x - 6, y - 2, 28, 28);
		ctx.fillStyle = '#f8fafc';
		ctx.fillRect(x - 2, y + 2, 20, 20);
		ctx.fillStyle = '#1f2937';
		ctx.fillRect(x + 1, y + 6, 4, 4);
		ctx.fillRect(x + 13, y + 6, 4, 4);
		ctx.fillStyle = '#fb7185';
		ctx.fillRect(x + 5, y + 14, 8, 3);
		ctx.fillStyle = 'rgba(244,63,94,0.18)';
		ctx.fillRect(x - 12, y - 12, 44, 44);
	}

	function drawMissionMarkers() {
		missions.forEach((mission, index) => {
			for (let row = 0; row < MAP.length; row += 1) {
				for (let col = 0; col < MAP[row].length; col += 1) {
					if (MAP[row][col] === mission.tile) {
						const active = index === state.missionIndex % missions.length;
						const glow = active ? 0.18 + Math.sin(performance.now() / 180) * 0.06 : 0.06;
						ctx.fillStyle = `rgba(255,255,255,${glow})`;
						ctx.fillRect(col * TILE + 6, row * TILE + 6, TILE - 12, TILE - 12);
						if (active) {
							ctx.fillStyle = 'rgba(56,189,248,0.12)';
							ctx.fillRect(col * TILE + 2, row * TILE + 2, TILE - 4, TILE - 4);
						}
						ctx.fillStyle = '#fff';
						ctx.font = '16px monospace';
						ctx.fillText(mission.icon, col * TILE + 8, row * TILE + 22);
					}
				}
			}
		});
	}

	function drawPlayer() {
		const x = Math.floor(player.x);
		const y = Math.floor(player.y + player.bob);
		const cycle = player.moving ? player.step + performance.now() / 70 : performance.now() / 240;
		const swing = Math.sin(cycle / 2) * (player.moving ? 3 : 1);
		const lift = Math.abs(Math.sin(cycle / 2)) * (player.moving ? 2 : 1);
		const shadowAlpha = 0.22 + Math.abs(player.bob) * 0.04;
		const trailAlpha = player.moving ? 0.16 : 0;

		ctx.fillStyle = `rgba(2,6,23,${shadowAlpha})`;
		ctx.fillRect(x + 5, y + player.h + 8, player.w - 6, 4);

		if (player.moving) {
			ctx.fillStyle = `rgba(56,189,248,${trailAlpha})`;
			ctx.fillRect(x - 3, y + 5, 14, 18);
			ctx.fillStyle = `rgba(14,165,233,${trailAlpha + 0.03})`;
			ctx.fillRect(x - 7, y + 8, 10, 12);
		}

		const headX = x + 6;
		const headY = y + 2 - lift * 0.25;
		ctx.fillStyle = '#f8fafc';
		ctx.fillRect(headX, headY, 12, 10);
		ctx.fillStyle = '#fbbf24';
		ctx.fillRect(headX + 2, headY + 1, 8, 2);
		ctx.fillStyle = '#0f172a';
		ctx.fillRect(headX + 3, headY + 4, 2, 2);
		ctx.fillRect(headX + 7, headY + 4, 2, 2);
		ctx.fillRect(headX + 5, headY + 7, 2, 1);

		const torsoY = y + 12 - lift * 0.2;
		ctx.fillStyle = '#38bdf8';
		ctx.fillRect(x + 5, torsoY, 14, 10);
		ctx.fillStyle = '#0ea5e9';
		ctx.fillRect(x + 7, torsoY + 2, 10, 2);

		ctx.fillStyle = '#94a3b8';
		ctx.fillRect(x + 4 + swing * 0.6, y + 12, 3, 8);
		ctx.fillRect(x + 17 - swing * 0.6, y + 12, 3, 8);

		ctx.fillStyle = '#1d4ed8';
		ctx.fillRect(x + 7 - swing * 0.5, y + 21, 4, 8 + lift * 0.5);
		ctx.fillRect(x + 13 + swing * 0.5, y + 21, 4, 8 - lift * 0.2);

		ctx.fillStyle = '#0f172a';
		ctx.fillRect(x + 6 - swing * 0.5, y + 29 + lift * 0.2, 5, 2);
		ctx.fillRect(x + 13 + swing * 0.5, y + 29 - lift * 0.1, 5, 2);

		if (state.missionFlash > 0) {
			ctx.fillStyle = 'rgba(34,197,94,0.14)';
			ctx.fillRect(x - 4, y - 4, player.w + 16, player.h + 16);
		}
	}

	function drawOverlayText() {
		ctx.fillStyle = 'rgba(15,23,42,0.72)';
		ctx.fillRect(12, 12, 420, 72);
		ctx.strokeStyle = 'rgba(255,255,255,0.12)';
		ctx.strokeRect(12, 12, 420, 72);
		ctx.fillStyle = '#e2e8f0';
		ctx.font = '12px monospace';
		ctx.fillText('WASD / Arrow untuk jalan', 24, 32);
		ctx.fillText('Space untuk interaksi', 24, 48);
		ctx.fillText(`Misi: ${currentMission().title}`, 24, 64);
		ctx.fillText(`Target: ${currentObjectiveText()}`, 24, 80);

		if (state.time <= 0) {
			ctx.fillStyle = 'rgba(2,6,23,0.8)';
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.fillStyle = '#fff';
			ctx.font = '20px monospace';
			ctx.fillText('WAKTU HABIS', canvas.width / 2 - 90, canvas.height / 2);
			ctx.font = '12px monospace';
			ctx.fillText('Tekan Restart', canvas.width / 2 - 70, canvas.height / 2 + 24);
		} else if (state.gameWon) {
			ctx.fillStyle = 'rgba(2,6,23,0.82)';
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.fillStyle = '#f8fafc';
			ctx.font = '20px monospace';
			ctx.fillText('LEVEL COMPLETE', canvas.width / 2 - 104, canvas.height / 2);
			ctx.font = '12px monospace';
			ctx.fillText('Tekan Restart untuk main lagi', canvas.width / 2 - 110, canvas.height / 2 + 24);
		}
	}

	function render() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
		const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;

		ctx.save();
		ctx.translate(shakeX, shakeY);
		drawStars();
		drawMap();
		drawBoss();
		drawMissionMarkers();
		drawPlayer();
		drawOverlayText();
		ctx.restore();

		ctx.save();
		ctx.fillStyle = 'rgba(255,255,255,0.03)';
		for (let y = 0; y < canvas.height; y += 4) {
			ctx.fillRect(0, y, canvas.width, 1);
		}
		ctx.restore();

		if (state.shake > 0) {
			state.shake = Math.max(0, state.shake - 0.6);
		}
		if (state.missionFlash > 0) {
			state.missionFlash -= 1;
		}
	}

	function tick() {
		let dx = 0;
		let dy = 0;
		let isMoving = false;

		if (keys.up) dy -= player.speed;
		if (keys.down) dy += player.speed;
		if (keys.left) dx -= player.speed;
		if (keys.right) dx += player.speed;

		if (dx !== 0 || dy !== 0) {
			isMoving = true;
			move(dx, dy);
		}

		if (player.walkTimer > 0) {
			player.walkTimer -= 1;
		}

		player.moving = isMoving || player.walkTimer > 0;
		if (!player.moving) {
			player.bob = Math.sin(performance.now() / 280) * 0.8;
		}

		state.energy = clamp(state.energy, 0, 100);
		state.stress = clamp(state.stress, 0, 100);
		updateHud();
		render();
		requestAnimationFrame(tick);
	}

	function resetGame() {
		player.x = 5 * TILE;
		player.y = 9 * TILE;
		player.face = 'down';
		player.bob = 0;
		player.step = 0;
		player.walkTimer = 0;
		state.time = 24;
		state.score = 0;
		state.energy = 100;
		state.stress = 0;
		state.combo = 0;
		state.missionIndex = 0;
		state.missionsDone = 0;
		state.bossActive = false;
		state.bossHp = 0;
		state.bossHpMax = 0;
		state.bossName = '';
		state.level = 1;
		state.gameWon = false;
		state.completed = 0;
		state.message = 'Jelajahi map untuk menyelesaikan misi.';
		state.shake = 0;
		state.missionFlash = 0;
		state.musicMode = 'normal';
		showToast('RESET');
		updateHud();
		if (state.musicEnabled) {
			stopMusic();
			startMusic();
		}
	}

	function moveFromButton(direction) {
		if (direction === 'up') move(0, -player.speed);
		if (direction === 'down') move(0, player.speed);
		if (direction === 'left') move(-player.speed, 0);
		if (direction === 'right') move(player.speed, 0);
	}

	window.addEventListener('keydown', (event) => {
		if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') keys.up = true;
		if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') keys.down = true;
		if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') keys.left = true;
		if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') keys.right = true;
		if (event.key === ' ' || event.key === 'Spacebar') interact();
	});

	window.addEventListener('keyup', (event) => {
		if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') keys.up = false;
		if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') keys.down = false;
		if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') keys.left = false;
		if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') keys.right = false;
	});

	canvas.addEventListener('click', () => interact());

	ui.moveButtons.forEach((button) => {
		button.addEventListener('click', () => moveFromButton(button.dataset.move));
	});

	ui.interactButtons.forEach((button) => {
		button.addEventListener('click', interact);
	});

	window.addEventListener('keydown', (event) => {
		if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
			event.preventDefault();
		}
	});

	ui.restartBtn.addEventListener('click', resetGame);
	ui.musicBtn.addEventListener('click', toggleMusic);
	ui.skipBtn.addEventListener('click', () => {
		if (state.gameWon) return;
		if (state.bossActive) {
			state.bossHp = 0;
			completeLevel();
			return;
		}
		state.missionsDone = currentLevel().missionQuota;
		checkLevelProgress();
		showToast('LEVEL SKIPPED');
	});
	ui.helpBtn.addEventListener('click', () => {
		showToast('MASUK AREA MISI, TEKAN SPACE');
		setMessage('Cari ikon misi di map.');
	});

	window.addEventListener('pointerdown', () => {
		armMusic();
	}, { once: true });

	updateHud();
	showToast('START');
	render();
	tick();
});