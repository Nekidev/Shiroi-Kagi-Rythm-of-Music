function renderAnims(anims) {
	var res = []
	for (a in anims) {
		a = anims[a]
		let at = eval(a.at)
		a.at = at
		a.hasPlayed = false
		res.push(a)
	}
	return res
}

function checkAnims() {
	let ct = getCurrentTime()
	for (a in level_anims) {
		let anim_indx = a // Animation index in level_anims array, so if the animation is played, then it can be removed from level_anims
		a = level_anims[a]
		if (a.at <= ct) {
			if (a.hasPlayed) {
				continue;
			}
			a.hasPlayed = true
			if (a.anim.type == 'style') {
				eval(a.anim.target).animate([
					a.anim.from,
					a.anim.to
				], {
					duration: a.duration * 1000,
					iterations: 1,
					fill: "forwards"
				})
			}
			level_anims.splice(anim_indx)
		}
	}
}