function authenticate(onAuthCompleted) {
	if (location.protocol !== 'https:') {
		alert('Replit auth requires https!')
		return
	}
	var auth_complete = false
	window.addEventListener('message', function(e) {
		if (e.data !== 'auth_complete') {
			return;
		}
		//window.removeEventListener('message', authComplete);
		authWindow.close();
	});

	window.onfocus = function() {
		onAuthCompleted()
	}

    var h = 500;
	var w = 350;
	var left = (screen.width / 2) - ( w / 2);
	var top = (screen.height / 2) - (h / 2);

	window.open('https://Shiroi-Kagi-API.rafabradley.repl.co/auth', '_blank').focus();
}