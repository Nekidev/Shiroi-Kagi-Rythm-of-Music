class ReplitAuth(object):
	user_id = None
	user_name = None
	user_roles = None

def getReplitAuth(r):
	replitAuth = ReplitAuth()
	replitAuth.user_id = r.headers['X-Replit-User-Id']
	replitAuth.user_name = r.headers['X-Replit-User-Name']
	replitAuth.user_roles = r.headers['X-Replit-User-Roles']
	return replitAuth