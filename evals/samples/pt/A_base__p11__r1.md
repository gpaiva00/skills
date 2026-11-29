Uma API (ou operação) é **idempotente** quando executar a mesma requisição **uma vez ou várias vezes produz o mesmo efeito final no servidor**. Repetir a chamada não causa efeitos colaterais adicionais.

## Exemplo intuitivo

- **Idempotente:** `PUT /usuarios/42` com `{ "nome": "Ana" }`. Não importa se você enviar 1 ou 10 vezes: o usuário 42 terá o nome "Ana".
- **Não idempotente:** `POST /pedidos` com os itens do carrinho. Cada chamada pode criar um novo pedido, então 3 chamadas geram 3 pedidos.

## Nos métodos HTTP

| Método | Idempotente? |
|---|---|
| GET, HEAD, OPTIONS | Sim (e também seguros, pois não alteram estado) |
| PUT | Sim (substitui o recurso pelo estado enviado) |
| DELETE | Sim (após a primeira chamada o recurso já não existe; as seguintes mantêm o mesmo estado, mesmo que retornem 404) |
| POST | Não, por padrão |
| PATCH | Depende (`{"nome": "Ana"}` é idempotente; `{"incrementar": 1}` não é) |

Observação: idempotência diz respeito ao **estado do servidor**, não à resposta. Um DELETE repetido pode retornar 204 e depois 404 e ainda assim ser idempotente.

## Por que isso importa

Em redes, falhas acontecem: timeout, perda de conexão, retry automático de clientes ou gateways. Se o cliente não sabe se a requisição chegou, ele precisa poder **tentar de novo com segurança**. Sem idempotência, um retry em um pagamento pode cobrar o cliente duas vezes.

## Como tornar um POST idempotente

O padrão mais usado é a **chave de idempotência** (*Idempotency-Key*):

1. O cliente gera um identificador único (ex.: UUID) e o envia em um header:
   ```
   POST /pagamentos
   Idempotency-Key: 7c9e6679-7425-40de-944b-e07fc1f90ae7
   ```
2. O servidor guarda a chave junto com o resultado da primeira execução.
3. Se chegar outra requisição com a mesma chave, o servidor **não reprocessa**, apenas devolve a resposta salva.

Stripe, Adyen e outras APIs de pagamento usam esse modelo.

## Resumo

Idempotente = **repetir é seguro**. Isso torna sistemas distribuídos mais robustos, porque permite retries sem medo de duplicar efeitos.
