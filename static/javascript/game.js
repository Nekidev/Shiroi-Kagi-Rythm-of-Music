// I'm not gonna comment what each variable does. Sorry D:
var bg_video = document.getElementById('bg-video')
var video = bg_video
var start_game = document.getElementById('start-game')
var start_game_btn = document.getElementById('start-game-btn')

var game_content = document.getElementById('game-content')
var pause_screen = document.querySelector('#pause-screen')

var timer = document.getElementById('timer')
var progress_bar = document.getElementById('progress-bar')
var game_counter = document.querySelector('#game-counter')

var fps_display = document.querySelector('#fps')

var top_bar = document.getElementById('top-bar')
var top_bar_gradient = document.getElementById('top-bar-gradient')
var top_bar_container = document.getElementById('top-bar-container')

var pause_btn = document.querySelector('#pause-btn')
var play_btn = document.querySelector('#play-btn')
var restart_btn = document.querySelector('#restart-btn')
var fullscreen_btn = document.querySelector("#fullscreen-btn")

var audio_visualizer = document.querySelector("#visualizer")

var go_back = document.querySelector('#go-back')
var p_go_back = document.querySelector('#p-go-back')
var btn_go_back = document.querySelector('#go-back-btn')

var lost_screen = document.querySelector('#lost-screen')
var lost_restart_game = document.querySelector('#lost-restart-game')
var lost_go_back = document.querySelector('#lost-go-back')

var level_completed_screen = document.querySelector('#level-ended-screen')
var level_completed_msg = document.querySelector('#lvl-completed-msg')
var level_completed_content = document.querySelector('#lvl-completed-content')
var level_completed_actions = document.querySelector('#lvl-completed-actions')


var is_video_displayed = false
var is_game_playing = false
var video_loaded = false

var level_data = false

// Json variables that will be executed from string
var VIDEO_START
var VIDEO_END
var VIDEO_DURATION
var VIDEO_OFFSET_START = 0
var VIDEO_OFFSET_END = 0

var level_anims = false

const getBase64 = async url => {
	const response = await fetch(url);
	return response.text();
}

// Gets the video duration. This is not the same as `video.duration` as this function takes into account the `offset` and the `offset_end` values from the API response.
function getDuration() {
	let d = video.duration
	let start_offset = level_data.song.offset
	let end_offset = level_data.song.offset_end
	if (start_offset) {
		d -= start_offset
	}
	if (end_offset) {
		d -= end_offset
	}
	return d
}

// The same as `getDuration()` but for the current time.
function getCurrentTime() {
	let ct = video.currentTime
	let start_offset = level_data.song.offset
	if (start_offset) {
		ct -= start_offset
	}
	return ct
}

// The song id. Taken from the url
var SONG_SLUG = window.location.pathname.split('/').reverse()[0]

// Gets the API data, gets the youtube video urls and sets the video_loaded (after selecting the best option) and the level_data.
getJSON("https://Shiroi-Kagi-API.rafabradley.repl.co/api/song/" + SONG_SLUG).then(data => {
	level_data = data
	let offset_e = data.song.offset_end
	let offset_s = data.song.offset
	document.title = data.song.name + ' | Shiroi Kagi'
	level_completed_actions.children[0].innerHTML = data.song.name
	document.querySelector('#song-name').innerText = data.song.name
	document.querySelector('#game-song-name').innerText = data.song.name
	VIDEO_OFFSET_START = offset_s ? offset_s : 0
	VIDEO_OFFSET_END = offset_e ? offset_e : 0
	level_anims = data.level.animations
	let video_style = level_data.song.video_style
	try {
		for (s in video_style) {
			video.style.setProperty(s, video_style[s])
		}
	} catch {
		console.log('No video custom style set')
	}
	// Gets the youtube video from the url gotten from the api response
	getJSON('https://shiroikagi-yt.rafabradley.repl.co/?v=' + level_data.song.youtubeVideoUrl).then(data => {
		video.setAttribute('poster', data.thumbnails[data.thumbnails.length - 1].url)
		for (v in data.videos.formats) {
			v = data.videos.formats[v]
			// Check the audio quality.
			if (v.audioQuality != 'AUDIO_QUALITY_LOW') {
				video.src = v.url
				break;
			}
		}
	})
})

getJSON('https://Shiroi-Kagi-API.rafabradley.repl.co/api/song/' + SONG_SLUG + '/leaderboard/me', true).then(u => {
	if (u.isListed === undefined) {
		document.querySelector('#s-times-played').innerHTML = u.timesPlayed
		document.querySelector('#s-times-completed').innerHTML = u.timesCompleted
		document.querySelector('#s-best-score').innerHTML = u.score
		document.querySelector('#s-pressed-keys').innerHTML = u.pressedKeys
	} else {
		document.querySelector('#s-times-played').innerHTML = 0
		document.querySelector('#s-times-completed').innerHTML = 0
		document.querySelector('#s-best-score').innerHTML = 0
		document.querySelector('#s-pressed-keys').innerHTML = 0
	}
})

