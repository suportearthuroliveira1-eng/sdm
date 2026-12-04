# Changelog

## 2026-12-04 · App instalável de verdade (PWA)
- **Convite de instalar** embaixo da tela do app (só no celular, pra quem ainda não instalou; "Agora não" esconde por 4 dias):
  - Android com Chrome: instala com 1 toque.
  - iPhone: abre os passos com o desenho do botão Compartilhar.
  - Dentro do Instagram/Facebook/TikTok: explica como abrir no navegador e copia o link.
- **Tela "Instalar no celular" (A03)** com os mesmos passos desenhados, detecção do celular e do navegador, e "já está instalado" quando aberta pelo ícone.
- **Tela de abertura no iPhone** (11 tamanhos, em `public/splash`), **atalhos no ícone** (próximo passo, aulas, Professora, produtos) e **prints na hora de instalar** no Android (`public/screenshots`).
- **Service worker v2**:
  - os arquivos do app abrem do cache, com navigation preload;
  - ícones, telas de abertura e imagens são atualizados por trás;
  - nada da aluna fica guardado no aparelho.
- **Sem internet**: aviso no topo quando cai e tela própria que abre o app sozinha quando volta.
- **Versão nova**: aviso "Tem novidade no app · Atualizar" (ela escolhe a hora). Confere sozinho de hora em hora e quando ela volta pro app.
- **Instalou**: abrir pelo ícone marca "Instalou" na ficha da aluna e o "Agora faça" da aula 0.1, sem precisar tocar em "Já instalei".
- **Cara de app**: sem o "elástico" de rolagem, sem atraso de toque e sem o menu de copiar em botões quando aberto pelo ícone.

## 2026-12-02 · Entrega automática do acesso (Hubla → e-mail, 7 dias)
- **Compra na Hubla (SDM ou País Oculto)**: cria a conta, libera o app por 7 dias (o País Oculto também, se foi essa a compra) e manda o e-mail de acesso. Nunca encurta quem já tem mais tempo ou está sem prazo.
- **E-mail novo no visual do app** (fundo escuro, lilás, Plus Jakarta Sans), saindo de `acesso@sistemadolarmundial.com` (domínio verificado no Resend):
  - quem nunca entrou recebe o botão **Criar minha senha e entrar** (uso único, 72h), que abre o app logada e pede a senha;
  - quem já usa o app recebe o aviso de liberação.
  - Os dois avisos que a Hubla manda por compra não duplicam o e-mail.
- **Dia 8**: o app trava com "Seu período de 7 dias acabou". Ficam abertas as aulas (inclusive as do que ela comprou), o glossário e o perfil. O botão de compra aparece quando o time colocar o link.
- **Início**: "Seu acesso vai até 09/12"; nos 2 últimos dias, aviso em destaque.
- **Não recebi meu acesso**: manda um botão novo pro e-mail da compra (serve de "esqueci a senha"). A tela do link mostra o e-mail com que ela vai entrar.
- **Cadastro fecha** quando a entrega é ligada: "Primeira vez aqui?" leva pra receber o acesso no e-mail.
- **Admin → Vendas → Entrega automática**: o que falta (chave do Resend, webhook e token da Hubla, produtos), botão "Conectar os produtos", ligar/pausar, prévia do e-mail, e-mail de teste, dias de acesso, link do fim do teste, remetente e últimas entregas.
- **Ficha da aluna**: prazo do app e do País Oculto, com **+7 dias**, **Liberar sem prazo** e **Reenviar e-mail de acesso**.

## 2026-11-29 · Admin mais simples
- **Menu em 5 grupos com nomes do dia a dia**:
  - Dia a dia: Início, Alunas, Pedidos de afiliação.
  - Aulas: Gravação das aulas, Aulas no app.
  - Vendas: Hubla e acessos, País Oculto, Material do SDM.
  - Cara do app: Foto, ícone e nome; Cores; Textos do app; Perguntas do diagnóstico.
  - Configurações avançadas (recolhido): IA, Time, Chaves, Todas as configurações.
- Cada item tem ícone e, quando ajuda, uma dica embaixo. Saíram os itens "em breve".
- **No celular e no tablet**: barra no topo com o nome da tela e o botão "Menu", que abre o menu por cima. Antes a lateral ocupava metade da tela e cortava o conteúdo.
- **Início do admin**: atalhos (criar aluna, gravação das aulas, liberar País Oculto, trocar foto e ícone). Saíram os quadros provisórios "[Fase 2]".

## 2026-11-28 · Gravação das aulas dentro do admin
- Admin → **Gravação das aulas** (`/admin/gravacao`): as 130 aulas da versão final (v7, do PDF "SDM · Aulas finalizadas"), em 20 módulos mais o bônus, com objetivo e tarefa.
- **Marcação**: Gravada, Editada e No ar (marcar uma fase marca as anteriores), "Parei aqui", data e anotação em cada aula. Fica salvo pra todo o time, com quem marcou.
- **Resumo e filtros**: resumo com barras por módulo; filtros falta gravar, editar ou subir, no ar, sem App ou com App; busca.
- **Atualização**: a tela atualiza sozinha a cada 20 s.
- **Onde fica**: setting `gravacao_aulas` (gravação atômica por aula); dados em `src/lib/domain/aulas-v7.json`.

