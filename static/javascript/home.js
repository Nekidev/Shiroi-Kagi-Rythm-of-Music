console.log(':D')

if (sessionStorage.getItem('IS_FULLSCREEN')) {
	toggleFullScreen()
}

const video = document.querySelector('#bg-video')
const songs = document.querySelector('#songs')
const loading_song = document.querySelector('#loading-song')
const song_title = document.querySelector('#song-title')

const btn_pause_song = document.querySelector('#btn-pause-song')

const s_progress = document.querySelector('#s-progress')

const tabs_content = document.querySelector('#tabs-content')
const tab_go_left = document.querySelector('#tab-go-left')
const tab_go_right = document.querySelector('#tab-go-right')

const open_settings_btn = document.querySelector('#open-settings')

const tips_text = document.querySelector('#tips-text')

var leaderboard = document.querySelector('#leaderboard')
var leaderboard_msg = document.querySelector('#leaderboard-msg')
var leaderboard_spinner = document.querySelector('#leaderboard-spinner')

var video_streaming_urls = {}

// Loads the last song played into the video element
if (window.localStorage.getItem('LAST_SONG_PLAYED')) {
	video.src = window.localStorage.getItem('LAST_SONG_PLAYED')
	video.currentTime = window.localStorage.getItem('LAST_SONG_POS')
	song_title.innerHTML = window.localStorage.getItem('LAST_SONG_TITLE')
} else {
	video.src = '/static/media/video/shaii.mp4';
	video.currentTime = 51.4;
}

var last_song_hovered = null
const b = setInterval(function() {
	if (video.readyState > 1) {
		//video.currentTime = 51.4;
		video.play();
		video.volume = .75;
		loading_song.style.marginLeft = '-39px'
		clearInterval(b);
	}
})

video.ontimeupdate = function() {
	s_progress.children[0].style.width = this.currentTime * 100 / this.duration + '%'
	// d - 100
	// c - x
}

function play() {
	video.pause()
}

function pause() {
	video.play()
}

btn_pause_song.onclick = function() {
	if (video.paused) {
		this.children[0].classList.add('fa-pause')
		this.children[0].classList.remove('fa-play')
		this.children[1].innerText = 'Pause'
		video.play()
	} else {
		this.children[0].classList.remove('fa-pause')
		this.children[0].classList.add('fa-play')
		this.children[1].innerText = 'Play'
		video.pause()
	}
}

async function getURL(url) {
	return await fetch(url)
}

function getDif(dif) {
	if (dif == 1) {
		return 'Easy'
	} else if (dif == 2) {
		return 'Normal'
	} else if (dif == 3) {
		return 'Hard'
	} else if (dif == 4) {
		return 'Insane'
	} else if (dif == 5) {
		return 'Crazy'
	}
}

