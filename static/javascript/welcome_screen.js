const video = document.querySelector('#bg-video')
const loading = document.querySelector('#loading')
const main_content = document.querySelector('#main-content')
const fullscreen_btn = document.querySelector('#fullscreen-btn')

var authed = null
var authed_api = null
var can_interact = false
var song_title = null
var video_loaded_once = false

var was_authed = false

video.disableRemotePlayback = true

if (window.location.href.includes('?err=auth')) {
	alert('Authentication error. Please try again.')
}

getJSON('/api/auth/is-authed').then(auth => {
	authed = auth.isAuthenticated
})

getJSON('https://Shiroi-Kagi-API.rafabradley.repl.co/api/auth/is-authed', true).then(auth_a => {
	authed_api = auth_a.isAuthenticated
})

function loadRandomSong() {
	getJSON('https://Shiroi-Kagi-API.rafabradley.repl.co/api/song/random').then(song => {
		let youtubeUrl = song.youtubeUrl
		song_title = song.title
		getJSON('https://shiroikagi-yt.rafabradley.repl.co/?v=' + youtubeUrl).then(response => {
			let vids = response.videos.formats
			for (v in vids) {
				v = vids[v]
				if (v.audioQuality != 'AUDIO_QUALITY_LOW') {
					video.src = v.url
				}
			}
		})
		for (style in song.video_style) {
			console.log(style)
			video.style.setProperty(style, song.video_style[style])
		}
	})
}
loadRandomSong()

video.onloadeddata = function() {
	if (video.readyState > 2 && !video_loaded_once) {
		video_loaded_once = true
		console.log('The video is ready! :D')
		loading.style.opacity = 0
		video.currentTime = video.duration / 2
		video.volume = 0
		var k = setInterval(
			function() {
				if (video.volume != 1) {
					try {
						video.volume += .1
					} catch {
						clearInterval(k)
					}
				} else {
					clearInterval(k)
				}
			},
			200
		)
		main_content.style.backgroundColor = '#0003'
		main_content.children[0].style.opacity = 1
		video.play()
		setTimeout(function() {
			can_interact = true
		}, 4000)
	} else if (video.readyState > 2) {
		video.play()
	}
}

video.onended = loadRandomSong

window.onkeydown = function() {
	if (can_interact) {
		if (authed != null && authed && authed_api != null && authed_api) {
			was_authed = true
			onAuthCompleted()
		} else {
			was_authed = false
			authenticate(onAuthCompleted)
		}
	}
}

function onAuthCompleted() {
	main_content.animate([
		{
			backgroundColor: "#0003"
		},
		{
			backgroundColor: "#000"
		}
	], {
		duration: 1000,
		delay: 0,
		fill: "forwards"
	})
	main_content.children[0].animate([
		{
			opacity: 1
		},
		{
			opacity: 0
		}
	], {
		duration: 1000,
		delay: 0,
		fill: "forwards"
	})
	loading.classList.add('l')
	setTimeout(
		function() {
			loading.style.opacity = 1
		},
		1000
	)
	var vi = setInterval(function() {
		if (video.volume > .3) {
			video.volume -= .1
		} else {
			clearInterval(vi)
		}
	}, 100)
	var loc = ''
	if (authed != null && authed && authed_api != null && authed_api) {
		loc = '/song'
	} else {
		loc = '/tutorial'
	}
	setTimeout(function() {
		localStorage.setItem('LAST_SONG_PLAYED', video.currentSrc)
		localStorage.setItem('LAST_SONG_POS', video.currentTime)
		localStorage.setItem('LAST_SONG_TITLE', song_title)
		window.location.href = loc
	}, 2000)
}

// Toggle fullscreen with button
fullscreen_btn.onclick = function() {
	toggleFullScreen()
}

// Change the fullscreen button icon on fullscreen change
document.onfullscreenchange = function() {
	if (!document.fullscreenElement) {
		try {
			sessionStorage.removeItem('IS_FULLSCREEN')
		} catch {
			null
		}
		fullscreen_btn.children[0].classList.add('fa-expand')
		fullscreen_btn.children[0].classList.remove('fa-compress')
	} else {
		sessionStorage.setItem('IS_FULLSCREEN', 'true')
		fullscreen_btn.children[0].classList.add('fa-compress')
		fullscreen_btn.children[0].classList.remove('fa-expand')
	}
}