## 2026-11-28 · App mais fácil pra quem tem pouca intimidade com celular
- Auditoria das 33 telas com a régua "uma pessoa leiga de 80 anos" (`docs/UX-AUDITORIA.md`).
- **O que mudou**:
  - letra maior e com mais contraste, e opção "Letra maior";
  - saiu todo texto provisório em colchetes;
  - "Oi, Maria" em vez de "Oi, Dona";
  - etapas com nomes simples;
  - ideias e resumo do produto mais curtos;
  - um "Voltar" com texto, e etapa fechada leva pro passo certo;
  - no Início, o próximo passo vem primeiro, com a frase "nada é publicado nem cobrado sem você aprovar";
  - aula com um botão só;
  - Perfil sem códigos nem preços;
  - Professora com sugestões simples.
- Varredura: produto próprio 19/19, afiliada 10/10.

## 2026-11-19 · Colar vídeos de várias aulas de uma vez
- Admin → Aulas e trilhas → "Colar vídeos de várias aulas": um por linha, "0.1 https://link" (aceita colar de planilha). Valida a aula e o link (mesmas regras do player) e diz quais não salvou. Mostra quantas aulas já têm vídeo. `docs/aulas-videos.csv` traz as 117 aulas pra preencher.

## 2026-11-19 · Aula mostra o vídeo de verdade
- A tela da aula (L02) mostrava sempre o aviso "[vídeo da aula · o time sobe pelo admin]", mesmo com vídeo cadastrado. Agora o link salvo em Admin → Aulas e trilhas → aula → Vídeo toca dentro do app.
- Aceita YouTube (vira player sem cookies), Vimeo (inclusive privado com hash), Panda Video, Bunny Stream, Google Drive e arquivo .mp4/.webm (`src/lib/domain/video.ts`, com testes). Outro site vira botão "Abrir o vídeo da aula". http e links estranhos são recusados.
- Sem vídeo, aparece "O vídeo desta aula chega em breve".
- Situação: as 117 aulas do SDM (19 módulos) estão no app com título, tipo, minutos e "Agora faça", mas sem vídeo. O País Oculto não tem aulas: é uma área de IA (mapa, estratégia, plano, PDF).

## 2026-11-16 · Professora consulta a ficha da aluna
- `src/lib/ai/contexto-aluna.ts`: antes de cada resposta a Professora lê os dados da própria aluna.
  - O que ela lê: nome, país, idiomas, se fez o diagnóstico e as respostas, a sugestão da IA e o caminho.
  - De cada produto: etapas prontas, próximo passo com o endereço, o que está fechado e por quê, ideia, preço, país, divulgação e se veio do País Oculto.
  - Também: aulas vistas (e as últimas), onde parou e se tem País Oculto.
- **Mapa do app**: menu, ordem das etapas de cada caminho e onde tocar.
- **Regras novas da Professora**: chamar pelo nome, dizer o próximo passo exato, não pedir o que já foi feito e não inventar o que não está na ficha.
- A ficha vai no fim das instruções, então a parte fixa continua no cache da OpenAI.
- Teste com conta real (3 de 12 prontas): ela respondeu "você parou em Oferta, toque em Produtos → ... → Oferta". Perguntada sobre o preço, disse que ainda não está definido (não inventou).

## 2026-11-16 · Campo de senha mais claro
- Login, cadastro e trocar senha: campo de senha com cadeado, "mostrar o que digitei" (olho), dica dentro do campo e "Esqueci a senha" ao lado do rótulo. E-mail com ícone (`components/ui/campo.tsx`). Todos os campos ganharam borda mais visível ao passar o dedo/mouse e um brilho ao focar. Conta da Amanda virou admin (Admin → Time).

## 2026-11-11 · Senha provisória pra quem é do time
- Admin → Time do admin: botão "Gerar senha provisória" em cada pessoa (mostra uma vez; no 1º acesso ao app ela cria a definitiva). Criado em produção o admin `Admin SDM` com papel Admin.

## 2026-11-09 · Jornada mais clara: fases no topo de cada etapa e Entenda de cima pra baixo
- **Topo de toda etapa**: saíram as 13 etiquetas soltas. Agora aparece uma trilha de poucas fases (`src/lib/domain/jornada.ts`): no produto próprio Começar · Criar · Ebook · Vender · Divulgar, na afiliada Começar · Afiliação · Preparar · Divulgar. A fase de agora pulsa, a linha anda conforme as etapas da fase ficam prontas, e embaixo tem "Passo X de Y · Depois: próxima". A lista completa fica em "Ver todos os passos". O título da etapa mostra a fase.
- **Entenda do produto próprio**: abre com o robô e "Vamos criar o seu ebook". "O seu caminho" vem em 4 fases de cima pra baixo, cada uma com uma frase, o tempo e as etapas, e a primeira marcada "começa aqui". Embaixo, a escolha (A IA faz tudo / passo a passo). Saíram o balão que trocava sozinho, os dados do diagnóstico e a trilha que girava (`entenda-produto.tsx` removido).
- **Perguntas do primeiro acesso**: uma barra só. A trilha de 5 passos anda conforme as respostas e mostra "3 de 10" (antes eram duas barras).
- Varredura: produto próprio 19/19, afiliada 10/10.

