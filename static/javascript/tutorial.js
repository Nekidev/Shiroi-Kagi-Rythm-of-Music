var video = document.querySelector('video')
var message = document.querySelector('#popup-message')

var tutorial = [
	"Hey there! Welcome to the tutorial. You'll learn how to play, so pay attention!",
	"The game consists of clicking the keys that appear in the screen...",
	"Click the fastest you can to get more points, but don't waste too much time because you'll lose.",
	"Don't get to zero points either!",
	"The fastest you click, the more points you get, but if you click a key that is not the one you have to, then you'll lose 30 points. If you missclicked, don't waste too much time! Click the right key before it disappears.",
	"Click them in the right order. If an \"A\" appears first and then a \"C\" (for example), click first the A and then the C. Clicking the wrong key will make you lose points.",
	"There won't be two keys appearing at the same time. Pay attention!",
	"Also, the keys in the screen follow patterns. If you learn them correctly, then you will be able to complete the level faster and get a better score in the leaderboard!",
	"The leaderboard...",
	"The place where the heros are listed...",
	"Get the highest score to get to the top and be the best!",
	"Good luck... :D"
]

var tutorial_pos = 0

video.src = localStorage.LAST_SONG_PLAYED
video.onloadeddata = function() {
	if (this.readyState > 2) {
		this.currentTime = localStorage.LAST_SONG_POS
		this.play()
		this.volume = .3
	}
}

function loadTutorialMessage() {
	message.innerHTML = tutorial[tutorial_pos]
}

function tutorialNext() {
	if (tutorial_pos != tutorial.length - 1) {
		tutorial_pos++
		loadTutorialMessage()
	} else {
		setWindowUrl('/song')
	}
}

function tutorialBack() {
	if (tutorial_pos != 0) {
		tutorial_pos--
		loadTutorialMessage()
	}
}

function tutorialEnd() {
	setWindowUrl('/song')
}