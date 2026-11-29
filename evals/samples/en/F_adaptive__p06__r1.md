JWT authentication lets a server trust a user without storing a session. The server gives the user a signed token after login, and the user sends that token with each request.

A JWT (JSON Web Token) has three parts, separated by dots: header.payload.signature. Each part is Base64URL encoded.

1. The header names the signing algorithm, for example HS256 or RS256.
2. The payload holds claims, which are facts about the user. Common claims are `sub` (user id), `iat` (issued at), and `exp` (expiry time).
3. The signature is a hash of the header and payload, made with a secret key. It proves nobody changed the token.

The flow has five steps:

1. The user sends a username and password to the login endpoint.
2. The server checks the credentials and creates a JWT signed with its key.
3. The server returns the token to the client.
4. The client sends the token in each request, usually in the header `Authorization: Bearer <token>`.
5. The server recomputes the signature, checks `exp`, and then allows or denies the request.

There are two signing methods. HS256 uses one shared secret to sign and verify. RS256 uses a private key to sign and a public key to verify. RS256 lets other services verify tokens without the power to create them.

The payload is encoded, not encrypted. Anyone who holds the token can read it. Never put passwords or private data in it.

Main risks and defenses:

- Token theft: an attacker who steals a token can act as the user until it expires. Use HTTPS only and give tokens a short life, such as 15 minutes.
- Storage: tokens in `localStorage` can be stolen by XSS (injected script). An `HttpOnly` cookie is safer against that, but it needs CSRF protection.
- No easy revocation: the server does not track tokens, so it cannot cancel one early. Use short-lived access tokens plus a refresh token that the server can store and revoke.
- Algorithm attacks: the server must fix the allowed algorithm and reject `alg: none`. It must never trust the algorithm named in the token header.
- Weak secrets: use a long random key for HS256.

Here is a minimal example in Node.js with the `jsonwebtoken` library:

```js
const jwt = require('jsonwebtoken');

// Sign at login
const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
  algorithm: 'HS256',
  expiresIn: '15m',
});

// Verify on each request
try {
  const claims = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ['HS256'],
  });
  // claims.sub is the user id
} catch (err) {
  // invalid or expired token: return 401
}
```