## 2026-11-09 · Primeiro acesso mais visual, com menos texto
- **Trilha nova** no topo das 5 telas: bolinhas com ícone, a de agora pulsa, as feitas ganham check.
- **Explicação quando ela pede**: botões "Pra que serve?", "Por que essa pergunta?", "Por quê?" e "Ver detalhes" (`components/primeiro/pra-que-serve.tsx`). O texto longo fica escondido até ela tocar.
- **Boas-vindas**: foto da Amanda (ou o robô) flutuando, "Oi, Maria!", aula de 2 minutos e 3 cartões animados (Aprender, Escolher, Vender).
- **Combinado**: "O SDM faz" e "Você faz" com ícones e checks aparecendo um a um; textos padrão mais curtos.
- **Perguntas**: um toque na opção já salva e vai pra próxima (Confirmar só aparece em múltipla escolha, texto ou "Outro"). As opções entram em cascata. O robô aparece enquanto a IA lê as respostas.
- **Resultado**: o robô fala o resumo num balão. 3 cartões aparecem um depois do outro (Seu caminho, Vender pra, Divulgar com), cada um com "Por quê?". Cuidados recolhidos.
- **Caminho**: o sugerido vem primeiro e brilhando, com ícone, uma frase, 2 etiquetas e detalhes recolhidos.
- **Diagnóstico**: quem só fala português agora recebe "Brasil · português" (antes podia cair em espanhol). A IA escreve o resumo e cada "porquê" em 1 a 2 frases curtas.
- Scripts e2e atualizados pro toque que já confirma; `scripts/e2e/primeiro-acesso.mjs` tira os prints. Varredura: produto próprio 19/19, afiliada 10/10.

## 2026-11-09 · Países Ocultos no menu, prévia com checkout e aba completa
- **Menu**: aba "Ocultos" (computador: "Países Ocultos"), dourada, pra todas.
- **Sem acesso, a aba vira prévia de venda**:
  - castelo trancado (o portão treme quando ela toca), uma espiada com 3 cartas embaçadas e o que ela recebe;
  - oferta com preço, contagem regressiva e barra de vagas, e o botão "Quero a chave do País Oculto" pro checkout.
  - **Escassez só com dado real** do admin: vagas restantes = vagas da turma menos quem já tem acesso; prazo de fechamento. Sem isso, não aparece número.
  - Turma fechada (sem vaga, prazo vencido ou venda desligada): "Me avise quando abrir" (lista de espera, contada no admin). Convite no Início enquanto a turma está aberta.
- **Compra pela Hubla libera sozinha**: Admin → País Oculto → Venda (checkout, preço, vagas, prazo, ID do produto na Hubla).
  - A compra coloca a aluna na lista.
  - Conta nova ganha acesso ao app (marcado com a origem) e senha provisória por e-mail.
  - Reembolso ou chargeback tira o País Oculto e, se o acesso ao app veio só dele, tira também.
- **Com acesso, tudo numa aba só** (Mapa · Estratégia · Produtos):
  - o portão só abre animado na primeira vez, com "ver a abertura de novo";
  - o plano de ação vira caixinhas que salvam na hora, com barra de progresso;
  - **dossiê em PDF** (capa noturna com o segredo, produto, ângulo, oferta com preço da tabela, onde divulgar, plano com caixinhas, ganchos, onde receber, cuidados);
  - **produtos criados ficam salvos**: um por país, sem duplicar, com progresso e "Continuar: próximo passo";
  - toda etapa de um produto oculto mostra "Produto do País Oculto · país" com link pra estratégia, e a etapa Idioma e país lembra o mercado da estratégia.

## 2026-11-09 · País Oculto: o time sempre entra
- Em produção a dona liberou o acesso e mesmo assim caiu num 404. Agora quem é do time (admin, suporte, conteúdo) sempre entra no País Oculto, sem estar na lista. A lista aceita qualquer id no formato uuid (antes um id fora da versão 4 invalidava a lista inteira) e, se o valor salvo tiver algum campo estranho, a lista de quem tem acesso não se perde. Atalhos `/oculto` e `/app/pais-oculto` levam pra `/app/oculto`; botão "Abrir o País Oculto" no admin.

