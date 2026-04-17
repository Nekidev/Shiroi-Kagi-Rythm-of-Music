const video = document.querySelector('#bg-video')

const tabs = document.querySelector('#tabs')
const tabs_content = document.querySelector('#tabs-content')

const go_back = document.querySelector('#go-back')
const log_out_btn = document.querySelector('#log-out-btn')

video.src = window.localStorage.getItem('LAST_SONG_PLAYED')

video.onloadeddata = function() {
	if (video.readyState > 2) {
		video.volume = .25
		video.currentTime = window.localStorage.getItem('LAST_SONG_POS')
		video.play()
	}
}

go_back.onclick = function() {
	window.localStorage.setItem('LAST_SONG_POS', video.currentTime)
	history.back();
}

for (tab_btn in tabs.children) {
	tab_btn = tabs.children[tab_btn]
	tab_btn.onclick = function() {
		let tab_id = this.innerText.trim().toLowerCase() + '-tab'
		for (tab in tabs_content.children) {
			try {
				tab = tabs_content.children[tab]
				if (tab.id != tab_id) {
					tab.style.opacity = '0'
					tab.style.zIndex = 0
				} else {
					tab.style.opacity = '1'
					tab.style.zIndex = 1
				}
			} catch {
				continue
			}
		}
	}
}

log_out_btn.onclick = function() {
	alert("I literally spent like 5 minutes searching how to log out replit users but I found anything, so the button is just for decoration. Do u like the style?")
}

for (pb in document.getElementsByTagName('input')) {
	try {
		pb = document.getElementsByTagName('input')[pb]
		if (pb.getAttribute('type') == 'range') {
			pb.style.background = `linear-gradient(to right, white 0%, white ${(pb.value-pb.min)/(pb.max-pb.min)*100}%, #0004 ${(pb.value-pb.min)/(pb.max-pb.min)*100}%, #0004 100%)`
			pb.oninput = function() {
				this.style.background = `linear-gradient(to right, white 0%, white ${(this.value-this.min)/(this.max-this.min)*100}%, #0004 ${(this.value-this.min)/(this.max-this.min)*100}%, #0004 100%)`
			}
		}
	} catch {}
}

function resetDefaultSettings(after) {
	getJSON('/api/settings/default', true).then(d => {
		after(d)
	})
}

document.querySelector('#reset-btn').onclick = function() {
	this.innerHTML = 'Saving...';
	resetDefaultSettings(
		function() {
			document.querySelector('#reset-btn').innerHTML = 'Reset default'
		}
	)
}