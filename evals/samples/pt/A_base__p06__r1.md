# Autenticação com JWT

**JWT (JSON Web Token)** é um formato compacto e assinado para transmitir informações entre cliente e servidor. A ideia central: o servidor emite um token após o login, e o cliente o envia em cada requisição, dispensando sessão armazenada no servidor (*stateless*).

## Estrutura do token

Três partes em Base64URL, separadas por pontos:

```
xxxxx.yyyyy.zzzzz
header.payload.signature
```

1. **Header**: algoritmo e tipo.
   ```json
   { "alg": "HS256", "typ": "JWT" }
   ```
2. **Payload (claims)**: dados sobre o usuário e o token.
   ```json
   { "sub": "123", "role": "admin", "iat": 1732000000, "exp": 1732003600 }
   ```
   Claims comuns: `sub` (sujeito), `iat` (emitido em), `exp` (expiração), `iss` (emissor), `aud` (audiência).
3. **Signature**: garante integridade.
   ```
   HMAC_SHA256(base64url(header) + "." + base64url(payload), segredo)
   ```

> O payload é **codificado, não criptografado**. Qualquer um pode lê-lo. Nunca coloque senhas ou dados sensíveis nele.

## Fluxo de autenticação

1. O cliente envia credenciais (`POST /login`).
2. O servidor valida e gera o JWT assinado com uma chave secreta (ou chave privada).
3. O servidor devolve o token.
4. O cliente guarda o token e o envia nas próximas requisições:
   ```
   Authorization: Bearer <token>
   ```
5. O servidor recalcula a assinatura, confere `exp`, `iss`, `aud` etc. Se tudo for válido, a requisição é autorizada.

## Algoritmos de assinatura

- **HS256 (simétrico)**: mesma chave assina e verifica. Simples, bom quando só um serviço valida.
- **RS256 / ES256 (assimétrico)**: chave privada assina, pública verifica. Ideal para vários serviços validarem sem poder emitir tokens.

## Access token + Refresh token

Tokens de acesso devem durar pouco (5–15 min), porque não dá para revogá-los facilmente. Para não obrigar login constante:

- **Access token**: curta duração, usado nas requisições.
- **Refresh token**: longa duração, usado só para obter novos access tokens. Normalmente é guardado no servidor (permitindo revogação) e rotacionado a cada uso.

## Exemplo (Node.js)

```js
import jwt from "jsonwebtoken";

// Emitir
const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
  expiresIn: "15m",
  issuer: "minha-api",
});

// Middleware de verificação
function auth(req, res, next) {
  const header = req.headers.authorization ?? "";
  const token = header.replace("Bearer ", "");
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"], // sempre fixe o algoritmo
      issuer: "minha-api",
    });
    next();
  } catch {
    res.status(401).json({ error: "Token inválido ou expirado" });
  }
}
```

## Armazenamento no cliente

| Local | Prós | Contras |
|---|---|---|
| `localStorage` | Simples | Vulnerável a XSS |
| Cookie `HttpOnly; Secure; SameSite` | JS não lê o token (mitiga XSS) | Requer proteção contra CSRF |

Para aplicações web, cookie HttpOnly costuma ser a opção mais segura.

## Boas práticas e armadilhas

- **Fixe os algoritmos aceitos** na verificação (evita o ataque `alg: none` e confusão RS/HS).
- Use **HTTPS** sempre.
- **Expiração curta** + refresh token com rotação.
- Segredos longos e aleatórios (HS256: ≥ 256 bits), guardados fora do código.
- Valide `exp`, `iss` e `aud`.
- Não coloque dados sensíveis no payload.
- **Revogação é difícil**: como é stateless, um token roubado vale até expirar. Se precisar de logout imediato, use uma denylist (ex.: Redis) ou sessões tradicionais.

## Quando usar (e quando não)

**Bom para**: APIs, microsserviços, SPAs/mobile, SSO entre sistemas.
**Menos indicado quando**: você precisa de revogação instantânea e controle total de sessão. Nesses casos, sessões com cookie no servidor costumam ser mais simples e seguras.

Se quiser, posso mostrar uma implementação completa (login + refresh + logout) na sua stack.