## 2026-11-06 · País Oculto, Aulas no admin, Marca, Time e criar aluna com senha
- **País Oculto** (`/app/oculto`): área secreta, só pra quem o time libera (Admin → País Oculto ou "Liberar o País Oculto" ao criar a aluna). Quem não está na lista não vê nada. Abre com um **castelo à noite**: estrelas, lua, bandeiras, a chave gira, o portão abre em 3D, sai luz e faíscas, "Bem-vinda ao País Oculto". Depois o **mapa secreto** (bússola girando): a IA (agente `oculto_mapa`) escolhe 3 de 11 mercados pouco olhados (Portugal, brasileiras nos EUA e na Europa, Irlanda, Canadá, Austrália, Nova Zelândia, Holanda, nórdicos, Emirados, Singapura) e as cartas viram uma por uma. Cada país abre o **dossiê da estratégia secreta** (agente `oculto_estrategia`): o segredo, produto, ângulo, oferta (preço da tabela do app), onde divulgar, plano em 3 fases, ganchos, onde receber e cuidados, cada parte com um selo que se abre. "Criar este produto com a IA" cria a pasta de produto próprio com a ideia escolhida e leva pra ficha. Convite brilhando no Início pra quem tem acesso.
- **Admin → Aulas e trilhas**: criar/editar trilhas (nome, parte, objetivo, regra, ordem, capa, banner, cor) e aulas (em qualquer trilha, vídeo, minutos, objetivo, "agora faça", publicada, acessos, capa), subir/descer, mover de trilha, apagar com trava. A aluna vê banner da trilha e capa da aula nas Aulas e no topo da aula.
- **Admin → Marca e foto da Amanda**: foto (login, boas-vindas, menu, Início com a frase dela), ícone do app (menu, login, aba do navegador, manifesto do app instalado) e nome.
- **Admin → Time do admin**: adicionar alguém do time com papel (admin, suporte, conteúdo; login novo ganha senha provisória), trocar papel, tirar acesso (sempre sobra um admin).
- **Nova aluna** no admin: entra com e-mail + senha provisória (padrão; só em conta nova) ou só o link; opção de liberar o País Oculto.
- Imagens: `salvarImagemPublica` + `/api/publico/...`. Sem migration (ADR-024). Testes: 69 unitários; `scripts/e2e/oculto.mjs` (portão, mapa, estratégia, criar produto, telas do admin).

## 2026-11-06 · Entenda mais simples, ficha com um botão só e "O que é?" em cada etapa
- **Entenda do produto próprio** reorganizado em 3 blocos: abertura com o robô e um balão que mostra o que a IA pensa (uma frase por vez, lendo os dados do diagnóstico); **a escolha logo em cima** (A IA faz tudo / passo a passo); e o caminho em **4 fases** (A ideia, O produto, O ebook, Vender) numa trilha que se acende sozinha (toque numa fase pra parar nela). Saíram o fluxograma de 10 passos e o painel de 4 abas. A animação automática respeita "reduzir movimento" e "animações desligadas" do admin.
- **Ficha**: um botão de IA só. "A IA monta a ficha pra mim" escreve o rascunho (se faltar) e já monta a ficha num clique. As 3 perguntas ficam atrás de "Prefiro contar com as minhas palavras antes" (com "Me ajuda a escrever esta" na primeira). O botão desligado "Gerar a ficha com a IA" saiu.
- **"O que é ...?" em toda etapa** (`guiaEtapa` em `src/lib/domain/explica-etapas.ts`): o que é em uma frase, pra que serve, exemplo e "Você / A IA". Substitui o "Entenda" curto no topo das etapas (aberto até a etapa ficar feita).
- **Diagnóstico**: pergunta quanto dá pra investir em anúncio por mês, se prefere pago, orgânico ou os dois, e se topa aparecer nos vídeos (10 perguntas). A regra de decisão cruza verba e preferência; Divulgar mostra a sugestão do diagnóstico.
- `scripts/e2e/entenda-ficha.mjs` (prints no celular) e `fluxo-ia.mjs` atualizados.

## 2026-11-06 · Alunas no admin (de novo)
- Segundo erro da tela: com o driver `pg`, `array_agg` de enum (acessos) vinha como texto `{sdm,up1}`, não lista, e quebrava a tela quando havia aluna com acesso. A consulta agora agrega `produto::text`. Conferidas todas as telas do admin e a ficha da aluna (senha provisória → 1º login obriga a criar a definitiva → provisória deixa de valer).

## 2026-11-06 · Hubla, varredura das etapas, link da bio e criativos em passo a passo
- **Admin → Alunas** voltou (a consulta usava `s.criado_em`; a coluna é `created_at`).
- **Hubla** (doc oficial v2.0.0 conferida): token `x-hubla-token` cadastrado em Admin → Chaves (`HUBLA_WEBHOOK_TOKEN`); eventos `invoice.payment_succeeded`, `customer.member_added`, `subscription.activated` liberam; `invoice.refunded`, `customer.member_removed`, `subscription.deactivated` e `invoice.status_updated` com `chargeback` revogam; comprador também em `event.invoice.payer`. Conta nova → **senha provisória** (`gerarSenhaProvisoria`) enviada por e-mail (Resend, chave em Admin → Chaves; remetente em `email_remetente`). No 1º login a marca `trocar_senha` (metadata do usuário) leva pra "Crie sua senha definitiva". "Não recebi meu acesso" reenvia (só pra conta que ainda não entrou). Ficha da aluna: "Gerar senha provisória" (mostra uma vez, mensagem pro WhatsApp, ou manda por e-mail). Acessos e webhooks: liga/desliga, URL do webhook, passo a passo do que falta, produto e comprador em cada evento.
- **Etapas que travavam**: gravação das caixinhas e do "feito" agora é atômica no banco (antes uma gravação apagava a outra); checklist mostra o que falta e permite "concluir assim mesmo"; Plataforma de venda aceita "abri no celular e está certo" quando o site bloqueia o teste; afiliada do SDM sem ficha do SDM segue com "Vou usar as peças do kit". `scripts/e2e/varredura.mjs` passa por TODAS as etapas pela tela: produto próprio 19/19, afiliada 10/10.
- **Link da bio**: `/l/código` virou página de links de verdade (nome, frase, botão do produto, até 4 links), editável em Rede e perfil; o botão conta e leva ao produto em `/l/código/ir`. Antes redirecionava direto pro checkout.
- **Criativos e roteiros** em passo a passo (Anúncios, Imagens, Ganchos, Roteiros, Bio): uma seção por vez, ✓ por seção, anterior/próximo e "seguir pra próxima etapa". **Rede e perfil** em 3 partes (`SubPassos`).

