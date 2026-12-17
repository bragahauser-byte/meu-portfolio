// Português (Brasil)
import type { Messages } from "./en"
import { g, workco, mindflowPeople } from "./shared"

const ptBR: Messages = {
  intro: {
    lines: ["Gabriel Braga", "Designer", "São Paulo, Brasil"],
    selectedWork: "Trabalhos selecionados",
    phrase: "Se não torna a vida de alguém um pouco mais fácil, qual é o sentido?",
  },

  hero: [
    { text: "Olá!", tone: "dark" },
    { text: "Sou", tone: "dark" },
    { text: "Gabriel", tone: "dark" },
    { text: "Braga,", tone: "dark" },
    { text: "designer", tone: "gray" },
    { text: "na", tone: "gray" },
    { text: "Work & Co", tone: "gray", href: workco, after: "," },
    { text: "em", tone: "gray", breakBefore: true },
    { text: "São", tone: "gray" },
    { text: "Paulo.", tone: "gray" },
  ],

  home: {
    about: "Sobre",
    projects: "Projetos",
    slide: (title, i, n) => `${title} ${i} de ${n}`,
    open: (title) => `Abrir ${title}`,
    profiles: "Perfis",
    caseStudies: "Estudos de caso",
    visit: (title) => `Visitar ${title} (abre em nova aba)`,
    sites: {
      phbraga: { title: "Pedro Braga", subtitle: "Site de portfólio de arquitetura" },
      maluroque: { title: "Maria Luiza Roque", subtitle: "Site de psicóloga" },
    },
  },

  alt: (title, subtitle) => `${title} — ${subtitle} por Gabriel Braga`,
  altOf: (i, n) => `, imagem ${i} de ${n}`,

  projects: {
    decolar: {
      title: "Decolar",
      subtitle: "Estudo de design",
      paragraphs: [
        "Planejar uma viagem com amigos parece empolgante no início, mas logo pode virar um problema. O que começa simples se transforma em conversas longas, opções demais, indecisão e falta de avanço. Diferenças de expectativa, orçamento, estilo de viagem e disponibilidade dificultam o alinhamento do grupo, e muitas vezes a viagem nem acontece. Para plataformas como a Decolar, esse é um ponto crítico, já que tudo depende da decisão do usuário.",
        "A principal dificuldade está no próprio processo em grupo. Boa parte do planejamento acontece fora do produto, em conversas no WhatsApp, links compartilhados e opiniões diferentes. Alinhar tudo manualmente leva tempo, gera dúvidas e acaba travando a decisão. Quanto mais o grupo demora, maior a chance de o interesse se perder e de todos desistirem de vez. O objetivo do projeto foi tornar esse processo mais simples e organizado, ajudando o grupo a chegar a uma decisão com mais rapidez e clareza — não eliminando a colaboração, mas estruturando melhor a forma como ela acontece.",
        "O insight foi perceber que o problema não é a falta de opções, e sim a falta de clareza. Quando cada pessoa pode expressar suas preferências individualmente, e essas respostas são organizadas de forma inteligente, decidir fica muito mais fácil. A partir daí, a solução ganhou forma como um sistema baseado em um quiz rápido, em que cada pessoa indica orçamento, datas, estilo de viagem e interesses. Com base nessas respostas, o produto sugere os três destinos que mais combinam com o perfil do grupo, com uma porcentagem de compatibilidade para cada um que ajuda a orientar a escolha.",
        "Como resultado, o processo fica menos confuso e mais guiado, o que aumenta as chances de o grupo realmente tomar uma decisão. E, se ainda não for a hora de comprar, a experiência continua com um cofrinho compartilhado, que ajuda o grupo a juntar dinheiro e a se manter engajado até a viagem finalmente acontecer.",
      ],
    },
    metro: {
      title: "Metrô de São Paulo",
      subtitle: "Estudo de design",
      paragraphs: [
        "São Paulo é uma cidade em movimento constante. Com milhões de pessoas dependendo do transporte público todos os dias, usar o metrô deveria ser o mais simples e fluido possível.",
        "O Metrô SP é um conceito de mobilidade digital criado para tornar os deslocamentos do dia a dia mais práticos, acessíveis e intuitivos. A ideia foi reunir os serviços essenciais do metrô em um só lugar, transformando o smartphone na principal ferramenta para circular pela cidade.",
        "Com uma interface limpa e fácil de usar, o app permite planejar rotas, explorar estações, acompanhar a situação das linhas em tempo real e gerenciar bilhetes sem depender de cartões físicos ou bilhetes de papel.",
        "Um dos recursos centrais é o bilhete em QR Code, que permite ao passageiro entrar no metrô direto pelo smartphone. Também é possível recarregar o saldo, gerenciar pagamentos e acompanhar as transações em poucos passos.",
        "Além da conveniência, o projeto explora como experiências digitais bem pensadas podem contribuir para a mobilidade urbana. Ao reduzir atritos nas interações do dia a dia, simplificar o acesso à informação e reunir serviços essenciais, o Metrô SP busca tornar o transporte público mais eficiente e acessível para todos.",
      ],
      note: {
        before: "Um estudo de design independente e sem fins comerciais sobre mobilidade digital em São Paulo. Inspirado no ",
        link: "projeto da Work & Co. para o MTA",
        after: ".",
        beta: "Explorar a versão beta",
      },
    },
    mindflow: {
      title: "Mindflow",
      subtitle: "Projeto de Conclusão de Curso",
      paragraphs: [
        "Projeto de graduação desenvolvido na Universidade Anhembi Morumbi e concluído em dezembro de 2026.",
        "As tarefas do cotidiano estão diretamente relacionadas à forma como nos sentimos. No entanto, a maioria das ferramentas de produtividade trata as rotinas como compromissos fixos, desconsiderando o estado emocional de quem está por trás delas. Energia, motivação e bem-estar emocional podem influenciar a maneira como lidamos até mesmo com as atividades mais simples.",
        "Mindflow é um aplicativo de gerenciamento de tarefas que explora uma abordagem mais humana para a organização cotidiana, considerando o estado emocional do usuário como parte do processo de planejamento. Por meio de um check-in emocional baseado no Mood Meter, os usuários podem identificar como estão se sentindo a partir da combinação de duas dimensões: energia e agradabilidade.",
        "A partir da emoção selecionada, a experiência se adapta. A tela Home reorganiza as tarefas provenientes de aplicativos integrados, como Notion, Todoist e Slack, ajustando não apenas a quantidade de atividades sugeridas, mas também a forma como elas são apresentadas. Em momentos de menor energia, tarefas mais complexas podem ser divididas em etapas menores, acompanhadas de orientações mais simples e práticas para facilitar sua execução. Já em momentos de maior disposição, a interface pode apresentar um volume maior de atividades, respeitando a disponibilidade do usuário naquele instante.",
        "Além das tarefas sincronizadas com outras plataformas, o Mindflow permite o registro manual de atividades, contemplando também compromissos e responsabilidades que não estão vinculados a outros aplicativos. A experiência conta ainda com visualizações de histórico e calendário, permitindo acompanhar tarefas concluídas, atividades pendentes e compromissos futuros em diferentes perspectivas, como dia, semana e mês.",
        "Em vez de esperar o mesmo nível de produtividade todos os dias, o Mindflow propõe uma relação mais flexível entre emoções e organização pessoal. O projeto explora como a consciência emocional pode ser integrada a uma experiência digital prática, ajudando as pessoas a construir rotinas mais responsivas às suas necessidades e vivências cotidianas.",
      ],
      // the note under the text: before + the four names (", " and `and`) + after
      note: {
        before: "Desenvolvido em colaboração com ",
        people: mindflowPeople,
        and: " e ",
        after: ".",
      },
    },
    playstation: {
      title: "Playstation",
      subtitle: "Estudo de design",
      paragraphs: [
        "Na última década, o mercado de games passou por uma mudança estrutural: cada vez mais jogadores migraram dos consoles para o PC, atraídos por flexibilidade, desempenho e preços mais acessíveis. Enquanto concorrentes como o Xbox avançaram com iniciativas como o Game Pass para PC, a PlayStation manteve uma forte dependência do seu ecossistema de consoles. O PlayStation Connect surge como uma exploração de como a marca poderia entrar de forma estratégica no universo dos jogos para PC sem diluir seu posicionamento premium.",
        "O principal atrito não está no interesse pelos jogos em si, mas no compromisso com o hardware. Muitos jogadores de PC não rejeitam os títulos da PlayStation, mas evitam ter de comprar mais um console. Eles buscam um acesso mais direto, modelos de preço mais flexíveis e continuidade entre dispositivos — algo que o ecossistema atual não oferece de forma consistente. Com isso em mente, o objetivo ficou claro: criar uma forma estruturada de ampliar a presença da PlayStation no PC, com uma experiência centralizada que eliminasse as barreiras de entrada e se adaptasse aos hábitos desse público. Mais do que distribuir jogos, a intenção era construir uma nova porta de entrada para a marca.",
        "A resposta foi o PlayStation Connect, um launcher dedicado que reúne distribuição, identidade e acesso em uma única plataforma. Como o compromisso com o hardware era a maior barreira, a experiência foi pensada para ser totalmente nativa do PC, sem exigir um console. A continuidade da conta garante que progresso, troféus e bibliotecas acompanhem o jogador entre dispositivos, fechando a lacuna que hoje afasta quem joga no PC, enquanto um modelo de assinatura responde à expectativa desse público por preços mais flexíveis. Juntas, essas peças transformam o Connect em uma ponte entre o ecossistema PlayStation e esse novo contexto de uso, e não em apenas mais uma loja de ports.",
        "Como resultado, o projeto reposiciona a presença da PlayStation no PC, trocando um conjunto de ports isolados por uma estratégia de plataforma. Ao reduzir o atrito de acesso e ampliar o alcance da marca, a solução aponta para um futuro em que o valor está menos no hardware e mais na experiência integrada do serviço. Se a plataforma estivesse no ar, eu acompanharia os downloads do launcher, a conversão em assinaturas e a taxa de vinculação de contas entre console e PC como principais indicadores de adoção, complementados por uma pesquisa pós-lançamento para entender como quem joga no PC percebe a acessibilidade da marca agora que o hardware deixou de ser a porta de entrada.",
      ],
    },
    soundroom: {
      title: "Soundroom",
      subtitle: "Projeto universitário",
      paragraphs: [
        "Nunca se ouviu tanta música em escala global, com ouvintes dedicando horas por semana a isso. Ainda assim, a forma como a música é vivida e discutida se tornou cada vez mais superficial, moldada por algoritmos e hábitos fragmentados. O Soundroom surge nesse contexto propondo uma mudança de perspectiva: tratar a música não apenas como conteúdo a ser consumido, mas como cultura a ser pensada, compartilhada e debatida.",
        "O principal atrito está no contraste entre frequência e profundidade. Embora a música esteja sempre presente no dia a dia, o envolvimento de verdade — especialmente com álbuns completos e artistas independentes — vem se enfraquecendo. A escuta se torna passiva, guiada por recomendações automáticas, enquanto a análise crítica fica restrita a poucos. Isso limita a descoberta e empobrece a relação do usuário com a música.",
        "O objetivo do projeto foi aprofundar essa relação, incentivando uma escuta mais consciente e participativa. A proposta não é competir com plataformas como o Spotify, mas complementar o ecossistema existente com uma camada que valoriza a expressão, a troca e a descoberta guiada por pessoas.",
        "O principal insight foi entender que o problema não é a falta de acesso à música, mas a falta de espaços que incentivem a reflexão e o diálogo. Quando o usuário deixa de ser apenas consumidor e passa a se expressar sobre o que ouve, a experiência se torna mais rica, memorável e significativa. A partir disso, a solução tomou forma como uma plataforma social dedicada à experiência musical, onde é possível registrar sessões de escuta, escrever resenhas, criar playlists, seguir amigos e descobrir novos artistas dentro da comunidade.",
        "Como resultado, o projeto aprofunda culturalmente um hábito que já faz parte da rotina, incentivando a escuta de álbuns como obras completas e ampliando a visibilidade de artistas independentes. Ao reduzir a dependência de tendências algorítmicas, o Soundroom reposiciona a música como uma experiência ativa — algo que não é apenas ouvido, mas interpretado, discutido e preservado.",
      ],
    },
  },

  about: {
    location: "São Paulo, Brasil",
    experience: "Experiência",
    internship: "Estágio",
    education: "Formação",
    course: "Design Digital — Anhembi Morumbi",
    favorites: "Favoritos",
    categories: { albums: "Álbuns", books: "Livros", games: "Jogos" },
    close: "Fechar Sobre",
    back: "Voltar para Sobre",
    soundOn: "Ativar o som",
    soundOff: "Desativar o som",
    carousel: "carrossel",
    stage: {
      albums: "Álbuns: as setas para a esquerda e para a direita navegam, Enter tira o disco da capa e toca",
      books: "Livros: as setas para a esquerda e para a direita navegam e viram as páginas, Enter abre ou fecha o livro",
      games: "Jogos: as setas para a esquerda e para a direita navegam, Enter abre a caixa",
    },
    photosBy: (who) => `fotografias de ${who}`,
    paragraphs: [
      [
        "Criar coisas me fascina desde que me entendo por gente. Nasci e cresci em São Paulo, com raízes familiares em ",
        { text: "Tocos do Moji", href: g("tocos do moji mg") },
        ", uma cidadezinha de ",
        { text: "Minas Gerais", href: g("Minas Gerais") },
        ", e sempre tive curiosidade pelo mundo ao meu redor e pelas possibilidades de fazer coisas do zero.",
      ],
      [
        "Quando criança, passava horas recriando cenas de desenhos animados com papel e papelão, construindo pequenos mundos para os meus brinquedos. Anos depois, essa mesma vontade de criar encontrou um novo lugar para brincar: a internet. Na adolescência, comecei a experimentar com animações 3D, vinhetas de vídeo, thumbnails, banners e logos para canais de games. O que começou como hobby foi, aos poucos, virando algo maior — meus primeiros passos no mundo do design.",
      ],
      [
        "Com o tempo, passei a me interessar cada vez mais não só pela aparência das coisas, mas por como elas funcionam, como comunicam e como moldam a experiência das pessoas. É isso que me atrai no design: a oportunidade de transformar ideias complexas em experiências claras, cuidadosas e úteis.",
      ],
      [
        "Me inspiro especialmente no trabalho e no pensamento de ",
        { text: "Massimo Vignelli", href: g("Massimo Vignelli") },
        ", ",
        { text: "Dieter Rams", href: g("Dieter Rams") },
        " e ",
        { text: "Paul Rand", href: g("Paul Rand") },
        ". A forma como eles trabalham reforça algo em que acredito: bom design nasce da intenção. É entender o problema, tomar decisões conscientes, encontrar as relações certas entre os elementos e saber o que deixar de fora.",
      ],
      [
        "Tenho uma curiosidade natural e gosto de aprender fazendo — explorar novas ferramentas, testar abordagens diferentes, trocar ideias e refinar meu trabalho o tempo todo. Valorizo o pensamento crítico, a colaboração de verdade e decisões guiadas por propósito, não por convenção.",
      ],
      [
        "No fim, o melhor design é aquele que sai do caminho e deixa a experiência falar por si. Se não torna a vida de alguém um pouco mais fácil, qual é o sentido?",
      ],
    ],
  },

  seo: {
    home: {
      title: "Gabriel Braga — Designer em São Paulo | Product, UX/UI e Design Visual",
      description:
        "Gabriel Braga é designer em São Paulo, atualmente na Work & Co. Trabalhos selecionados de product design, UX/UI, interface e design visual: Decolar, Metrô de São Paulo, Mindflow, PlayStation Connect e Soundroom.",
    },
    routes: {
      decolar: {
        title: "Decolar — Estudo de caso UX/UI | Gabriel Braga",
        description:
          "Estudo de design de Gabriel Braga para a Decolar: um fluxo com quiz que ajuda grupos de amigos a se alinharem sobre uma viagem, com destinos compatíveis e um cofrinho compartilhado.",
      },
      metro: {
        title: "Metrô de São Paulo — Estudo de design | Gabriel Braga",
        description:
          "Estudo de design de Gabriel Braga para o Metrô de São Paulo: um conceito de app de mobilidade que reúne bilhete em QR Code, recargas, planejamento de rotas no mapa e a situação das linhas em tempo real em uma experiência só.",
      },
      playstation: {
        title: "PlayStation Connect — Estudo de caso UX/UI | Gabriel Braga",
        description:
          "Estudo de design de Gabriel Braga para o PlayStation Connect: um launcher nativo para PC que leva os jogos PlayStation, a continuidade da conta e uma assinatura a quem joga no PC.",
      },
      mindflow: {
        title: "Mindflow — Projeto de Conclusão de Curso | Gabriel Braga",
        description:
          "Mindflow, projeto de conclusão de curso de Gabriel Braga: um app de gestão de tarefas com check-in emocional baseado no Mood Meter, que adapta a quantidade e a complexidade das tarefas do dia ao que você sente.",
      },
      soundroom: {
        title: "Soundroom — Estudo de caso UX/UI | Gabriel Braga",
        description:
          "Soundroom, projeto universitário de UX/UI de Gabriel Braga: uma plataforma social para registrar sessões de escuta, escrever resenhas, criar playlists e descobrir artistas independentes.",
      },
    },
    pages: {
      about: {
        title: "Sobre Gabriel Braga — Designer na Work & Co, São Paulo",
        description:
          "Gabriel Braga é designer em São Paulo, na Work & Co, com raízes em Tocos do Moji, Minas Gerais. Experiência na Work & Co e na Cherey, formação em Design Digital na Anhembi Morumbi.",
      },
      albums: {
        title: "Álbuns favoritos — Gabriel Braga",
        description:
          "Os álbuns aos quais Gabriel Braga sempre volta, de Pink Floyd e Beatles a Radiohead, Tame Impala e Porter Robinson — discos em 3D para virar, tirar da capa gasta e ouvir.",
      },
      books: {
        title: "Livros favoritos — Gabriel Braga",
        description:
          "Livros que moldaram o jeito como Gabriel Braga pensa o design, de Don Norman, Paul Rand, Massimo Vignelli, Ellen Lupton e outros — livros em 3D no tamanho real, que abrem e deixam folhear as primeiras páginas.",
      },
      games: {
        title: "Jogos favoritos — Gabriel Braga",
        description:
          "Jogos da estante de Gabriel Braga, de Red Dead Redemption 2 e Shadow of the Colossus a Death Stranding e The Last of Us — caixas físicas de PS2, PS4, PS5 e Xbox 360 para abrir, girar em 3D e tirar o disco.",
      },
    },
  },
}

export default ptBR
