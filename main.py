from flask import Flask, render_template, request, Response
import base64
from json import dumps
from utils.login_required import login_required, login_required_with_replit_auth

app = Flask(
	__name__,
	static_url_path='/static',
	static_folder='static',
	template_folder=''
)
app.config['TEMPLATES_AUTO_RELOAD'] = True

@app.route('/api/auth/is-authed')
def replit_auth():
	if request.headers['X-Replit-User-Id']:
		#user_id = request.headers['X-Replit-User-Id']
		#user_name = request.headers['X-Replit-User-Name']
		#user_roles = request.headers['X-Replit-User-Roles']
		return Response(
			dumps({
				"isAuthenticated": True
			}),
			content_type='application/json'
		)
	else:
		return Response(
			dumps({
				"isAuthenticated": False
			}),
			content_type='application/json'
		)

@app.route('/api/settings/default')
def set_default_settings():
	r = Response(
		dumps(
			{
				"message": "Default settings set"
			},
			indent=4
		),
		content_type='application/json'
	)
	r.set_cookie('AUDIO_MAIN_VOLUME', '1')
	r.set_cookie('AUDIO_MAIN_BACKGROUND_VOLUME', '0.7')
	r.set_cookie('AUDIO_SECONDARY_BACKGROUND_VOLUME', '0.3')
	r.set_cookie('AUDIO_SFX_VOLUME', '1')
	r.set_cookie('VIDEO_MAIN_OPACITY', '13')
	r.set_cookie('VIDEO_SECONDARY_OPACITY', '11')
	r.set_cookie('VIDEO_MAIN_BLUR', '15')
	r.set_cookie('VIDEO_SECONDARY_BLUR', '40')
	r.set_cookie('VIDEO_TERTIARY_BLUR', '20')
	return r, 200

@app.route('/')
def game():
	return render_template('templates/index.html')

@app.route('/tutorial')
@login_required_with_replit_auth
def tutorial(replit_auth):
	return render_template('templates/tutorial.html', username=replit_auth.user_name)

@app.route('/song')
@login_required_with_replit_auth
def song(replit_auth):
	return render_template('templates/home.html', username=replit_auth.user_name)

@app.route('/song/<song_name>')
@login_required_with_replit_auth
def play(replit_auth, song_name):
	return render_template('templates/game.html', song_name=song_name, username=replit_auth.user_name, user_id=replit_auth.user_id)

@app.route('/settings')
@login_required_with_replit_auth
def settings(replit_auth):
	print(replit_auth.user_id)
	return render_template('templates/settings.html', username=replit_auth.user_name)

@app.route('/static/media/video/base64/<path:song_name>')
@login_required
def base64_video(song_name):
	with open(f"static/media/video/{song_name}", "rb") as f:
		encoded_string = base64.b64encode(f.read())
	return encoded_string

@app.route('/static/media/audio/base64/<path:song_name>')
@login_required
def base64_audio(song_name):
	with open(f"static/media/audio/{song_name}", "rb") as f:
		encoded_string = base64.b64encode(f.read())
	return encoded_string

@app.route('/static/javascript/user/config.js')
def user_settings():
	print(request.cookies)
	cookies = request.cookies
	return render_template('static/javascript/user/config.js', c=cookies)

@app.after_request
def apply_caching(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    return response

app.run(host='0.0.0.0', port=5000)