getURL('https://Shiroi-Kagi-API.rafabradley.repl.co/api/song').then(data => {
	data = data.json().then(data => {
		for (song in data) {
			song = data[song]

			var song_e = document.createElement('div')
			song_e.classList.add('song')
			song_e.setAttribute('song-id', song.level_id)
			song_e.setAttribute('song-title', song.title)
			song_e.setAttribute('youtube-url', song.youtubeVideoUrl)
			
			var cover = document.createElement('div')
			cover.classList.add('cover')
			cover.style.backgroundImage = "url(" + song.thumbnail.url + ")"

			var text = document.createElement('div')
			text.classList.add('text')

			var title = document.createElement('div')
			title.classList.add('title')
			title.innerText = song.title

			var info = document.createElement('div')
			info.classList.add('info')
			info.innerHTML = JSON.parse(song.artists).join(', ') + ' &middot; ' + getDif(song.difficulty)

			text.appendChild(title)
			text.appendChild(info)
			song_e.appendChild(cover)
			song_e.appendChild(text)
			songs.appendChild(song_e)

			song_e.onmouseover = function() {
				if (last_song_hovered != this) {
					var audio = new Audio('/static/media/audio/sfx/sfx-2.wav')
					audio.volume = 1
					audio.play()
					last_song_hovered = this
				}
				
			}
			song_e.onclick = function() {
				
				tabs_enabled = true

				function getLoadingSpinner() {
					var e = document.createElement('div')
					e.classList.add('spinner')
					return e
				}

				function getLeaderboardHeader() {
					var e = document.createElement('div')
					e.classList.add('header')
					e.innerHTML = 'Leaderboard'
					return e
				}

				function getLeaderboardUser(u_name, pos) {
					var e = document.createElement('div')
					e.classList.add('user')

					var un = document.createElement('div')
					un.classList.add('username')
					un.innerHTML = u_name

					var p = document.createElement('div')
					p.classList.add('position')
					p.innerHTML = '#' + pos

					e.appendChild(un)
					e.appendChild(p)
					return e
				}

				leaderboard.style.opacity = 0
				leaderboard.style.zIndex = 0
				leaderboard_msg.style.opacity = 0
				leaderboard_msg.style.zIndex = 0
				leaderboard_spinner.style.opacity = 1
				leaderboard_spinner.style.zIndex = 1

				getJSON('https://Shiroi-Kagi-API.rafabradley.repl.co/api/song/' + this.getAttribute('song-id') + '/leaderboard', true).then(lb => {
					if (lb.length == 0) {
						leaderboard.style.opacity = 0
						leaderboard.style.zIndex = 0
						leaderboard_msg.style.opacity = 1
						leaderboard_msg.style.zIndex = 1
						leaderboard_msg.children[0].innerHTML = 'Nobody has played this level yet ¯\\_(ツ)_/¯'
						leaderboard_spinner.style.opacity = 0
						leaderboard_spinner.style.zIndex = 0
					} else {
						leaderboard.innerHTML = ''
						leaderboard.style.opacity = 1
						leaderboard.style.zIndex = 1
						leaderboard_msg.style.opacity = 0
						leaderboard_msg.style.zIndex = 0
						leaderboard_spinner.style.opacity = 0
						leaderboard_spinner.style.zIndex = 0
						leaderboard.appendChild(getLeaderboardHeader())
						var pos = 1
						for (u in lb) {
							try {
								u = lb[u]
								var e = getLeaderboardUser(u.userName, pos)
								leaderboard.appendChild(e)
								pos++
							} catch {
								continue;
							}
						}
					}
				})
				
				document.querySelector('#s-times-played').innerHTML = getLoadingSpinner().outerHTML
				document.querySelector('#s-times-completed').innerHTML = getLoadingSpinner().outerHTML
				document.querySelector('#s-best-score').innerHTML = getLoadingSpinner().outerHTML
				document.querySelector('#s-pressed-keys').innerHTML = getLoadingSpinner().outerHTML
				getJSON('https://Shiroi-Kagi-API.rafabradley.repl.co/api/song/' + this.getAttribute('song-id') + '/leaderboard/me', true).then(u => {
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
				restartAnimation(tips_text)
				song_title.innerText = this.getAttribute('song-title')
				window.localStorage.setItem('LAST_SONG_TITLE', this.getAttribute('song-title'))
				if (this.getAttribute('song-playing') == 'true') {
					setWindowUrl("https://shiroi-kagi-rythm-of-music.rafabradley.repl.co/song/" + this.getAttribute('song-id'))
				} else {
					for (s in songs.children) {
						try {
							songs.children[s].setAttribute('song-playing', 'false')
						} catch {
							continue
						}
					}

					video.src = ""
					video.style.opacity = 0
					loading_song.style.marginLeft = '0px'

					if (this.getAttribute('song-id') in video_streaming_urls) {
						video.src = video_streaming_urls[this.getAttribute('song-id')].videos.formats[video_streaming_urls[this.getAttribute('song-id') + '-v-count']].url
						window.localStorage.setItem('LAST_SONG_PLAYED', video_streaming_urls[this.getAttribute('song-id')].videos.formats[video_streaming_urls[this.getAttribute('song-id') + '-v-count']].url)
						startVideo()
					} else {
						getURL('https://shiroikagi-yt.rafabradley.repl.co/?v=' + this.getAttribute('youtube-url')).then(data => {
							data.json().then(data => {
								for (v in data.videos.formats) {
									var v_count = v
									v = data.videos.formats[v]
									if (v.audioQuality != 'AUDIO_QUALITY_LOW') {
										video.src = v.url
										video_streaming_urls[this.getAttribute('song-id')] = data
										video_streaming_urls[this.getAttribute('song-id') + '-v-count'] = v_count
										window.localStorage.setItem('LAST_SONG_PLAYED', v.url)
										startVideo()
										break
									} else {
										continue
									}
								}
							})
						})
					}

					this.setAttribute('song-playing', 'true')
				}
			}
		}
	})
})


function startVideo() {
	var b = setInterval(function() {
		if (video.readyState > 3) {
			btn_pause_song.children[0].classList.add('fa-pause')
			btn_pause_song.children[0].classList.remove('fa-play')
			btn_pause_song.children[1].innerText = 'Pause'
			video.play()
			video.currentTime = video.duration / 2
			video.volume = 0
			var vp = false
			var op = false
			var c = setInterval
			(function() {
				loading_song.style.marginLeft = '-39px'
				try {
					if (!video.paused && video.currentTime != vp) {
						var p = video.volume + 0.1
						video.volume = p
						video.style.opacity = p
					} else {
						vp = video.currentTime
					}
				} catch (err) {
					clearInterval(c)
				}
			}, 100)
			clearInterval(b)
		}
	}, Window.requestAnimationFrame)
}


var tabs_enabled = false


tab_go_left.onclick = function() {
	if (tabs_enabled) {
		var tabs = Array.from(tabs_content.children)
		tabs.reverse()

		var tab_found = false
		for (t in tabs) {
			t = tabs[t]
			if (tab_found) {
				t.classList.remove('leave-left')
				t.classList.remove('leave-right')
				t.classList.add('enter-left')
				t.setAttribute('tab-selected', 'true')
				t.style.zIndex = 1
				break
			}
			if (!tab_found && t.getAttribute('tab-selected') == 'true') {
				if (t == tabs[tabs.length - 1]) {
					let nt = tabs[0]
					nt.classList.remove('leave-left')
					nt.classList.remove('leave-right')
					nt.classList.add('enter-left')
					nt.setAttribute('tab-selected', 'true')
					nt.style.zIndex = 1
					// Fade the old selected tab
					t.classList.add('leave-right')
					t.setAttribute('tab-selected', 'false')
					tab_found = true
					t.classList.remove('enter-left')
					t.classList.remove('enter-right')
					t.style.zIndex = 0
					break
				}
				t.classList.add('leave-right')
				t.setAttribute('tab-selected', 'false')
				tab_found = true
				t.classList.remove('enter-left')
				t.classList.remove('enter-right')
				t.style.zIndex = 0
				continue
			}
		}
	} else {
		leaderboard_msg.children[0].animate([
			{
				transform: 'scale(1)'
			},
			{
				transform: 'scale(1.1)'
			},
			{
				transform: 'scale(1)'
			}
		], 300)
	}
}

tab_go_right.onclick = function() {
	if (tabs_enabled) {
		var tabs = Array.from(tabs_content.children)
		var tab_found = false
		for (t in tabs) {
			t = tabs[t]
			if (tab_found) {
				t.classList.remove('leave-left')
				t.classList.remove('leave-right')
				t.classList.add('enter-right')
				t.setAttribute('tab-selected', 'true')
				t.style.zIndex = 1
				break
			}
			if (!tab_found && t.getAttribute('tab-selected') == 'true') {
				if (t == tabs[tabs.length - 1]) {
					let nt = tabs[0]
					nt.classList.remove('leave-left')
					nt.classList.remove('leave-right')
					nt.classList.add('enter-right')
					nt.setAttribute('tab-selected', 'true')
					nt.style.zIndex = 1
					// Fade the old selected tab
					t.classList.add('leave-left')
					t.setAttribute('tab-selected', 'false')
					tab_found = true
					t.classList.remove('enter-left')
					t.classList.remove('enter-right')
					t.style.zIndex = 0
					break
				}
				t.classList.add('leave-left')
				t.setAttribute('tab-selected', 'false')
				tab_found = true
				t.classList.remove('enter-left')
				t.classList.remove('enter-right')
				t.style.zIndex = 0
				continue
			}
		}
	} else {
		leaderboard_msg.children[0].animate([
			{
				transform: 'scale(1)'
			},
			{
				transform: 'scale(1.1)'
			},
			{
				transform: 'scale(1)'
			}
		], 300)
	}
}

open_settings_btn.onclick = function() {
	window.localStorage.setItem('LAST_SONG_POS', video.currentTime)
	window.localStorage.setItem('LAST_SONG_TITLE', song_title.innerHTML)
	setWindowUrl('/settings')
}