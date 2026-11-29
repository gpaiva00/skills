JWT (JSON Web Token) é um token assinado que o servidor entrega após o login e que o cliente envia em cada requisição para provar quem é.

O token tem três partes em Base64URL, separadas por ponto:

```
header.payload.signature
```

O header diz o algoritmo de assinatura, como HS256 ou RS256. O payload carrega os claims, que são os dados do usuário e do token, como `sub` (id do usuário), `exp` (data de expiração) e `iat` (data de emissão). A signature é gerada com uma chave secreta sobre o header e o payload.

O fluxo tem estes passos:

1. O cliente envia usuário e senha para `POST /login`.
2. O servidor valida as credenciais e cria o JWT, assinado com a chave secreta.
3. O servidor devolve o token ao cliente.
4. O cliente guarda o token e o envia em cada requisição, no header `Authorization: Bearer <token>`.
5. O servidor recalcula a assinatura e compara com a do token. Também confere o `exp`.
6. Se tudo bate, o servidor aceita a requisição e usa os claims para saber quem é o usuário.

O servidor não precisa guardar sessão. Isso facilita escalar a API em várias instâncias. Qualquer instância com a chave consegue validar o token.

O payload é só codificado, não criptografado. Qualquer pessoa lê o conteúdo. Nunca coloque senha ou dado sensível nele. A assinatura garante apenas que ninguém alterou o token.

Os riscos principais e as defesas:

- Token roubado vale até expirar. Use `exp` curto, de 5 a 15 minutos, e sempre HTTPS.
- Não existe logout real, porque o servidor não guarda estado. Use um refresh token de vida longa, guardado no servidor, que você pode revogar. O refresh token gera novos access tokens.
- Guardar o token em `localStorage` expõe ele a XSS (injeção de script). Prefira cookie `HttpOnly`, `Secure` e `SameSite`.
- Aceitar `alg: none` ou trocar RS256 por HS256 é um ataque conhecido. Fixe o algoritmo esperado no servidor e não confie no header do token.
- Chave fraca permite força bruta. Use um segredo longo e aleatório, ou um par de chaves RSA ou ECDSA.

Exemplo mínimo em Node.js com a biblioteca `jsonwebtoken`:

```js
const jwt = require('jsonwebtoken');

// criar
const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
  algorithm: 'HS256',
  expiresIn: '15m',
});

// validar
const payload = jwt.verify(token, process.env.JWT_SECRET, {
  algorithms: ['HS256'],
});
```
