// Assistente automático Ascensão Digitall — base local de 100 perguntas
// (compra, pagamento, entrega, acesso, reembolso, leitura, conta,
// segurança e produtos) + produtos.json (29 ebooks).
// NÃO é atendimento humano nem IA externa: respostas por intenção, só com
// políticas já publicadas no site; o que não está na base cai no fallback
// para o Instagram, sem inventar. IA externa futura: defina
// AD_CONFIG.ASSISTENTE_ENDPOINT (servidor próprio guarda a chave).
// NUNCA coloque chave de API neste arquivo/site.
(function(){
"use strict";
var norm=function(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9@. ]+/g," ").replace(/\s+/g," ").trim();};
var INSTA="Instagram @ascensao.digitall (respondemos em dias úteis; não é atendimento 24h)";
var FALLBACK="Não encontrei essa resposta na minha base. Fale com a loja no "+INSTA+". Se for sobre uma compra, informe o nome do ebook e o e-mail usado — nunca envie senha, código de verificação ou dados do cartão.";
// [categoria, pergunta, termos de busca, resposta]
var BASE=[
// ---------- COMPRA (12) ----------
["compra","Como compro um ebook?","como compro,como comprar,quero comprar,onde compro,comprar ebook","Abra a página do ebook no catálogo e clique em “Comprar na Kiwify”. Você finaliza no checkout oficial daquele produto. Confira nome e preço antes de pagar."],
["compra","Preciso criar conta no site para comprar?","cadastro,fazer cadastro,criar conta,cadastro no site,preciso me cadastrar,conta no site","Não. Este site é uma vitrine, sem cadastro. A compra acontece no checkout da Kiwify, que pede os dados necessários ao pagamento e à entrega."],
["compra","Onde vejo o preço de um ebook?","valor dos ebooks,qual o valor,precos,onde vejo preco,preco na pagina,valor do ebook,quanto custa em geral","O preço de cada título está na página do produto e no checkout da Kiwify. Os ebooks custam entre R$ 19,50 e R$ 24,90, em pagamento único. Pergunte por um título que informo o valor exato."],
["compra","O preço do site pode ser diferente do checkout?","um preco e no checkout,preco e no checkout,preco diferente,divergencia preco,preco mudou,valor diferente checkout","Em caso de divergência, vale o preço e as condições mostrados no checkout oficial da Kiwify. Confira nome e valor antes de confirmar o pagamento."],
["compra","Posso comprar mais de um ebook?","comprar dois,mais de um ebook,comprar varios,dois ebooks","Sim. Cada ebook tem seu próprio checkout na Kiwify; finalize a compra de cada título separadamente, conferindo nome e preço."],
["compra","Vocês vendem combo ou pacote de ebooks?","combo,pacote,kit de ebooks,3 ebooks juntos,promocao combo","Não tenho combo confirmado no catálogo atual: os 29 ebooks são vendidos individualmente. Se houver pacote, ele aparecerá no catálogo com preço e checkout próprios."],
["compra","Tem cupom de desconto?","cupom,desconto,codigo promocional,promocao","Não tenho cupom ativo confirmado na base. Se houver desconto, ele será informado nos canais oficiais e aplicado no checkout da Kiwify — desconfie de cupons de terceiros."],
["compra","Posso comprar para outra pessoa (presente)?","presente,comprar para outra pessoa,comprar para amigo,presentear","O acesso é liberado para o e-mail informado na compra. Para presentear, use o e-mail de quem vai receber e guarde o comprovante; dúvidas, chame no "+INSTA+"."],
["compra","A compra é feita neste site ou na Kiwify?","pagamento e aqui,aqui no site,compra neste site,quem processa,kiwify processa,onde pago","O pagamento é processado pela Kiwify, no checkout oficial de cada produto. Este site só apresenta o catálogo e leva você ao checkout."],
["compra","Como sei se minha compra foi confirmada?","deu certo a compra,compra deu certo,compra confirmada,confirmacao da compra,pedido confirmado,soube se comprou","A confirmação aparece no checkout e nos e-mails da Kiwify enviados ao e-mail da compra. Confira também a caixa de spam."],
["compra","Comprei o ebook errado, e agora?","titulo errado,comprei errado,ebook errado,trocar ebook,comprei outro titulo","Você pode pedir reembolso em até 7 dias da compra, conforme a política da loja e as regras da Kiwify. Depois, compre o título certo pelo catálogo."],
["compra","Posso comprar de fora do Brasil?","fora do brasil,outro pais,comprar do exterior,internacional","Isso depende das opções mostradas no checkout da Kiwify para o seu país. Abra o checkout do ebook e confira formas de pagamento e moeda antes de pagar."],
// ---------- PAGAMENTO (12) ----------
["pagamento","Quais formas de pagamento são aceitas?","formas de pagamento,como pago,aceita pix,aceita cartao,pagar como","Pix, cartão ou boleto, conforme a disponibilidade mostrada no checkout da Kiwify daquele ebook."],
["pagamento","Aceita Pix?","aceita pix,pagar no pix,pix","Sim, quando o Pix estiver disponível no checkout da Kiwify. A confirmação costuma ser rápida e o acesso libera após a confirmação do pagamento."],
["pagamento","Aceita cartão de crédito?","cartao de credito,aceita cartao,pagar no cartao","Cartão é aceito conforme a disponibilidade no checkout da Kiwify. Confira nome e preço antes de confirmar."],
["pagamento","Dá para parcelar no cartão?","parcelar,parcelas,parcelamento,dividir no cartao","As opções de parcelamento, quando houver, aparecem no checkout da Kiwify antes de você confirmar. Confira o valor total parcelado exibido lá."],
["pagamento","Aceita boleto?","boleto,aceita boleto,pagar boleto","Boleto é aceito conforme disponibilidade no checkout da Kiwify. O acesso só libera após a compensação do boleto."],
["pagamento","Em quanto tempo o boleto compensa?","boleto compensa,compensacao boleto,prazo boleto,boleto demora","A compensação depende do banco e da Kiwify; o acesso libera só depois que o pagamento é confirmado. Acompanhe pelos e-mails da Kiwify."],
["pagamento","Preciso pagar mensalidade?","mensalidade,assinatura,todo mes,cobranca mensal","Não. É pagamento único pelo ebook escolhido, sem mensalidade da loja."],
["pagamento","O pagamento é seguro?","pagamento seguro,seguranca pagamento,confiavel pagar,site seguro","O pagamento é processado pela Kiwify no checkout oficial do produto. Confira se está no checkout daquele ebook e nunca pague por link enviado por terceiros."],
["pagamento","Vocês pedem dados do cartão por mensagem?","cartao no direct,pedir meu cartao,dados do cartao por mensagem,pedem cartao,senha por mensagem","Não. Nunca pedimos senha, código de verificação ou dados de cartão por mensagem. Pagamento só no checkout da Kiwify."],
["pagamento","Meu cartão foi recusado, o que faço?","cartao recusado,recusado,nao aprovou cartao,pagamento recusado","Confira os dados digitados e o limite do cartão e tente de novo no checkout. Se persistir, use outra forma disponível (Pix ou boleto) ou fale com seu banco."],
["pagamento","Paguei duas vezes pelo mesmo ebook","cobrado duas vezes,fui cobrado,paguei duas vezes,cobranca duplicada,pagamento duplicado,duas cobrancas","Guarde os comprovantes e chame no "+INSTA+" informando o ebook e o e-mail da compra. Não envie dados do cartão."],
["pagamento","Vocês emitem nota ou comprovante?","nota fiscal,comprovante,recibo,emitir nota","O comprovante da compra fica nos e-mails/registros da Kiwify. Para dúvida específica sobre documento da sua compra, chame no "+INSTA+" com o ebook e o e-mail usado."],
// ---------- ENTREGA (10) ----------
["entrega","Como recebo o ebook depois de pagar?","como recebo,entrega do ebook,receber ebook,depois de pagar","Após a confirmação do pagamento, a Kiwify libera o acesso ao material digital (PDF e extras, quando houver) e envia as instruções para o e-mail da compra."],
["entrega","A entrega é imediata?","entrega imediata,acesso imediato,recebo na hora,quanto tempo entrega","O acesso é liberado após a confirmação do pagamento pela Kiwify. No Pix a confirmação costuma ser rápida; no boleto, só após a compensação."],
["entrega","Paguei no Pix e não recebi. E agora?","pix nao recebi,paguei nao recebi,nao recebi o ebook,cade meu ebook","Aguarde alguns minutos e confira entrada e spam do e-mail da compra. Não chegando, chame no "+INSTA+" com o nome do ebook e o e-mail da compra (nunca senha/cartão)."],
["entrega","O ebook chega pelos Correios?","correios,livro fisico,ebook fisico,chega em casa,entrega fisica","Não. É 100% digital: nada é enviado pelos Correios. O acesso é liberado online após a confirmação do pagamento."],
["entrega","Para qual e-mail o acesso é enviado?","email que eu coloquei,pro email,qual email,para onde vai,email de entrega,recebo em qual email","Para o e-mail informado no checkout da Kiwify. Confira se digitou certo e olhe também a caixa de spam."],
["entrega","O e-mail de acesso caiu no spam, o que faço?","spam,lixo eletronico,email no spam,nao acho o email","Procure por mensagens da Kiwify na caixa de entrada, spam e lixo eletrônico do e-mail da compra. Não achando, chame no "+INSTA+"."],
["entrega","Recebo também os materiais extras?","material extra,vem extra,materiais extras,extras,bonus,planilha extra,vem com extra","Quando o produto inclui extras, eles são liberados junto com o PDF pela Kiwify. A descrição de cada ebook na página do produto informa o que está incluído."],
["entrega","Posso baixar o PDF ou só ler online?","baixar pdf,download,ler online,baixar o ebook","O acesso ao material digital é liberado pela Kiwify conforme as instruções enviadas ao e-mail da compra; siga as orientações da plataforma para acessar/baixar."],
["entrega","Comprei e não chegou nada no meu e-mail","nao chegou nenhum,nao chegou nada,nao chegou email,sem email de acesso,compra nao chegou","Confira entrada/spam do e-mail usado no checkout e se o pagamento foi confirmado. Persistindo, chame no "+INSTA+" com ebook e e-mail da compra."],
["entrega","O link de acesso expira?","acesso vence,link vence,link expira,acesso expira,validade do acesso,prazo de acesso","Não tenho prazo de expiração confirmado na base. Guarde o e-mail de acesso da Kiwify; se o link falhar, chame no "+INSTA+" com ebook e e-mail da compra."],
// ---------- ACESSO (12) ----------
["acesso","Não consigo acessar meu ebook","nao consigo abrir,nao consigo acessar,acesso negado,nao abre o acesso,problema de acesso","Procure as mensagens da Kiwify no e-mail da compra (inclusive spam) e siga as instruções de acesso. Não resolvendo, chame no "+INSTA+" com ebook e e-mail da compra."],
["acesso","Perdi o e-mail de acesso, como recupero?","perdi o email,perdi acesso,recuperar acesso,apaguei o email","Busque por “Kiwify” no e-mail da compra. Não achando, chame no "+INSTA+" informando o ebook e o e-mail usado para orientarmos a recuperação."],
["acesso","Comprei com o e-mail errado. Dá para trocar?","email errado,trocar email,comprei com email errado,mudar email","Chame no "+INSTA+" o quanto antes, informando o ebook, o e-mail usado na compra e o e-mail correto. A troca depende das regras da Kiwify e da comprovação da compra."],
["acesso","Posso acessar em mais de um aparelho?","mais de um aparelho,dois aparelhos,outro celular,acessar em outro","Você acessa com as instruções enviadas ao e-mail da compra. Guarde esse e-mail e não compartilhe seu acesso com terceiros."],
["acesso","Posso compartilhar meu acesso com outra pessoa?","emprestar,compartilhar acesso,dividir acesso,emprestar ebook,compartilhar ebook","Não compartilhe seu acesso. Os ebooks são para uso pessoal; é proibido copiar, revender, distribuir ou publicar o conteúdo sem autorização."],
["acesso","O PDF não abre, o que faço?","pdf nao abre,arquivo nao abre,erro ao abrir,nao abre o arquivo","Tente abrir com outro leitor de PDF e confira sua conexão. Se o arquivo estiver com defeito, chame no "+INSTA+" com ebook e e-mail da compra para reenviarmos o acesso."],
["acesso","O arquivo veio com defeito ou incompleto","arquivo com defeito,incompleto,arquivo corrompido,paginas faltando","Chame no "+INSTA+" informando o ebook e o e-mail da compra. Em falha comprovada de entrega ou arquivo com defeito, primeiro tentamos reenviar o acesso."],
["acesso","Esqueci qual e-mail usei na compra","esqueci email,qual email usei,nao lembro email","Procure mensagens da Kiwify nas suas caixas de e-mail. Não localizando, chame no "+INSTA+" informando o ebook e a data aproximada da compra."],
["acesso","Preciso de senha para ler o ebook?","senha pra ler,senha para ler,precisa senha,login para ler","Siga as instruções de acesso enviadas pela Kiwify ao e-mail da compra. Nunca informe sua senha a terceiros — a loja não pede senha por mensagem."],
["acesso","Meu acesso parou de funcionar","acesso parou,parou de funcionar,acesso bloqueado,perdi o acesso depois","Confira o e-mail da compra e as mensagens da Kiwify. Se houve reembolso, o acesso é encerrado. Persistindo, chame no "+INSTA+"."],
["acesso","Como reenvio o acesso para meu e-mail?","reenviem,reenviar acesso,reenvio,mandar de novo acesso","Confira entrada/spam primeiro. Não achando as instruções, chame no "+INSTA+" com ebook e e-mail da compra para orientarmos o reenvio."],
["acesso","Posso imprimir o ebook?","imprimir,impressao,posso imprimir","O ebook é digital, para uso pessoal. Impressão para uso próprio depende do seu leitor de PDF; copiar/distribuir o conteúdo é proibido."],
// ---------- REEMBOLSO (10) ----------
["reembolso","Posso pedir reembolso?","dinheiro de volta,posso pedir reembolso,reembolso,quero reembolso,devolver ebook","Sim, em até 7 dias corridos a partir da compra, conforme a política de reembolso da loja e as regras da Kiwify. Veja a página de reembolso do site."],
["reembolso","Qual o prazo para pedir reembolso?","prazo reembolso,quantos dias reembolso,ate quando reembolso","7 dias corridos a partir da compra. Depois desse prazo, pedidos são analisados caso a caso (ex.: falha comprovada de entrega ou arquivo com defeito)."],
["reembolso","Como peço o reembolso?","como pedir reembolso,solicitar reembolso,pedir devolucao","Solicite pelo canal indicado no e-mail da compra/Kiwify ou fale com a loja no "+INSTA+" informando o ebook e o e-mail da compra."],
["reembolso","Como o valor do reembolso é devolvido?","devolucao do valor,como devolvem,estorno","Após a aprovação, o valor é devolvido pelo mesmo meio de pagamento, nos prazos da Kiwify e da instituição financeira."],
["reembolso","Em quanto tempo recebo o reembolso?","prazo estorno,quando recebo reembolso,demora reembolso","O prazo depende da Kiwify e da instituição financeira do meio de pagamento usado. Acompanhe pelos e-mails da Kiwify."],
["reembolso","Depois do reembolso, perco o acesso?","perco acesso reembolso,acesso depois reembolso,continuo com ebook","Sim. Com o reembolso aprovado, o acesso ao material é encerrado."],
["reembolso","Posso pedir reembolso depois de 7 dias?","reembolso depois de 7 dias,passou prazo,mais de 7 dias","Passados os 7 dias, pedidos são analisados caso a caso, por exemplo em falha comprovada de entrega ou arquivo com defeito — nesses casos, primeiro tentamos reenviar o acesso."],
["reembolso","Não gostei do conteúdo, posso devolver?","nao gostei,devolver porque nao gostei,arrependi da compra","Dentro dos 7 dias corridos da compra, você pode pedir reembolso conforme a política da loja e as regras da Kiwify."],
["reembolso","Comprei sem querer, posso cancelar?","comprei sem querer,cancelar compra,compra por engano","Peça o reembolso em até 7 dias corridos da compra pelo canal do e-mail da compra/Kiwify ou pelo "+INSTA+"."],
["reembolso","O reembolso é integral?","reembolso integral,valor total de volta,devolve tudo","A devolução segue a política de reembolso da loja e as regras da Kiwify, pelo mesmo meio de pagamento. Veja a página de reembolso do site."],
// ---------- LEITURA (10) ----------
["leitura","Posso ler no celular?","ler no celular,celular,leitura celular","Sim. Os ebooks são em PDF e abrem no celular, tablet ou computador, com qualquer leitor de PDF."],
["leitura","Posso ler no tablet ou computador?","tablet,computador,notebook,ler no pc","Sim, o PDF abre em celular, tablet ou computador com qualquer leitor de PDF."],
["leitura","Qual o formato do ebook?","formato,formato pdf,epub,kindle,arquivo pdf","O formato é PDF digital. Não é livro físico e nada é enviado pelos Correios."],
["leitura","Funciona no Kindle?","kindle,ler no kindle","O arquivo é PDF; a leitura no Kindle depende de você enviar/abrir o PDF no aparelho. No celular, tablet ou computador abre com qualquer leitor de PDF."],
["leitura","Preciso de aplicativo pago para ler?","aplicativo pago,app para ler,programa para abrir,leitor de pdf","Não precisa pagar: qualquer leitor de PDF comum abre o arquivo no celular, tablet ou computador."],
["leitura","Preciso de internet para ler depois de baixar?","internet para ler,ler offline,sem internet","Depois de acessar/baixar o arquivo no seu aparelho, a leitura do PDF não depende do site. Guarde o e-mail de acesso da Kiwify."],
["leitura","O ebook tem quantas páginas?","quantas paginas,numero de paginas,paginas do ebook","Depende do título: a maioria tem 46 páginas; Renda Extra tem 54 e Emagrecimento 61. Pergunte por um título que informo as páginas exatas."],
["leitura","Em que idioma são os ebooks?","versao em ingles,versao em espanhol,idioma,portugues,lingua do ebook","Os ebooks são em português."],
["leitura","O conteúdo serve para iniciante?","iniciante,quem esta comecando,serve para mim,nivel do conteudo","As descrições e sumários de cada página de produto mostram o que é ensinado. Confira o sumário do título antes de comprar para ver se combina com seu nível."],
["leitura","Posso ler em quantos dispositivos?","quantos dispositivos,dispositivos,ler em varios aparelhos","Você lê o PDF nos seus aparelhos (celular, tablet ou computador). O acesso é pessoal: não compartilhe com terceiros."],
// ---------- CONTA (10) ----------
["conta","Como falo com a loja?","como falo,falar com a loja,contato,atendimento humano,humano,atendente","Pelo "+INSTA+". Sou um assistente automático; para falar com uma pessoa da loja, chame por lá informando o ebook e o e-mail da compra."],
["conta","Qual o horário de atendimento?","horario atendimento,atendem que horas,atendimento 24 horas,24h","Respondemos em dias úteis pelo Instagram @ascensao.digitall. Não é atendimento 24 horas nem chat ao vivo."],
["conta","Vocês têm WhatsApp ou telefone?","whatsapp,telefone,numero de contato,ligar para loja","O canal oficial informado é o Instagram @ascensao.digitall. Não tenho WhatsApp/telefone confirmados na base — desconfie de números de terceiros."],
["conta","Qual o e-mail de contato da loja?","email de contato,email da loja,mandar email","O canal oficial é o Instagram @ascensao.digitall. Não tenho e-mail de atendimento confirmado na base."],
["conta","Como atualizo meus dados de compra?","atualizar dados,meus dados,mudar cadastro,dados pessoais compra","Dados de compra são tratados na Kiwify. Para orientar seu caso, chame no "+INSTA+" com ebook e e-mail da compra (nunca senha/cartão)."],
["conta","Como excluo meus dados pessoais?","excluir dados,apagar dados,lgpd,meus dados pessoais","Você pode solicitar informações sobre dados pessoais pelo Instagram @ascensao.digitall. Dados de compra também podem ser tratados diretamente com a Kiwify."],
["conta","O site coleta meus dados?","coleta dados,privacidade,cookies,dados de navegacao","O site é vitrine: não pede cadastro. Cookies de análise (GA4) só após seu aceite no aviso; sem aceite, nenhum dado de navegação é enviado ao Google. Veja a página de privacidade."],
["conta","Preciso aceitar cookies para usar o site?","aceitar cookies,recusar cookies,cookies obrigatorio","Não. Você pode recusar os cookies de análise e continuar usando o site normalmente; pode apagá-los no navegador a qualquer momento."],
["conta","Quem é o responsável pela loja?","responsavel,quem vende,dono da loja,editor responsavel","A Ascensão Digitall tem como editor responsável Maycon Vinícius de Oliveira Rodrigues, conforme informado no site."],
["conta","Vocês vendem meus dados?","vendem dados,compartilham dados,venda de dados","Não vendemos dados pessoais. Compartilhamos apenas o necessário com a Kiwify para concluir a compra e entregar o produto."],
// ---------- SEGURANÇA (10) ----------
["seguranca","É seguro comprar aqui?","seguro comprar,confiavel,loja confiavel,golpe","A compra é finalizada no checkout oficial da Kiwify de cada produto, com preço e nome exibidos antes de pagar. Reembolso em até 7 dias conforme a política da loja."],
["seguranca","Alguém pediu minha senha, é a loja?","pediu senha,pediram minha senha,codigo de verificacao","Não é a loja. Nunca pedimos senha, código de verificação ou dados de cartão por mensagem. Não compartilhe essas informações."],
["seguranca","Recebi link de pagamento por mensagem, posso pagar?","link por mensagem,link de pagamento estranho,link suspeito","Não pague por link de terceiros. Compre só pelo catálogo do site, que leva ao checkout oficial da Kiwify daquele ebook."],
["seguranca","Como identifico o checkout oficial?","checkout oficial,link oficial,site verdadeiro,perfil falso","O checkout oficial é o da Kiwify acessado pela página do produto neste site, mostrando nome e preço do ebook. O Instagram oficial é @ascensao.digitall."],
["seguranca","Posso revender ou distribuir o ebook?","revender,distribuir,pirataria,copiar ebook,publicar conteudo","Não. Os ebooks são para uso pessoal; é proibido copiar, revender, distribuir ou publicar o conteúdo, no todo ou em parte, sem autorização."],
["seguranca","Vocês garantem que vou ganhar dinheiro?","me garante,garante que vou,garantia de ganho,ganhar dinheiro garantido,ficar rico,dinheiro facil,milagre","Não garantimos resultado financeiro. Os ebooks ensinam método e prática; o resultado depende da aplicação de cada pessoa. Sem promessa de riqueza ou milagre."],
["seguranca","O ebook de saúde substitui médico?","substitui medico,orientacao medica,saude profissional,diagnostico","Não. Conteúdo de saúde e bem-estar não substitui orientação profissional. Procure um profissional de saúde para seu caso."],
["seguranca","Menor de idade pode comprar?","menor de idade,crianca comprar,idade minima","A compra é feita no checkout da Kiwify, que aplica suas regras. Se você é menor, peça ajuda a um responsável antes de comprar."],
["seguranca","Meus dados de pagamento ficam com a loja?","dados pagamento loja,cartao salvo,quem guarda cartao","O pagamento é processado pela Kiwify, que coleta os dados necessários conforme a política de privacidade dela. A loja não pede dados de cartão por mensagem."],
["seguranca","Vi um perfil vendendo os ebooks mais barato, é oficial?","perfil vendendo barato,mais barato outro perfil,revenda barata,perfil falso venda","O canal oficial é @ascensao.digitall e o checkout é o da Kiwify ligado ao catálogo. Ofertas de terceiros podem ser golpe ou pirataria — não compre."],
// ---------- PRODUTOS (14) ----------
["produtos","Quantos ebooks vocês têm?","quantos ebooks,quantos livros,total de ebooks","São 29 ebooks em 5 categorias: Dinheiro e Negócios, Saúde e Beleza, Casa e Comida, Criatividade e Digital e Mente e Hábitos. Veja o catálogo."],
["produtos","Quais categorias de ebooks existem?","categorias,temas,quais assuntos,areas dos ebooks","Dinheiro e Negócios (5), Saúde e Beleza (5), Casa e Comida (6), Criatividade e Digital (8) e Mente e Hábitos (5)."],
["produtos","Qual ebook vocês recomendam para começar?","recomendam,qual comecar,melhor ebook,indicacao","Depende do seu objetivo. Veja o catálogo por categoria e o sumário de cada título; perguntando por um tema (ex.: renda extra, estudo, receitas) eu mostro o ebook correspondente."],
["produtos","Onde vejo o sumário de um ebook?","sumario,capitulos,o que tem dentro,conteudo do ebook","Na página de cada produto há descrição e sumário. Pergunte por um título (ex.: “sumário do Renda Extra”) que eu listo os capítulos."],
["produtos","Os ebooks têm exercícios ou planilhas?","exercicios,planilhas,checklist,atividades praticas","A descrição de cada produto informa o conteúdo e extras quando houver. Confira a página do título antes de comprar."],
["produtos","Vocês têm ebook sobre finanças?","financas,dinheiro,investimento,educacao financeira","Na categoria Dinheiro e Negócios há títulos como Renda Extra, Marketing Digital, Vendas Online e Templates e Planilhas. Veja o catálogo para descrições e preços."],
["produtos","Vocês têm ebook sobre saúde e emagrecimento?","saude,emagrecimento,receitas fitness,yoga","Na categoria Saúde e Beleza há Emagrecimento, Receitas Fitness, Beleza e Estética, Skincare e Yoga e Meditação. Sem promessa de resultado: conteúdo não substitui orientação profissional."],
["produtos","Vocês têm ebook sobre estudo e produtividade?","estudo,produtividade,tecnicas de estudo,habitos,disciplina","Na categoria Mente e Hábitos há Produtividade, Técnicas de Estudo, Autoestima, Disciplina e Hábitos e Guias e Manuais Práticos."],
["produtos","Vocês têm ebook sobre casa e comida?","casa,comida,receitas,culinaria,decoracao,jardinagem","Na categoria Casa e Comida há Culinária, Confeitaria, Receitas Econômicas, Organização Doméstica, Decoração e Jardinagem."],
["produtos","Vocês têm ebook sobre tecnologia e redes sociais?","tecnologia,redes sociais,instagram,design,edicao de videos,fotografia","Na categoria Criatividade e Digital há Fotografia, Design Gráfico, Edição de Vídeos, Criação de Conteúdo, Instagram e Redes Sociais, Tecnologia e Aplicativos e Ferramentas Digitais, entre outros."],
["produtos","Quando saem ebooks novos?","ebooks novos,lancamento,novos titulos,quando sai","Não tenho data de lançamento confirmada na base. Acompanhe o Instagram @ascensao.digitall e o catálogo do site."],
["produtos","Posso sugerir um tema de ebook?","sugerir tema,sugestao de ebook,pedir tema","Pode sugerir pelo Instagram @ascensao.digitall. Sugestão não garante produção, mas ajuda a loja a conhecer o interesse dos leitores."],
["produtos","O preço pode mudar depois que eu comprar?","preco mudar,preco sobe,valor altera depois","Vale o preço pago no seu checkout. Preços do catálogo podem ser atualizados para compras futuras; confira sempre o valor no checkout."],
["produtos","Vocês garantem resultado com os ebooks?","garantem resultado,resultado garantido,funciona mesmo","Não garantimos resultado. Os ebooks ensinam método e prática; o resultado depende da aplicação de cada pessoa. Não prometemos riqueza, dinheiro fácil ou milagre."]
];
var INSTAGRAM_URL="https://www.instagram.com/ascensao.digitall/";
function acharProduto(q,prods){
 var nq=norm(q),best=null,score=0;
 (prods||[]).forEach(function(p){
  var nome=norm(p.nome).replace(" na pratica",""),s=0;
  nome.split(/\s+/).forEach(function(w){if(w.length>2&&nq.indexOf(w)>-1)s++;});
  if(nq.indexOf(nome)>-1)s+=5;
  if(s>score){score=s;best=p;}
 });
 return score>=2?best:null;
}
function pontuarBase(q){
 var best=null,score=0;
 BASE.forEach(function(e){
  var s=0;
  if(norm(e[1])===q)s+=100;
  e[2].split(",").forEach(function(t){
   t=norm(t);if(!t)return;
   if(q===t)s+=20;else if(q.indexOf(t)>-1)s+=Math.min(12,3+t.split(" ").length*2);
   else if(t.split(" ").every(function(w){return q.split(" ").indexOf(w)>-1;}))s+=3+t.split(" ").length*2;
  });
  // palavras significativas da pergunta-base
  norm(e[1]).split(" ").forEach(function(w){if(w.length>3&&q.indexOf(w)>-1)s+=0.5;});
  if(s>score){score=s;best=e;}
 });
 return {entrada:best,pontos:score};
}
// Pedido de atendimento humano -> formulário no chat (nome/telefone/
// e-mail/dúvida). Nada é enviado a servidor: a mensagem é preparada
// para a pessoa copiar e colar no direct do Instagram.
function querHumano(pergunta){
 var q=norm(pergunta);
 if(!q)return false;
 if(/\b(atendente|especialista|humano|humana)\b/.test(q))return true;
 if(/falar com (alguem|uma pessoa|pessoa|o responsavel|a responsavel|a loja|o dono|a dona|voces)\b/.test(q))return true;
 if(/\bpessoa (real|de verdade)\b/.test(q))return true;
 if(/\b(quero|preciso de|chama|chamar|me passa|me transfere para|transfere para) (um |uma )?(pessoa|alguem)\b/.test(q))return true;
 if(/atendimento (real|de verdade|com pessoa|personalizado)\b/.test(q))return true;
 if(/\balguem (pode me atender|para me atender|me atende)\b/.test(q))return true;
 return false;
}
function validarFormulario(d){
 d=d||{};
 var nome=String(d.nome||"").trim(),telefone=String(d.telefone||"").trim(),
     email=String(d.email||"").trim(),duvida=String(d.duvida||"").trim(),erros={};
 if(nome.length<2||!/[a-zA-ZÀ-ÿ]/.test(nome))erros.nome="Informe seu nome.";
 var digitos=telefone.replace(/\D/g,"");
 if(digitos.length===12||digitos.length===13){if(digitos.indexOf("55")!==0)erros.telefone="Confira o telefone com DDD.";}
 else if(digitos.length!==10&&digitos.length!==11)erros.telefone="Informe um telefone válido com DDD (ex.: 11 99999-9999).";
 if(!erros.telefone&&/^(\d)\1+$/.test(digitos))erros.telefone="Informe um telefone válido com DDD.";
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))erros.email="Informe um e-mail válido.";
 if(duvida.length<5)erros.duvida="Descreva sua dúvida (mínimo 5 caracteres).";
 return {ok:Object.keys(erros).length===0,erros:erros};
}
function montarMensagem(d,emailVerificado){
 d=d||{};
 return "Olá, Ascensão Digitall! Quero falar com um atendente.\n\n"
  +"Nome: "+String(d.nome||"").trim()+"\n"
  +"Telefone: "+String(d.telefone||"").trim()+"\n"
  +"E-mail: "+String(d.email||"").trim()+(emailVerificado?" (e-mail verificado)":"")+"\n"
  +"Dúvida: "+String(d.duvida||"").trim();
}
// ---- Verificação de e-mail por código (gratuita via Resend) ----
// O site é estático (GitHub Pages): quem envia/confere o código é o
// Worker Cloudflare em servidor-validacao/ (chave da Resend só como
// secret lá). Sem AD_CONFIG.VALIDACAO_EMAIL_ENDPOINT configurado, o
// e-mail nunca é dado como verificado e o botão do direct não libera.
function normalizarEmail(email){return String(email||"").trim().toLowerCase();}
function emailValido(email){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizarEmail(email));}
function codigoValido(codigo){return /^\d{6}$/.test(String(codigo||"").trim());}
// Botão "Enviar no direct": só com os 4 campos válidos E o e-mail atual
// verificado (trocar o e-mail depois de verificar invalida a verificação).
function podeEnviarFormulario(d,emailVerificadoPara){
 return validarFormulario(d).ok
  &&!!emailVerificadoPara
  &&normalizarEmail(d&&d.email)===normalizarEmail(emailVerificadoPara);
}
// Cliente dos endpoints do Worker; fetch injetável para testes mock.
function criarClienteValidacao(endpoint,fetchFn){
 var base=String(endpoint||"").replace(/\/+$/,"");
 var chamar=fetchFn||(typeof fetch!=="undefined"?fetch:null);
 function post(caminho,corpo){
  if(!base)return Promise.resolve({ok:false,erro:"validacao_nao_configurada"});
  if(!chamar)return Promise.resolve({ok:false,erro:"sem_conexao"});
  return chamar(base+caminho,{method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify(corpo)})
   .then(function(r){return r.json().catch(function(){return {};}).then(function(d){
     d=d||{};d.status=r.status;if(!r.ok)d.ok=false;return d;});})
   .catch(function(){return {ok:false,erro:"sem_conexao"};});
 }
 return {
  configurado:!!base,
  enviarCodigo:function(email){
   if(!emailValido(email))return Promise.resolve({ok:false,erro:"email_invalido"});
   return post("/enviar-codigo",{email:normalizarEmail(email)});
  },
  verificarCodigo:function(email,codigo){
   if(!emailValido(email))return Promise.resolve({ok:false,erro:"email_invalido"});
   if(!codigoValido(codigo))return Promise.resolve({ok:false,erro:"codigo_invalido"});
   return post("/verificar-codigo",{email:normalizarEmail(email),codigo:String(codigo).trim()});
  }
 };
}
function mensagemErroEnvioCodigo(r){
 r=r||{};
 if(r.erro==="limite_envios"||r.erro==="limite_resend"||r.status===429)
  return "Muitos códigos pedidos. Aguarde alguns minutos e tente de novo.";
 if(r.erro==="validacao_nao_configurada"||r.status===503)
  return "Verificação de e-mail ainda não ativada (pendente de configuração do servidor).";
 if(r.erro==="destinatario_restrito_remetente_teste")
  return "O envio ainda está em modo de teste e só aceita o e-mail do dono da loja. Fale com a loja pelo Instagram.";
 if(r.erro==="remetente_nao_verificado"||r.erro==="chave_resend_invalida")
  return "O servidor de e-mail está com a configuração pendente. Fale com a loja pelo Instagram.";
 if(r.erro==="provedor_indisponivel")
  return "O serviço de e-mail está indisponível agora. Tente de novo em alguns minutos.";
 return "Não consegui enviar o código agora. Confira o e-mail e tente de novo.";
}
var HUMANO="Claro! Preencha o formulário aqui no chat (nome, telefone, e-mail e dúvida) e verifique seu e-mail com o código que enviamos para ele. Ao enviar, preparo a mensagem para você copiar e colar no direct do "+INSTA+" — nada é enviado automaticamente.";
function responder(pergunta,prods){
 var q=norm(pergunta);
 if(querHumano(pergunta))return HUMANO;
 if(!q)return "Escreva sua dúvida sobre um ebook, preço, pagamento, entrega, acesso ou reembolso.";
 if(/^(oi|ola|bom dia|boa tarde|boa noite|ajuda|menu)$/.test(q))
  return "Olá! Sou o assistente automático da Ascensão Digitall. Pergunte sobre um ebook, preço, Pix, entrega, acesso ou reembolso.";
 if(/\b(dolar|euro|libra)\b/.test(q))return FALLBACK;
 if(/^voces vendem? [a-z]+$/.test(q)&&!/ebook|livro/.test(q))return FALLBACK;
 var p=acharProduto(pergunta,prods||[]);
 var base=pontuarBase(q);
 var querProduto=/preco|quanto|valor|comprar|link|checkout|paginas|sumario|capitulos|conteudo|sobre o ebook|o que ensina|extras/.test(q);
 // Título específico + intenção de produto vence a base genérica,
 // exceto quando a base casa forte (ex.: reembolso/leitura de um título).
 if(p&&querProduto&&(base.pontos<14||norm(pergunta).indexOf(norm(p.nome))>-1&&base.pontos<20)){
  var r=p.nome+" — R$ "+p.preco+" (pagamento único), "+p.formato+(p.paginas?", "+p.paginas+" páginas":"")+". "+p.descricao;
  if(p.sumario&&p.sumario.length)r+=" Capítulos: "+p.sumario.slice(0,4).join("; ")+".";
  r+=" Comprar: "+p.checkout;
  return r;
 }
 if(base.entrada&&base.pontos>=4)return base.entrada[3];
 if(p)return p.nome+" — R$ "+p.preco+" (pagamento único). "+p.descricao+" Comprar: "+p.checkout;
 return FALLBACK;
}
if(typeof module!=="undefined"&&module.exports){module.exports={responder:responder,BASE:BASE,FALLBACK:FALLBACK,INSTAGRAM_URL:INSTAGRAM_URL,querHumano:querHumano,validarFormulario:validarFormulario,montarMensagem:montarMensagem,HUMANO:HUMANO,normalizarEmail:normalizarEmail,emailValido:emailValido,codigoValido:codigoValido,podeEnviarFormulario:podeEnviarFormulario,criarClienteValidacao:criarClienteValidacao,mensagemErroEnvioCodigo:mensagemErroEnvioCodigo};return;}
// ---- Widget ----
var script=document.currentScript,base=script?script.src.replace(/assets\/js\/assistente\.js.*$/,""):"";
var prods=[];
fetch(base+"assets/data/produtos.json").then(function(r){return r.json();}).then(function(d){prods=d;}).catch(function(){});
var btn=document.createElement("button");btn.className="ad-chat-btn";btn.textContent="💬 Suporte";
btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","ad-chat");
var box=document.createElement("section");box.className="ad-chat";box.id="ad-chat";box.hidden=true;
box.setAttribute("aria-label","Assistente automático de suporte");
box.innerHTML='<div class="ad-chat-head"><b>Assistente automático</b><button aria-label="Fechar suporte">✕</button></div>'
+'<p class="ad-chat-note">Respostas automáticas da base da loja — não é uma pessoa nem atendimento 24h.</p>'
+'<div class="ad-chat-msgs" aria-live="polite"></div>'
+'<div class="ad-chat-chips"></div>'
+'<form class="ad-chat-form"><label class="sr" for="ad-chat-input">Sua dúvida</label>'
+'<input id="ad-chat-input" placeholder="Ex.: preço do Renda Extra" autocomplete="off"><button>Enviar</button></form>';
document.body.appendChild(btn);document.body.appendChild(box);
var msgs=box.querySelector(".ad-chat-msgs"),form=box.querySelector("form"),input=box.querySelector("input");
function add(txt,cls){
 var d=document.createElement("div");d.className="ad-msg "+cls;d.textContent=txt;
 // Fallback e respostas que mandam falar com a loja ganham botão clicável.
 if(cls==="bot"&&txt.indexOf("@ascensao.digitall")>-1){
  var a=document.createElement("a");
  a.href=INSTAGRAM_URL;a.target="_blank";a.rel="noopener noreferrer";
  a.className="ad-chat-insta";a.textContent="Falar no Instagram";
  d.appendChild(document.createElement("br"));d.appendChild(a);
 }
 msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;
}
function abrirFormularioHumano(){
 var existente=msgs.querySelector(".ad-human-form");
 if(existente){existente.querySelector("input").focus();msgs.scrollTop=msgs.scrollHeight;return;}
 add(HUMANO,"bot");
 var cliente=criarClienteValidacao((window.AD_CONFIG||{}).VALIDACAO_EMAIL_ENDPOINT);
 var f=document.createElement("form");f.className="ad-msg bot ad-human-form";f.noValidate=true;
 f.innerHTML='<b>Falar com atendente</b>'
  +'<label>Nome *<input name="nome" required autocomplete="name" placeholder="Seu nome"></label><small data-erro="nome"></small>'
  +'<label>Telefone (com DDD) *<input name="telefone" required type="tel" inputmode="tel" autocomplete="tel" placeholder="11 99999-9999"></label><small data-erro="telefone"></small>'
  +'<label>E-mail *<input name="email" required type="email" autocomplete="email" placeholder="voce@email.com"></label><small data-erro="email"></small>'
  +'<div class="ad-email-verif">'
  +'<button type="button" class="ad-chat-insta ad-verif-btn" data-acao="enviar-codigo" disabled>Enviar código para meu e-mail</button>'
  +'<p class="ad-verif-status" role="status"></p>'
  +'<label>Código de verificação (6 dígitos) *<input name="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" disabled></label>'
  +'<button type="button" class="ad-chat-insta ad-verif-btn" data-acao="verificar-codigo" disabled>Verificar código</button>'
  +'<p class="ad-verif-ok" hidden>✓ E-mail verificado</p>'
  +'</div>'
  +'<label>Sua dúvida *<textarea name="duvida" required rows="3" placeholder="Conte sua dúvida (se for compra, o nome do ebook)"></textarea></label><small data-erro="duvida"></small>'
  +'<p class="ad-human-note">Nome, telefone e dúvida não são enviados a nenhum servidor: ao enviar, a mensagem é preparada aqui para você copiar e colar no direct do Instagram. Seu e-mail é usado só para enviar o código de verificação. Nunca informe senha, código de verificação a terceiros ou dados do cartão.</p>'
  +'<button type="submit" class="ad-chat-insta" disabled>Enviar no direct</button>';
 msgs.appendChild(f);msgs.scrollTop=msgs.scrollHeight;
 var enviarBtn=f.querySelector('button[type="submit"]');
 var btnCodigo=f.querySelector('[data-acao="enviar-codigo"]');
 var btnVerificar=f.querySelector('[data-acao="verificar-codigo"]');
 var campoCodigo=f.querySelector('[name="codigo"]');
 var statusVerif=f.querySelector(".ad-verif-status");
 var seloVerificado=f.querySelector(".ad-verif-ok");
 var emailVerificadoPara="",codigoEnviadoPara="",esperaReenvio=0,timerReenvio=null;
 function dados(){return {nome:f.nome.value,telefone:f.telefone.value,email:f.email.value,duvida:f.duvida.value};}
 function atualizarBotao(){
  var ok=podeEnviarFormulario(dados(),emailVerificadoPara);
  enviarBtn.disabled=!ok;
  enviarBtn.setAttribute("aria-disabled",String(!ok));
  var podePedirCodigo=cliente.configurado&&emailValido(f.email.value)
   &&normalizarEmail(f.email.value)!==emailVerificadoPara&&esperaReenvio<=0;
  btnCodigo.disabled=!podePedirCodigo;
  campoCodigo.disabled=!(cliente.configurado&&codigoEnviadoPara
   &&normalizarEmail(f.email.value)===codigoEnviadoPara&&!emailVerificadoPara);
  btnVerificar.disabled=campoCodigo.disabled||!codigoValido(campoCodigo.value);
 }
 if(!cliente.configurado){
  statusVerif.textContent="Verificação de e-mail ainda não ativada (pendente de configuração do servidor). Sem e-mail verificado, o botão “Enviar no direct” não libera — fale com a loja pelo Instagram.";
  statusVerif.className="ad-verif-status ad-verif-pendente";
 }
 ["nome","telefone","email","duvida"].forEach(function(campo){
  f[campo].addEventListener("input",function(){
   if(campo==="email"&&normalizarEmail(f.email.value)!==emailVerificadoPara){
    // Trocou o e-mail: verificação anterior não vale para o novo.
    if(emailVerificadoPara){emailVerificadoPara="";seloVerificado.hidden=true;}
    if(codigoEnviadoPara&&normalizarEmail(f.email.value)!==codigoEnviadoPara){
     codigoEnviadoPara="";campoCodigo.value="";
     if(cliente.configurado)statusVerif.textContent="";
    }
   }
   atualizarBotao();
  });
  f[campo].addEventListener("blur",function(){
   var v=validarFormulario(dados());
   var erro=f.querySelector('[data-erro="'+campo+'"]');
   erro.textContent=(f[campo].value.trim()&&v.erros[campo])?v.erros[campo]:"";
   f[campo].setAttribute("aria-invalid",v.erros[campo]?"true":"false");
  });
 });
 campoCodigo.addEventListener("input",function(){
  campoCodigo.value=campoCodigo.value.replace(/\D/g,"").slice(0,6);
  atualizarBotao();
 });
 btnCodigo.onclick=function(){
  var email=normalizarEmail(f.email.value);
  btnCodigo.disabled=true;statusVerif.className="ad-verif-status";
  statusVerif.textContent="Enviando código para "+email+"…";
  cliente.enviarCodigo(email).then(function(r){
   if(r.ok){
    codigoEnviadoPara=email;campoCodigo.value="";
    statusVerif.textContent="Código enviado para "+email+". Ele vale por 10 minutos — confira a caixa de entrada e o spam.";
    esperaReenvio=60;
    timerReenvio=setInterval(function(){
     esperaReenvio--;
     if(esperaReenvio<=0){clearInterval(timerReenvio);atualizarBotao();}
     else btnCodigo.textContent="Reenviar código ("+esperaReenvio+"s)";
    },1000);
    btnCodigo.textContent="Reenviar código (60s)";
    campoCodigo.disabled=false;campoCodigo.focus();
   }else{
    statusVerif.textContent=mensagemErroEnvioCodigo(r);
    if(r.erro==="validacao_nao_configurada"||r.status===503)
     statusVerif.className="ad-verif-status ad-verif-pendente";
   }
   atualizarBotao();msgs.scrollTop=msgs.scrollHeight;
  });
 };
 btnVerificar.onclick=function(){
  var email=normalizarEmail(f.email.value);
  btnVerificar.disabled=true;statusVerif.textContent="Verificando código…";
  cliente.verificarCodigo(email,campoCodigo.value).then(function(r){
   if(r.ok){
    emailVerificadoPara=email;campoCodigo.value="";
    seloVerificado.hidden=false;
    statusVerif.textContent="";
    btnCodigo.textContent="Enviar código para meu e-mail";
    if(timerReenvio)clearInterval(timerReenvio);esperaReenvio=0;
   }else if(r.erro==="codigo_expirado"){
    statusVerif.textContent="Código expirado. Peça um novo código.";
    codigoEnviadoPara="";
   }else if(r.erro==="muitas_tentativas"||r.status===429){
    statusVerif.textContent="Muitas tentativas. Peça um novo código daqui a alguns minutos.";
    codigoEnviadoPara="";
   }else{
    statusVerif.textContent="Código incorreto. Confira os 6 dígitos do e-mail e tente de novo.";
   }
   atualizarBotao();msgs.scrollTop=msgs.scrollHeight;
  });
 };
 atualizarBotao();
 f.querySelector("input").focus();
 f.onsubmit=function(e){
  e.preventDefault();
  var d=dados(),v=validarFormulario(d),primeiro=null;
  ["nome","telefone","email","duvida"].forEach(function(campo){
   var erro=f.querySelector('[data-erro="'+campo+'"]'),campoEl=f[campo];
   erro.textContent=v.erros[campo]||"";
   campoEl.setAttribute("aria-invalid",v.erros[campo]?"true":"false");
   if(v.erros[campo]&&!primeiro)primeiro=campoEl;
  });
  if(!v.ok){primeiro.focus();return;}
  if(!podeEnviarFormulario(d,emailVerificadoPara)){
   statusVerif.textContent="Verifique seu e-mail com o código antes de enviar.";
   campoCodigo.focus();return;
  }
  var texto=montarMensagem(d,true);
  window.open(INSTAGRAM_URL,"_blank","noopener,noreferrer");
  var msgEl=add("Mensagem preparada! Copie o texto abaixo e cole no direct do @ascensao.digitall. Atenção: nada foi enviado ainda — só chega à loja quando você enviar pelo Instagram.","bot");
  var area=document.createElement("textarea");area.className="ad-human-msg";area.readOnly=true;area.rows=7;area.value=texto;
  area.setAttribute("aria-label","Mensagem preparada para colar no Instagram");
  var copiar=document.createElement("button");copiar.type="button";copiar.className="ad-chat-insta";copiar.textContent="Copiar mensagem";
  copiar.onclick=function(){
   function feito(){copiar.textContent="Copiado! Agora cole no Instagram";}
   if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(texto).then(feito,function(){area.select();document.execCommand("copy");feito();});
   else{area.select();document.execCommand("copy");feito();}
  };
  var abrir=document.createElement("a");abrir.href=INSTAGRAM_URL;abrir.target="_blank";abrir.rel="noopener noreferrer";
  abrir.className="ad-chat-insta";abrir.textContent="Abrir Instagram para colar";
  msgEl.appendChild(area);msgEl.appendChild(copiar);msgEl.appendChild(document.createTextNode(" "));msgEl.appendChild(abrir);
  // Tenta copiar automaticamente; se o navegador bloquear, o botão resolve.
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(texto).then(function(){copiar.textContent="Copiado! Agora cole no Instagram";},function(){});
  f.remove();msgs.scrollTop=msgs.scrollHeight;
 };
}
add("Olá! Sou o assistente automático da Ascensão Digitall. Pergunte sobre ebooks, preço, Pix, entrega ou reembolso.","bot");
["Preço do Renda Extra","Como recebo o ebook?","Reembolso","Paguei no Pix e não recebi","Falar com atendente"].forEach(function(t){
 var c=document.createElement("button");c.type="button";c.textContent=t;
 c.onclick=function(){add(t,"user");if(querHumano(t))abrirFormularioHumano();else add(responder(t,prods),"bot");};
 box.querySelector(".ad-chat-chips").appendChild(c);});
btn.onclick=function(){box.hidden=!box.hidden;btn.setAttribute("aria-expanded",String(!box.hidden));if(!box.hidden)input.focus();};
box.querySelector(".ad-chat-head button").onclick=function(){box.hidden=true;btn.setAttribute("aria-expanded","false");};
form.onsubmit=function(e){e.preventDefault();var v=input.value.trim();if(!v)return;input.value="";add(v,"user");
 if(querHumano(v)){abrirFormularioHumano();return;}
 var ep=(window.AD_CONFIG||{}).ASSISTENTE_ENDPOINT;
 if(ep){var espera=add("Consultando…","bot");fetch(ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pergunta:v})})
  .then(function(r){return r.json();}).then(function(d){espera.remove();add(d.resposta||responder(v,prods),"bot");})
  .catch(function(){espera.remove();add(responder(v,prods),"bot");});}
 else add(responder(v,prods),"bot");};
})();