## 2026-11-06 · Tudo pronto num lugar só e ebook bem maior
- **Tudo pronto** (`/app/p/[id]/pronto`): ebook com capa, PDF aberto na tela (computador), abrir/baixar/ver em português; página de vendas montada como página (celular/computador, idioma/português, copiar tudo); oferta com preço; ficha; anúncios com imagem e "copiar texto". Atalhos no painel, no Início, no topo de cada etapa e no fim do "A IA faz tudo".
- **Ebook maior**: capítulo com abertura, introdução, 3–4 seções, passo a passo, "na prática", erros comuns, destaque, resumo e exercício (`capituloOut`), com palavras-alvo pelo tamanho (Curto/Médio/Grande/Completo: 5/10/20/30); agente novo `extras_ebook` (introdução, como usar, conclusão, próximos passos, aviso). "A IA escolhe por mim" = 6 capítulos, Grande. Teste real: 6 capítulos, ~3.900 palavras, **36 páginas**; capítulo 31 s em média (máx. 42 s).
- **PDF novo** (`src/lib/gen/ebook-pdf.tsx`): fontes de verdade (Plus Jakarta Sans, Lora, Playfair Display em `public/fonts`, OFL), capa com formas, créditos, sumário clicável, introdução com "como usar", abertura colorida por capítulo com número grande, cabeçalho e rodapé, subtítulos que não ficam sozinhos, caixas (na prática, erros comuns, pra lembrar), citação, exercício com linhas, conclusão com checklist e página final. Títulos sem numeração duplicada (`limparTitulo`).
- `X-Frame-Options: SAMEORIGIN` só em `/api/ebook/*` (prévia do PDF dentro do app); `outputFileTracingIncludes` leva as fontes pra função da Vercel.

## 2026-11-06 · Preço sugerido com moeda, A IA escolhe tudo e voltar de onde parou
- **Preço**: regra por moeda (`src/lib/domain/precos.ts`: USD/EUR US$ 9 · faixa 7–17 · teto 27; GBP £ 8 · 6–15 · 24; BRL R$ 27 · 19–47 · 67), editável no admin (setting `precos_ebook`). A oferta usa o sugerido (não o número da IA); `CampoPreco` mostra símbolo, "Usar o sugerido", faixa e teto; preço acima do teto é recusado na tela e no servidor (oferta e Idioma e país). Trocar de país troca a moeda e volta pro sugerido.
- **A IA escolhe por mim**: no ebook, botão que cria o sumário com 5 capítulos, ~10 páginas, tom amiga ("Prefiro escolher eu mesma" abre as opções, já com a sugestão marcada). No painel do produto: "Deixe a IA fazer o resto" (piloto pula o que já está feito).
- **Voltar de onde parou**: `students.ultima_tela` (migration 0009) gravada em toda etapa e aula; o Início mostra "Você parou aqui · Continuar", ou o próximo passo vira "Continue de onde parou". Se a IA estava montando o produto e ela saiu (`dados.piloto` sem `fim`), Início e painel mostram "A IA parou no meio: continuar".
- Testes: 53 unitários (preço: moeda, teto, faixa).

## 2026-11-06 · Zerar aluna
- `src/lib/server/zerar.ts` (`zerarAluna`): apaga pastas (e tudo dentro), diagnósticos, aulas vistas, conversas, ebooks, itens, imagens (banco + Storage), favoritos, avisos, semanas e chamados; volta os campos do primeiro acesso pra vazio. Mantém login, e-mail, nome, acessos, papel de admin e custo da IA.
- Admin → Alunas → ficha (AD03): resumo do progresso e "Zerar a aluna" (só papel admin, digitando ZERAR, com auditoria `aluna.zerar`).
- Conta da dona zerada em produção a pedido (a do Fellipe já estava sem progresso).

