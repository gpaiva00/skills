**401 Unauthorized** means the server doesn't know who you are. Authentication is missing, expired, or invalid (no token, bad password, expired session). The response typically includes a `WWW-Authenticate` header saying how to authenticate. Retrying with valid credentials may succeed.

**403 Forbidden** means the server knows who you are but you aren't allowed to do this. Authentication may be fine, but you lack permission for the resource or action (wrong role, blocked IP, policy restriction). Re-authenticating with the same identity won't help; you need different permissions or a different account.

**Quick rule of thumb**
- 401: "Who are you?" (authentication problem)
- 403: "I know who you are, and the answer is no." (authorization problem)

**Practical notes**
- The name "Unauthorized" for 401 is historically misleading; it really means unauthenticated.
- Some servers return 404 instead of 403 to avoid revealing that a resource exists.
- Some APIs misuse the two, so check the response body and headers for details.
