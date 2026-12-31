# TimeLife — 3rdGames

Simulador de vida original, gratuito e em português do Brasil. Crie um personagem, tome decisões e avance no tempo.

**[Jogar TimeLife](https://3rdgames.github.io/timelife/)**

## Versão 2.0

- 34 cidades brasileiras, criação de personagem e modos História e Livre.
- 41 situações narrativas, envelhecimento, diário, seis atributos principais, fama e talento.
- 47 profissões tradicionais com entrevistas, desempenho e promoção; 18 graduações, notas escolares, exame de ingresso e bolsas fictícias.
- Dez carreiras especiais com cinco níveis cada: futebol, artes marciais, música, atuação, criação de conteúdo, e-sports, literatura, ciência, gastronomia e moda.
- Política fictícia com quatro cargos, eleições, mandatos e iniciativas públicas.
- Viagens a 14 países, passaporte, visitas e mudanças de país.
- Dilemas de responsabilidade, consequências legais ficcionais e reintegração.
- Consultas e condições de saúde simuladas, estilo de vida e 12 clubes/grupos.
- Relacionamentos, filhos, adoção, animais, herança e continuidade de geração.
- 18 bens, 15 tipos de empresa, gestão de equipe, marketing, qualidade, produtos e finanças fictícias.
- 20 atividades básicas e 26 conquistas.
- Múltiplas vidas, salvamento automático local, exportação e importação de backups JSON.
- Aplicativo web instalável em navegadores compatíveis, com suporte a cache offline após o primeiro carregamento.
- Modo Livre com editor de idade/atributos, ações ilimitadas e dinheiro fictício extra. Pode alternar de modo durante a partida.

Todas as opções implementadas são gratuitas; algumas dependem da idade, habilidade, condição ou saldo fictício do personagem. O jogo não inclui compras internas, anúncios, coleta de dados nem dinheiro real. Os sistemas de saúde, política, economia e consequências legais são exclusivamente ficcionais e não são aconselhamento profissional.

## Desenvolvimento

Sem dependências externas. Sirva os arquivos estáticos em qualquer servidor HTTP:

```sh
python3 -m http.server 8000
```

Abra http://localhost:8000. Execute os testes do motor com Node.js:

```sh
node tests/engine.test.cjs
```

O armazenamento é local, compatível com as vidas da versão 1.0. Os backups podem ser importados em outro navegador. O aplicativo não possui sincronização em nuvem.

## Versão 3.0 — TimeLife animado

- Interface lúdica e responsiva, com avatar animado que acompanha a idade e a felicidade, cenário por fase da vida e confete de aniversário.
- Personalização de pele, cabelo, roupa e óculos; navegação em cinco abas e categorias compactas, com pesquisa nas listas extensas.
- História Família por padrão; o tipo Completo preserva os dilemas legais simulados. Todos os recursos continuam gratuitos.
- Compatibilidade com as vidas salvas das versões anteriores e com o backup local. Animações respeitam a preferência por movimento reduzido.

## Versão 4.0 — coleção de bonecos 3D

- Boneco colecionável original renderizado no Blender, recolorido no dispositivo; quatro estilos de cabelo, pele, roupa e óculos personalizáveis.
- Tela inicial enxuta: nome, idade, boneco, avanço anual, três indicadores e último momento. Quatro abas e atividades agrupadas por tema.
- Tipografia ampliada, controles maiores, opções futuras recolhidas e animações com preferência por movimento reduzido.
- Código fonte do boneco em tools/render_toy.py; imagens WebP em assets/. Progresso anterior preservado.

## Versão 5.0 — Vida, carreira e patrimônio

- Dinheiro em uma aba própria, compras e vendas, carteira com três tipos de aplicação e rendimentos compostos anuais (fictícios).
- Imóveis com anúncio para aluguel, preço mensal, ocupação, inquilinos, despesas e reforma; veículos com condição, uso e manutenção.
- Salário mensal e anual, trabalho extra, negociação de reajuste, administração da empresa e relatório anual do caixa.
- Encontros por preferência de gênero, perfis com idade e interesses, gênero registrado nas relações e filhos; opções de roupa adicionais e fase adolescente do boneco.
- Diretor narrativo local que seleciona situações com base no emprego, família, dívidas, patrimônio e relações. Não usa modelo generativo externo nem envia dados.
- Três minijogos (matemática, memória e esporte), 34 conquistas e 49 eventos. Backup e dados da versão anterior preservados por migração.

## Versão 5.1 — O começo de uma vida

- Introdução em seis quadros ilustrados: fecundação, nascimento, infância, escolhas, carreira e legado.
- Tutorial antes de criar uma nova vida, com avanço, retorno e opção de pular. Disponível também em Configurações → Como jogar, sem alterar a partida atual.

## Versão 5.4 — Seletor de história e abertura da cegonha

- Seletor Família/Completo na barra principal, acima de Como jogar. Modo História (limite anual) e Livre continuam independentes.
- Primeiro quadro da HQ apresenta uma cegonha de conto de fadas; o tutorial explica Família e Completo.

## Versão 5.7 — Primeiros passos interativos

- Toda nova vida começa com um tutorial obrigatório: avançar do nascimento ao primeiro ano, abrir Ações, escolher uma atividade, voltar a Vida, avançar para 2 anos e experimentar outra atividade. Um destaque ilumina os controles permitidos e uma seta orienta cada etapa.
- O progresso do tutorial é salvo por vida; eventos narrativos mantêm prioridade e o guia retorna ao fechar o evento.