## 2026-11-06 · Produto mais explicado, IA que faz tudo, robô e Aparência
- **Antes de criar** (Entenda do produto próprio): abertura, "tudo em português primeiro", **Como a IA pensa** (o que ela lê do diagnóstico, robô, o que sai, 4 passos do raciocínio), **fluxograma** animado e clicável (você faz / a IA faz / o que a IA olha) e a escolha: **A IA faz tudo pra mim** ou **passo a passo**. "+ Criar produto" abre direto nessa tela.
- **A IA faz tudo** (`src/lib/actions/piloto.ts` + `components/etapas/piloto.tsx`): confirma, roda um passo por vez (ideias → escolha → rascunho → ficha → oferta → idioma e país → sumário → capítulos) com progresso real, tenta de novo do passo que falhou e para na Revisão (ela aprova). ~2 min no teste.
- **Português primeiro**: ideias, ficha e oferta saem em português; etapa nova **Idioma e país** (`mercado`, depois da oferta) define país e idioma (EUA, Reino Unido, Latinos nos EUA, Espanha, Brasil); ebook e página saem nesse idioma.
- **Ficha**: pra que serve, 3 passos, perguntas numeradas (obrigatória/opcional, salva ao sair do campo), **A IA preenche pra mim** (agente novo `rascunho_ficha`, sem inventar experiência), botão que diz o que falta.
- **Robô da IA** (`components/ux/ia-trabalhando.tsx`): tela com robô animado, o que a IA está fazendo, passos e progresso em toda ação de IA.
- **Mais cor**: cada etapa com cor e ícone (`visual-etapas.ts`, `components/ui/icone.tsx`); paleta de apoio (verde-água, âmbar, rosa, azul, laranja).
- **Admin → Aparência**: 5 temas prontos, cores, cantos, animações liga/desliga, prévia ao vivo e aviso de contraste AA (setting `tema`, injetado no layout raiz).
- `maxDuration = 60` nos layouts (ações de IA não são cortadas pela Vercel); erros de rede viram mensagem em vez de tela parada. Toast no topo.
- Testes: 50 unitários; `scripts/e2e/piloto-ia.mjs` (IA faz tudo) e `fluxo-ia.mjs` atualizados.

## 2026-11-06 · Personalizar no admin, primeiro acesso obrigatório e passos do produto
- **IA ligada em produção** sem Vercel: tabela `app_secrets` (migration 0008, RLS sem política) + Admin → Chaves e variáveis (salva testando na OpenAI). `segredo()` lê banco → env (ADR-016).
- **Velocidade**: funções na região do banco (`vercel.json` → pdx1; antes iad1, ~70 ms por consulta); login conferido localmente com `getClaims()` (JWT ES256) no proxy e no servidor.
- **Diagnóstico**: escolher → **Confirmar** (salva e avança) e **Voltar**; "Outro" com campo; múltipla com "pode marcar mais de uma"; perguntas, tipos (uma/várias/texto) e regras de decisão (caminho/divulgação com peso) vêm do admin (`diagnostico`). Modo "regras" (IA só explica) ou "ia" (IA decide com as regras de orientação).
- **Primeiro acesso obrigatório** (setting `fluxo`): sem terminar boas-vindas, combinado, diagnóstico e caminho, o app volta pra tela que falta; dá pra pular boas-vindas/combinado e liberar "Decidir depois".
- **Admin → Personalizar**: Fluxo e textos (regras + textos de boas-vindas, combinado, cartões do caminho, nome e explicação de cada etapa), Diagnóstico e decisão (editor de perguntas/opções/regras), Inteligência artificial (modelos, cotas, regras base, Professora, cada agente: ligado, modelo, limite, prompt com versões e custo de 7 dias). Menu do admin agrupado.
- **IA**: `rodar()` lê do admin regras base, agente desligado, modelo e limite; o texto do prompt entra no hash do cache.
- **Produto**: cabeçalho "Passo X de N" com barra e trilha clicável, Entenda recolhido em etapa feita, anterior/próxima no rodapé, botão principal fixo no Entenda, etapa fechada leva pro passo de agora; painel com Continuar, progresso, fases e motivo do cadeado uma vez só (sem o código interno).
- Fade de tela mais curto; "Preparando..." duplicado saiu da escolha do caminho.
- Testes: 45 unitários (decisão com peso, validação de resposta, ordem do primeiro acesso), 6 e2e, fluxo inteiro com IA.

## 2026-11-05 · Telas presas em produção: causa achada e corrigida
- Causa medida: pooler do Supabase na porta 6543 + pipelining do driver `postgres` = consultas que nunca voltam a partir de 6 em paralelo (ADR-015).
- Tentativa com modo sessão (5432) estourou o limite de 15 conexões e derrubou o site por alguns minutos; revertida.
- Correção: driver `pg` (`drizzle-orm/node-postgres`) na 6543. `execute()` lê `.rows` (admin, health, rate limit). Fluxo inteiro com IA, e2e e carga (12 pedidos em paralelo) passando.
- Clientes do Supabase com prazo de 10 s por chamada (`src/lib/supabase/fetch-com-prazo.ts`).
- Oferta: preço 0 da IA aparece como `[valor]` (não inventa número).
## 2026-11-05 · Afiliação em análise e conexão do banco
- Teste em produção achou a tela presa em "Enviando o pedido..." (o pedido salvava, a resposta não voltava; login também travou 2 vezes seguidas e depois voltou ao normal). Causa provável: conexão morta com o pooler numa instância da Vercel que acordou. `src/lib/db/index.ts` ganhou `idle_timeout`, `max_lifetime` e `connect_timeout`.
- `AcaoIa` mostra erro em vez de girar pra sempre se a ação falhar.
- Afiliação em análise não segura mais a aluna: Início leva pra "Conta pra receber" (link e kit esperam a aprovação; conta e regras já abrem). A tela de afiliação ganhou "Seguir pra Conta pra receber". Teste novo (42).

