var frequencyData = null

function loadAudioVisualizer(mode) {

	const v = bg_video
	const audioCtx = new AudioContext();
	audioCtx.crossOrigin = "anonymous";
	const audioSource = audioCtx.createMediaElementSource(v)
	const analyser = audioCtx.createAnalyser()
	var barsCount = 0

	audioSource.connect(analyser)
	audioSource.connect(audioCtx.destination)

	frequencyData = new Uint8Array(analyser.frequencyBinCount)
	analyser.getByteFrequencyData(frequencyData)

	barsCount = getBarsCount()

	for (let i = 0; i < barsCount; i++) {
		
		const bar = document.createElement('div');
		bar.setAttribute("id", "freq-bar-" + i)
		bar.classList.add("visualizer__bar")
		audio_visualizer.appendChild(bar)

	}

	function getFrequencies() {
		var step = Math.floor(1024 / getBarsCount())
		var currentPos = 0
		var barsCount = getBarsCount()
		var freq = frequencyData.reduce(function(result, value, index, array) {
			if (index % step === 0)
				result.push(array.slice(index, index + step));
			return result;
		}, []);
		var resFreqs = []
		for (f in freq) {
			f = freq[f]
			const sum = f.reduce((a, b) => a + b, 0);
			const avg = Math.floor((sum / f.length) || 0);
			resFreqs.push(avg)
		}
		return resFreqs
	}

	function getBarsCount() {
		return Math.floor((audio_visualizer.getBoundingClientRect().width - 4) / 27)
	}

	function renderFrame() {

		analyser.getByteFrequencyData(frequencyData)
		var freqs = getFrequencies()

		for (let i = 0; i < getBarsCount(); i++) {

			var fd
			if (mode == 1) {
				fd  = frequencyData[i]
			} else {
				fd = freqs[i]
			}
			const bar = document.querySelector("#freq-bar-" + i)

			if (!bar) {
				continue
			}

			const barHeight = Math.max(4, fd || 0)
			bar.style.height = barHeight / 255 * 50 + "px"

		}
	}

	window.onresize = function(event) {
		const currentBars = getBarsCount()
		if (currentBars != barsCount) {
			audio_visualizer.innerHTML = ''
			for (let i = 0; i < getBarsCount(); i++) {
			
				const bar = document.createElement('div')
				bar.setAttribute("id", "freq-bar-" + i)
				bar.classList.add("visualizer__bar")
				audio_visualizer.appendChild(bar)

			}
			barsCount = currentBars
		}
	}

	setInterval(
		renderFrame, Window.requestAnimationFrame
	)

}

function getAudioAmplitude() {
	var min = 255
	var max = 0
	for (f in frequencyData) {
		f = frequencyData[f]
		if (f > max) {
			max = f
		}
		if (f < min) {
			min = f
		}
	}
	return max - min
}

function getAudioAvg() {
	const sum = frequencyData.reduce((a, b) => a + b, 0);
	const avg = (sum / frequencyData.length) || 0;
	return avg
}