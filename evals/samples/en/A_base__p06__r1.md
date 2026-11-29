# How JWT Authentication Works

A **JSON Web Token (JWT)** is a signed, compact token that lets a server verify who a client is without storing session state.

## Structure

A JWT is three Base64URL-encoded parts joined by dots:

```
header.payload.signature
```

1. **Header**: token type and signing algorithm.
   ```json
   { "alg": "HS256", "typ": "JWT" }
   ```
2. **Payload (claims)**: data about the user and token.
   ```json
   { "sub": "user123", "role": "admin", "iat": 1732900000, "exp": 1732903600 }
   ```
   Common registered claims: `sub` (subject), `iss` (issuer), `aud` (audience), `exp` (expiry), `iat` (issued at), `nbf` (not before).
3. **Signature**: proves the token wasn't tampered with.
   ```
   HMACSHA256(base64url(header) + "." + base64url(payload), secret)
   ```

The payload is **encoded, not encrypted**. Anyone can read it, so never put secrets in it.

## The Flow

1. **Login**: the client sends credentials (username/password) to the server.
2. **Verify and issue**: the server checks them, builds a payload, signs it, and returns the JWT.
3. **Store**: the client keeps the token (memory, or an `HttpOnly` cookie).
4. **Use**: on each request the client sends it:
   ```
   Authorization: Bearer <token>
   ```
5. **Validate**: the server recomputes the signature using its key, checks `exp`, `iss`, `aud`, etc. If everything is valid, it trusts the claims and serves the request.
6. **Expire/refresh**: access tokens are short-lived (e.g. 15 min). A longer-lived **refresh token** is used to obtain new access tokens without re-login.

```
Client                           Server
  | --- POST /login (creds) --->   |
  | <--- JWT (signed) ---------    |
  | --- GET /api (Bearer JWT) -->  | verify signature + claims
  | <--- 200 data ------------     |
```

## Signing Algorithms

- **HS256 (symmetric)**: one shared secret signs and verifies. Simple, but every verifier must hold the secret.
- **RS256 / ES256 (asymmetric)**: a private key signs; a public key verifies. Better for multiple services, since only the auth server holds the private key.

## Advantages

- **Stateless**: no server-side session lookup, so it scales easily.
- **Portable**: works across services and domains (good for microservices and APIs).
- Carries claims, avoiding a database hit for basic user info.

## Pitfalls and Best Practices

- **Revocation is hard**: a valid token stays valid until `exp`. Use short lifetimes, and a denylist or refresh-token rotation if you need to revoke.
- **Always verify the algorithm**: reject `alg: none` and pin the expected algorithm to prevent algorithm-confusion attacks.
- **Validate all claims**: `exp`, `iss`, `aud`.
- **Storage**: `localStorage` is exposed to XSS; `HttpOnly`, `Secure`, `SameSite` cookies are safer (but need CSRF protection).
- **Use HTTPS** always; tokens are bearer credentials, so whoever holds one can use it.
- **Strong secrets/keys**: long random HMAC secrets, or properly protected private keys.
- **Keep payloads small**: the token is sent on every request.

## Minimal Example (Node.js)

```js
import jwt from "jsonwebtoken";

// Issue
const token = jwt.sign({ sub: "user123", role: "admin" }, process.env.JWT_SECRET, {
  algorithm: "HS256",
  expiresIn: "15m",
});

// Verify (middleware)
function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
```

I can go deeper on any part, such as refresh token rotation, OAuth/OIDC relationships, or implementing this in a specific language.