## 2026-11-05 · Fluxo ideal (PDF), IA real e movimento
- **UX**: `NavProgress` (barra no clique), `loading.tsx` com esqueleto, `template.tsx` com fade, botões/cartões que reagem ao toque, `SubmitButton`/`FormPending` com spinner, `Toaster`.
- **Primeiro acesso** `src/app/app/(primeiro)/`: a04, a07, a05 (8 perguntas, salva a cada resposta), a06 (IA ou regras), caminho (cria a pasta).
- **Início** com próximo passo único e "Meu caminho" (7 fases). **Produtos** com pastas por tipo, "+ Criar produto com a IA", "Quero ser afiliada do SDM".
- **Pastas** `/app/p/[id]` e `/app/p/[id]/[etapa]`: caminho A (afiliada SDM), caminho B (produto próprio com ideias, ficha, oferta, ebook+PDF, revisão, página, checkout, teste), divulgação (pago/orgânico, base, pixel, perfil, números).
- **IA** `src/lib/ai/`: regras base, 13 agentes com schema Zod, `rodar()` com cache (`ai_cache`), checagem que refaz 1x, custo e cota; geração de anúncios/ganchos/roteiros/bio usa IA quando ligada.
- **Professora** `/api/professora` (streaming, print, histórico, cita aula); chamado pro time.
- **Link da bio** `/l/[código]` com contagem de cliques (sem robôs, sem repetição no minuto).
- **Admin**: Pedidos de afiliação e Kit do SDM.
- Migrations `0006_fluxo_ideal` (students.boas_vindas_em/diagnostico_em/caminho; student_products.tipo/nome/dados/divulgacao; kit_pieces; ai_cache) e `0007_rls_novas`, já aplicadas em produção. Settings `ai_models` (conferidos), `ai_prices`, `quota_ia_dia`.
- Correções achadas no teste com IA: trava de etapas em cadeia; efeito que devolvia a promessa de `scrollIntoView` (quebrava a Professora no Chrome novo).
- Quebra algo existente: `/app` agora leva pras boas-vindas no primeiro acesso; pastas da vitrine seguem nas telas antigas.

## 2026-11-05 · Pasta do produto: criar, gerar, criativos e imagens
- Telas: V05, V06, V07, V08, F02, F04, DV01, V09; V02 cria a pasta; V01 lista as pastas.
- `src/lib/gen/modelo.ts` (motor modelo SDM, porte do GEN/LG/PT do protótipo) + `texto.ts`; `src/lib/gen/ia.ts` (OpenAI imagem, desligado sem chave).
- `src/lib/actions/pasta.ts` (criar pasta, país, testar link, funil, gerar, aprovar, excluir, editar anúncio, cartão, enviar/gerar/excluir imagem).
- `src/lib/server/safe-fetch.ts` (SSRF), `storage.ts` (bucket privado `sdm`, URLs assinadas), `pasta.ts` (dona da pasta, etapas).
- `/api/criativo/[id]`: PNG do anúncio (1:1, 4:5, 9:16) com cor ou imagem de fundo.
- `next.config.ts`: `serverActions.bodySizeLimit` 4.5mb.
- Testes: 34 unitários, 6 e2e; fluxo inteiro conferido em produção.
- Quebra algo existente: não.

## 2026-11-05 · App logado com abas (celular e web)
- `AppShell` em `src/app/app/(tabs)/layout.tsx`: menu de 5 abas embaixo no celular, menu lateral + cabeçalho na web, link pro admin; admin ganhou "Ver o app da aluna".
- Telas: I01, L01, L02, L04, V01, V02, Q01 (aviso), U01, com dados reais do banco (`src/lib/server/aluna.ts`).
- `src/lib/domain/unlock.ts` (trilha, 1ª venda, PO) e `screens.ts` + testes (29). `src/lib/actions/aulas.ts` marca aula vista / "Agora faça" feito.
- CSS: cor de link em `@layer base` (antes passava por cima das classes).
- Dados: 2 contas full (aluna com todos os acessos + admin) com senha temporária, registradas na auditoria.
- Quebra algo existente: `/app` deixou de ser a página provisória.

## 2026-11-05 · Login com e-mail e senha
- A01 e /admin/entrar: e-mail + senha (`signInWithPassword`). Sem código, sem e-mail. Página `/auth/confirmar` removida.
- `/app/cadastro`: criar conta livre (cria usuário confirmado pelo servidor + aluna + SDM), controlado por `settings.cadastro_aberto` (novo, padrão true, já criado em produção).
- `/app/senha`: criar/trocar senha; o link de acesso redireciona pra cá na 1ª vez.
- AD03: admin define a senha da aluna. ADMIN_EMAIL vira admin no 1º login (agora em `getAdmin`).
- `src/lib/domain/password.ts` + testes (27 unitários, 6 e2e).
- Quebra algo existente: o login por código/link no e-mail deixou de existir.

