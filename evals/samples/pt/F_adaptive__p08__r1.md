O erro 401 significa que o servidor não sabe quem você é, e o 403 significa que o servidor sabe quem você é, mas não deixa você acessar o recurso.

401 Unauthorized: a autenticação falhou ou não foi enviada. O token, a senha ou a chave de API está ausente, expirado ou inválido. O cliente pode corrigir isso enviando credenciais válidas.

403 Forbidden: a autenticação deu certo, mas a conta não tem permissão para esse recurso. Enviar as mesmas credenciais de novo não resolve. É preciso trocar de conta ou pedir mais permissão.

Exemplo: se você chama uma API sem o header `Authorization`, recebe 401. Se você envia um token válido de usuário comum e tenta acessar uma rota de administrador, recebe 403.