// Starts the game when the button on the bottom right of the start-game div. This checks that the video and level are loaded and moves the video currentTime to the `offset` of the `level_data.song.offset`
start_game_btn.onclick = function() {
	if (level_data && bg_video.readyState > 2 && video_loaded) {
		// The video has loaded so the game starts
		start_game.classList.add('anim')
		game_content.classList.add('show')
		game_content.style.zIndex = 1
		if (level_data.song.offset) {
			video.currentTime = level_data.song.offset
		} else {
			video.currentTime = 0
		}
		bg_video.play()
		is_game_playing = true
		//loadAudioVisualizer(1)
		loadGameKeys(level_data)
		setTimeout(showTopBar, 3000)
		video.volume = 1
		document.documentElement.requestFullscreen();
	} else {
		// The video hasn't finished loading so an error message is displayed in the button
		if (level_data == false) {
			this.innerText = "Error"
		} else {
			this.innerText = 'Loading...'
		}
	}
}

// Pause button click
pause_btn.onclick = function() {
	if (is_game_playing) {
		is_game_playing = false
		pauseGame()
	}
}

// Play button click
play_btn.onclick = function() {
	if (!is_game_playing) {
		is_game_playing = true
		playGame()
	}
}

// Restart button click
restart_btn.onclick = function() {
	if (!is_game_playing) {
		is_game_playing = true
		setTimeout(
			function() {
				play_btn.style.display = null
			},
			1000
		)
		restartGame()
	}
}

// Restart button click (Lost screen)
lost_restart_game.onclick = function() {
	if (!is_game_playing) {
		is_game_playing = true
		lost_screen.style.opacity = 0
		//lost_screen.style.zIndex = 0
		setTimeout(
			function() {
				lost_screen.classList.remove('show')
			},
			1000
		)
		restartGame()
	}
}

// Back to menu button click (Lost screen)
lost_go_back.onclick = function() {
	window.location.href = '/song'
}

// Toggle fullscreen
fullscreen_btn.onclick = function() {
	toggleFullScreen()
}

// Change the fullscreen button icon on fullscreen change
document.onfullscreenchange = function() {
	if (!document.fullscreenElement) {
		fullscreen_btn.querySelector('span').innerHTML = 'fullscreen'
	} else {
		fullscreen_btn.querySelector('span').innerHTML = 'fullscreen_exit'
	}
}

// Loads video data when video is loaded
var b = setInterval(
	function() {
		if (bg_video.readyState >= 2) {
			// Set video api variables (not the web api, the shiroikagi api XD)
			video.classList.add('loaded')
			VIDEO_DURATION = getDuration()
			VIDEO_START = VIDEO_OFFSET_START
			VIDEO_END = video.currentTime - VIDEO_OFFSET_END
			level_anims = renderAnims(level_anims)
			start_game_btn.innerHTML = "Start Game"
			video.volume = .3
			video.currentTime = video.duration / 2
			video.play()
			video_loaded = true
			// Just wanted to leave a line but not empty so I wrote this :D
			is_video_displayed = true
			clearInterval(b)
		}
	},
	200
)

// Disables remote playbackk (controls) for the video
bg_video.disableRemotePLayback = true;

// The video has started loading
bg_video.onwaiting = function() {
	var are_keys_paused = true;
	pauseKeys()
	while (bg_video.readyState > 2) {
		continue
	}
	are_keys_paused = false;
	playKeys()
}

// Remove the start game screen after the animation has ended
start_game.addEventListener('animationend', function(ev) {
	if (ev.animationName == 'start-game-anim') {
		this.style.display = 'none'
	}
})

// Listener for when the video current time has ended
bg_video.ontimeupdate = function() {
	if (is_game_playing) {
		setTime()
		onTimeChange()
	}
}

// A key was pressed. Makes all the checks for the game
document.onkeydown = function(event) {
	const keyName = event.key
	console.log('Key pressed: ' + keyName)
	if (alphabet.includes(keyName.toLowerCase())) {
		keyPressed(keyName)
	}
}

// Changes the progress bar progress and the timer value to the current video position
function setTime() {
	let ct = getCurrentTime()
	let d = getDuration()
	let minutes = Math.floor(ct / 60)
	let seconds = Math.floor(ct - minutes * 60)
	let minuteValue
	let secondValue

	minuteValue = minutes + ''

	if (seconds < 10) {
		secondValue = '0' + seconds
	} else {
		secondValue = seconds
	}

	let mediaTime = minuteValue + ':' + secondValue
	timer.textContent = mediaTime

	var percentage = ct / d * 100
	progress_bar.style.width = percentage + 'vw'
}

function onTimeChange() {
	let ct = getCurrentTime() // In seconds
	let d = getDuration()
	if (ct >= d) {
		video.pause()
		if (is_game_playing) {
			onLevelEnded()
		}
	}
	checkAnims()
}

