HTTP 401 means the server does not know who you are. HTTP 403 means the server knows who you are, but you are not allowed to do this.

401 Unauthorized is about authentication, which is proof of identity. The request has no credentials, or the credentials are wrong or expired. The server usually sends a `WWW-Authenticate` header that tells the client how to log in. The client can fix this by sending a valid token or password.

403 Forbidden is about authorization, which is permission. The server accepts your identity, but your account lacks the right to use this resource. Logging in again will not help. You need a different role or different access rights.

A simple example: a missing or expired API token gives 401. A valid token for a normal user who calls an admin-only endpoint gives 403.

Some servers return 404 instead of 403 to hide that a resource exists. This is a design choice, not a rule of the standard.
