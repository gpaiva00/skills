Uma API é idempotente quando repetir a mesma chamada várias vezes produz o mesmo estado final no servidor que uma única chamada.

O cliente pode reenviar a requisição sem medo de duplicar efeitos. Isso ajuda quando a rede falha e o cliente não sabe se o servidor processou o pedido.

Em HTTP, estes métodos são idempotentes por definição: GET, PUT, DELETE, HEAD e OPTIONS. Um PUT que define o nome de um usuário como "Ana" deixa o mesmo resultado se você o executar uma ou dez vezes. Um DELETE remove o recurso na primeira chamada, e as seguintes não mudam mais nada, mesmo que retornem 404.

POST normalmente não é idempotente. Duas chamadas a POST /pedidos criam dois pedidos. PATCH depende da operação: "definir status como pago" é idempotente, mas "somar 1 ao saldo" não é.

Idempotente não significa que a resposta seja idêntica. Significa que o efeito no servidor é o mesmo.

Para tornar um POST seguro contra repetição, o cliente envia uma chave única no header, por exemplo `Idempotency-Key: 8f3a...`. O servidor guarda essa chave. Se receber a mesma chave de novo, devolve o resultado da primeira execução em vez de criar outro recurso. Gateways de pagamento, como Stripe, usam esse padrão.
