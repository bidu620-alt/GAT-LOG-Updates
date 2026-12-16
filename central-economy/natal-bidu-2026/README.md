# Natal Feliz do Bidu — evento independente

Novo produto `event_natal_feliz_do_bidu_2026`, separado do Natal Feliz existente. Dez tipos de carga, uma entrega de cada, sem distância mínima. Entrada de R$ 10,00 e compra de presente para outro motorista. Sem opção de compra com Gold/Bcoin.

A página está em `/eventos/natal-feliz-do-bidu/`, destacada na página inicial e na central de eventos. Enquanto a Central não receber a atualização, a página informa que aguarda ativação e mantém as compras desabilitadas.

## Central local

O código em produção possui integrações posteriores ao snapshot `central-economy/worker.js`. Por isso, a instalação usa um patch com âncoras verificadas sobre os arquivos atuais, preservando os demais eventos e recursos. Não substituir o runtime inteiro pelo snapshot antigo do repositório.

Execute `Instalar.cmd` com acesso de administrador. O instalador valida a estrutura, cria backups, instala os ganchos no catálogo/pagamento/host/isenção de distância, registra o início no lançamento e reinicia o processo identificado. A configuração `natal-bidu-event.json` conserva o início em atualizações. Não há alteração direta no banco durante a instalação.

O destinatário é validado pelo servidor, vinculado ao pedido e incluído na verificação de idempotência e na procura de pedidos pendentes. A confirmação do Mercado Pago mantém o pagador no pedido e libera o acesso apenas ao destinatário. Valores e titularidade são conferidos antes da liberação. Nenhuma compra é liberada por retorno de navegador.

## Verificação

`natal-bidu.test.mjs` roda em uma cópia isolada dos módulos atuais da Central (copie o teste para o diretório de staging, junto a `natal-bidu-event.js` e a uma configuração JSON). Execute `node --test natal-bidu.test.mjs`. Cinco testes passaram: limites de início/aquisição, entrega no marco, distância zero, histórico longo, dez tipos distintos, cancelamento, preço, destinatários, pagamentos simulados, idempotência e webhook duplicado. Nenhum pagamento real foi feito.

A nova consulta filtra datas no SQL antes de selecionar por carga. Entregas antigas continuam no histórico e não contam. A página e a API usam a mesma lista e o mesmo marco. Datas são exibidas em America/Sao_Paulo.

