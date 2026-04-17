from functools import wraps
from flask import redirect, request
from utils.replit import getReplitAuth

def login_required(f):
	@wraps(f)
	def decorated_function(*args, **kwargs):
		if not request.headers['X-Replit-User-Id']:
			return redirect('/?err=auth')
		return f(*args, **kwargs)
	return decorated_function

def login_required_with_replit_auth(f):
	@wraps(f)
	def decorated_function(*args, **kwargs):
		if not request.headers['X-Replit-User-Id']:
			return redirect('/?err=auth')
		replit_auth = getReplitAuth(request)
		return f(replit_auth, *args, **kwargs)
	return decorated_function