## 2026-11-05 · Rota de saúde
- `src/app/api/health/route.ts`: variáveis presentes e conexão com o banco, sem expor valores. Produção: banco conectado depois do reset da senha (levou alguns minutos pra valer).

## 2026-11-05 · Deploy no Supabase e na Vercel
- Supabase: migrations e seed aplicados pela API de gerenciamento e registrados em `supabase_migrations.schema_migrations`; Auth com Site URL, redirect, sem cadastro aberto, código de 6 dígitos.
- Vercel: projeto `sdm-app` ligado ao GitHub, variáveis `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `WHATSAPP_PROVIDER`; primeiro deploy READY.
- Login por e-mail agora usa o link do e-mail padrão (fluxo implicit) + página `/auth/confirmar`; o campo de código continua pra quando houver SMTP próprio.
- `docs/DEPLOY.md` reescrito com a situação real e o que falta.
- Quebra algo existente: textos do A01 mudaram de "código" pra "link".

## 2026-11-05 · Supabase público fixo no código
- `src/lib/public-config.ts`: URL e chave publishable do projeto `hcknrrgbmhnqtmenovmk` (env com o mesmo nome tem prioridade). Usado por `env()`, `proxy.ts` e `seed-admin`.
- `ACCESS_LINK_SECRET` e `APP_URL` viraram opcionais (segredo derivado da chave secret; URL da Vercel).
- Deploy na Vercel cai pra 3 variáveis. +3 testes (25).
- Quebra algo existente: não.

## 2026-11-05 · Deploy sem terminal
- `.github/workflows/supabase.yml`: aplica migrations e seed no Supabase (manual ou quando `supabase/**` muda). Segredos: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`.
- `.github/workflows/ci.yml`: typecheck, lint, testes e build.
- `supabase/config.toml` mínimo.
- 1º admin criado no 1º login com `ADMIN_EMAIL` (`src/lib/actions/auth.ts`).
- `docs/DEPLOY.md`: passo a passo pelo navegador.
- Quebra algo existente: não.

## 2026-11-05 · Protótipos, conteúdo e Supabase
- Protótipos em `docs/prototipo/` (App e Admin). Extrator corrigido (só constantes de topo, stub de DCLogic) e novo `pnpm docs:conteudo` → `db/seed-data/conteudo.json` (19 módulos, 117 aulas, 39 termos, 6 produtos, 42 blocos).
- Visual e textos do protótipo em A01, A02 (reenviar + falar com o time), A03 (passos, aviso iOS, "Já instalei"), link de acesso e admin (menu, AD01 com KPIs/jornada reais, AD02 com filtros e colunas, AD08 com o que cada acesso libera).
- Tokens de cor e utilitários CSS do protótipo (`b1`, `b2`, `b3`, `cd`, `kk`, `tx`, `mu`, `in`, `warn`, `good`...), botão voltar com histórico.
- Migrations novas: `0003_prototipo_campos` (lessons.requer_entitlements[], vitrine_products.extra), `0004_drop_requer_entitlement`, `0005_rls_sem_force`.
- Supabase: `supabase/migrations/*` (`pnpm db:supabase`) e `supabase/seed.sql` (`pnpm db:supabase-seed`), testados num Postgres com schema `extensions`.
- Testes: +7 unitários (conteúdo × protótipo), e2e atualizados (5).
- Quebra algo existente: `lessons.requer_entitlement` virou `requer_entitlements` (lista). Classes CSS antigas (`btn-*`, `card`, `field`) removidas.

## 2026-11-05 · Fase 1 (base)
- Projeto criado: Next.js 16 + TS estrito + Tailwind 4 + Drizzle + Supabase + Inngest + Zod + Vitest + Playwright.
- Schema completo e migrations: `0000_init.sql` (tabelas, enums, sequências, pgvector), `0001_rls.sql` (RLS em todas as tabelas, funções `current_student_id`/`owns_student_product`), `0002_settings_value_nullable.sql`.
- Auth: A01 (código de 6 dígitos), A02 (sem acesso + ticket), link de acesso assinado `/acesso/[token]`, `proxy.ts` protegendo `/app` e `/admin`, login do time em `/admin/entrar`.
- Admin: layout com papéis, AD01 (contagens), AD02 (nova aluna, CSV), AD03 (acessos, link, WhatsApp, desativar), AD08 (mapa e eventos), AD11 (settings), auditoria.
- Webhooks Hubla e Hotmart (desligados por flag), `WhatsAppSender`, `TrackingProvider`, `MetricsProvider`.
- PWA: manifest, service worker, ícones, A03, página offline.
- Seeds: settings (25, pendências marcadas), agentes (10, inativos), conteúdo via `db/seed-data/conteudo.json` (ainda não existe); `seed:admin`; extrator do protótipo.
- Testes: 15 unitários, 4 e2e.
- Principais arquivos: `src/lib/db/schema.ts`, `drizzle/*`, `src/lib/auth/*`, `src/lib/server/students.ts`, `src/lib/integrations/*`, `src/app/**`.
- Quebra algo existente: não (primeira versão).
