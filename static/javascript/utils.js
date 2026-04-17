function removeFromArray(item, array) {
	const index = array.indexOf(item);
	if (index > -1) {
		array.splice(index, 1);
	}
	return array
}

async function getJSON(url, cookies=false) {
	var creds
	if (cookies) {
		creds = {
			credentials: "include"
		}
	} else {
		creds = {}
	}
	creds['Cache-Control'] = 'no-cache'
  	const response = await fetch(url, creds);
  	return response.json(); // get JSON from the response 
}

function restartAnimation(e) {
	e.style.animation = 'none'
	e.offsetHeight
	e.style.animation = null
}

const alpha = Array.from(Array(26)).map((e, i) => i + 65);
const alphabet = alpha.map((x) => String.fromCharCode(x).toLowerCase());


function setWindowUrl(url) {
	var ls = document.querySelector('#loading-screen')
	ls.style.display = null;
	ls.animate([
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
	var i = setInterval(function() {
		if (video.volume > .3) {
			try {
				video.volume -= .1;
			} catch {
				video.volume = .3
				clearInterval(i)
			}
		} else {
			clearInterval(i)
		}
	}, 100)
	setTimeout(function() {
		try {
			localStorage.setItem('LAST_SONG_POS', video.currentTime)
			localStorage.setItem('LAST_SONG_PLAYED', video.currentSrc)
		} catch {}
		window.location.href = url
	}, 1000)
}