// Sets what happens when the level is over and the user has completed it
function onLevelEnded() {
	console.log('Level ended :D')
	updatePlayerStats(true)
	is_game_playing = false
	game_content.classList.remove('show')
	video.animate([
		{
			opacity: 1
		},
		{
			opacity: 0
		},
		{
			opacity: 1
		}
	], 2000)
	setTimeout(function() {
		video.currentTime = video.duration / 2
		video.play()
		video.volume = .3
	}, 1000)
	level_completed_screen.style.opacity = 1
	level_completed_screen.style.zIndex = 1
	setTimeout(function() {
		level_completed_msg.style.opacity = 0
	}, 3000)
	setTimeout(function() {
		level_completed_content.style.opacity = 1
	}, 3500)
	setTimeout(function() {
		let i = 0
		var pi = setInterval(function() {
			i++
			var p = Math.floor(current_points / 40 * i)
			level_completed_content.children[1].innerHTML = p
			if (i == 40) {
				clearInterval(pi)
			}
		}, 50)
	}, 4000)
	setTimeout(function() {
		level_completed_content.animate([
			{
				opacity: 1
			},
			{
				opacity: 0
			},
			{
				opacity: 1
			}
		], 1000)
	}, 8000)
	setTimeout(function() {
		level_completed_content.children[0].innerHTML = 'Keys pressed'
		level_completed_content.children[1].innerHTML = '0'
	}, 8500)
	setTimeout(function() {
		let i = 0
		var pi = setInterval(function() {
			i++
			var p = Math.floor(keys_pressed / 40 * i)
			level_completed_content.children[1].innerHTML = p
			if (i == 40) {
				clearInterval(pi)
			}
		}, 50)
	}, 9000)
	setTimeout(function() {
		level_completed_content.animate([
			{
				opacity: 1
			},
			{
				opacity: 0
			}
		], {
			duration: 500,
			fill: "forwards"
		})
	}, 13000)
	setTimeout(function() {
		level_completed_actions.style.display = null
		level_completed_actions.animate([
			{
				opacity: 0
			},
			{
				opacity: 1
			}
		], {
			duration: 1000,
			fill: "forwards"
		})
	}, 13500)
	setTimeout(function() {
		level_completed_actions.children[0].animate([
			{
				bottom: '0vh'
			},
			{
				bottom: '50vh'
			}
		], {
			duration: 500,
			fill: "forwards",
			easing: "ease"
		})
		level_completed_actions.children[1].animate([
			{
				opacity: 0
			},
			{
				opacity: 1
			}
		], {
			duration: 500,
			fill: "forwards",
			easing: "ease"
		})
	}, 15000)
}

// animates the underline below the title text on the game screen
function showTopBar() {
	top_bar_gradient.style.width = top_bar_container.offsetWidth + 'px'
	top_bar.classList.add('anim')
}

// Sets the topbar width to 100%
top_bar.onanimationend = function(ev) {
	if (ev.animationName == 'expand-top-bar-anim') {
		top_bar_gradient.style.width = '100%'
	}
}

// I wonder what this does
function pauseGame() {
	game_content.classList.remove('show')
	pause_screen.style.zIndex = 1
	pause_screen.style.opacity = 1
	pauseKeys()
	bg_video.pause()
}

// I wonder what this does
function playGame() {
	game_content.classList.add('show')
	pause_screen.style.zIndex = 0
	pause_screen.style.opacity = 0
	play_btn.style.display = 'flex'
	playKeys()
	document.documentElement.requestFullscreen();
	bg_video.play()
}

// I also wonder what this does
function restartGame() {
	points_el.innerHTML = '0'.repeat(5)
	current_points = 0
	game_keys_ids = []
	last_key_id = 0
	game_content.classList.add('show')
	pause_screen.style.zIndex = 0
	pause_screen.style.opacity = 0
	video.playbackRate = 1
	document.documentElement.requestFullscreen();
	video.volume = 1
	if (level_data.song.offset) {
		video.currentTime = level_data.song.offset
	} else {
		video.currentTime = 0
	}
	deleteKeys()
	loadGameKeys(level_data)
	bg_video.play()
	top_bar.classList.remove('anim')
	setTimeout(showTopBar, 3000)
	game_keys.classList.remove('animation-paused')
}

const times = [];
let fps;

// Calculates the FPS and displays it on the FPS: 60 message on the borrom left of the screen
function refreshLoop() {
  window.requestAnimationFrame(() => {
    const now = performance.now();
    while (times.length > 0 && times[0] <= now - 1000) {
      times.shift();
    }
    times.push(now);
    fps_display.innerText = "FPS: " + times.length;
    refreshLoop();
  });
}

refreshLoop();

// Go back to the menu
function goBack() {
	window.location.href = 'https://Shiroi-Kagi-Rythm-of-Music.rafabradley.repl.co/song'
}

go_back.onclick = goBack
p_go_back.onclick = goBack
btn_go_back.onclick = goBack


function updatePlayerStats(completed = "") {
	if (completed.toString().length != 0) {
		completed = 'true'
	} else {
		completed = 'false'
	}
	getJSON('https://Shiroi-Kagi-API.rafabradley.repl.co/api/song/' + SONG_SLUG + '/update?keysPressed=' + keys_pressed + '&score=' + current_points + '&completed=' + completed, true).then(r => {})
}