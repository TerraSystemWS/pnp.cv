// Documentação do sistema para a EME (/perfil/documentacao). Só se importa em
// getServerSideProps: o texto não vai no JavaScript público do site.
// O repositório é público: nunca escrever aqui chaves, IPs, nomes de servidores
// nem endereços internos. Texto em Markdown; atualizar quando o sistema mudar.

export interface Capitulo {
  slug: string
  grupo: string
  titulo: string
  texto: string
}

export const ATUALIZADA_EM = "29 de dezembro de 2026"

export const CAPITULOS: Capitulo[] = [
  {
    slug: "inicio",
    grupo: "Começar",
    titulo: "O que é o sistema",
    texto: `
O sistema do Prémio Nacional de Publicidade (PNP) trata de uma edição do prémio do princípio ao fim: candidaturas, pagamentos, avaliação do júri, votação do público e publicação dos vencedores.

Tem duas partes:

| Parte | Endereço | Para quê |
|---|---|---|
| **Site** | pnp.cv | O que o público vê, as candidaturas, a votação e a área reservada da EME e do júri |
| **Painel (Strapi)** | api.pnp.cv/admin | Editar os conteúdos do site, as edições, os dados bancários e as contas |

O dia a dia das candidaturas faz-se **no site**, em Perfil. O painel serve para conteúdos e configuração.

### O que se pode fazer

- **Público:** ver edições, júri, galeria, notícias, parceiros, regulamento, trabalhos a concurso e vencedores.
- **Concorrentes:** candidatar trabalhos, enviar ficheiros até 1 GB, ver o valor a pagar e enviar o comprovativo.
- **Votantes:** votar uma vez por edição no Prémio Público.
- **Júri:** avaliar por critérios e declarar conflitos de interesse.
- **EME:** verificar pagamentos, aceitar ou mandar corrigir candidaturas, exportar para Excel, atribuir prémios e publicar resultados.
`,
  },
  {
    slug: "contas",
    grupo: "Começar",
    titulo: "Contas e quem pode fazer o quê",
    texto: `
### Tipos de conta no site

| | Concorrente | Jurado | Responsável (EME) |
|---|---|---|---|
| Candidatar trabalhos | Sim | Não | Não |
| Votar no Prémio Público | Sim | Sim | Sim |
| Avaliar trabalhos | Não | Sim | Não |
| Ver notas do júri | Não | Só as suas | Todas |
| Ver contagem dos votos | Não | Sim | Sim |
| Gerir candidaturas e pagamentos | Não | Não | Sim |
| Atribuir e publicar prémios | Não | Não | Sim |
| Ler esta documentação | Não | Não | Sim |

As contas do **painel Strapi** são outras: ter conta no site não dá acesso ao painel, nem o contrário.

### Criar uma conta de jurado ou da EME

1. A pessoa cria uma conta normal em pnp.cv e confirma o email.
2. No painel, abrir **Content Manager → User** e escolher essa conta.
3. No campo **role**, escolher **Jurado** ou **Responsável** e guardar.
4. A pessoa sai e volta a entrar no site.

Não mudar o papel da conta de um concorrente. Quem é do júri ou da EME deve ter uma conta própria para isso.

Cada pessoa deve ter a sua conta: o histórico regista quem fez cada ação.

### Retirar o acesso a alguém

No mesmo ecrã, ativar **blocked** e guardar. Não apagar a conta: perde-se a ligação às notas ou às candidaturas dela.

### Palavra-passe

- **Mudar:** Perfil → Alterar Password.
- **Esquecida:** no ecrã de entrada, pedir a recuperação. O link chega por email.
`,
  },
  {
    slug: "edicao",
    grupo: "Gerir uma edição",
    titulo: "Preparar uma edição, passo a passo",
    texto: `
A **edição atual** é a edição publicada com o número mais alto. Só nela se pode candidatar, avaliar e votar. Publicar uma edição nova encerra a anterior.

### No painel, em Edições

1. Criar a edição e preencher **N_Edicao** com o número.
2. Definir as datas (ver abaixo).
3. Acrescentar as **categorias**, com o nome igual ao do regulamento.
4. Acrescentar o **júri** (foto, nome, título e descrição), o **regulamento** e os **documents** (o PDF). Só aparecem no site os documentos com **publico** ligado (TRUE).
5. Guardar e carregar em **Publish**.

### Datas

| Campo | O que controla |
|---|---|
| inscricoes_inicio | Primeiro dia em que se pode criar uma candidatura |
| inscricoes_fim | Último dia para submeter, confirmar e corrigir |
| votacao_inicio | Primeiro dia da votação do público |
| votacao_fim | Último dia da votação. Sem esta data não se publicam resultados |

O sistema usa **o dia inteiro, na hora de Cabo Verde**. Ao escolher a hora no painel, pôr sempre **12:00**: com 00:00 a data pode ficar no dia anterior.

As datas de publicação dos finalistas e dos resultados não se preenchem à mão: usa-se o botão Publicar em Resultados do Júri.

### Antes de abrir

- Datas certas, incluindo o **ano**
- Categorias, regulamento e PDF publicados
- Dados de Pagamento preenchidos
- Contas da EME e do júri criadas
- Uma candidatura de teste feita do princípio ao fim

### Categorias, taxas e critérios

As **taxas** e os **critérios do júri** estão no código, segundo o regulamento da VIII edição. Se o regulamento mudar os valores, os critérios ou os nomes das categorias, é preciso pedir a alteração à TerraSystem **antes** de abrir as candidaturas. Uma categoria com outro nome aparece com a taxa "A confirmar" e não pode ser avaliada.

Não mudar o nome de uma categoria depois de haver candidaturas nela.
`,
  },
  {
    slug: "candidatura",
    grupo: "Gerir uma edição",
    titulo: "Como o concorrente se candidata",
    texto: `
Útil para ajudar quem telefona com dúvidas.

1. **Cria conta** em pnp.cv e confirma o email.
2. Abre **Inscrição → Nova candidatura**. Cada trabalho é uma candidatura.
3. Preenche os quatro passos: **Concorrente**, **Peça**, **Equipa** e **Documentos**. Pode parar e continuar depois.
4. Carrega em **Concluir Inscrição**. A partir daí já não pode alterar.
5. Recebe um **email** e carrega no link para confirmar a declaração de responsabilidade.
6. Abre a página de **pagamento**, faz a transferência e envia o comprovativo.
7. A EME verifica o pagamento e aceita a candidatura.

A inscrição só é válida depois de a EME confirmar o pagamento, exceto nas categorias isentas.

### Limites

- Descrição: até 200 palavras.
- Ficheiros do trabalho: até 1 GB cada (PNG, JPG, GIF, PDF, MP3, AAC, MP4).
- Comprovativo: PDF, PNG ou JPG, até 10 MB.

### O que o concorrente vê

| Estado | Significado |
|---|---|
| Em preparação | Ainda não submeteu |
| Aguarda confirmação | Falta carregar no link do email |
| Falta o pagamento | Confirmada, sem comprovativo enviado ou com comprovativo recusado |
| Pagamento em verificação | A EME tem de verificar o comprovativo |
| Pago | Falta a EME aceitar |
| Confirmada | Categoria isenta, falta a EME aceitar |
| Correção pedida | Tem de alterar e submeter de novo |
| Aceite | Está no site e disponível para o júri |

**Atenção:** as candidaturas não confirmadas até ao fim do último dia são **apagadas automaticamente**, com os ficheiros. As que a EME mandou corrigir nunca são apagadas.
`,
  },
  {
    slug: "gestao",
    grupo: "Gerir uma edição",
    titulo: "Gerir candidaturas",
    texto: `
Em **Perfil → Candidaturas**. A lista tem procura e filtros por estado, pagamento e categoria. **Exportar para Excel** exporta só o que está visível.

### Estados

| Estado | Quem age a seguir |
|---|---|
| Em preparação | Concorrente |
| Aguarda confirmação | Concorrente |
| **Por aceitar** | **EME**: verificar o pagamento e aceitar |
| Em correção | Concorrente |
| **Não corrigida** | **EME** decide: o prazo acabou sem correção |
| Aceite | Ninguém |

### Aceitar

O botão **Aceitar candidatura** só aparece com o pagamento feito ou isento. O trabalho fica logo público no site e disponível para o júri.

Se foi engano, **Retirar aceitação** tira-o do site. Nada é apagado e o concorrente **não** é avisado.

### Pedir uma correção

1. Carregar em **Pedir correção** e escrever o que falta. O concorrente recebe esse texto por email, tal como está.
2. O concorrente altera, submete e confirma de novo. O pagamento mantém-se.
3. A candidatura volta a **Por aceitar**.

Só é possível até ao último dia das candidaturas e antes de aceitar. Para corrigir uma já aceite, retirar primeiro a aceitação.

**Anular pedido de correção** devolve a candidatura a "Por aceitar" tal como está. Serve também para as "Não corrigidas".

### Histórico

Cada candidatura mostra quem fez cada ação, quando e porquê.

### "O email falhou"

A ação ficou guardada, mas o concorrente não foi avisado. Contactá-lo pelo email ou telefone da ficha.

### Ficheiros privados

Os ficheiros enviados pelo concorrente não aparecem no site. O júri e a EME veem-nos. Para mostrar um ficheiro ao público, ativar **publico** nesse ficheiro, na candidatura, no painel.
`,
  },
  {
    slug: "pagamentos",
    grupo: "Gerir uma edição",
    titulo: "Pagamentos e taxas",
    texto: `
O pagamento é feito por transferência, fora do sistema. O site calcula o valor, mostra a conta e recebe o comprovativo. **Quem confirma que o dinheiro entrou é a EME**, no banco.

### Taxas da VIII edição (IVA incluído)

| Categoria | Taxa |
|---|---|
| Televisão | 15.000$00 |
| Rádio | 10.000$00 |
| Design Gráfico | 15.000$00 |
| Internet e Redes Sociais | 10.000$00 |
| Mobile First | 25.000$00 |
| Campanha Integrada | 35.000$00 |
| Responsabilidade Social e Sustentabilidade | 20.000$00 |
| Criatividade Local | 15.000$00 |
| Branding | 25.000$00 |
| Branding Activation | 35.000$00 |
| Branded Content | 25.000$00 |
| Fotografia Publicitária e Comercial | 25.000$00 |
| Comunicação Institucional e Relações Públicas | 25.000$00 |
| Talento Universitário e Talento Jovem | Isento |

A partir de **5 trabalhos** confirmados do mesmo concorrente há **5% de desconto**, já calculado pelo site sobre o que falta pagar.

### Conta bancária

No painel, em **Dados de Pagamento**. Sem NIB, IBAN ou número de conta, os concorrentes veem "Os dados bancários serão publicados aqui em breve" e não conseguem enviar o comprovativo.

### Verificar um pagamento

1. Em Candidaturas, filtrar por **Comprovativo por verificar**.
2. Abrir o comprovativo e confirmar no banco. O descritivo da transferência deve trazer a referência do concorrente, por exemplo PNP8-123.
3. Carregar em **Marcar como pago**, ou em **Recusar comprovativo** com o motivo. O concorrente recebe-o por email.

Uma transferência pode pagar vários trabalhos: a ação aplica-se a todos os que partilham o comprovativo. Também se pode marcar como pago sem comprovativo.

### Diferença de taxa

Se, numa correção, o concorrente mudar para uma categoria com outra taxa, aparece a **diferença**. Havendo valor a receber, só se pode aceitar depois de o acertar com ele e carregar em **Diferença acertada**.
`,
  },
  {
    slug: "juri",
    grupo: "Gerir uma edição",
    titulo: "Avaliação do júri",
    texto: `
O jurado entra em pnp.cv e abre **Perfil → Avaliar Projetos**. Só vê os trabalhos **aceites**.

### Como avalia

1. Abre um trabalho, vê a ficha e os ficheiros.
2. Dá uma nota de **1 a 5 a cada critério** da categoria e pode deixar um comentário.
3. Envia. **A avaliação é definitiva**: não se altera nem se apaga.

O site aplica os pesos do Anexo Técnico do regulamento, faz a média dos jurados e ordena os trabalhos. Só pode ser premiado quem tiver média de **4 ou mais**.

### Conflito de interesses

O jurado que participou, direta ou indiretamente, num trabalho declara o conflito nessa categoria e escreve o motivo. Deixa de a poder avaliar e as notas que já lá deu não contam.

O jurado não o pode anular. A EME pode, em Resultados do Júri, e as notas voltam a contar.

### Empates

Decide a nota no critério de criatividade da categoria. Se continuar empatado, ou se a categoria não tiver esse critério, aparece "empate" e a EME marca o trabalho que o **Presidente do Júri** escolher.

### Quem vê as notas

Cada jurado só vê as suas. A EME vê todas, com o nome do jurado, e vê quais ainda faltam. O público nunca vê notas nem nomes.
`,
  },
  {
    slug: "votacao",
    grupo: "Gerir uma edição",
    titulo: "Votação do público",
    texto: `
Vota-se em pnp.cv, na página de cada trabalho aceite, entre **votacao_inicio** e **votacao_fim** da edição.

- É preciso ter conta com o email confirmado.
- Cada conta vota **uma vez por edição**, num só trabalho. O voto não se muda.
- Sem data de início, a votação não abre.

### Ver os votos

Em **Perfil → Resultado da Votação Pública**, com exportação para PDF e Excel. A EME e o júri veem a contagem.

### Se alguém não consegue votar

| Situação | O que fazer |
|---|---|
| Não confirmou o email | Procurar o email de confirmação, também no spam |
| "Só pode votar uma vez por edição" | O voto já foi registado com essa conta |
| "A votação pública abre a…" | Ainda não começou |
| "A votação desta edição está encerrada" | Já terminou, ou o trabalho é de outra edição |
`,
  },
  {
    slug: "resultados",
    grupo: "Gerir uma edição",
    titulo: "Prémios e publicação dos resultados",
    texto: `
Em **Perfil → Resultados do Júri**. O sistema ordena os trabalhos, mas **é a EME que atribui cada prémio**.

| Distinção | Quantas | Regra |
|---|---|---|
| Finalista | Sem limite | A EME escolhe |
| Menção honrosa | Sem limite | A EME escolhe |
| Vencedor | 1 por categoria | O 1.º classificado, com média de 4 ou mais |
| Grande Prémio Palmeira | 1 | O mais bem classificado entre os vencedores, com média de 4 ou mais |
| Prémio Público | 1 | O trabalho mais votado, depois de a votação encerrar |

### Ordem recomendada

1. Esperar que o júri avalie tudo. A página mostra quem falta.
2. Marcar os **finalistas**, os **vencedores** e as **menções honrosas**.
3. Pedir ao júri que avalie os vencedores para o **Grande Prémio** e depois atribuí-lo.
4. Quando a votação encerrar, atribuir o **Prémio Público**.
5. **Publicar** os finalistas e os vencedores.

Só se pode publicar **depois de a votação do público encerrar**. Antes disso, nada aparece no site. Os resultados ficam em pnp.cv/vencedores.

Depois de publicar os vencedores, o júri já não pode avaliar.

### Corrigir um engano

**Retirar do site**, corrigir a distinção e publicar outra vez.
`,
  },
  {
    slug: "conteudos",
    grupo: "Conteúdos do site",
    titulo: "Editar o site no painel",
    texto: `
Em **api.pnp.cv/admin → Content Manager**.

| No painel | Onde aparece |
|---|---|
| Edições | Edições, júri, galeria, vídeos, documentos, categorias e regulamento |
| Noticias | Página de notícias e destaques |
| Banners | Página inicial. Só os que têm **destaque** ligado |
| Parceiros | Organização, padrinhos, patrocinadores, media partners, parceiros operacionais e apoios |
| Contatos | Morada, telefone, email e mapa |
| SobrePNP | Textos "Sobre", Política de Privacidade e Termos de Uso |
| Dados de Pagamento | Página de pagamento dos concorrentes |
| Manutenção | Aviso de site em manutenção |
| Menus | Menu do site e redes sociais |
| Newsletter | Emails subscritos no rodapé do site. O sistema só guarda a lista, não envia a newsletter |

### Guardar e publicar

Nas edições, notícias, banners e parceiros há dois passos: **Save** guarda o rascunho e **Publish** põe no site. As alterações a algo já publicado aparecem logo que se guarda.

### Imagens e ficheiros grandes

Para ficheiros grandes, como vídeos, usar **Upload de Ficheiros Grandes** no menu do painel. Envia em partes e aguenta ligações fracas.

### Não mexer à mão

Estas listas são preenchidas pelo sistema. Criar ou apagar registos ali contorna as regras e não fica no histórico:

- **Inscrições:** aceitar e retirar faz-se no site, em Candidaturas. Publicar no painel aceita sem verificar o pagamento.
- **Avaliacao**, **votacaoPublica**, **Conflitos de Interesse**, **Distinções** e **Registo de Ações**.
`,
  },
  {
    slug: "manutencao",
    grupo: "Conteúdos do site",
    titulo: "Fechar o site para manutenção",
    texto: `
1. No painel, abrir **Manutenção**.
2. Escrever a **mensagem** para os visitantes.
3. Ligar **ativo** e guardar. Em cerca de 30 segundos, todo o site mostra essa mensagem.
4. Para reabrir, desligar **ativo** e guardar.

Durante a manutenção ninguém se candidata nem vota. Evitar fazê-lo nos últimos dias de um prazo.

A TerraSystem tem uma forma de ver o site enquanto está fechado.
`,
  },
  {
    slug: "problemas",
    grupo: "Ajuda",
    titulo: "Problemas frequentes",
    texto: `
| Problema | Solução |
|---|---|
| O concorrente não recebeu o email | Ver o spam. Na candidatura há um botão para reenviar a confirmação |
| "Link inválido ou expirado" | Já foi usado, foi pedido um mais recente ou o prazo terminou. Usar o último email recebido |
| Não consegue submeter | Faltam campos. A mensagem diz quais |
| Não consegue alterar | Já submeteu. A EME pode pedir uma correção |
| Não aparece a conta bancária | Preencher Dados de Pagamento no painel |
| Taxa "A confirmar" | O nome da categoria na edição não é igual ao do regulamento |
| Não aparece o botão Aceitar | Falta marcar o pagamento ou acertar a diferença |
| A candidatura desapareceu | Não foi confirmada até ao fim do prazo e foi apagada |
| Não se consegue publicar os resultados | Falta a data de fim da votação ou a votação ainda está aberta |
| A pessoa não vê a área da EME ou do júri | Confirmar o papel da conta. Depois, sair e voltar a entrar |
| O envio de um ficheiro falha | Tentar de novo com uma ligação melhor. Confirmar o tipo e o tamanho |

### Pedir ajuda à TerraSystem

Escrever por email e indicar: o que se estava a fazer, a página, a hora, o email da conta afetada e uma imagem do ecrã. **Nunca enviar palavras-passe.**

São urgentes: site em baixo, ou impossível candidatar, pagar, avaliar ou votar durante uma edição.
`,
  },
  {
    slug: "tecnica",
    grupo: "Parte técnica",
    titulo: "Como o sistema está construído",
    texto: `
| Peça | Tecnologia | Função |
|---|---|---|
| Site | Next.js, React e TypeScript, na Vercel | Páginas públicas e área reservada |
| Servidor e painel | Strapi 4 (Node.js), em servidor próprio | Regras, contas, conteúdos e painel |
| Base de dados | PostgreSQL | Guarda todos os dados |
| Ficheiros | Disco do servidor | Trabalhos, comprovativos e imagens |
| Email | Amazon WorkMail | Envia os emails de info@pnp.cv |
| Domínio | Cloudflare | Endereços pnp.cv e api.pnp.cv |

O site pede os dados ao servidor. **As regras são sempre verificadas no servidor**: prazos, papéis, pagamento, votos e prémios. Esconder um botão no site não é a proteção.

### Tarefas automáticas

| Quando | O quê |
|---|---|
| De hora a hora | Apaga candidaturas não confirmadas, depois do prazo |
| De hora a hora | Limpa envios de ficheiros abandonados |
| Todos os dias, de madrugada | Cópia de segurança da base de dados e dos ficheiros |

### Emails enviados

Confirmação de conta, recuperação da palavra-passe, confirmação da candidatura, comprovativo recusado e pedido de correção.

### Publicar uma nova versão

O código está no GitHub. Uma alteração ao site fica no ar em poucos minutos; ao servidor, pode demorar mais de uma hora. Os testes do servidor correm antes e travam a publicação se falharem.

### Mudanças que exigem programação

- Taxas, desconto e critérios do júri.
- Campos e passos do formulário de candidatura.
- Textos dos emails e avisos do site.
- Regras de votação e de prémios.
- Permissões dos papéis: alteradas no painel, são repostas quando o servidor reinicia.
`,
  },
  {
    slug: "seguranca",
    grupo: "Parte técnica",
    titulo: "Segurança, dados e cópias",
    texto: `
### Proteções

- Ligação cifrada (HTTPS) no site e no painel.
- Contas só funcionam depois de confirmar o email.
- Cada concorrente só vê as suas candidaturas.
- Os contactos dos concorrentes e os ficheiros privados não aparecem no site.
- Um voto por conta, garantido na base de dados.
- Avaliações definitivas e histórico das ações da EME.
- Contas da EME e do júri não podem candidatar trabalhos.

### Dados pessoais

O sistema guarda nomes, NIF, moradas, telefones, emails, documentos de identificação e comprovativos. Quem exporta um Excel ou descarrega um ficheiro fica responsável por ele: não o partilhar fora da EME e apagá-lo quando já não for preciso.

### Cópias de segurança

A base de dados e os ficheiros são copiados todos os dias para fora do servidor. Num problema grave, pode perder-se no máximo cerca de um dia de dados.

### Boas práticas

- Uma conta por pessoa, com palavra-passe única.
- Sair da conta em computadores partilhados.
- Bloquear logo o acesso de quem deixar a equipa.
- Desconfiar de emails que peçam a palavra-passe: o PNP nunca a pede.
`,
  },
  {
    slug: "glossario",
    grupo: "Ajuda",
    titulo: "Glossário",
    texto: `
| Termo | Significado |
|---|---|
| Edição atual | A edição publicada com o número mais alto |
| Candidatura, inscrição | Um trabalho submetido a concurso |
| Submeter | O concorrente fecha a candidatura e recebe o email |
| Confirmar | Carregar no link do email |
| Aceitar | A EME põe o trabalho no site e disponível para o júri |
| Papel (role) | O tipo de conta: concorrente, jurado ou responsável |
| Distinção | Um prémio atribuído a um trabalho |
| Publicar | No painel, pôr um conteúdo no site. Em Resultados, mostrar os vencedores |
| Painel, Strapi, dash | O sistema em api.pnp.cv/admin |
`,
  },
]
