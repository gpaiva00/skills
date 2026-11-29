**401 Unauthorized** = *não autenticado*. O servidor não sabe quem você é.
- Faltam credenciais, ou elas são inválidas/expiradas (token JWT vencido, senha errada, API key ausente).
- Normalmente vem com o header `WWW-Authenticate` indicando como se autenticar.
- Solução: enviar credenciais válidas (fazer login, renovar o token).

**403 Forbidden** = *não autorizado*. O servidor sabe quem você é, mas você não tem permissão para acessar aquele recurso.
- Autenticação OK, mas falta permissão (papel/role, escopo, política de acesso, IP bloqueado).
- Reenviar as mesmas credenciais não resolve.
- Solução: obter permissão ou acessar com outro usuário que tenha acesso.

**Resumo rápido**
| | 401 | 403 |
|---|---|---|
| Problema | Identidade (autenticação) | Permissão (autorização) |
| Sabe quem você é? | Não | Sim |
| Tentar de novo com login válido ajuda? | Sim | Não |

**Exemplo:** acessar `/api/perfil` sem token → 401. Acessar `/api/admin` com token de usuário comum → 403.

Obs.: alguns servidores retornam 404 em vez de 403 de propósito, para não revelar que o recurso existe.
