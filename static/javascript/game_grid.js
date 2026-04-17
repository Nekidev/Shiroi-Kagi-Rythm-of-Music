const game_keys = document.querySelector("#game-keys")
var key_timeouts = []

var game_keys_ids = []
var last_key_id = 0

var current_points = 0
var keys_pressed = 0

var points_el = document.querySelector('#current-points')
const points = document.querySelector('#points')
const points_anim = document.querySelector('#points-anim')

var keyCheckLoop = null // This loop will be a setInterval ID that will check if the key has expired. If the key has expired, then it wil clear itself and the loop will be restarted when the game is played again.


function loadGameKeys(level_data) {
	for (map in level_data.level.maps) {
		map = level_data.level.maps[map]
		loadKeyMapIntoScreen(map)
	}
	// Start the keyCheckLoop. This will check if the player has lost.
	keyCheckLoop = setInterval(function() {
		ct = getCurrentTime()
		for (key in game_keys.children) {
			try {
				key = game_keys.children[key]
				var expires = key.getAttribute('expires')
				if (ct >= expires && getComputedStyle(key).opacity != 0) {
					// The player has lost, because the video current time is bigger than the expiry time.
					playerLost(key.id)
				}
			} catch {
				continue;
			}
		}
	}, Window.requestAnimationFrame)
}


function playerLost(key_id) {
	updatePlayerStats()
	is_game_playing = false
	window.clearInterval(keyCheckLoop)
	keyCheckLoop = null
	// Stops the game and shows a message saying that the player has lost.
	console.log('The player lost because he did not click #' + key_id + ' on time');
	pauseKeys();
	let i = setInterval(function() {
		if (video.volume > 0 && !is_game_playing) {
			try {
				video.volume -= 0.1
			} catch {
				window.clearInterval(i)
			}
		} else if (is_game_playing) {
			video.volume = 1
			window.clearInterval(i)
		} else {
			window.clearInterval(i)
		}
	}, 200)
	game_content.classList.remove('show')
	lost_screen.style.opacity = 1
	lost_screen.classList.add('show')
}


// Load certain map (array of keys) and display them on screen at time
function loadKeyMapIntoScreen(map) {
	for (key in map.keys) {
		key = map.keys[key]
		var key_obj = generateKey(key.letter)
		applyStylesToKey(key, key_obj)
		positionateKey(key, key_obj, map)
		game_keys.appendChild(key_obj)
	}
}

// Apply styles to key following the api response. `key` is the api object and `key_obj` is the html element/object
function applyStylesToKey(key, key_obj) {
	for (s in key.styles) {
		key_obj.style[s] = key.styles[s]
	}
}

function fixKeyPosError(pos) {
	return pos.toString().replace('top', '').replace('center', '').replace('bottom', '').replace('left', '').replace('right', '')
}

// Positionate the key in the grid and set the `expires` attribute to the key
function positionateKey(key, key_obj, map) {
	key_obj.style.setProperty('--pos-top', fixKeyPosError(key.position.top))
	key_obj.style.setProperty('--pos-left', fixKeyPosError(key.position.left))
	key_obj.style.setProperty('--pos-top-p', fixKeyPosError(key.position.top) + '%')
	key_obj.style.setProperty('--pos-left-p', fixKeyPosError(key.position.left) + '%')
	key_obj.style.setProperty('--key-show-speed', key.speed.start + 's')
	key_obj.style.setProperty('--key-hide-speed', key.speed.end + 's')
	key_obj.style.setProperty('--key-show-delay', key.start_at + map.start_at + 's')
	key_obj.setAttribute('expires', key.speed.start + key.start_at + key.duration + map.start_at)
}

// Create a new key to display on the screen. This returns a new div.key#key-? node that has to be added to the `game_keys` object.
function generateKey(letter) {
	var key = document.createElement('div')
	key.classList.add('key')
	key.classList.add('adding')
	key.id = 'key-' + last_key_id
	game_keys_ids.push(last_key_id)
	last_key_id++

	var fg = document.createElement('div')
	fg.classList.add('fg')

	var fg_name = document.createElement('div')
	fg_name.classList.add('name')
	fg_name.innerText = letter

	var bg = document.createElement('div')
	bg.classList.add('bg-animation')
	
	var bg_name = document.createElement('div')
	bg_name.classList.add('name')
	bg_name.innerText = letter

	fg.appendChild(fg_name)
	bg.appendChild(bg_name)
	key.appendChild(fg)
	key.appendChild(bg)

	return key
}


// Plays the game key animations if they were paused.
function playKeys() {
	game_keys.classList.remove('animation-paused')
}

// I wonder what this does
function pauseKeys() {
	game_keys.classList.add('animation-paused')
}

// Delete all keys and clears the key_timeouts loops and the keyCheckLoop interval.
function deleteKeys() {
	game_keys.innerHTML = ''
	for (timeout in key_timeouts) {
		window.clearTimeout(key_timeouts[timeout])
	}
	window.clearInterval(keyCheckLoop)
	keyCheckLoop = null
}


// Checks if the key pressed was actually the one that needed to be pressed. This only works for the first key of the list.
function keyPressed(key) {
	keys_pressed += 1
	var key_id = game_keys_ids[0]
	k = document.querySelector('#key-' + key_id)
	if (k.children[0].children[0].innerHTML.toLowerCase() == key.toLowerCase() && getComputedStyle(k).opacity != 0) {
		game_keys_ids = removeFromArray(key_id, game_keys_ids)
		animateKeyOut('key-' + key_id)
		let ct = getCurrentTime()
		let exp = k.getAttribute('expires') 
		let kst = parseInt(k.style.getPropertyValue('--key-show-delay').replace('s', ''))
		let time_left = exp - ct // The time missing before the key expired
		let total_time = exp - kst // The total time that the user had to press the key
		// tt - 100
		// tl - x
		let percentage = Math.ceil(time_left * 100 / total_time)
		current_points += percentage
		animPoints('+' + percentage)
		points_el.innerHTML = '0'.repeat(5 - current_points.toString().length) + current_points
	} else {
		current_points -= 30
		if (current_points < 0) {
			playerLost()
		} else {
			points_el.innerHTML = '0'.repeat(5 - current_points.toString().length) + current_points
			animPoints('-30')
		}
	}
}

// The key was pressed on time. This function animates it out and deletes it after the animation finishes.
function animateKeyOut(key_id) {
	var key = document.querySelector('#' + key_id.toLowerCase())
	key.classList.remove('adding')
	key.classList.add('removing')
	setTimeout(
		function() {
			key.remove()
		},
		getComputedStyle(key).getPropertyValue('--key-show-speed').replace('s', '') * 1000
	)
}


function animPoints(p) {
	points.classList.remove('anim')
	points.offsetHeight;
	points.classList.add('anim')
	points_anim.innerHTML = p
}