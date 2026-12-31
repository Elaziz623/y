'use strict';
/* Y Kelime — Portekizce (Brezilya). Bu dil seçilince iner (kelime.js kwDilYukle). Her satır "kelime|örnek cümle"; konu harfi ve satır sırası
   kelimeler.js ile birebir aynıdır, cümle cumleler.js'teki cümlenin aynısıdır (sen: você, siz: o senhor / a senhora). Yazım düzeltmek serbest;
   satır silinmez, araya eklenmez. Telefonda eski hali kalabilir: biçimi değiştirme (sw.js dilden). tests/kelime-diller.spec.js denetler. */
KW_EK.pt={
a:`olá|Olá, eu sou a Emma.
bom dia|Bom dia, você dormiu bem?
boa noite (ao chegar)|Boa noite, uma mesa para dois, por favor.
boa noite (ao se despedir)|Boa noite, até amanhã.
tchau|Tchau, senhor Weber.
por favor|Um café, por favor.
obrigado|Obrigado pela sua ajuda.
de nada|Obrigado! – De nada.
sim|Sim, é verdade.
não|Não, estou sem tempo.
desculpe|Desculpe, estou atrasado.
talvez|Talvez eu venha amanhã.
claro|Claro, eu te ajudo.
até amanhã|Tenho que ir agora, até amanhã!
Como você está?|Oi, Ali, como você está hoje?
Não entendo|Desculpe, não entendo.
Não sei|Não sei onde ele mora.
a ajuda|Preciso de ajuda.
bem-vindo|Bem-vindo à nossa casa!
boa sorte|Boa sorte na prova!`,
b:`um|Um, dois, três, já!
dois|Tenho dois filhos.
três|Compramos três passagens.
quatro|A mesa tem quatro pernas.
cinco|Chego em cinco minutos.
seis|Minha filha tem seis anos.
sete|Uma semana tem sete dias.
oito|Durmo oito horas por noite.
nove|A loja abre às nove.
dez|Custa dez euros.
onze|O time tem onze jogadores.
doze|Um ano tem doze meses.
vinte|O ônibus chega em vinte minutos.
trinta|Amanhã faço trinta anos.
quarenta|Trabalho quarenta horas por semana.
cinquenta|O vilarejo tem cinquenta casas.
cem|Minha avó tem quase cem anos.
mil|A bicicleta custa mil euros.
meio|Esperei meia hora.
primeiro|Este é o meu primeiro emprego.`,
c:`a segunda-feira|Na segunda-feira eu trabalho de novo.
a terça-feira|Na terça-feira tenho aula de alemão.
a quarta-feira|Na quarta-feira visitamos a minha avó.
a quinta-feira|Na quinta-feira o consultório está fechado.
a sexta-feira|Na sexta-feira à noite vamos ao cinema.
o sábado|No sábado vou à feira.
o domingo|No domingo dormimos até tarde.
hoje|Hoje o tempo está muito bom.
amanhã|Amanhã preciso levantar cedo.
ontem|Ontem eu estava em casa.
agora|Agora eu tenho tempo.
o dia|Hoje é um dia bonito.
a semana|Na semana que vem estou de férias.
o mês|Moro aqui há um mês.
o ano|Este ano estou aprendendo alemão.
a hora|A viagem dura uma hora.
o minuto|Espere um minuto, por favor.
sempre|Ela é sempre simpática.
às vezes|Às vezes cozinho à noite.
nunca|Ele nunca bebe café.`,
d:`a mãe|Minha mãe cozinha muito bem.
o pai|Meu pai trabalha em um escritório.
o irmão|Meu irmão joga futebol.
a irmã|Minha irmã mora em Berlim.
o filho|O filho deles vai à escola.
a filha|Nossa filha quer ser médica.
a criança|A criança brinca no jardim.
a avó|Minha avó me conta uma história.
o avô|Meu avô lê o jornal.
os pais|Meus pais chegam amanhã.
o amigo|Ele é o meu melhor amigo.
o vizinho|O nosso vizinho tem um cachorro.
o homem|O homem espera o ônibus.
a mulher|A mulher lê um livro.
as pessoas|As pessoas aqui são muito simpáticas.
o nome|Qual é o nome do senhor?
a família|Minha família é grande.
o convidado|Hoje à noite temos um convidado.
o bebê|O bebê está dormindo.
o casamento|O casamento é no verão.`,
e:`o pão|Compro o pão na padaria.
o queijo|Como queijo no café da manhã.
o ovo|Como um ovo toda manhã.
a carne|Ela não come carne.
o frango|Hoje tem frango com arroz.
o peixe|O peixe está muito fresco.
o arroz|O arroz precisa cozinhar quinze minutos.
a batata|Estou descascando a batata.
o tomate|O tomate está vermelho e maduro.
a cebola|Corte a cebola bem fina, por favor.
o pepino|Coloco um pepino na salada.
a maçã|Como uma maçã por dia.
a banana|A banana é amarela.
a uva|Esta uva é muito doce.
a manteiga|Passo manteiga no pão.
o açúcar|Tomo o chá sem açúcar.
o sal|Falta sal na sopa.
a sopa|A sopa ainda está muito quente.
o bolo|Minha mãe faz um bolo para o aniversário.
os legumes|As crianças deveriam comer mais legumes.`,
f:`a água|Pode me dar um copo de água?
o chá|À noite eu bebo chá.
o café|O café está forte demais.
o leite|O leite está na geladeira.
o suco|O suco foi feito na hora.
o café da manhã|O café da manhã é às sete.
o almoço|Depois do almoço descanso um pouco.
o jantar|O jantar está pronto.
o copo|O copo está vazio.
o prato|O prato está na mesa.
a faca|Cuidado, a faca está afiada!
o garfo|O garfo fica à esquerda.
a colher|Preciso de uma colher para a sopa.
a conta|A conta, por favor.
o cardápio|O cardápio está na mesa.
o garçom|O garçom traz a comida.
com fome|Estou com muita fome.
com sede|Depois do esporte sempre fico com sede.
delicioso|A comida está deliciosa.
doce|O bolo é doce demais para mim.`,
g:`a casa|Nossa casa tem um jardim.
o apartamento|O apartamento fica no terceiro andar.
o quarto|Meu quarto é pequeno, mas claro.
a cozinha|Cozinhamos juntos na cozinha.
o banheiro|O banheiro está ocupado.
a porta|Feche a porta, por favor.
a janela|A janela está aberta.
a mesa|A comida está na mesa.
a cadeira|Esta cadeira está livre?
a cama|A cama é muito confortável.
o guarda-roupa|Minha jaqueta está no guarda-roupa.
a lâmpada|Você pode acender a lâmpada?
o espelho|Ela se olha no espelho.
a chave|Não encontro a minha chave.
a geladeira|A geladeira está quase vazia.
a máquina de lavar|A máquina de lavar está quebrada.
a toalha|Preciso de uma toalha limpa.
o sabonete|Lave as mãos com sabonete.
o lixo|Eu levo o lixo para fora.
a escada|Subimos pela escada.`,
h:`a cidade|A cidade é muito bonita à noite.
a rua|As crianças brincam na rua.
o carro|O carro está na frente da casa.
o ônibus|Vou para o trabalho de ônibus.
o trem|O trem está dez minutos atrasado.
o avião|O avião pousa às oito.
a bicicleta|No verão ando de bicicleta.
a estação|A gente se encontra na estação.
o aeroporto|O táxi vai para o aeroporto.
a passagem|Onde está a minha passagem?
o hotel|O hotel fica perto do mar.
o hospital|Ela trabalha no hospital.
a farmácia|Compro o remédio na farmácia.
a ponte|A ponte é muito antiga.
à esquerda|Depois vire à esquerda.
à direita|O banco fica à direita.
em frente|Siga em frente até o semáforo.
perto|A escola fica bem perto daqui.
longe|A estação fica longe?
a viagem|A viagem dura três dias.`,
i:`a loja|A loja fecha às seis.
o dinheiro|Estou sem dinheiro.
o preço|O preço é alto demais.
barato|Este hotel é barato e bom.
caro|Este celular é caro demais para mim.
o desconto|Os alunos têm desconto.
o caixa|Pague no caixa, por favor.
a sacola|O senhor precisa de uma sacola?
o tamanho|De que tamanho a senhora precisa?
a camisa|Ele usa uma camisa branca.
a calça|A calça é comprida demais.
o sapato|Falta um sapato meu.
o vestido|O vestido fica bem em você.
a jaqueta|Pegue a jaqueta, está frio.
o chapéu|Meu avô sempre usa chapéu.
a meia|Minha meia tem um furo.
os óculos|Sem os meus óculos não vejo nada.
o presente|Este presente é para você.
aberto|O museu está aberto hoje.
fechado|O banco fica fechado aos domingos.`,
j:`a cabeça|Minha cabeça dói muito.
o olho|Meu olho esquerdo está vermelho.
a orelha|Ela sussurra algo na minha orelha.
o nariz|Meu nariz está entupido.
a boca|Abra a boca, por favor.
o dente|Estou com dor em um dente.
o cabelo|Ela tem o cabelo comprido.
a mão|Me dê a mão.
o pé|Meu pé não cabe no sapato.
a perna|Ele quebrou a perna.
as costas|Minhas costas doem de tanto ficar sentado.
a barriga|O bebê está deitado de barriga para baixo.
o coração|Meu coração bate rápido.
o médico|Preciso ir ao médico.
o remédio|Tome este remédio duas vezes ao dia.
a dor|A dor passa aos poucos.
a febre|A criança está com febre.
doente|Hoje estou doente.
saudável|Legumes são saudáveis.
a consulta|Amanhã tenho uma consulta.`,
k:`o sol|Hoje o sol está brilhando.
a chuva|A chuva parou.
a neve|Tem neve nas montanhas.
o vento|O vento está muito frio.
a nuvem|Não há nenhuma nuvem no céu.
o céu|O céu está azul.
o mar|Nadamos no mar.
o rio|O rio passa pela cidade.
a montanha|Esta montanha é muito alta.
a floresta|Passeamos na floresta.
a árvore|Há um banco embaixo da árvore.
a flor|Ele dá uma flor para ela.
o cachorro|O cachorro dorme na frente da porta.
o gato|O gato bebe leite.
o pássaro|Um pássaro canta na árvore.
o cavalo|O cavalo corre muito rápido.
a vaca|A vaca come capim.
o verão|No verão vamos à praia.
o inverno|O inverno aqui é muito longo.
a primavera|Na primavera tudo floresce.`,
l:`ser|Não quero ficar sozinho.
ter|Eu gostaria de ter um cachorro.
fazer|O que você quer fazer hoje?
ir|Quero ir para casa agora.
vir|Você pode vir à festa?
querer|É preciso querer de verdade.
poder|Hoje eu posso ir.
dever|Devo ir para casa.
saber|Quero saber a verdade.
ver|Posso ver você amanhã?
ouvir|Você consegue ouvir a música?
falar|Eu gostaria de falar com o chefe.
dizer|Quero dizer uma coisa para você.
dar|Você pode me dar a caneta?
pegar|Queremos pegar um táxi.
encontrar|Ele quer encontrar um emprego novo.
amar|Eu te amo.
entender|Esta frase é difícil de entender.
perguntar|Posso perguntar uma coisa ao senhor?
responder|Responda à pergunta, por favor.`,
m:`comer|Hoje queremos comer pizza.
beber|Você precisa beber muita água.
dormir|Estou cansado e quero dormir.
levantar|Amanhã preciso levantar às seis.
trabalhar|Também preciso trabalhar no sábado.
aprender|Quero aprender alemão.
ler|À noite gosto de ler um livro.
escrever|Preciso escrever uma mensagem.
comprar|Eles querem comprar um carro novo.
pagar|Posso pagar com cartão?
cozinhar|O que vamos cozinhar hoje à noite?
limpar|Preciso limpar a cozinha.
abrir|Você pode abrir a janela?
fechar|O senhor pode fechar a porta?
esperar|A senhora precisa esperar aqui.
ajudar|Você pode me ajudar?
procurar|Preciso procurar a minha chave.
correr|Temos que correr para pegar o trem.
brincar|As crianças querem brincar lá fora.
esquecer|Não posso esquecer a consulta.`,
n:`bom|É uma boa ideia.
ruim|Hoje o tempo está ruim.
grande|A casa deles é muito grande.
pequeno|O carro é pequeno, mas rápido.
novo|Meu celular é novo.
velho|Esta casa é muito velha.
bonito|Que flor bonita!
fácil|Esta pergunta é fácil.
difícil|A prova foi difícil.
rápido|O trem é muito rápido.
lento|A internet está muito lenta hoje.
quente|Cuidado, o prato está quente!
frio|Meu café já está frio.
preto|Meu gato é preto.
branco|A neve é branca.
vermelho|A maçã é vermelha.
azul|A camisa dele é azul.
verde|As árvores são verdes.
amarelo|O limão-siciliano é amarelo.
limpo|A cozinha está limpa.`,
o:`quem|Quem é esta mulher?
o que|O que você quer beber?
onde|Onde fica o banheiro?
quando|Quando chega o trem?
por que|Por que você está chorando?
como|Como isto funciona?
quantos|Quantos irmãos você tem?
e|Minha mãe e meu pai estão aqui.
mas|Estou cansado, mas feliz.
ou|Você quer chá ou café?
com|Vou ao cinema com meu amigo.
sem|Um café sem leite, por favor.
para|Esta carta é para você.
antes|Lavo as mãos antes de comer.
depois|Depois do trabalho vou para casa.
aqui|Moro aqui há cinco anos.
ali|Ali tem um ponto de ônibus.
muito|O filme foi muito longo.
um pouco|Falo um pouco de alemão.
tudo|Está tudo pronto.`,
p:`a escola|A escola começa às oito.
o professor|O professor explica a pergunta.
o aluno|O aluno esqueceu a lição de casa.
o livro|Este livro é muito interessante.
o caderno|Escrevo as palavras no meu caderno.
a caneta|Você tem uma caneta?
o papel|Preciso de uma folha de papel.
a aula|A aula dura uma hora.
a lição de casa|Minha lição de casa está pronta.
a prova|A prova é amanhã às dez.
a universidade|Ele estuda na universidade.
o idioma|O alemão é um idioma bonito.
a palavra|Não conheço esta palavra.
a pergunta|Tenho uma pergunta.
o trabalho|Gosto do meu trabalho.
o chefe|Meu chefe não está aqui hoje.
o colega|Meu colega me ajuda.
o escritório|O escritório fica no segundo andar.
o salário|O salário cai no fim do mês.
as férias|Nossas férias duram duas semanas.`,
q:`feliz|A criança está muito feliz.
triste|Por que você está tão triste?
cansado|Depois do trabalho sempre estou cansado.
bravo|Ele está bravo comigo.
o medo|A criança tem medo de cachorros.
o amor|O amor é mais forte que tudo.
a esperança|Ainda há esperança.
o sonho|Ontem à noite tive um sonho bonito.
a ideia|Tenho uma ideia!
o problema|Temos um pequeno problema.
a solução|Encontramos uma solução.
a verdade|Me diga a verdade, por favor.
a mentira|Isso é uma mentira!
o erro|Foi erro meu.
o sucesso|O show foi um grande sucesso.
a experiência|Ela tem muita experiência neste trabalho.
o futuro|Fazemos planos para o futuro.
o passado|Eles falam sobre o passado.
pensar|Penso em você com frequência.
lembrar|Não consigo lembrar o nome dele.`,
r:`a carteira de identidade|Sua carteira de identidade, por favor.
o passaporte|Meu passaporte ainda é válido.
a solicitação|Gostaria de fazer uma solicitação.
o formulário|Preencha este formulário, por favor.
a assinatura|Falta a sua assinatura aqui.
o endereço|Qual é o endereço da senhora?
a data de nascimento|Escreva a sua data de nascimento, por favor.
o contrato|Eu assino o contrato.
o aluguel|O aluguel é pago todo mês.
o seguro|O seguro paga os custos.
o imposto|Este imposto é muito alto.
a conta bancária|Gostaria de abrir uma conta bancária.
a repartição pública|A repartição pública fecha ao meio-dia.
a autorização de residência|Minha autorização de residência vale dois anos.
o documento|Este documento é importante.
o prazo|O prazo termina na sexta-feira.
a lei|A nova lei vale a partir de janeiro.
o direito|Você tem direito a isso.
a candidatura|Hoje envio a minha candidatura.
o currículo|Meu currículo tem uma página.`,
s:`janeiro|Em janeiro neva muito.
fevereiro|Fevereiro é o mês mais curto.
março|A primavera começa em março.
abril|Em abril chove com frequência.
maio|Meu aniversário é em maio.
junho|Em junho os dias são longos.
julho|Em julho saímos de férias.
agosto|Em agosto faz muito calor aqui.
setembro|A escola começa em setembro.
outubro|Em outubro as folhas caem.
novembro|Novembro costuma ser cinzento.
dezembro|Dezembro é o último mês do ano.
o outono|O outono é uma estação colorida.
o fim de semana|O que você vai fazer no fim de semana?
a manhã|A manhã estava fresca.
a tarde|Ficamos aqui a tarde toda.
a noite|A noite foi muito tranquila.
a meia-noite|Depois da meia-noite não há ônibus.
cedo|Eu me levanto cedo todos os dias.
tarde|Já é tarde.`,
t:`treze|Meu filho tem treze anos.
catorze|Temos catorze dias de férias.
quinze|A conversa dura quinze minutos.
dezesseis|Na turma há dezesseis crianças.
dezessete|É o ônibus número dezessete.
dezoito|Com dezoito anos já se pode dirigir.
dezenove|Meu irmão tem dezenove anos.
sessenta|Uma hora tem sessenta minutos.
setenta|Minha avó tem setenta anos.
oitenta|Eu peso oitenta quilos.
noventa|O filme dura noventa minutos.
zero|Lá fora faz zero grau.
segundo|Este é o meu segundo café.
terceiro|Moramos no terceiro andar.
último|O último trem sai à meia-noite.
o milhão|Um milhão de pessoas mora aqui.
um quarto|Sobrou um quarto do bolo.
por cento|O preço caiu dez por cento.
o número|Meu número preferido é o sete.
o total|O total é de cinquenta euros.`,
u:`o esporte|O esporte faz bem à saúde.
o futebol|As crianças jogam futebol no jardim.
o jogo|O jogo começa às oito.
o time|Nosso time jogou bem.
ganhar|Hoje queremos ganhar.
perder|Ninguém quer perder.
nadar|Eu sei nadar bem.
dançar|Você quer dançar comigo?
cantar|Ela sabe cantar muito bem.
a música|Ouço música enquanto trabalho.
a canção|Adoro esta canção.
o filme|O filme dura duas horas.
o cinema|Hoje à noite vamos ao cinema.
a foto|Esta é uma foto antiga.
o parque|No parque há muitas árvores.
a praia|A praia está vazia hoje.
a bola|A bola está no jardim.
o passatempo|Meu passatempo é a fotografia.
a festa|A festa é no sábado.
fazer trilha|No fim de semana queremos fazer trilha.`,
v:`o celular|Onde está o meu celular?
o computador|O computador é lento demais.
a internet|A internet não está funcionando hoje.
a senha|Esqueci a minha senha.
o e-mail|Estou escrevendo um e-mail para você.
a mensagem|A sua mensagem chegou.
a tela|A tela é muito clara.
a bateria|A bateria está quase no fim.
o carregador|Você me dá o carregador?
o aplicativo|Este aplicativo é gratuito.
o arquivo|O arquivo é grande demais.
a impressora|A impressora está sem papel.
a televisão|A televisão está ligada.
as notícias|À noite vejo as notícias.
o jornal|O jornal está na mesa.
ligar|Preciso ligar para a minha mãe.
enviar|Quero enviar uma foto para você.
baixar|Você pode baixar o aplicativo de graça.
a conexão|A conexão caiu.
quebrado|Meu celular está quebrado.`,
w:`o advogado|Precisamos de um advogado.
o engenheiro|O engenheiro constrói uma ponte.
a enfermeira|A enfermeira ajuda o paciente.
o policial|O policial nos mostra o caminho.
o cozinheiro|O cozinheiro prova a sopa.
o motorista|O motorista espera lá fora.
o cabeleireiro|O cabeleireiro corta o meu cabelo.
o padeiro|O padeiro se levanta muito cedo.
o vendedor|O vendedor é muito simpático.
o agricultor|O agricultor tem trinta vacas.
o eletricista|O eletricista conserta a lâmpada.
o mecânico|O mecânico olha o carro.
o bombeiro|O bombeiro salva a criança.
o dentista|Amanhã vou ao dentista.
o arquiteto|O arquiteto desenha uma casa.
o jornalista|O jornalista faz muitas perguntas.
o artista|O artista pinta um quadro.
o piloto|O piloto cumprimenta os passageiros.
o operário|O operário faz uma pausa.
o aposentado|O aposentado passeia todos os dias.`,
x:`jovem|O nosso professor ainda é jovem.
longo|O caminho é muito longo.
curto|A saia é curta demais.
forte|Meu irmão é muito forte.
fraco|Depois da doença ele ainda está fraco.
rico|Ele quer ficar rico.
pobre|A família dele era pobre.
gentil|Nosso vizinho é muito gentil.
inteligente|Este cachorro é muito inteligente.
engraçado|O filme foi engraçado.
chato|Este jogo é chato.
interessante|O livro é interessante.
importante|Esta consulta é muito importante.
correto|A sua resposta está correta.
errado|Este número está errado.
cheio|O ônibus está cheio.
vazio|A garrafa está vazia.
silencioso|Este lugar é muito silencioso.
barulhento|A música é barulhenta demais.
perigoso|Este caminho é perigoso.`,
y:`a mala|Minha mala é muito pesada.
o mapa|Procuramos o hotel no mapa.
a reserva|Tenho uma reserva para duas pessoas.
a chegada|A chegada é às seis.
a entrada|A entrada fica nos fundos.
a saída|Onde fica a saída?
o ponto|Desço no próximo ponto.
a alfândega|Tivemos que esperar na alfândega.
a fronteira|A fronteira não fica longe daqui.
o atraso|O avião está com um atraso de duas horas.
o táxi|O senhor pode chamar um táxi para nós?
o navio|O navio está no porto.
o andar|Seu quarto fica no segundo andar.
o elevador|O elevador não funciona.
a recepção|A recepção também fica aberta à noite.
o turista|O turista tira uma foto.
o museu|O museu fecha às segundas-feiras.
o castelo|O castelo fica em uma colina.
a praça|A praça está cheia de gente.
o país|Este país é muito bonito.`,
z:`a laranja|A laranja é muito suculenta.
o limão|Quero um limão para o chá.
o morango|O morango é doce e vermelho.
a cereja|Há uma cereja em cima do bolo.
a pera|A pera ainda não está madura.
a melancia|No verão gostamos de comer melancia.
a cenoura|O coelho come uma cenoura.
o pimentão|Eu corto o pimentão em fatias.
a pimenta-do-reino|Coloque um pouco de pimenta-do-reino na sopa.
o alho|O alho tem um cheiro muito forte.
o feijão|O feijão ficou macio na sopa.
o cogumelo|Este cogumelo é venenoso.
a azeitona|A azeitona é preta.
o óleo|Coloque um pouco de óleo na frigideira.
o mel|Tomo o meu chá com mel.
o iogurte|Como o iogurte com frutas.
a salsicha|A salsicha está na grelha.
a noz|Esta noz é muito dura.
o chocolate|Gosto de comer chocolate.
o sorvete|As crianças querem um sorvete.`,
aa:`eu|Eu venho da Turquia.
você|Você fala muito rápido.
ele|Ele é o meu melhor amigo.
ela|Ela trabalha em um hospital.
nós|Nós vamos ao cinema hoje à noite.
vocês|Onde vocês moram?
eles|Eles saem de férias amanhã.
meu|Meu irmão tem dez anos.
seu|O seu celular está tocando.
nosso|O nosso carro é pequeno.
este|Este trem vai para Berlim.
algo|Quero te perguntar algo.
nada|Não há nada na caixa.
todos|Aqui todos o conhecem.
alguém|Tem alguém na porta.
ninguém|Não há ninguém em casa.
outro|Os outros alunos estão na escola.
mesmo|Pegamos o mesmo ônibus.
ambos|Ambas as respostas estão corretas.
qual|Qual ônibus vai para o centro?`,
ab:`ficar|Hoje quero ficar em casa.
morar|Queremos morar em uma cidade grande.
dirigir|Você precisa dirigir devagar.
trazer|Você pode me trazer um copo de água?
precisar|Podemos precisar da sua ajuda.
usar|Posso usar o seu celular?
mostrar|A senhora pode me mostrar o caminho?
tentar|Quero tentar de novo.
começar|Quando podemos começar?
terminar|Preciso terminar este trabalho hoje.
ficar sentado|Quero ficar sentado perto da janela.
ficar em pé|No ônibus temos que ficar em pé.
colocar|Você pode colocar as flores na mesa.
carregar|Posso carregar a sua bolsa.
mudar|Temos que mudar o nosso plano.
contar|Quero te contar uma história.
explicar|Você pode me explicar isto?
acreditar|É difícil acreditar nisso.
rir|Gosto de rir com os meus amigos.
escolher|Você pode escolher uma cor.`,
ac:`tomar banho|Depois do esporte quero tomar banho.
vestir-se|A criança já sabe se vestir sozinha.
tirar a roupa|No médico precisei tirar a roupa.
lavar|Preciso lavar as mãos.
acordar|Amanhã preciso acordar cedo.
caminhar|Podemos caminhar, não é longe.
fazer compras|No sábado queremos fazer compras.
encontrar-se|Podemos nos encontrar às seis.
visitar|No fim de semana quero visitar a minha avó.
convidar|Também queremos convidar os vizinhos.
comemorar|Queremos comemorar o seu aniversário.
ver televisão|Hoje à noite quero ver televisão.
escutar|Você precisa me escutar.
fumar|É proibido fumar aqui.
descansar|Depois do trabalho quero descansar.
cortar|Você pode cortar o pão?
consertar|O senhor pode consertar a minha bicicleta?
chorar|O bebê começa a chorar.
cair|Cuidado, você pode cair da escada!
apressar-se|Precisamos nos apressar, o trem não espera.`,
ad:`com frequência|Eu o vejo com frequência.
raramente|Raramente como carne.
normalmente|Normalmente me levanto às seis.
já|O trem já partiu.
ainda|Você ainda está dormindo?
só|Só tenho cinco euros.
também|Também falo alemão.
imediatamente|Você precisa vir imediatamente!
em breve|As férias chegam em breve.
juntos|Nós cozinhamos juntos.
porque|Fico em casa porque estou doente.
se|Ficamos em casa se chover.
por isso|Estou doente, por isso não posso ir.
em seguida|Primeiro comemos e em seguida vamos embora.
quase|Estou quase pronto.
mais|Preciso de mais tempo.
menos|Você deveria comer menos açúcar.
suficiente|Temos dinheiro suficiente.
demais|Isso já é demais.
de novo|Amanhã venho de novo.`,
ae:`dentro de|A chave está dentro da bolsa.
em cima de|O livro está em cima da mesa.
embaixo de|O gato dorme embaixo da cama.
atrás de|O jardim fica atrás da casa.
ao lado de|A farmácia fica ao lado da escola.
entre|O banco fica entre o hotel e o parque.
em frente a|A estação fica em frente ao hotel.
lá em cima|O banheiro fica lá em cima.
lá embaixo|A cozinha fica lá embaixo.
lá fora|As crianças brincam lá fora.
dentro|Lá dentro está quente.
em toda parte|Havia gente em toda parte.
em lugar nenhum|A chave não está em lugar nenhum.
a esquina|Há uma padaria na esquina.
o meio|A mesa fica no meio.
voltar|Preciso voltar amanhã.
o norte|O vento vem do norte.
o sul|No sul faz mais calor.
o leste|O sol nasce no leste.
o oeste|O sol se põe no oeste.`,
af:`subir|O senhor pode subir aqui.
descer|Preciso descer no próximo ponto.
fazer baldeação|Em Munique a senhora precisa fazer baldeação.
a plataforma|A plataforma está muito cheia.
o bonde|O bonde passa a cada cinco minutos.
o metrô|O metrô é rápido.
o semáforo|O semáforo está vermelho.
o engarrafamento|Há um engarrafamento na rodovia.
o acidente|Ontem houve um acidente aqui.
a carteira de motorista|Onde está a minha carteira de motorista?
o posto de gasolina|Há um posto de gasolina por aqui?
o estacionamento|Estamos procurando um estacionamento.
a rodovia|A rodovia está vazia hoje.
o cruzamento|Este cruzamento é perigoso.
a calçada|A calçada é muito estreita.
o pneu|O pneu está furado.
o horário|O horário está na internet.
o assento|Este assento está livre?
a direção|Esta é a direção certa?
virar|Aqui você precisa virar à direita.`,
ag:`a gripe|A gripe é muito contagiosa.
o resfriado|É só um resfriado.
a tosse|A tosse piora à noite.
a alergia|Isso é uma alergia.
a receita médica|Para este remédio é preciso ter receita médica.
o comprimido|Um comprimido de manhã é suficiente.
a ferida|A ferida não é profunda.
o curativo|Preciso de um curativo.
o sangue|Há sangue no seu dedo.
a dor de cabeça|Estou com uma forte dor de cabeça.
a dor de dente|Estou com dor de dente.
o pronto-socorro|Onde fica o pronto-socorro?
a ambulância|A ambulância está a caminho.
o paciente|O paciente está na sala de espera.
o exame|O exame é amanhã às nove.
a cirurgia|A cirurgia foi um sucesso.
grávida|Minha irmã está grávida.
a vacina|A vacina é gratuita.
doer|Isso vai doer?
a garganta|Minha garganta está doendo.`,
ah:`o toalete|Onde fica o toalete?
o chuveiro|O chuveiro está quebrado.
a varanda|A varanda é muito grande.
o jardim|O jardim é muito bonito.
a sala de estar|A sala de estar é muito clara.
o quarto de dormir|O quarto de dormir é pequeno, mas silencioso.
o sofá|O sofá é novo.
o travesseiro|Este travesseiro é duro demais.
o edredom|O edredom esquenta muito.
o tapete|Preciso limpar o tapete.
a parede|A parede é branca.
o aquecimento|O aquecimento não funciona.
o fogão|O fogão é novo.
o forno|Cuidado, o forno está quente!
a panela|A panela está quente!
a frigideira|A frigideira é velha.
o aspirador de pó|O aspirador de pó é muito barulhento.
a luz|Apague a luz, por favor.
o proprietário|O proprietário mora lá em cima.
mudar-se|Queremos nos mudar no mês que vem.`,
ai:`o marido|O marido dela é cozinheiro.
a esposa|A esposa dele é médica.
o tio|Meu tio mora em Esmirna.
a tia|Minha tia cozinha muito bem.
o primo|Meu primo estuda em Viena.
a menina|A menina brinca com a bola.
o menino|O menino tem seis anos.
o adulto|Um adulto paga dez euros.
casado|Meu irmão é casado.
solteiro|Ainda sou solteiro.
divorciado|Ele é divorciado e tem dois filhos.
casar|Queremos casar no verão.
o aniversário|Quando é o seu aniversário?
a idade|A idade não é importante.
o sobrenome|Qual é o sobrenome do senhor?
conhecer|Quero conhecer você melhor.
a conversa|Foi uma boa conversa.
confiar|Você pode confiar em mim.
discutir|Não quero discutir.
o estrangeiro|Ele é estrangeiro aqui.`,
aj:`o tempo|Hoje o tempo está bom.
a tempestade|Hoje à noite vem uma tempestade.
a neblina|A neblina está muito densa hoje.
o grau|Hoje está um grau mais quente.
o lago|O lago é muito fundo.
a ilha|A ilha é pequena, mas bonita.
a lua|A lua está muito brilhante esta noite.
a estrela|Há uma estrela no céu.
o mundo|O mundo é pequeno.
o meio ambiente|Devemos proteger o meio ambiente.
a grama|A grama está molhada.
a folha|Uma folha cai da árvore.
a pedra|Tenho uma pedra no sapato.
o fogo|O fogo ainda está quente.
a ovelha|A ovelha come grama.
o coelho|O coelho come uma cenoura.
o rato|Há um rato na cozinha!
o urso|O urso vive na floresta.
a abelha|A abelha está na flor.
o inseto|Um inseto tem seis patas.`,
ak:`a reunião|A reunião começa às dez.
o cliente|O cliente está satisfeito.
a empresa|A empresa tem cinquenta funcionários.
a fábrica|A fábrica fica fora da cidade.
a tarefa|Esta tarefa não é fácil.
o projeto|O projeto começa na segunda-feira.
o turno|Meu turno começa às seis.
a pausa|Agora temos uma pausa.
a profissão|Qual é a profissão da senhora?
desempregado|Ele está desempregado há três meses.
ganhar dinheiro|Quero ganhar mais dinheiro.
pedir demissão|Ela quer pedir demissão.
o estágio|O estágio dura três meses.
a formação profissional|A formação profissional dura três anos.
o anúncio de emprego|O anúncio de emprego está na internet.
a entrevista de emprego|A entrevista de emprego é amanhã.
o exemplo|Este é um bom exemplo.
a ferramenta|Esta é a ferramenta certa.
a responsabilidade|É uma grande responsabilidade.
o plano|Temos um bom plano.`,
al:`alto|Esta torre é muito alta.
baixo|A mesa é muito baixa.
pesado|A mala é muito pesada.
leve|Minha mochila é leve.
largo|A cama é larga.
estreito|O caminho é muito estreito.
grosso|O edredom é grosso.
fino|O gelo ainda está fino.
fundo|O poço é muito fundo.
molhado|A toalha ainda está molhada.
seco|A toalha está seca.
sujo|O seu carro está sujo.
escuro|O corredor é muito escuro.
iluminado|O apartamento é muito iluminado.
fresco|O pão está fresco.
picante|Este molho é muito picante.
azedo|O limão é azedo.
pronto|Você está pronto?
livre|Esta mesa está livre?
possível|Um acordo ainda é possível.`,
am:`cuide-se|Cuide-se, até breve!
sem problemas|Sem problemas, eu espero.
tanto faz|Tanto faz, decida você.
depende|Depende: quanto tempo você tem?
você tem razão|Você tem razão, está muito frio.
também acho|Também acho, o filme foi longo demais.
infelizmente|Infelizmente não posso ir amanhã.
felizmente|Felizmente ninguém se feriu.
aliás|Aliás, a Anna perguntou por você.
por exemplo|Podemos nos encontrar amanhã, por exemplo.
na verdade|Na verdade, não estou nada cansado.
um momento|Um momento, por favor, já vou.
Você pode repetir?|Você pode repetir? Foi rápido demais.
Você tem certeza?|Você tem certeza? Acho que hoje é terça-feira.
tomara|Tomara que não chova amanhã.
parabéns|Parabéns, você passou na prova!
melhoras|Melhoras, amanhã eu te ligo.
bom apetite|Bom apetite, a sopa está quente!
Como assim?|Como assim? Não entendi.
sem pressa|Sem pressa, você pode fazer isso amanhã.`,
an:`na minha opinião|Na minha opinião, é uma boa ideia.
concordar|Nisso eu concordo com você.
convencer|É difícil convencê-lo.
sugerir|Quero sugerir uma coisa.
decidir|Precisamos decidir hoje.
comparar|É bom comparar os preços.
a vantagem|A maior vantagem é o preço.
a desvantagem|A única desvantagem é a distância.
apesar de|Saímos apesar da chuva.
embora|Ele trabalha embora esteja cansado.
senão|Ande logo, senão vamos chegar atrasados.
em vez de|Bebo chá em vez de café.
principalmente|Aqui é muito silencioso, principalmente à noite.
provavelmente|Provavelmente ele está em casa.
com certeza|Você com certeza precisa ver este filme.
pelo menos|Pelo menos o tempo está bom.
exatamente|O que aconteceu exatamente?
por outro lado|Por outro lado, aqui é mais barato.
a opinião|Qual é a sua opinião?
o motivo|O motivo é muito simples.`,
ao:`preparar|Preciso preparar a apresentação.
melhorar|Quero melhorar o meu alemão.
prometer|Não posso prometer nada.
permitir|Não posso permitir isso.
proibir|Ninguém pode me proibir isso.
perder (o trem)|Não quero perder o trem.
desistir|Você não deve desistir agora.
preocupar-se|Você não precisa se preocupar.
reclamar|Quero reclamar do barulho.
acostumar-se|Você precisa se acostumar com o frio.
perceber|Ninguém percebeu o erro.
pegar emprestado|Posso pegar este livro emprestado?
devolver|Preciso devolver o livro amanhã.
preencher|A senhora precisa preencher este formulário.
cancelar|Preciso cancelar a consulta.
adiar|Precisamos adiar a reunião.
verificar|Você pode verificar o endereço?
imaginar|Posso imaginar isso facilmente.
perder-se|É fácil se perder nesta cidade.
evitar|Quero evitar este erro.`,
ap:`alugar|Quero alugar um apartamento pequeno.
o inquilino|O novo inquilino chega amanhã.
o depósito|O depósito é de dois meses de aluguel.
a taxa de condomínio|A taxa de condomínio está incluída no aluguel?
o corretor de imóveis|O corretor de imóveis nos mostrou três apartamentos.
mobiliado|O apartamento é mobiliado?
os móveis|Os móveis chegam amanhã.
o bairro|Este bairro é muito tranquilo.
o térreo|Moramos no térreo.
o porão|As bicicletas estão no porão.
o telhado|O telhado precisa ser consertado.
a eletricidade|Hoje não há eletricidade.
a tomada|A tomada fica atrás da cama.
a torneira|A torneira está pingando.
a lava-louças|A lava-louças está quebrada.
a caixa de correio|A chave está na caixa de correio.
o barulho|À noite há muito barulho.
o metro quadrado|O apartamento tem sessenta metros quadrados.
a mudança|A mudança é no sábado.
o colega de apartamento|Meu colega de apartamento cozinha muito bem.`,
aq:`o banco|O banco fecha às quatro.
o dinheiro vivo|Estou sem dinheiro vivo.
o cartão de crédito|Posso pagar com cartão de crédito?
o caixa eletrônico|Onde fica o caixa eletrônico mais próximo?
a transferência|A transferência leva dois dias.
economizar|Preciso economizar mais dinheiro.
gastar|Não quero gastar tanto dinheiro.
a dívida|Ele pagou todas as dívidas.
o empréstimo|Pedimos um empréstimo ao banco.
os juros|Os juros são muito altos.
a tarifa|Este cartão não tem nenhuma tarifa.
o recibo|Guarde o recibo, por favor.
o orçamento|Nosso orçamento é pequeno.
o trocado|Você tem trocado?
a moeda|Esta moeda é muito antiga.
a cédula|Encontrei uma cédula no chão.
trocar dinheiro|Onde posso trocar dinheiro?
grátis|O museu é grátis hoje.
a carteira|Perdi a minha carteira.
valer a pena|Vale a pena chegar cedo.`,
ar:`fazer exercício|Basta fazer exercício três vezes por semana.
a alimentação|Uma alimentação saudável é importante.
emagrecer|Quero emagrecer.
engordar|Não quero engordar.
o hábito|Levantar cedo é um bom hábito.
o sono|O sono é importante para a saúde.
a saúde|A saúde é mais importante que o dinheiro.
estressante|Meu trabalho é muito estressante.
relaxar|À noite quero relaxar.
respirar|Não consigo respirar bem aqui.
a vitamina|A laranja tem vitamina C.
gorduroso|Este molho é gorduroso demais.
o músculo|Cada músculo do meu corpo está doendo.
o joelho|Meu joelho está doendo.
o ombro|Meu ombro direito está doendo.
o estômago|Estou de estômago vazio.
a pele|Minha pele está muito seca.
recuperar-se|Primeiro você precisa se recuperar.
viciado|Ele é viciado no celular.
tomar cuidado|Você precisa tomar cuidado na escada.`,
as:`o clima|O clima está mudando.
a poluição do ar|No inverno a poluição do ar aumenta.
o ar|O ar da montanha é muito limpo.
a energia|Esta lâmpada gasta pouca energia.
proteger|Precisamos proteger a natureza.
a natureza|Gosto de estar na natureza.
reciclar|Você pode reciclar esta garrafa.
o plástico|Há muito plástico no mar.
jogar fora|Você não deve jogar fora o pão.
desperdiçar|Não devemos desperdiçar água.
a terra|A terra está muito seca.
o campo|O agricultor trabalha no campo.
o vilarejo|Minha avó mora em um vilarejo.
a enchente|A enchente destruiu a ponte.
o terremoto|O terremoto foi à noite.
a costa|Há um pequeno vilarejo na costa.
a sombra|Vamos sentar na sombra.
o animal|Este animal vive na floresta.
a planta|A planta precisa de água.
o dano|A tempestade causou grandes danos.`,
at:`o governo|O governo prepara uma nova lei.
as eleições|As eleições são no domingo.
votar|Amanhã quero votar.
a política|Não gosto de falar sobre política.
a sociedade|A sociedade está mudando.
a população|A população da cidade está crescendo.
a guerra|A guerra terminou em 1945.
a paz|Todos querem a paz.
a economia|A economia cresce devagar.
a polícia|Precisamos chamar a polícia.
o ladrão|A polícia pegou o ladrão.
roubar|Alguém quis roubar a minha bicicleta.
o tribunal|O tribunal vai decidir amanhã.
o acontecimento|Foi um acontecimento importante.
o programa|O programa começa às oito.
o protesto|Há um protesto na praça.
a greve|Amanhã há uma greve.
a liberdade|A liberdade é importante para todos.
a cultura|Gosto da cultura deste país.
a história|A cidade tem uma longa história.`,
au:`paciente|Nosso professor é muito paciente.
tímido|Meu filho é um pouco tímido.
corajoso|Você é muito corajoso!
honesto|Seja honesto, por favor.
preguiçoso|Meu gato é muito preguiçoso.
trabalhador|O seu irmão é muito trabalhador.
curioso|O gato é muito curioso.
ciumento|Você é ciumento?
orgulhoso|Estou orgulhoso de você.
decepcionado|Estou um pouco decepcionado.
surpreso|Estou muito surpreso com o resultado.
animado|Meu filho está muito animado hoje.
nervoso|Sempre fico nervoso antes das provas.
sozinho|Aqui eu me sinto sozinho.
satisfeito|Estou satisfeito com o resultado.
educado|O garçom foi muito educado.
grosseiro|O vendedor foi grosseiro comigo.
o sentimento|É difícil mostrar os meus sentimentos.
a personalidade|Ele tem uma personalidade forte.
sentir saudade|Sinto saudade da minha família.`,
av:`a receita|Esta receita é muito fácil.
o ingrediente|Falta um ingrediente.
a farinha|Precisamos de farinha e ovos.
misturar|Você precisa misturar tudo bem.
acrescentar|Agora você pode acrescentar sal.
fritar|Você pode fritar o peixe?
assar|Você precisa assar o bolo por meia hora.
ferver|Primeiro você precisa ferver a água.
descascar|Você pode descascar as batatas?
provar|Você quer provar a sopa?
cru|O peixe ainda está cru.
queimado|O pão está queimado.
a fatia|Você quer uma fatia de pão?
a tigela|Há sopa na tigela.
a garrafa|Uma garrafa de água, por favor.
a salada|Faço uma salada para o jantar.
o molho|O molho está salgado demais.
salgado|O queijo está um pouco salgado.
vegetariano|Vocês têm um prato vegetariano?
o tempero|Qual é o seu tempero preferido?`,
aw:`pedir|É mais barato pedir pela internet.
o pedido|Onde está o meu pedido?
entregar|Vocês podem entregar no sábado?
o pacote|O pacote chegou ontem.
trocar|Quero trocar estes sapatos.
a garantia|A garantia é de dois anos.
a reclamação|Tenho uma reclamação.
o atendimento ao cliente|Ligue para o atendimento ao cliente.
faltar|Não pode faltar nada.
danificado|O pacote está danificado.
a qualidade|A qualidade é muito boa.
o produto|Este produto está esgotado.
experimentar|Posso experimentar isto?
o provador|O provador fica à esquerda.
a fila|A fila do caixa é muito longa.
a promoção|Esta promoção só vale hoje.
de segunda mão|Compramos um carro de segunda mão.
o shopping|O shopping fecha aos domingos.
o manual de instruções|Você leu o manual de instruções?
o reembolso|Quero um reembolso.`,
ax:`a oportunidade|É uma boa oportunidade.
o objetivo|Meu objetivo é aprender alemão.
a decisão|Foi uma decisão difícil.
o resultado|Vamos receber o resultado amanhã.
a alteração|Há uma alteração no plano.
o relacionamento|Temos um bom relacionamento.
a amizade|A amizade é importante para mim.
a confiança|Obrigado pela confiança.
o interesse|Ele tem um grande interesse por música.
o apoio|Preciso do seu apoio.
o significado|Qual é o significado desta palavra?
a diferença|Qual é a diferença?
a situação|A situação é difícil.
a regra|A regra é muito simples.
o risco|O risco é grande demais.
a informação|Esta informação está correta?
o conselho|Tenho um conselho para você.
a sorte|Precisamos de um pouco de sorte.
o segredo|É um segredo.
o progresso|Vejo um grande progresso.`
};
