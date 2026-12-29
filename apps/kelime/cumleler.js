'use strict';
/* Y Kelime — hazır kelimelerin örnek cümleleri. Her satır: KW_CUM_DIL sırasıyla aynı cümle. Konu harfi ve satır sırası kelimeler.js ile birebir aynıdır:
   kelimeler.js'e satır eklenirse buraya da aynı yere eklenir (tests/kelime.spec.js denetler). Kelimenin çekimli hali geçebilir.
   Yeni dil: KW_CUM_DIL'in ve her satırın SONUNA eklenir. Listede olmayan dilde cümle gösterilmez. */
const KW_CUM_DIL=['tr','de','en','bs','fr','es','it'];
const KW_CUM={
a:`Merhaba, ben Emma.|Hallo, ich bin Emma.|Hello, I'm Emma.|Zdravo, ja sam Emma.|Salut, je suis Emma.|Hola, soy Emma.|Ciao, sono Emma.
Günaydın, iyi uyudun mu?|Guten Morgen, hast du gut geschlafen?|Good morning, did you sleep well?|Dobro jutro, jesi li dobro spavao?|Bonjour, tu as bien dormi ?|Buenos días, ¿has dormido bien?|Buongiorno, hai dormito bene?
İyi akşamlar, iki kişilik bir masa lütfen.|Guten Abend, einen Tisch für zwei, bitte.|Good evening, a table for two, please.|Dobro veče, sto za dvoje, molim.|Bonsoir, une table pour deux, s'il vous plaît.|Buenas tardes, una mesa para dos, por favor.|Buonasera, un tavolo per due, per favore.
İyi geceler, yarın görüşürüz.|Gute Nacht, bis morgen.|Good night, see you tomorrow.|Laku noć, vidimo se sutra.|Bonne nuit, à demain.|Buenas noches, hasta mañana.|Buonanotte, a domani.
Hoşça kalın, Bay Weber.|Auf Wiedersehen, Herr Weber.|Goodbye, Mr Weber.|Doviđenja, gospodine Weber.|Au revoir, monsieur Weber.|Adiós, señor Weber.|Arrivederci, signor Weber.
Bir kahve lütfen.|Einen Kaffee, bitte.|A coffee, please.|Jednu kafu, molim.|Un café, s'il vous plaît.|Un café, por favor.|Un caffè, per favore.
Yardımın için teşekkür ederim.|Danke für deine Hilfe.|Thank you for your help.|Hvala na pomoći.|Merci pour ton aide.|Gracias por tu ayuda.|Grazie per il tuo aiuto.
Teşekkürler! – Rica ederim.|Danke! – Gern geschehen.|Thanks! – You're welcome.|Hvala! – Nema na čemu.|Merci ! – De rien.|¡Gracias! – De nada.|Grazie! – Prego.
Evet, bu doğru.|Ja, das stimmt.|Yes, that's right.|Da, to je tačno.|Oui, c'est vrai.|Sí, es verdad.|Sì, è vero.
Hayır, vaktim yok.|Nein, ich habe keine Zeit.|No, I don't have time.|Ne, nemam vremena.|Non, je n'ai pas le temps.|No, no tengo tiempo.|No, non ho tempo.
Özür dilerim, geç kaldım.|Entschuldigung, ich bin zu spät.|Sorry, I'm late.|Izvini, kasnim.|Pardon, je suis en retard.|Perdón, llego tarde.|Scusa, sono in ritardo.
Belki yarın gelirim.|Vielleicht komme ich morgen.|Maybe I'll come tomorrow.|Možda ću doći sutra.|Je viendrai peut-être demain.|Quizás vaya mañana.|Forse vengo domani.
Tabii ki sana yardım ederim.|Natürlich helfe ich dir.|Of course I'll help you.|Naravno da ću ti pomoći.|Bien sûr, je t'aide.|Claro, te ayudo.|Certo, ti aiuto.
Şimdi gitmem lazım, yarın görüşürüz!|Ich muss jetzt gehen, bis morgen!|I have to go now, see you tomorrow!|Moram sada ići, vidimo se sutra!|Je dois partir maintenant, à demain !|Tengo que irme ahora, ¡hasta mañana!|Adesso devo andare, a domani!
Merhaba Ali, bugün nasılsın?|Hallo Ali, wie geht's dir heute?|Hi Ali, how are you today?|Zdravo Ali, kako si danas?|Salut Ali, comment ça va aujourd'hui ?|Hola, Ali, ¿cómo estás hoy?|Ciao Ali, come stai oggi?
Üzgünüm, anlamıyorum.|Tut mir leid, ich verstehe nicht.|I'm sorry, I don't understand.|Žao mi je, ne razumijem.|Désolé, je ne comprends pas.|Lo siento, no entiendo.|Mi dispiace, non capisco.
Onun nerede oturduğunu bilmiyorum.|Ich weiß nicht, wo er wohnt.|I don't know where he lives.|Ne znam gdje on živi.|Je ne sais pas où il habite.|No sé dónde vive.|Non so dove abita.
Yardıma ihtiyacım var.|Ich brauche Hilfe.|I need help.|Treba mi pomoć.|J'ai besoin d'aide.|Necesito ayuda.|Ho bisogno di aiuto.
Evimize hoş geldin!|Willkommen in unserem Haus!|Welcome to our home!|Dobro došao u našu kuću!|Bienvenue chez nous !|¡Bienvenido a nuestra casa!|Benvenuto a casa nostra!
Sınavda iyi şanslar!|Viel Glück bei der Prüfung!|Good luck in the exam!|Sretno na ispitu!|Bonne chance pour l'examen !|¡Buena suerte en el examen!|Buona fortuna per l'esame!`,
b:`Bir, iki, üç, başla!|Eins, zwei, drei, los!|One, two, three, go!|Jedan, dva, tri, kreni!|Un, deux, trois, partez !|Uno, dos, tres, ¡ya!|Uno, due, tre, via!
İki çocuğum var.|Ich habe zwei Kinder.|I have two children.|Imam dvoje djece.|J'ai deux enfants.|Tengo dos hijos.|Ho due figli.
Üç bilet alıyoruz.|Wir kaufen drei Fahrkarten.|We are buying three tickets.|Kupujemo tri karte.|Nous achetons trois billets.|Compramos tres billetes.|Compriamo tre biglietti.
Masanın dört ayağı var.|Der Tisch hat vier Beine.|The table has four legs.|Sto ima četiri noge.|La table a quatre pieds.|La mesa tiene cuatro patas.|Il tavolo ha quattro gambe.
Beş dakika sonra geliyorum.|Ich komme in fünf Minuten.|I'm coming in five minutes.|Dolazim za pet minuta.|J'arrive dans cinq minutes.|Llego en cinco minutos.|Arrivo tra cinque minuti.
Kızım altı yaşında.|Meine Tochter ist sechs Jahre alt.|My daughter is six years old.|Moja kćerka ima šest godina.|Ma fille a six ans.|Mi hija tiene seis años.|Mia figlia ha sei anni.
Bir haftada yedi gün vardır.|Eine Woche hat sieben Tage.|A week has seven days.|Sedmica ima sedam dana.|Une semaine a sept jours.|Una semana tiene siete días.|Una settimana ha sette giorni.
Her gece sekiz saat uyuyorum.|Ich schlafe jede Nacht acht Stunden.|I sleep eight hours every night.|Spavam osam sati svake noći.|Je dors huit heures par nuit.|Duermo ocho horas cada noche.|Dormo otto ore ogni notte.
Dükkân saat dokuzda açılıyor.|Das Geschäft öffnet um neun Uhr.|The shop opens at nine o'clock.|Prodavnica se otvara u devet sati.|Le magasin ouvre à neuf heures.|La tienda abre a las nueve.|Il negozio apre alle nove.
Bu on avro.|Das kostet zehn Euro.|That costs ten euros.|To košta deset eura.|Ça coûte dix euros.|Cuesta diez euros.|Costa dieci euro.
Takımda on bir oyuncu var.|Die Mannschaft hat elf Spieler.|The team has eleven players.|Tim ima jedanaest igrača.|L'équipe a onze joueurs.|El equipo tiene once jugadores.|La squadra ha undici giocatori.
Bir yılda on iki ay vardır.|Ein Jahr hat zwölf Monate.|A year has twelve months.|Godina ima dvanaest mjeseci.|Une année a douze mois.|Un año tiene doce meses.|Un anno ha dodici mesi.
Otobüs yirmi dakika sonra geliyor.|Der Bus kommt in zwanzig Minuten.|The bus comes in twenty minutes.|Autobus dolazi za dvadeset minuta.|Le bus arrive dans vingt minutes.|El autobús llega en veinte minutos.|L'autobus arriva tra venti minuti.
Yarın otuz yaşına giriyorum.|Ich werde morgen dreißig.|I'm turning thirty tomorrow.|Sutra punim trideset godina.|J'aurai trente ans demain.|Mañana cumplo treinta años.|Domani compio trent'anni.
Haftada kırk saat çalışıyorum.|Ich arbeite vierzig Stunden pro Woche.|I work forty hours a week.|Radim četrdeset sati sedmično.|Je travaille quarante heures par semaine.|Trabajo cuarenta horas a la semana.|Lavoro quaranta ore a settimana.
Köyde elli ev var.|Das Dorf hat fünfzig Häuser.|The village has fifty houses.|Selo ima pedeset kuća.|Le village a cinquante maisons.|El pueblo tiene cincuenta casas.|Il villaggio ha cinquanta case.
Büyükannem neredeyse yüz yaşında.|Meine Großmutter ist fast hundert Jahre alt.|My grandmother is almost a hundred years old.|Moja nana ima skoro sto godina.|Ma grand-mère a presque cent ans.|Mi abuela tiene casi cien años.|Mia nonna ha quasi cent'anni.
Bisiklet bin avro.|Das Fahrrad kostet tausend Euro.|The bicycle costs a thousand euros.|Bicikl košta hiljadu eura.|Le vélo coûte mille euros.|La bicicleta cuesta mil euros.|La bicicletta costa mille euro.
Yarım saat bekledim.|Ich habe eine halbe Stunde gewartet.|I waited for half an hour.|Čekao sam pola sata.|J'ai attendu une demi-heure.|He esperado media hora.|Ho aspettato mezz'ora.
Bu benim birinci işim.|Das ist meine erste Arbeit.|This is my first job.|Ovo je moj prvi posao.|C'est mon premier travail.|Este es mi primer trabajo.|Questo è il mio primo lavoro.`,
c:`Pazartesi yeniden çalışıyorum.|Am Montag arbeite ich wieder.|On Monday I'm working again.|U ponedjeljak opet radim.|Lundi, je travaille à nouveau.|El lunes trabajo otra vez.|Lunedì lavoro di nuovo.
Salı günü Almanca kursum var.|Am Dienstag habe ich Deutschkurs.|On Tuesday I have my German course.|U utorak imam kurs njemačkog.|Mardi, j'ai mon cours d'allemand.|El martes tengo clase de alemán.|Martedì ho il corso di tedesco.
Çarşamba günü büyükannemi ziyaret ediyoruz.|Am Mittwoch besuchen wir meine Oma.|On Wednesday we're visiting my grandma.|U srijedu posjećujemo moju nanu.|Mercredi, nous rendons visite à ma grand-mère.|El miércoles visitamos a mi abuela.|Mercoledì andiamo a trovare mia nonna.
Doktor perşembe günü kapalı.|Der Arzt hat am Donnerstag geschlossen.|The doctor's is closed on Thursday.|Doktor ne radi u četvrtak.|Le cabinet médical est fermé jeudi.|El jueves la consulta está cerrada.|Giovedì lo studio medico è chiuso.
Cuma akşamı sinemaya gidiyoruz.|Am Freitag gehen wir abends ins Kino.|On Friday evening we're going to the cinema.|U petak navečer idemo u kino.|Vendredi soir, nous allons au cinéma.|El viernes por la noche vamos al cine.|Venerdì sera andiamo al cinema.
Cumartesi günü pazara gidiyorum.|Am Samstag gehe ich auf den Markt.|On Saturday I go to the market.|U subotu idem na pijacu.|Samedi, je vais au marché.|El sábado voy al mercado.|Sabato vado al mercato.
Pazar günü uzun uyuyoruz.|Am Sonntag schlafen wir lange.|On Sunday we sleep late.|U nedjelju dugo spavamo.|Dimanche, nous dormons longtemps.|El domingo dormimos hasta tarde.|Domenica dormiamo fino a tardi.
Bugün hava çok güzel.|Heute ist das Wetter sehr schön.|Today the weather is very nice.|Danas je vrijeme veoma lijepo.|Aujourd'hui, il fait très beau.|Hoy hace muy buen tiempo.|Oggi il tempo è molto bello.
Yarın erken kalkmam lazım.|Ich muss morgen früh aufstehen.|Tomorrow I have to get up early.|Sutra moram rano ustati.|Demain, je dois me lever tôt.|Mañana tengo que levantarme temprano.|Domani devo alzarmi presto.
Dün evdeydim.|Gestern war ich zu Hause.|Yesterday I was at home.|Jučer sam bio kod kuće.|Hier, j'étais à la maison.|Ayer estuve en casa.|Ieri ero a casa.
Şimdi vaktim var.|Ich habe jetzt Zeit.|I have time now.|Sada imam vremena.|Maintenant, j'ai le temps.|Ahora tengo tiempo.|Adesso ho tempo.
Bugün güzel bir gün.|Heute ist ein schöner Tag.|Today is a beautiful day.|Danas je lijep dan.|Aujourd'hui est un beau jour.|Hoy es un día bonito.|Oggi è un bel giorno.
Gelecek hafta tatildeyim.|Nächste Woche habe ich Urlaub.|Next week I'm on holiday.|Sljedeće sedmice sam na odmoru.|La semaine prochaine, je suis en vacances.|La semana que viene estoy de vacaciones.|La settimana prossima sono in vacanza.
Bir aydır burada yaşıyorum.|Ich wohne seit einem Monat hier.|I've lived here for a month.|Živim ovdje mjesec dana.|J'habite ici depuis un mois.|Vivo aquí desde hace un mes.|Abito qui da un mese.
Bu yıl Almanca öğreniyorum.|Dieses Jahr lerne ich Deutsch.|This year I'm learning German.|Ove godine učim njemački.|Cette année, j'apprends l'allemand.|Este año aprendo alemán.|Quest'anno imparo il tedesco.
Yolculuk bir saat sürüyor.|Die Fahrt dauert eine Stunde.|The journey takes an hour.|Vožnja traje jedan sat.|Le trajet dure une heure.|El viaje dura una hora.|Il viaggio dura un'ora.
Lütfen bir dakika bekle.|Warte bitte eine Minute.|Please wait a minute.|Sačekaj jednu minutu, molim te.|Attends une minute, s'il te plaît.|Espera un minuto, por favor.|Aspetta un minuto, per favore.
O her zaman güler yüzlü.|Sie ist immer freundlich.|She is always friendly.|Ona je uvijek ljubazna.|Elle est toujours aimable.|Ella siempre es amable.|Lei è sempre gentile.
Bazen akşamları yemek yapıyorum.|Manchmal koche ich am Abend.|Sometimes I cook in the evening.|Ponekad kuham navečer.|Parfois, je cuisine le soir.|A veces cocino por la noche.|A volte cucino la sera.
O asla kahve içmez.|Er trinkt nie Kaffee.|He never drinks coffee.|On nikad ne pije kafu.|Il ne boit jamais de café.|Nunca bebe café.|Non beve mai caffè.`,
d:`Annem çok iyi yemek yapar.|Meine Mutter kocht sehr gut.|My mother cooks very well.|Moja majka veoma dobro kuha.|Ma mère cuisine très bien.|Mi madre cocina muy bien.|Mia madre cucina molto bene.
Babam bir ofiste çalışıyor.|Mein Vater arbeitet in einem Büro.|My father works in an office.|Moj otac radi u uredu.|Mon père travaille dans un bureau.|Mi padre trabaja en una oficina.|Mio padre lavora in un ufficio.
Erkek kardeşim futbol oynuyor.|Mein Bruder spielt Fußball.|My brother plays football.|Moj brat igra fudbal.|Mon frère joue au football.|Mi hermano juega al fútbol.|Mio fratello gioca a calcio.
Kız kardeşim Berlin'de yaşıyor.|Meine Schwester wohnt in Berlin.|My sister lives in Berlin.|Moja sestra živi u Berlinu.|Ma sœur habite à Berlin.|Mi hermana vive en Berlín.|Mia sorella abita a Berlino.
Oğulları okula gidiyor.|Ihr Sohn geht in die Schule.|Their son goes to school.|Njihov sin ide u školu.|Leur fils va à l'école.|Su hijo va a la escuela.|Il loro figlio va a scuola.
Kızımız doktor olmak istiyor.|Unsere Tochter möchte Ärztin werden.|Our daughter wants to become a doctor.|Naša kćerka želi postati doktorica.|Notre fille veut devenir médecin.|Nuestra hija quiere ser médica.|Nostra figlia vuole diventare medico.
Çocuk bahçede oynuyor.|Das Kind spielt im Garten.|The child is playing in the garden.|Dijete se igra u bašti.|L'enfant joue dans le jardin.|El niño juega en el jardín.|Il bambino gioca in giardino.
Büyükannem bana bir hikâye anlatıyor.|Meine Großmutter erzählt mir eine Geschichte.|My grandmother is telling me a story.|Moja nana mi priča priču.|Ma grand-mère me raconte une histoire.|Mi abuela me cuenta una historia.|Mia nonna mi racconta una storia.
Büyükbabam gazete okuyor.|Mein Großvater liest die Zeitung.|My grandfather is reading the newspaper.|Moj djed čita novine.|Mon grand-père lit le journal.|Mi abuelo lee el periódico.|Mio nonno legge il giornale.
Annemle babam yarın geliyor.|Meine Eltern kommen morgen.|My parents are coming tomorrow.|Moji roditelji dolaze sutra.|Mes parents viennent demain.|Mis padres vienen mañana.|I miei genitori vengono domani.
O benim en iyi arkadaşım.|Er ist mein bester Freund.|He is my best friend.|On je moj najbolji prijatelj.|C'est mon meilleur ami.|Es mi mejor amigo.|È il mio migliore amico.
Komşumuzun bir köpeği var.|Unser Nachbar hat einen Hund.|Our neighbour has a dog.|Naš komšija ima psa.|Notre voisin a un chien.|Nuestro vecino tiene un perro.|Il nostro vicino ha un cane.
Adam otobüs bekliyor.|Der Mann wartet auf den Bus.|The man is waiting for the bus.|Muškarac čeka autobus.|L'homme attend le bus.|El hombre espera el autobús.|L'uomo aspetta l'autobus.
Kadın bir kitap okuyor.|Die Frau liest ein Buch.|The woman is reading a book.|Žena čita knjigu.|La femme lit un livre.|La mujer lee un libro.|La donna legge un libro.
Buradaki insanlar çok nazik.|Die Leute hier sind sehr nett.|The people here are very nice.|Ljudi su ovdje veoma ljubazni.|Les gens ici sont très gentils.|La gente aquí es muy amable.|La gente qui è molto gentile.
İsminiz nedir?|Wie ist Ihr Name?|What is your name?|Kako je Vaše ime?|Quel est votre nom ?|¿Cuál es su nombre?|Qual è il Suo nome?
Ailem büyük.|Meine Familie ist groß.|My family is big.|Moja porodica je velika.|Ma famille est grande.|Mi familia es grande.|La mia famiglia è grande.
Bu akşam misafirimiz var.|Heute Abend haben wir einen Gast.|We have a guest this evening.|Večeras imamo gosta.|Ce soir, nous avons un invité.|Esta noche tenemos un invitado.|Stasera abbiamo un ospite.
Bebek uyuyor.|Das Baby schläft.|The baby is sleeping.|Beba spava.|Le bébé dort.|El bebé duerme.|Il bebè dorme.
Düğün yazın.|Die Hochzeit ist im Sommer.|The wedding is in the summer.|Svadba je na ljeto.|Le mariage est en été.|La boda es en verano.|Il matrimonio è in estate.`,
e:`Fırından ekmek alıyorum.|Ich kaufe Brot beim Bäcker.|I buy bread at the bakery.|Kupujem hljeb u pekari.|J'achète le pain à la boulangerie.|Compro el pan en la panadería.|Compro il pane in panetteria.
Kahvaltıda peynir yerim.|Zum Frühstück esse ich Käse.|I eat cheese for breakfast.|Za doručak jedem sir.|Je mange du fromage au petit déjeuner.|Desayuno queso.|A colazione mangio il formaggio.
Her sabah bir yumurta yerim.|Ich esse jeden Morgen ein Ei.|I eat an egg every morning.|Svako jutro pojedem jedno jaje.|Je mange un œuf chaque matin.|Como un huevo cada mañana.|Mangio un uovo ogni mattina.
O et yemiyor.|Sie isst kein Fleisch.|She doesn't eat meat.|Ona ne jede meso.|Elle ne mange pas de viande.|Ella no come carne.|Lei non mangia carne.
Bugün tavuk ve pilav var.|Heute gibt es Hähnchen mit Reis.|Today there is chicken with rice.|Danas ima piletina s rižom.|Aujourd'hui, il y a du poulet avec du riz.|Hoy hay pollo con arroz.|Oggi c'è pollo con riso.
Balık çok taze.|Der Fisch ist ganz frisch.|The fish is very fresh.|Riba je sasvim svježa.|Le poisson est très frais.|El pescado está muy fresco.|Il pesce è molto fresco.
Pirinç on beş dakika pişmeli.|Der Reis muss fünfzehn Minuten kochen.|The rice has to cook for fifteen minutes.|Riža se mora kuhati petnaest minuta.|Le riz doit cuire quinze minutes.|El arroz tiene que cocer quince minutos.|Il riso deve cuocere quindici minuti.
Patatesi soyuyorum.|Ich schäle die Kartoffel.|I'm peeling the potato.|Gulim krompir.|J'épluche la pomme de terre.|Pelo la patata.|Sbuccio la patata.
Domates kırmızı ve olgun.|Die Tomate ist rot und reif.|The tomato is red and ripe.|Paradajz je crven i zreo.|La tomate est rouge et mûre.|El tomate está rojo y maduro.|Il pomodoro è rosso e maturo.
Lütfen soğanı küçük doğra.|Schneide bitte die Zwiebel klein.|Please chop the onion finely.|Isjeckaj luk sitno, molim te.|Coupe l'oignon en petits morceaux.|Corta la cebolla muy fina, por favor.|Taglia finemente la cipolla, per favore.
Salataya bir salatalık koyuyorum.|Ich gebe eine Gurke in den Salat.|I put a cucumber in the salad.|Stavljam krastavac u salatu.|Je mets un concombre dans la salade.|Pongo un pepino en la ensalada.|Metto un cetriolo nell'insalata.
Her gün bir elma yerim.|Ich esse jeden Tag einen Apfel.|I eat an apple every day.|Svaki dan pojedem jabuku.|Je mange une pomme chaque jour.|Como una manzana cada día.|Mangio una mela ogni giorno.
Muz sarı.|Die Banane ist gelb.|The banana is yellow.|Banana je žuta.|La banane est jaune.|El plátano es amarillo.|La banana è gialla.
Bu üzüm tanesi çok tatlı.|Diese Traube ist sehr süß.|This grape is very sweet.|Ovo grožđe je veoma slatko.|Ce raisin est très sucré.|Esta uva es muy dulce.|Quest'uva è molto dolce.
Ekmeğe tereyağı sürüyorum.|Ich streiche Butter auf das Brot.|I spread butter on the bread.|Mažem maslac na hljeb.|Je mets du beurre sur le pain.|Pongo mantequilla en el pan.|Metto il burro sul pane.
Çayı şekersiz içerim.|Ich trinke den Tee ohne Zucker.|I drink my tea without sugar.|Pijem čaj bez šećera.|Je bois mon thé sans sucre.|Tomo el té sin azúcar.|Bevo il tè senza zucchero.
Çorbada tuz eksik.|In der Suppe fehlt Salz.|The soup needs salt.|U supi fali so.|Il manque du sel dans la soupe.|A la sopa le falta sal.|Alla zuppa manca il sale.
Çorba hâlâ çok sıcak.|Die Suppe ist noch zu heiß.|The soup is still too hot.|Supa je još prevruća.|La soupe est encore trop chaude.|La sopa todavía está muy caliente.|La zuppa è ancora troppo calda.
Annem doğum günü için pasta yapıyor.|Meine Mutter backt einen Kuchen zum Geburtstag.|My mother is baking a cake for the birthday.|Moja majka peče kolač za rođendan.|Ma mère fait un gâteau pour l'anniversaire.|Mi madre hace un pastel para el cumpleaños.|Mia madre fa una torta per il compleanno.
Çocuklar daha çok sebze yemeli.|Kinder sollen mehr Gemüse essen.|Children should eat more vegetables.|Djeca trebaju jesti više povrća.|Les enfants devraient manger plus de légumes.|Los niños deberían comer más verdura.|I bambini dovrebbero mangiare più verdura.`,
f:`Bir bardak su alabilir miyim?|Kann ich ein Glas Wasser haben?|Can I have a glass of water?|Mogu li dobiti čašu vode?|Je peux avoir un verre d'eau ?|¿Me da un vaso de agua?|Posso avere un bicchiere d'acqua?
Akşamları çay içerim.|Abends trinke ich Tee.|I drink tea in the evening.|Navečer pijem čaj.|Le soir, je bois du thé.|Por la noche bebo té.|La sera bevo il tè.
Kahve çok sert.|Der Kaffee ist zu stark.|The coffee is too strong.|Kafa je prejaka.|Le café est trop fort.|El café está demasiado fuerte.|Il caffè è troppo forte.
Süt buzdolabında.|Die Milch ist im Kühlschrank.|The milk is in the fridge.|Mlijeko je u frižideru.|Le lait est dans le réfrigérateur.|La leche está en la nevera.|Il latte è nel frigorifero.
Meyve suyu taze sıkılmış.|Der Saft ist frisch gepresst.|The juice is freshly squeezed.|Sok je svježe cijeđen.|Le jus est fraîchement pressé.|El zumo está recién exprimido.|Il succo è appena spremuto.
Kahvaltı saat yedide.|Das Frühstück ist um sieben Uhr.|Breakfast is at seven o'clock.|Doručak je u sedam sati.|Le petit déjeuner est à sept heures.|El desayuno es a las siete.|La colazione è alle sette.
Öğle yemeğinden sonra biraz dinleniyorum.|Nach dem Mittagessen ruhe ich mich aus.|After lunch I have a rest.|Poslije ručka se malo odmaram.|Après le déjeuner, je me repose.|Después del almuerzo descanso.|Dopo il pranzo mi riposo.
Akşam yemeği hazır.|Das Abendessen ist fertig.|Dinner is ready.|Večera je gotova.|Le dîner est prêt.|La cena está lista.|La cena è pronta.
Bardak boş.|Das Glas ist leer.|The glass is empty.|Čaša je prazna.|Le verre est vide.|El vaso está vacío.|Il bicchiere è vuoto.
Tabak masanın üstünde.|Der Teller steht auf dem Tisch.|The plate is on the table.|Tanjir je na stolu.|L'assiette est sur la table.|El plato está en la mesa.|Il piatto è sul tavolo.
Dikkat, bıçak keskin!|Vorsicht, das Messer ist scharf!|Careful, the knife is sharp!|Pazi, nož je oštar!|Attention, le couteau est tranchant !|¡Cuidado, el cuchillo está afilado!|Attento, il coltello è affilato!
Çatal solda durur.|Die Gabel liegt links.|The fork is on the left.|Viljuška je s lijeve strane.|La fourchette est à gauche.|El tenedor está a la izquierda.|La forchetta è a sinistra.
Çorba için bir kaşığa ihtiyacım var.|Ich brauche einen Löffel für die Suppe.|I need a spoon for the soup.|Treba mi kašika za supu.|J'ai besoin d'une cuillère pour la soupe.|Necesito una cuchara para la sopa.|Ho bisogno di un cucchiaio per la zuppa.
Hesabı alabilir miyiz lütfen?|Können wir bitte die Rechnung haben?|Can we have the bill, please?|Možemo li dobiti račun, molim?|L'addition, s'il vous plaît !|La cuenta, por favor.|Il conto, per favore.
Yemek listesi masada.|Die Speisekarte liegt auf dem Tisch.|The menu is on the table.|Jelovnik je na stolu.|La carte est sur la table.|El menú está en la mesa.|Il menù è sul tavolo.
Garson yemeği getiriyor.|Der Kellner bringt das Essen.|The waiter is bringing the food.|Konobar donosi hranu.|Le serveur apporte le repas.|El camarero trae la comida.|Il cameriere porta il cibo.
Çok açım.|Ich bin sehr hungrig.|I'm very hungry.|Veoma sam gladan.|Je suis vraiment affamé.|Estoy muy hambriento.|Sono davvero affamato.
Spordan sonra hep susarım.|Nach dem Sport bin ich immer durstig.|I'm always thirsty after sport.|Poslije sporta sam uvijek žedan.|Après le sport, je suis toujours assoiffé.|Después del deporte siempre estoy sediento.|Dopo lo sport sono sempre assetato.
Yemek çok lezzetli.|Das Essen ist sehr lecker.|The food is delicious.|Jelo je veoma ukusno.|Le repas est délicieux.|La comida está deliciosa.|Il cibo è delizioso.
Pasta bana fazla tatlı.|Der Kuchen ist mir zu süß.|The cake is too sweet for me.|Kolač mi je presladak.|Le gâteau est trop sucré pour moi.|El pastel es demasiado dulce para mí.|La torta è troppo dolce per me.`,
g:`Evimizin bir bahçesi var.|Unser Haus hat einen Garten.|Our house has a garden.|Naša kuća ima baštu.|Notre maison a un jardin.|Nuestra casa tiene jardín.|La nostra casa ha un giardino.
Daire üçüncü katta.|Die Wohnung ist im dritten Stock.|The flat is on the third floor.|Stan je na trećem spratu.|L'appartement est au troisième étage.|El piso está en la tercera planta.|L'appartamento è al terzo piano.
Odam küçük ama aydınlık.|Mein Zimmer ist klein, aber hell.|My room is small but bright.|Moja soba je mala, ali svijetla.|Ma chambre est petite mais claire.|Mi habitación es pequeña pero luminosa.|La mia camera è piccola ma luminosa.
Mutfakta birlikte yemek yapıyoruz.|Wir kochen zusammen in der Küche.|We cook together in the kitchen.|Kuhamo zajedno u kuhinji.|Nous cuisinons ensemble dans la cuisine.|Cocinamos juntos en la cocina.|Cuciniamo insieme in cucina.
Banyo dolu.|Das Badezimmer ist besetzt.|The bathroom is occupied.|Kupatilo je zauzeto.|La salle de bains est occupée.|El baño está ocupado.|Il bagno è occupato.
Lütfen kapıyı kapat.|Mach bitte die Tür zu.|Please close the door.|Zatvori vrata, molim te.|Ferme la porte, s'il te plaît.|Cierra la puerta, por favor.|Chiudi la porta, per favore.
Pencere açık.|Das Fenster ist offen.|The window is open.|Prozor je otvoren.|La fenêtre est ouverte.|La ventana está abierta.|La finestra è aperta.
Yemek masada.|Das Essen steht auf dem Tisch.|The food is on the table.|Hrana je na stolu.|Le repas est sur la table.|La comida está en la mesa.|Il cibo è sul tavolo.
Bu sandalye boş mu?|Ist dieser Stuhl frei?|Is this chair free?|Je li ova stolica slobodna?|Cette chaise est libre ?|¿Está libre esta silla?|Questa sedia è libera?
Yatak çok rahat.|Das Bett ist sehr bequem.|The bed is very comfortable.|Krevet je veoma udoban.|Le lit est très confortable.|La cama es muy cómoda.|Il letto è molto comodo.
Ceketim dolapta asılı.|Meine Jacke hängt im Schrank.|My jacket is hanging in the wardrobe.|Moja jakna visi u ormaru.|Ma veste est dans l'armoire.|Mi chaqueta está en el armario.|La mia giacca è nell'armadio.
Lambayı yakar mısın?|Kannst du die Lampe anmachen?|Can you turn on the lamp?|Možeš li upaliti lampu?|Tu peux allumer la lampe ?|¿Puedes encender la lámpara?|Puoi accendere la lampada?
O aynaya bakıyor.|Er schaut in den Spiegel.|He is looking in the mirror.|On se gleda u ogledalo.|Il se regarde dans le miroir.|Se mira en el espejo.|Si guarda allo specchio.
Anahtarımı bulamıyorum.|Ich finde meinen Schlüssel nicht.|I can't find my key.|Ne mogu naći svoj ključ.|Je ne trouve pas ma clé.|No encuentro mi llave.|Non trovo la mia chiave.
Buzdolabı neredeyse boş.|Der Kühlschrank ist fast leer.|The fridge is almost empty.|Frižider je skoro prazan.|Le réfrigérateur est presque vide.|La nevera está casi vacía.|Il frigorifero è quasi vuoto.
Çamaşır makinesi bozuk.|Die Waschmaschine ist kaputt.|The washing machine is broken.|Veš-mašina je pokvarena.|La machine à laver est en panne.|La lavadora está rota.|La lavatrice è rotta.
Temiz bir havluya ihtiyacım var.|Ich brauche ein sauberes Handtuch.|I need a clean towel.|Treba mi čist peškir.|J'ai besoin d'une serviette propre.|Necesito una toalla limpia.|Ho bisogno di un asciugamano pulito.
Ellerini sabunla yıka.|Wasch dir die Hände mit Seife.|Wash your hands with soap.|Operi ruke sapunom.|Lave-toi les mains avec du savon.|Lávate las manos con jabón.|Lavati le mani con il sapone.
Çöpü ben çıkarıyorum.|Ich bringe den Müll raus.|I'm taking out the rubbish.|Ja iznosim smeće.|Je sors les ordures.|Saco la basura.|Porto fuori la spazzatura.
Merdivenden çıkıyoruz.|Wir nehmen die Treppe.|We're taking the stairs.|Idemo stepenicama.|Nous prenons l'escalier.|Subimos por la escalera.|Prendiamo la scala.`,
h:`Şehir geceleri çok güzel.|Die Stadt ist nachts sehr schön.|The city is very beautiful at night.|Grad je noću veoma lijep.|La ville est très belle la nuit.|La ciudad es muy bonita de noche.|La città è molto bella di notte.
Çocuklar sokakta oynuyor.|Die Kinder spielen auf der Straße.|The children are playing in the street.|Djeca se igraju na ulici.|Les enfants jouent dans la rue.|Los niños juegan en la calle.|I bambini giocano per strada.
Araba evin önünde duruyor.|Das Auto steht vor dem Haus.|The car is in front of the house.|Auto je ispred kuće.|La voiture est devant la maison.|El coche está delante de la casa.|La macchina è davanti alla casa.
İşe otobüsle gidiyorum.|Ich fahre mit dem Bus zur Arbeit.|I go to work by bus.|Idem na posao autobusom.|Je vais au travail en bus.|Voy al trabajo en autobús.|Vado al lavoro in autobus.
Tren on dakika gecikti.|Der Zug hat zehn Minuten Verspätung.|The train is ten minutes late.|Voz kasni deset minuta.|Le train a dix minutes de retard.|El tren llega diez minutos tarde.|Il treno è in ritardo di dieci minuti.
Uçak saat sekizde iniyor.|Das Flugzeug landet um acht Uhr.|The plane lands at eight o'clock.|Avion slijeće u osam sati.|L'avion atterrit à huit heures.|El avión aterriza a las ocho.|L'aereo atterra alle otto.
Yazın bisiklete binerim.|Im Sommer fahre ich mit dem Fahrrad.|In summer I ride my bicycle.|Ljeti vozim bicikl.|En été, je fais du vélo.|En verano voy en bicicleta.|D'estate vado in bicicletta.
İstasyonda buluşuyoruz.|Wir treffen uns am Bahnhof.|We're meeting at the station.|Nalazimo se na stanici.|Nous nous retrouvons à la gare.|Nos vemos en la estación.|Ci vediamo alla stazione.
Taksi havaalanına gidiyor.|Das Taxi fährt zum Flughafen.|The taxi is going to the airport.|Taksi ide na aerodrom.|Le taxi va à l'aéroport.|El taxi va al aeropuerto.|Il taxi va all'aeroporto.
Biletim nerede?|Wo ist meine Fahrkarte?|Where is my ticket?|Gdje je moja karta?|Où est mon billet ?|¿Dónde está mi billete?|Dov'è il mio biglietto?
Otel denize yakın.|Das Hotel liegt nah am Meer.|The hotel is close to the sea.|Hotel je blizu mora.|L'hôtel est près de la mer.|El hotel está cerca del mar.|L'albergo è vicino al mare.
O hastanede çalışıyor.|Sie arbeitet im Krankenhaus.|She works at the hospital.|Ona radi u bolnici.|Elle travaille à l'hôpital.|Ella trabaja en el hospital.|Lei lavora in ospedale.
İlacı eczaneden alıyorum.|Ich hole das Medikament in der Apotheke.|I'm getting the medicine from the pharmacy.|Uzimam lijek u apoteci.|Je vais chercher le médicament à la pharmacie.|Recojo el medicamento en la farmacia.|Prendo la medicina in farmacia.
Köprü çok eski.|Die Brücke ist sehr alt.|The bridge is very old.|Most je veoma star.|Le pont est très vieux.|El puente es muy viejo.|Il ponte è molto vecchio.
Sonra sola dönün.|Biegen Sie dann links ab.|Then turn left.|Zatim skrenite lijevo.|Ensuite, tournez à gauche.|Luego gire a la izquierda.|Poi giri a sinistra.
Banka sağda.|Die Bank ist rechts.|The bank is on the right.|Banka je desno.|La banque est à droite.|El banco está a la derecha.|La banca è a destra.
Trafik ışığına kadar düz gidin.|Gehen Sie geradeaus bis zur Ampel.|Go straight ahead to the traffic lights.|Idite pravo do semafora.|Allez tout droit jusqu'au feu.|Siga todo recto hasta el semáforo.|Vada sempre dritto fino al semaforo.
Okul buraya çok yakın.|Die Schule ist ganz nah.|The school is very near.|Škola je veoma blizu.|La gare est loin ?|¿Está lejos la estación?|La stazione è lontana?
İstasyon uzak mı?|Ist es weit bis zum Bahnhof?|Is it far to the station?|Je li daleko do stanice?|La gare est loin ?|¿Está lejos la estación?|È lontano fino alla stazione?
Yolculuk üç gün sürüyor.|Die Reise dauert drei Tage.|The journey takes three days.|Putovanje traje tri dana.|Le voyage dure trois jours.|El viaje dura tres días.|Il viaggio dura tre giorni.`,
i:`Dükkân akşam altıda kapanıyor.|Das Geschäft schließt um sechs Uhr.|The shop closes at six o'clock.|Prodavnica se zatvara u šest sati.|Le magasin ferme à six heures.|La tienda cierra a las seis.|Il negozio chiude alle sei.
Yanımda para yok.|Ich habe kein Geld dabei.|I don't have any money with me.|Nemam novac kod sebe.|Je n'ai pas d'argent sur moi.|No llevo dinero.|Non ho denaro con me.
Fiyat çok yüksek.|Der Preis ist zu hoch.|The price is too high.|Cijena je previsoka.|Le prix est trop élevé.|El precio es demasiado alto.|Il prezzo è troppo alto.
Bu otel ucuz ve iyi.|Dieses Hotel ist billig und gut.|This hotel is cheap and good.|Ovaj hotel je jeftin i dobar.|Cet hôtel est bon marché et bien.|Este hotel es barato y bueno.|Questo albergo è economico e buono.
Bu telefon bana çok pahalı.|Dieses Handy ist mir zu teuer.|This phone is too expensive for me.|Ovaj telefon mi je preskup.|Ce portable est trop cher pour moi.|Este móvil es demasiado caro para mí.|Questo cellulare è troppo costoso per me.
Öğrencilere indirim var.|Schüler bekommen einen Rabatt.|Pupils get a discount.|Učenici dobiju popust.|Les élèves ont une réduction.|Los alumnos tienen un descuento.|Gli alunni hanno uno sconto.
Lütfen kasada ödeyin.|Bitte zahlen Sie an der Kasse.|Please pay at the checkout.|Molim, platite na kasi.|Payez à la caisse, s'il vous plaît.|Pague en la caja, por favor.|Paghi alla cassa, per favore.
Bir poşete ihtiyacınız var mı?|Brauchen Sie eine Tüte?|Do you need a bag?|Treba li Vam kesa?|Vous voulez un sac ?|¿Necesita una bolsa?|Le serve un sacchetto?
Hangi bedene ihtiyacınız var?|Welche Größe brauchen Sie?|What size do you need?|Koja veličina Vam treba?|Quelle taille vous faut-il ?|¿Qué talla necesita?|Che taglia Le serve?
Beyaz bir gömlek giyiyor.|Er trägt ein weißes Hemd.|He is wearing a white shirt.|On nosi bijelu košulju.|Il porte une chemise blanche.|Lleva una camisa blanca.|Porta una camicia bianca.
Pantolon çok uzun.|Die Hose ist zu lang.|The trousers are too long.|Hlače su preduge.|Le pantalon est trop long.|Los pantalones son demasiado largos.|I pantaloni sono troppo lunghi.
Bir ayakkabım kayıp.|Ein Schuh von mir ist weg.|One shoe of mine is missing.|Nestala mi je jedna cipela.|Il me manque une chaussure.|Me falta un zapato.|Mi manca una scarpa.
Elbise sana çok yakışıyor.|Das Kleid steht dir gut.|The dress suits you.|Haljina ti dobro stoji.|La robe te va bien.|El vestido te queda bien.|Il vestito ti sta bene.
Ceketini al, hava soğuk.|Nimm deine Jacke mit, es ist kalt.|Take your jacket, it's cold.|Ponesi jaknu, hladno je.|Prends ta veste, il fait froid.|Coge la chaqueta, hace frío.|Prendi la giacca, fa freddo.
Büyükbabam hep şapka takar.|Mein Opa trägt immer einen Hut.|My grandpa always wears a hat.|Moj djed uvijek nosi šešir.|Mon grand-père porte toujours un chapeau.|Mi abuelo siempre lleva sombrero.|Mio nonno porta sempre un cappello.
Çorabımda bir delik var.|Meine Socke hat ein Loch.|My sock has a hole in it.|Moja čarapa ima rupu.|Ma chaussette a un trou.|Mi calcetín tiene un agujero.|Il mio calzino ha un buco.
Gözlüğüm olmadan hiçbir şey göremiyorum.|Ohne meine Brille sehe ich nichts.|I can't see anything without my glasses.|Bez naočala ne vidim ništa.|Sans mes lunettes, je ne vois rien.|Sin mis gafas no veo nada.|Senza i miei occhiali non vedo niente.
Bu hediye senin için.|Dieses Geschenk ist für dich.|This gift is for you.|Ovaj poklon je za tebe.|Ce cadeau est pour toi.|Este regalo es para ti.|Questo regalo è per te.
Müze bugün açık.|Das Museum ist heute geöffnet.|The museum is open today.|Muzej je danas otvoren.|Le musée est ouvert aujourd'hui.|El museo está abierto hoy.|Il museo è aperto oggi.
Pazar günleri banka kapalı.|Sonntags ist die Bank geschlossen.|The bank is closed on Sundays.|Banka je nedjeljom zatvorena.|La banque est fermée le dimanche.|El banco está cerrado los domingos.|La banca è chiusa la domenica.`,
j:`Başım çok ağrıyor.|Mein Kopf tut sehr weh.|My head hurts a lot.|Mnogo me boli glava.|J'ai très mal à la tête.|Me duele mucho la cabeza.|Mi fa molto male la testa.
Sol gözüm kırmızı.|Mein linkes Auge ist rot.|My left eye is red.|Moje lijevo oko je crveno.|Mon œil gauche est rouge.|Mi ojo izquierdo está rojo.|Il mio occhio sinistro è rosso.
Kulağıma bir şey fısıldıyor.|Sie flüstert mir etwas ins Ohr.|She whispers something in my ear.|Ona mi šapuće nešto na uho.|Elle me dit quelque chose à l'oreille.|Me susurra algo a la oreja.|Mi sussurra qualcosa all'orecchio.
Burnum tıkalı.|Meine Nase ist zu.|My nose is blocked.|Nos mi je začepljen.|J'ai le nez bouché.|Tengo la nariz tapada.|Ho il naso chiuso.
Lütfen ağzınızı açın.|Machen Sie bitte den Mund auf.|Please open your mouth.|Otvorite usta, molim.|Ouvrez la bouche, s'il vous plaît.|Abra la boca, por favor.|Apra la bocca, per favore.
Bir dişim ağrıyor.|Mir tut ein Zahn weh.|One tooth hurts.|Boli me zub.|J'ai mal à une dent.|Me duele un diente.|Mi fa male un dente.
Onun saçı uzun.|Sie hat langes Haar.|She has long hair.|Ona ima dugu kosu.|Elle a les cheveux longs.|Ella tiene el pelo largo.|Lei ha i capelli lunghi.
Bana elini ver.|Gib mir deine Hand.|Give me your hand.|Daj mi ruku.|Donne-moi la main.|Dame la mano.|Dammi la mano.
Ayağım ayakkabıya sığmıyor.|Mein Fuß passt nicht in den Schuh.|My foot doesn't fit in the shoe.|Stopalo mi ne staje u cipelu.|Mon pied n'entre pas dans la chaussure.|El pie no me cabe en el zapato.|Il piede non entra nella scarpa.
Bacağını kırdı.|Er hat sich das Bein gebrochen.|He broke his leg.|Slomio je nogu.|Il s'est cassé la jambe.|Se ha roto la pierna.|Si è rotto la gamba.
Çok oturunca sırtım ağrıyor.|Vom langen Sitzen tut mir der Rücken weh.|My back hurts from sitting too long.|Od dugog sjedenja me bole leđa.|J'ai mal au dos à force d'être assis.|Me duele la espalda de estar sentado.|Mi fa male la schiena a stare seduto.
Bebek karnının üstünde yatıyor.|Das Baby liegt auf dem Bauch.|The baby is lying on its belly.|Beba leži na stomaku.|Le bébé est allongé sur le ventre.|El bebé está sobre la barriga.|Il bebè è sdraiato sulla pancia.
Kalbim hızlı atıyor.|Mein Herz schlägt schnell.|My heart is beating fast.|Srce mi brzo kuca.|Mon cœur bat vite.|Mi corazón late rápido.|Il mio cuore batte forte.
Doktora gitmem lazım.|Ich muss zum Arzt gehen.|I have to go to the doctor.|Moram ići kod doktora.|Je dois aller chez le médecin.|Tengo que ir al médico.|Devo andare dal medico.
Bu ilacı günde iki kez alın.|Nehmen Sie dieses Medikament zweimal am Tag.|Take this medicine twice a day.|Uzimajte ovaj lijek dva puta dnevno.|Prenez ce médicament deux fois par jour.|Tome este medicamento dos veces al día.|Prenda questa medicina due volte al giorno.
Ağrı yavaş yavaş geçiyor.|Der Schmerz lässt langsam nach.|The pain is slowly going away.|Bol polako prolazi.|La douleur passe lentement.|El dolor pasa poco a poco.|Il dolore passa lentamente.
Çocuğun ateşi var.|Das Kind hat Fieber.|The child has a fever.|Dijete ima temperaturu.|L'enfant a de la fièvre.|El niño tiene fiebre.|Il bambino ha la febbre.
Bugün hastayım.|Ich bin heute krank.|I'm ill today.|Danas sam bolestan.|Je suis malade aujourd'hui.|Hoy estoy enfermo.|Oggi sono malato.
Sebze sağlıklıdır.|Gemüse ist gesund.|Vegetables are healthy.|Povrće je zdravo.|Les légumes sont bons pour la santé.|La verdura es sana.|La verdura è sana.
Yarın bir randevum var.|Ich habe morgen einen Termin.|I have an appointment tomorrow.|Sutra imam termin.|Demain, j'ai un rendez-vous.|Mañana tengo una cita.|Domani ho un appuntamento.`,
k:`Bugün güneş parlıyor.|Heute scheint die Sonne.|The sun is shining today.|Danas sija sunce.|Le soleil brille aujourd'hui.|Hoy brilla el sol.|Oggi splende il sole.
Yağmur dindi.|Der Regen hat aufgehört.|The rain has stopped.|Kiša je prestala.|La pluie s'est arrêtée.|La lluvia ha parado.|La pioggia è finita.
Dağlarda kar var.|In den Bergen liegt Schnee.|There is snow in the mountains.|U planinama ima snijega.|Il y a de la neige à la montagne.|Hay nieve en las montañas.|C'è neve in montagna.
Rüzgâr çok soğuk.|Der Wind ist sehr kalt.|The wind is very cold.|Vjetar je veoma hladan.|Le vent est très froid.|El viento es muy frío.|Il vento è molto freddo.
Gökyüzünde tek bir bulut yok.|Am Himmel ist keine Wolke.|There isn't a cloud in the sky.|Na nebu nema nijednog oblaka.|Il n'y a pas un nuage dans le ciel.|No hay ni una nube en el cielo.|Non c'è una nuvola in cielo.
Gökyüzü mavi.|Der Himmel ist blau.|The sky is blue.|Nebo je plavo.|Le ciel est bleu.|El cielo es azul.|Il cielo è blu.
Denizde yüzüyoruz.|Wir schwimmen im Meer.|We're swimming in the sea.|Plivamo u moru.|Nous nageons dans la mer.|Nadamos en el mar.|Nuotiamo nel mare.
Nehir şehrin içinden akıyor.|Der Fluss fließt durch die Stadt.|The river flows through the city.|Rijeka teče kroz grad.|La rivière traverse la ville.|El río pasa por la ciudad.|Il fiume attraversa la città.
Bu dağ çok yüksek.|Dieser Berg ist sehr hoch.|This mountain is very high.|Ova planina je veoma visoka.|Cette montagne est très haute.|Esta montaña es muy alta.|Questa montagna è molto alta.
Ormanda yürüyüş yapıyoruz.|Wir gehen im Wald spazieren.|We're going for a walk in the forest.|Šetamo po šumi.|Nous nous promenons dans la forêt.|Paseamos por el bosque.|Passeggiamo nel bosco.
Ağacın altında bir bank var.|Unter dem Baum steht eine Bank.|There is a bench under the tree.|Ispod drveta je klupa.|Il y a un banc sous l'arbre.|Hay un banco debajo del árbol.|Sotto l'albero c'è una panchina.
Ona bir çiçek veriyor.|Er schenkt ihr eine Blume.|He gives her a flower.|On joj poklanja cvijet.|Il lui offre une fleur.|Él le regala una flor.|Lui le regala un fiore.
Köpek kapının önünde uyuyor.|Der Hund schläft vor der Tür.|The dog is sleeping in front of the door.|Pas spava ispred vrata.|Le chien dort devant la porte.|El perro duerme delante de la puerta.|Il cane dorme davanti alla porta.
Kedi süt içiyor.|Die Katze trinkt Milch.|The cat is drinking milk.|Mačka pije mlijeko.|Le chat boit du lait.|El gato bebe leche.|Il gatto beve il latte.
Ağaçta bir kuş ötüyor.|Im Baum singt ein Vogel.|A bird is singing in the tree.|Na drvetu pjeva ptica.|Un oiseau chante dans l'arbre.|Un pájaro canta en el árbol.|Un uccello canta sull'albero.
At çok hızlı koşuyor.|Das Pferd läuft sehr schnell.|The horse runs very fast.|Konj trči veoma brzo.|Le cheval court très vite.|El caballo corre muy rápido.|Il cavallo corre molto veloce.
İnek ot yiyor.|Die Kuh frisst Gras.|The cow is eating grass.|Krava jede travu.|La vache mange de l'herbe.|La vaca come hierba.|La mucca mangia l'erba.
Yazın denize gidiyoruz.|Im Sommer fahren wir ans Meer.|In summer we go to the seaside.|Ljeti idemo na more.|L'été, nous allons à la mer.|En verano vamos a la playa.|D'estate andiamo al mare.
Burada kış çok uzun.|Der Winter ist hier sehr lang.|Winter is very long here.|Zima je ovdje veoma duga.|L'hiver est très long ici.|El invierno es muy largo aquí.|L'inverno è molto lungo qui.
İlkbaharda her şey çiçek açar.|Im Frühling blüht alles.|In spring everything blooms.|U proljeće sve cvjeta.|Au printemps, tout fleurit.|En primavera todo florece.|In primavera fiorisce tutto.`,
l:`Yalnız olmak istemiyorum.|Ich möchte nicht allein sein.|I don't want to be alone.|Ne želim biti sam.|Je ne veux pas être seul.|No quiero estar solo.|Non voglio essere solo.
Bir köpek sahibi olmak istiyorum.|Ich möchte einen Hund haben.|I would like to have a dog.|Želim imati psa.|Je voudrais avoir un chien.|Me gustaría tener un perro.|Vorrei avere un cane.
Bugün ne yapmak istiyorsun?|Was möchtest du heute machen?|What do you want to do today?|Šta želiš danas uraditi?|Que veux-tu faire aujourd'hui ?|¿Qué quieres hacer hoy?|Cosa vuoi fare oggi?
Artık eve gitmek istiyorum.|Ich möchte jetzt nach Hause gehen.|I want to go home now.|Želim sada ići kući.|Je veux aller à la maison maintenant.|Quiero ir a casa ahora.|Voglio andare a casa adesso.
Partiye gelebilir misin?|Kannst du zur Party kommen?|Can you come to the party?|Možeš li doći na zabavu?|Tu peux venir à la fête ?|¿Puedes venir a la fiesta?|Puoi venire alla festa?
İnsan bir şeyi gerçekten istemeli.|Man muss es wirklich wollen.|You have to really want it.|Moraš to zaista htjeti.|Il faut vraiment le vouloir.|Hay que quererlo de verdad.|Bisogna volerlo davvero.
Bugün gelebilirim.|Ich kann heute kommen.|I can come today.|Mogu doći danas.|Je peux venir aujourd'hui.|Puedo ir hoy.|Posso venire oggi.
Eve gitmek zorundayım.|Ich muss nach Hause gehen.|I must go home.|Moram ići kući.|Je dois rentrer à la maison.|Debo ir a casa.|Devo andare a casa.
Gerçeği bilmek istiyorum.|Ich will die Wahrheit wissen.|I want to know the truth.|Želim znati istinu.|Je veux savoir la vérité.|Quiero saber la verdad.|Voglio sapere la verità.
Seni yarın görebilir miyim?|Kann ich dich morgen sehen?|Can I see you tomorrow?|Mogu li te vidjeti sutra?|Je peux te voir demain ?|¿Te puedo ver mañana?|Ti posso vedere domani?
Müziği duyabiliyor musun?|Kannst du die Musik hören?|Can you hear the music?|Možeš li čuti muziku?|Tu peux entendre la musique ?|¿Puedes oír la música?|Puoi sentire la musica?
Müdürle konuşmak istiyorum.|Ich möchte mit dem Chef sprechen.|I would like to speak to the boss.|Želim govoriti sa šefom.|Je voudrais parler au patron.|Quisiera hablar con el jefe.|Vorrei parlare con il capo.
Sana bir şey söylemek istiyorum.|Ich möchte dir etwas sagen.|I want to say something to you.|Želim ti nešto reći.|Je veux te dire quelque chose.|Te quiero decir algo.|Ti voglio dire qualcosa.
Bana kalemi verebilir misin?|Kannst du mir den Stift geben?|Can you give me the pen?|Možeš li mi dati olovku?|Tu peux me donner le stylo ?|¿Me puedes dar el bolígrafo?|Mi puoi dare la penna?
Bir taksi almak istiyoruz.|Wir wollen ein Taxi nehmen.|We want to take a taxi.|Želimo uzeti taksi.|Nous voulons prendre un taxi.|Queremos tomar un taxi.|Vogliamo prendere un taxi.
Yeni bir iş bulmak istiyor.|Er möchte eine neue Arbeit finden.|He wants to find a new job.|On želi naći novi posao.|Il veut trouver un nouveau travail.|Quiere encontrar un trabajo nuevo.|Vuole trovare un nuovo lavoro.
Seni seviyorum.|Ich liebe dich.|I love you.|Volim te.|Je t'aime.|Te amo.|Ti amo.
Bu cümleyi anlamak zor.|Dieser Satz ist schwer zu verstehen.|This sentence is hard to understand.|Ovu rečenicu je teško razumjeti.|Cette phrase est difficile à comprendre.|Esta frase es difícil de entender.|Questa frase è difficile da capire.
Size bir şey sorabilir miyim?|Darf ich Sie etwas fragen?|May I ask you something?|Mogu li Vas nešto pitati?|Je peux vous demander quelque chose ?|¿Le puedo preguntar algo?|Le posso chiedere qualcosa?
Lütfen soruya cevap verin.|Bitte antworten Sie auf die Frage.|Please answer the question.|Molim Vas, odgovorite na pitanje.|Répondez à la question, s'il vous plaît.|Responda a la pregunta, por favor.|Risponda alla domanda, per favore.`,
m:`Bugün pizza yemek istiyoruz.|Wir wollen heute Pizza essen.|We want to eat pizza today.|Danas želimo jesti picu.|Nous voulons manger une pizza aujourd'hui.|Hoy queremos comer pizza.|Oggi vogliamo mangiare la pizza.
Çok su içmelisin.|Du musst viel Wasser trinken.|You need to drink a lot of water.|Moraš piti puno vode.|Tu dois boire beaucoup d'eau.|Tienes que beber mucha agua.|Devi bere molta acqua.
Yorgunum ve uyumak istiyorum.|Ich bin müde und möchte schlafen.|I'm tired and want to sleep.|Umoran sam i želim spavati.|Je suis fatigué et je veux dormir.|Estoy cansado y quiero dormir.|Sono stanco e voglio dormire.
Yarın altıda kalkmam lazım.|Ich muss morgen um sechs aufstehen.|I have to get up at six tomorrow.|Sutra moram ustati u šest.|Demain, je dois me lever à six heures.|Mañana tengo que levantarme a las seis.|Domani devo alzarmi alle sei.
Cumartesi günü de çalışmam lazım.|Ich muss auch am Samstag arbeiten.|I have to work on Saturday too.|Moram raditi i u subotu.|Je dois aussi travailler le samedi.|También tengo que trabajar el sábado.|Devo lavorare anche il sabato.
Almanca öğrenmek istiyorum.|Ich möchte Deutsch lernen.|I want to learn German.|Želim učiti njemački.|Je veux apprendre l'allemand.|Quiero aprender alemán.|Voglio imparare il tedesco.
Akşamları bir kitap okumayı severim.|Abends lese ich gern ein Buch.|I like to read a book in the evening.|Navečer volim čitati knjigu.|Le soir, j'aime lire un livre.|Por la noche me gusta leer un libro.|La sera mi piace leggere un libro.
Bir mesaj yazmam lazım.|Ich muss eine Nachricht schreiben.|I have to write a message.|Moram napisati poruku.|Je dois écrire un message.|Tengo que escribir un mensaje.|Devo scrivere un messaggio.
Yeni bir araba satın almak istiyorlar.|Sie wollen ein neues Auto kaufen.|They want to buy a new car.|Žele kupiti novi auto.|Ils veulent acheter une nouvelle voiture.|Quieren comprar un coche nuevo.|Vogliono comprare una macchina nuova.
Kartla ödeyebilir miyim?|Kann ich mit Karte bezahlen?|Can I pay by card?|Mogu li platiti karticom?|Je peux payer par carte ?|¿Puedo pagar con tarjeta?|Posso pagare con la carta?
Bu akşam ne pişirelim?|Was wollen wir heute Abend kochen?|What shall we cook tonight?|Šta ćemo večeras kuhati?|Qu'est-ce qu'on va cuisiner ce soir ?|¿Qué vamos a cocinar esta noche?|Cosa vogliamo cucinare stasera?
Mutfağı temizlemem lazım.|Ich muss die Küche putzen.|I have to clean the kitchen.|Moram očistiti kuhinju.|Je dois nettoyer la cuisine.|Tengo que limpiar la cocina.|Devo pulire la cucina.
Pencereyi açabilir misin?|Kannst du das Fenster öffnen?|Can you open the window?|Možeš li otvoriti prozor?|Tu peux ouvrir la fenêtre ?|¿Puedes abrir la ventana?|Puoi aprire la finestra?
Kapıyı kapatabilir misiniz?|Können Sie die Tür schließen?|Can you close the door?|Možete li zatvoriti vrata?|Vous pouvez fermer la porte ?|¿Puede cerrar la puerta?|Può chiudere la porta?
Burada beklemeniz gerekiyor.|Sie müssen hier warten.|You have to wait here.|Morate čekati ovdje.|Vous devez attendre ici.|Tiene que esperar aquí.|Deve aspettare qui.
Bana yardım edebilir misin?|Kannst du mir helfen?|Can you help me?|Možeš li mi pomoći?|Tu peux m'aider ?|¿Me puedes ayudar?|Mi puoi aiutare?
Anahtarımı aramam lazım.|Ich muss meinen Schlüssel suchen.|I have to look for my key.|Moram tražiti svoj ključ.|Je dois chercher ma clé.|Tengo que buscar mi llave.|Devo cercare la mia chiave.
Treni yakalamak için koşmamız lazım.|Wir müssen zum Zug rennen.|We have to run to catch the train.|Moramo trčati da stignemo na voz.|Nous devons courir pour avoir le train.|Tenemos que correr para coger el tren.|Dobbiamo correre per prendere il treno.
Çocuklar dışarıda oynamak istiyor.|Die Kinder wollen draußen spielen.|The children want to play outside.|Djeca se žele igrati vani.|Les enfants veulent jouer dehors.|Los niños quieren jugar fuera.|I bambini vogliono giocare fuori.
Randevuyu unutmamalıyım.|Ich darf den Termin nicht vergessen.|I mustn't forget the appointment.|Ne smijem zaboraviti termin.|Je ne dois pas oublier le rendez-vous.|No debo olvidar la cita.|Non devo dimenticare l'appuntamento.`,
n:`Bu iyi bir fikir.|Das ist eine gute Idee.|That's a good idea.|To je dobra ideja.|C'est une bonne idée.|Es una buena idea.|È una buona idea.
Bugün hava kötü.|Das Wetter ist heute schlecht.|The weather is bad today.|Vrijeme je danas loše.|Le temps est mauvais aujourd'hui.|Hoy hace mal tiempo.|Oggi fa cattivo tempo.
Evleri çok büyük.|Ihr Haus ist sehr groß.|Their house is very big.|Njihova kuća je veoma velika.|Leur maison est très grande.|Su casa es muy grande.|La loro casa è molto grande.
Araba küçük ama hızlı.|Das Auto ist klein, aber schnell.|The car is small but fast.|Auto je mali, ali brz.|La voiture est petite mais rapide.|El coche es pequeño pero rápido.|La macchina è piccola ma veloce.
Telefonum yeni.|Mein Handy ist neu.|My phone is new.|Moj telefon je nov.|Mon portable est nouveau.|Mi móvil es nuevo.|Il mio cellulare è nuovo.
Bu ev çok eski.|Dieses Haus ist sehr alt.|This house is very old.|Ova kuća je veoma stara.|Cette maison est très vieille.|Esta casa es muy vieja.|Questa casa è molto vecchia.
Ne güzel bir çiçek!|Was für eine schöne Blume!|What a beautiful flower!|Kako lijep cvijet!|Quelle belle fleur !|¡Qué flor tan bonita!|Che bel fiore!
Bu soru kolay.|Diese Frage ist einfach.|This question is easy.|Ovo pitanje je lagano.|Cette question est facile.|Esta pregunta es fácil.|Questa domanda è facile.
Sınav zordu.|Die Prüfung war schwierig.|The exam was difficult.|Ispit je bio težak.|L'examen était difficile.|El examen fue difícil.|L'esame era difficile.
Tren çok hızlı.|Der Zug ist sehr schnell.|The train is very fast.|Voz je veoma brz.|Le train est très rapide.|El tren es muy rápido.|Il treno è molto veloce.
İnternet bugün çok yavaş.|Das Internet ist heute sehr langsam.|The internet is very slow today.|Internet je danas veoma spor.|Internet est très lent aujourd'hui.|Hoy internet va muy lento.|Oggi internet è molto lento.
Dikkat, tabak sıcak!|Vorsicht, der Teller ist heiß!|Careful, the plate is hot!|Pazi, tanjir je vruć!|Attention, l'assiette est chaude !|¡Cuidado, el plato está caliente!|Attento, il piatto è caldo!
Kahvem artık soğuk.|Mein Kaffee ist schon kalt.|My coffee is already cold.|Moja kafa je već hladna.|Mon café est déjà froid.|Mi café ya está frío.|Il mio caffè è già freddo.
Kedim siyah.|Meine Katze ist schwarz.|My cat is black.|Moja mačka je crna.|Mon chat est noir.|Mi gato es negro.|Il mio gatto è nero.
Kar beyaz.|Der Schnee ist weiß.|Snow is white.|Snijeg je bijel.|La neige est blanche.|La nieve es blanca.|La neve è bianca.
Elma kırmızı.|Der Apfel ist rot.|The apple is red.|Jabuka je crvena.|La pomme est rouge.|La manzana es roja.|La mela è rossa.
Onun gömleği mavi.|Sein Hemd ist blau.|His shirt is blue.|Njegova košulja je plava.|Sa chemise est bleue.|Su camisa es azul.|La sua camicia è blu.
Ağaçlar yeşil.|Die Bäume sind grün.|The trees are green.|Drveće je zeleno.|Les arbres sont verts.|Los árboles son verdes.|Gli alberi sono verdi.
Limon sarı.|Die Zitrone ist gelb.|The lemon is yellow.|Limun je žut.|Le citron est jaune.|El limón es amarillo.|Il limone è giallo.
Mutfak temiz.|Die Küche ist sauber.|The kitchen is clean.|Kuhinja je čista.|La cuisine est propre.|La cocina está limpia.|La cucina è pulita.`,
o:`Bu kadın kim?|Wer ist diese Frau?|Who is this woman?|Ko je ova žena?|Qui est cette femme ?|¿Quién es esta mujer?|Chi è questa donna?
Ne içmek istiyorsun?|Was möchtest du trinken?|What would you like to drink?|Šta želiš piti?|Tu veux boire quoi ?|¿Qué quieres beber?|Cosa vuoi bere?
Tuvalet nerede?|Wo ist die Toilette?|Where is the toilet?|Gdje je toalet?|Où sont les toilettes ?|¿Dónde está el baño?|Dove si trova il bagno?
Tren ne zaman geliyor?|Wann kommt der Zug?|When does the train arrive?|Kada dolazi voz?|Quand arrive le train ?|¿Cuándo llega el tren?|Quando arriva il treno?
Neden ağlıyorsun?|Warum weinst du?|Why are you crying?|Zašto plačeš?|Pourquoi pleures-tu ?|¿Por qué lloras?|Perché piangi?
Bu nasıl çalışıyor?|Wie funktioniert das?|How does it work?|Kako to radi?|Comment ça marche ?|¿Cómo funciona?|Come funziona?
Kaç tane kardeşin var?|Wie viele Geschwister hast du?|How many brothers and sisters do you have?|Koliko braće i sestara imaš?|Combien de frères et sœurs as-tu ?|¿Cuántos hermanos tienes?|Quanti fratelli hai?
Annem ve babam burada.|Meine Mutter und mein Vater sind hier.|My mother and my father are here.|Moja majka i moj otac su ovdje.|Ma mère et mon père sont là.|Mi madre y mi padre están aquí.|Mia madre e mio padre sono qui.
Yorgunum ama mutluyum.|Ich bin müde, aber glücklich.|I'm tired but happy.|Umoran sam, ali sretan.|Je suis fatigué mais heureux.|Estoy cansado pero feliz.|Sono stanco ma felice.
Çay mı ya da kahve mi istersin?|Möchtest du Tee oder Kaffee?|Would you like tea or coffee?|Želiš li čaj ili kafu?|Tu veux du thé ou du café ?|¿Quieres té o café?|Vuoi tè o caffè?
Arkadaşımla sinemaya gidiyorum.|Ich gehe mit meinem Freund ins Kino.|I'm going to the cinema with my friend.|Idem u kino sa svojim prijateljem.|Je vais au cinéma avec mon ami.|Voy al cine con mi amigo.|Vado al cinema con il mio amico.
Sütsüz bir kahve lütfen.|Einen Kaffee ohne Milch, bitte.|A coffee without milk, please.|Kafu bez mlijeka, molim.|Un café sans lait, s'il vous plaît.|Un café sin leche, por favor.|Un caffè senza latte, per favore.
Bu mektup senin için.|Dieser Brief ist für dich.|This letter is for you.|Ovo pismo je za tebe.|Cette lettre est pour toi.|Esta carta es para ti.|Questa lettera è per te.
Yemekten önce ellerimi yıkarım.|Vor dem Essen wasche ich mir die Hände.|I wash my hands before I eat.|Prije jela perem ruke.|Je me lave les mains avant de manger.|Me lavo las manos antes de comer.|Mi lavo le mani prima di mangiare.
İşten sonra eve gidiyorum.|Nach der Arbeit gehe ich nach Hause.|After work I go home.|Poslije posla idem kući.|Après le travail, je rentre à la maison.|Después del trabajo voy a casa.|Dopo il lavoro vado a casa.
Beş yıldır burada yaşıyorum.|Ich wohne seit fünf Jahren hier.|I have lived here for five years.|Živim ovdje pet godina.|J'habite ici depuis cinq ans.|Vivo aquí desde hace cinco años.|Abito qui da cinque anni.
Orada bir otobüs durağı var.|Dort ist eine Bushaltestelle.|There is a bus stop over there.|Tamo je autobuska stanica.|Il y a un arrêt là-bas.|Allí hay una parada.|C'è una fermata là.
Film çok uzundu.|Der Film war sehr lang.|The film was very long.|Film je bio veoma dug.|Le film était très long.|La película fue muy larga.|Il film era molto lungo.
Biraz Almanca konuşuyorum.|Ich spreche ein bisschen Deutsch.|I speak a little German.|Govorim malo njemački.|Je parle un peu allemand.|Hablo un poco de alemán.|Parlo un po' di tedesco.
Hepsi hazır.|Alles ist fertig.|Everything is ready.|Sve je spremno.|Tout est prêt.|Todo está listo.|Tutto è pronto.`,
p:`Okul saat sekizde başlıyor.|Die Schule beginnt um acht Uhr.|School starts at eight o'clock.|Škola počinje u osam sati.|L'école commence à huit heures.|La escuela empieza a las ocho.|La scuola comincia alle otto.
Öğretmen soruyu açıklıyor.|Der Lehrer erklärt die Frage.|The teacher is explaining the question.|Nastavnik objašnjava pitanje.|Le professeur explique la question.|El profesor explica la pregunta.|L'insegnante spiega la domanda.
Öğrenci ödevini unuttu.|Der Schüler hat seine Hausaufgabe vergessen.|The pupil has forgotten his homework.|Učenik je zaboravio zadaću.|L'élève a oublié ses devoirs.|El alumno ha olvidado los deberes.|L'alunno ha dimenticato i compiti.
Bu kitap çok ilginç.|Dieses Buch ist sehr interessant.|This book is very interesting.|Ova knjiga je veoma zanimljiva.|Ce livre est très intéressant.|Este libro es muy interesante.|Questo libro è molto interessante.
Kelimeleri defterime yazıyorum.|Ich schreibe die Wörter in mein Heft.|I write the words in my notebook.|Pišem riječi u svesku.|J'écris les mots dans mon cahier.|Escribo las palabras en mi cuaderno.|Scrivo le parole nel mio quaderno.
Tükenmez kalemin var mı?|Hast du einen Kugelschreiber?|Do you have a pen?|Imaš li hemijsku olovku?|Tu as un stylo ?|¿Tienes un bolígrafo?|Hai una penna?
Bir sayfa kâğıda ihtiyacım var.|Ich brauche ein Blatt Papier.|I need a sheet of paper.|Treba mi list papira.|J'ai besoin d'une feuille de papier.|Necesito una hoja de papel.|Ho bisogno di un foglio di carta.
Ders bir saat sürüyor.|Der Unterricht dauert eine Stunde.|The lesson lasts an hour.|Čas traje jedan sat.|Le cours dure une heure.|La clase dura una hora.|La lezione dura un'ora.
Ödevim bitti.|Meine Hausaufgabe ist fertig.|My homework is finished.|Moja zadaća je gotova.|Mes devoirs sont finis.|Mis deberes están terminados.|I miei compiti sono finiti.
Sınav yarın saat onda.|Die Prüfung ist morgen um zehn Uhr.|The exam is tomorrow at ten o'clock.|Ispit je sutra u deset sati.|L'examen est demain à dix heures.|El examen es mañana a las diez.|L'esame è domani alle dieci.
Üniversitede okuyor.|Er studiert an der Universität.|He studies at the university.|On studira na univerzitetu.|Il étudie à l'université.|Él estudia en la universidad.|Lui studia all'università.
Almanca güzel bir dil.|Deutsch ist eine schöne Sprache.|German is a beautiful language.|Njemački je lijep jezik.|L'allemand est une belle langue.|El alemán es un idioma bonito.|Il tedesco è una bella lingua.
Bu kelimeyi bilmiyorum.|Ich kenne dieses Wort nicht.|I don't know this word.|Ne znam ovu riječ.|Je ne connais pas ce mot.|No conozco esta palabra.|Non conosco questa parola.
Bir sorum var.|Ich habe eine Frage.|I have a question.|Imam jedno pitanje.|J'ai une question.|Tengo una pregunta.|Ho una domanda.
İşimi seviyorum.|Ich mag meine Arbeit.|I like my job.|Volim svoj posao.|J'aime mon travail.|Me gusta mi trabajo.|Mi piace il mio lavoro.
Patronum bugün burada değil.|Mein Chef ist heute nicht da.|My boss isn't here today.|Moj šef danas nije tu.|Mon patron n'est pas là aujourd'hui.|Mi jefe no está hoy.|Il mio capo oggi non c'è.
İş arkadaşım bana yardım ediyor.|Mein Kollege hilft mir.|My colleague is helping me.|Moj kolega mi pomaže.|Mon collègue m'aide.|Mi compañero me ayuda.|Il mio collega mi aiuta.
Ofis ikinci katta.|Das Büro ist im zweiten Stock.|The office is on the second floor.|Ured je na drugom spratu.|Le bureau est au deuxième étage.|La oficina está en la segunda planta.|L'ufficio è al secondo piano.
Maaş ay sonunda yatıyor.|Das Gehalt kommt am Ende des Monats.|The salary comes at the end of the month.|Plata dolazi na kraju mjeseca.|Le salaire arrive à la fin du mois.|El sueldo llega a fin de mes.|Lo stipendio arriva a fine mese.
Tatilimiz iki hafta sürüyor.|Unser Urlaub dauert zwei Wochen.|Our holiday lasts two weeks.|Naš odmor traje dvije sedmice.|Nos vacances durent deux semaines.|Nuestras vacaciones duran dos semanas.|La nostra vacanza dura due settimane.`,
q:`Çocuk çok mutlu.|Das Kind ist sehr glücklich.|The child is very happy.|Dijete je veoma sretno.|L'enfant est très heureux.|El niño está muy feliz.|Il bambino è molto felice.
Neden bu kadar üzgünsün?|Warum bist du so traurig?|Why are you so sad?|Zašto si tako tužan?|Pourquoi es-tu si triste ?|¿Por qué estás tan triste?|Perché sei così triste?
İşten sonra hep yorgunum.|Nach der Arbeit bin ich immer müde.|I'm always tired after work.|Poslije posla sam uvijek umoran.|Après le travail, je suis toujours fatigué.|Después del trabajo siempre estoy cansado.|Dopo il lavoro sono sempre stanco.
Bana kızgın.|Er ist wütend auf mich.|He is angry with me.|On je ljut na mene.|Il est en colère contre moi.|Está enfadado conmigo.|È arrabbiato con me.
Çocuğun köpek korkusu var.|Das Kind hat Angst vor Hunden.|The child has a fear of dogs.|Dijete ima strah od pasa.|L'enfant a peur des chiens.|El niño tiene miedo a los perros.|Il bambino ha paura dei cani.
Aşk her şeyden güçlüdür.|Die Liebe ist stärker als alles andere.|Love is stronger than anything.|Ljubav je jača od svega.|L'amour est plus fort que tout.|El amor es más fuerte que todo.|L'amore è più forte di tutto.
Hâlâ umut var.|Es gibt noch Hoffnung.|There is still hope.|Još ima nade.|Il y a encore de l'espoir.|Todavía hay esperanza.|C'è ancora speranza.
Dün gece güzel bir rüya gördüm.|Ich hatte letzte Nacht einen schönen Traum.|I had a beautiful dream last night.|Noćas sam imao lijep san.|J'ai fait un beau rêve cette nuit.|Anoche tuve un sueño bonito.|Stanotte ho fatto un bel sogno.
Bir fikrim var!|Ich habe eine Idee!|I have an idea!|Imam ideju!|J'ai une idée !|¡Tengo una idea!|Ho un'idea!
Küçük bir sorunumuz var.|Wir haben ein kleines Problem.|We have a small problem.|Imamo mali problem.|Nous avons un petit problème.|Tenemos un pequeño problema.|Abbiamo un piccolo problema.
Bir çözüm bulduk.|Wir haben eine Lösung gefunden.|We have found a solution.|Našli smo rješenje.|Nous avons trouvé une solution.|Hemos encontrado una solución.|Abbiamo trovato una soluzione.
Lütfen bana gerçeği söyle.|Sag mir bitte die Wahrheit.|Please tell me the truth.|Molim te, reci mi istinu.|Dis-moi la vérité, s'il te plaît.|Dime la verdad, por favor.|Dimmi la verità, per favore.
Bu bir yalan!|Das ist eine Lüge!|That's a lie!|To je laž!|C'est un mensonge !|¡Eso es una mentira!|Questa è una bugia!
Bu benim hatamdı.|Das war mein Fehler.|That was my mistake.|To je bila moja greška.|C'était mon erreur.|Fue mi error.|È stato un mio errore.
Konser büyük bir başarıydı.|Das Konzert war ein großer Erfolg.|The concert was a great success.|Koncert je bio veliki uspjeh.|Le concert a été un grand succès.|El concierto fue un gran éxito.|Il concerto è stato un grande successo.
Bu işte çok deneyimi var.|Sie hat viel Erfahrung in diesem Beruf.|She has a lot of experience in this job.|Ona ima mnogo iskustva u ovom poslu.|Elle a beaucoup d'expérience dans ce métier.|Tiene mucha experiencia en este trabajo.|Ha molta esperienza in questo lavoro.
Gelecek için planlar yapıyoruz.|Wir machen Pläne für die Zukunft.|We are making plans for the future.|Pravimo planove za budućnost.|Nous faisons des projets pour l'avenir.|Hacemos planes para el futuro.|Facciamo progetti per il futuro.
Geçmişten konuşuyorlar.|Sie sprechen über die Vergangenheit.|They are talking about the past.|Govore o prošlosti.|Ils parlent du passé.|Hablan del pasado.|Parlano del passato.
Sık sık seni düşünüyorum.|Ich denke oft an dich.|I often think of you.|Često mislim na tebe.|Je pense souvent à toi.|Pienso a menudo en ti.|Penso spesso a te.
Onun adını hatırlamıyorum.|Ich erinnere mich nicht an seinen Namen.|I don't remember his name.|Ne sjećam se njegovog imena.|Je n'arrive pas à me souvenir de son nom.|No puedo recordar su nombre.|Non riesco a ricordare il suo nome.`,
r:`Kimlik kartınız lütfen.|Ihren Personalausweis, bitte.|Your identity card, please.|Vašu ličnu kartu, molim.|Votre carte d'identité, s'il vous plaît.|Su carné de identidad, por favor.|La Sua carta d'identità, per favore.
Pasaportum hâlâ geçerli.|Mein Reisepass ist noch gültig.|My passport is still valid.|Moj pasoš još važi.|Mon passeport est encore valable.|Mi pasaporte todavía es válido.|Il mio passaporto è ancora valido.
Bir başvuru yapmak istiyorum.|Ich möchte einen Antrag stellen.|I would like to make an application.|Želim podnijeti zahtjev.|Je voudrais faire une demande.|Quisiera presentar una solicitud.|Vorrei fare una richiesta.
Lütfen bu formu doldurun.|Füllen Sie bitte dieses Formular aus.|Please fill in this form.|Popunite ovaj obrazac, molim.|Remplissez ce formulaire, s'il vous plaît.|Rellene este formulario, por favor.|Compili questo modulo, per favore.
Burada imzanız eksik.|Hier fehlt Ihre Unterschrift.|Your signature is missing here.|Ovdje nedostaje Vaš potpis.|Il manque votre signature ici.|Aquí falta su firma.|Qui manca la Sua firma.
Adresiniz nedir?|Wie ist Ihre Adresse?|What is your address?|Koja je Vaša adresa?|Quelle est votre adresse ?|¿Cuál es su dirección?|Qual è il Suo indirizzo?
Lütfen doğum tarihinizi yazın.|Bitte schreiben Sie Ihr Geburtsdatum auf.|Please write down your date of birth.|Upišite svoj datum rođenja, molim.|Écrivez votre date de naissance, s'il vous plaît.|Escriba su fecha de nacimiento, por favor.|Scriva la Sua data di nascita, per favore.
Sözleşmeyi imzalıyorum.|Ich unterschreibe den Vertrag.|I'm signing the contract.|Potpisujem ugovor.|Je signe le contrat.|Firmo el contrato.|Firmo il contratto.
Kira her ay ödenir.|Die Miete bezahlt man jeden Monat.|The rent is paid every month.|Kirija se plaća svaki mjesec.|On paie le loyer chaque mois.|El alquiler se paga cada mes.|L'affitto si paga ogni mese.
Masrafları sigorta ödüyor.|Die Versicherung zahlt die Kosten.|The insurance covers the costs.|Osiguranje plaća troškove.|L'assurance paie les frais.|El seguro paga los gastos.|L'assicurazione paga le spese.
Bu vergi çok yüksek.|Diese Steuer ist sehr hoch.|This tax is very high.|Ovaj porez je veoma visok.|Cet impôt est très élevé.|Este impuesto es muy alto.|Questa tassa è molto alta.
Bir banka hesabı açmak istiyorum.|Ich möchte ein Bankkonto eröffnen.|I would like to open a bank account.|Želim otvoriti bankovni račun.|Je voudrais ouvrir un compte bancaire.|Quisiera abrir una cuenta bancaria.|Vorrei aprire un conto bancario.
Devlet dairesi öğlen kapanıyor.|Die Behörde schließt mittags.|The government office closes at noon.|Državna služba se zatvara u podne.|L'administration ferme à midi.|La oficina pública cierra a mediodía.|L'ente pubblico chiude a mezzogiorno.
Oturma iznim iki yıl geçerli.|Meine Aufenthaltserlaubnis gilt zwei Jahre.|My residence permit is valid for two years.|Moja boravišna dozvola važi dvije godine.|Mon titre de séjour est valable deux ans.|Mi permiso de residencia vale dos años.|Il mio permesso di soggiorno vale due anni.
Bu belge önemli.|Dieses Dokument ist wichtig.|This document is important.|Ovaj dokument je važan.|Ce document est important.|Este documento es importante.|Questo documento è importante.
Son tarih cuma günü.|Die Frist endet am Freitag.|The deadline is Friday.|Rok ističe u petak.|La date limite est vendredi.|El plazo termina el viernes.|La scadenza è venerdì.
Yeni yasa ocakta başlıyor.|Das neue Gesetz gilt ab Januar.|The new law applies from January.|Novi zakon važi od januara.|La nouvelle loi s'applique à partir de janvier.|La nueva ley se aplica desde enero.|La nuova legge vale da gennaio.
Buna hakkın var.|Du hast das Recht dazu.|You have the right to do that.|Imaš pravo na to.|Tu as le droit de le faire.|Tienes derecho a hacerlo.|Hai il diritto di farlo.
İş başvurumu bugün gönderiyorum.|Ich schicke meine Bewerbung heute ab.|I'm sending my job application today.|Danas šaljem prijavu za posao.|J'envoie ma candidature aujourd'hui.|Hoy envío mi solicitud de empleo.|Oggi invio la mia candidatura.
Özgeçmişim bir sayfa.|Mein Lebenslauf ist eine Seite lang.|My CV is one page long.|Moja biografija ima jednu stranicu.|Mon curriculum vitae fait une page.|Mi currículum tiene una página.|Il mio curriculum è di una pagina.`,
s:`Ocak ayında çok kar yağar.|Im Januar schneit es viel.|It snows a lot in January.|U januaru pada mnogo snijega.|Il neige beaucoup en janvier.|En enero nieva mucho.|A gennaio nevica molto.
Şubat en kısa aydır.|Der Februar ist der kürzeste Monat.|February is the shortest month.|Februar je najkraći mjesec.|Février est le mois le plus court.|Febrero es el mes más corto.|Febbraio è il mese più corto.
Mart ayında ilkbahar başlar.|Im März beginnt der Frühling.|Spring begins in March.|U martu počinje proljeće.|Le printemps commence en mars.|La primavera empieza en marzo.|La primavera comincia a marzo.
Nisanda sık sık yağmur yağar.|Im April regnet es oft.|It often rains in April.|U aprilu često pada kiša.|Il pleut souvent en avril.|En abril llueve a menudo.|Ad aprile piove spesso.
Doğum günüm mayısta.|Ich habe im Mai Geburtstag.|My birthday is in May.|Rođendan mi je u maju.|Mon anniversaire est en mai.|Mi cumpleaños es en mayo.|Il mio compleanno è a maggio.
Haziranda günler uzundur.|Im Juni sind die Tage lang.|The days are long in June.|U junu su dani dugi.|En juin, les jours sont longs.|En junio los días son largos.|A giugno le giornate sono lunghe.
Temmuzda tatile gidiyoruz.|Im Juli fahren wir in den Urlaub.|We're going on holiday in July.|U julu idemo na odmor.|En juillet, nous partons en vacances.|En julio nos vamos de vacaciones.|A luglio andiamo in vacanza.
Ağustosta burası çok sıcak olur.|Im August ist es hier sehr heiß.|It's very hot here in August.|U augustu je ovdje veoma vruće.|En août, il fait très chaud ici.|En agosto hace mucho calor aquí.|Ad agosto qui fa molto caldo.
Okul eylülde başlıyor.|Die Schule beginnt im September.|School starts in September.|Škola počinje u septembru.|L'école commence en septembre.|La escuela empieza en septiembre.|La scuola comincia a settembre.
Ekimde yapraklar düşer.|Im Oktober fallen die Blätter.|The leaves fall in October.|U oktobru pada lišće.|Les feuilles tombent en octobre.|Las hojas caen en octubre.|Le foglie cadono a ottobre.
Kasım çoğu zaman gridir.|Der November ist oft grau.|November is often grey.|Novembar je često siv.|Novembre est souvent gris.|Noviembre suele ser gris.|Novembre è spesso grigio.
Aralık yılın son ayıdır.|Der Dezember ist der letzte Monat des Jahres.|December is the last month of the year.|Decembar je posljednji mjesec u godini.|Décembre est le dernier mois de l'année.|Diciembre es el último mes del año.|Dicembre è l'ultimo mese dell'anno.
Sonbahar renkli bir mevsimdir.|Der Herbst ist bunt.|Autumn is colourful.|Jesen je šarena.|L'automne est plein de couleurs.|El otoño está lleno de colores.|L'autunno è pieno di colori.
Hafta sonu ne yapıyorsun?|Was machst du am Wochenende?|What are you doing at the weekend?|Šta radiš za vikend?|Que fais-tu ce week-end ?|¿Qué haces el fin de semana?|Cosa fai il fine settimana?
Sabah serindi.|Der Morgen war kühl.|The morning was cool.|Jutro je bilo svježe.|Le matin était frais.|La mañana estaba fresca.|La mattina era fresca.
Bütün öğleden sonra buradaydık.|Wir waren den ganzen Nachmittag hier.|We were here all afternoon.|Cijelo poslijepodne smo bili ovdje.|Nous étions ici tout l'après-midi.|Estuvimos aquí toda la tarde.|Siamo stati qui tutto il pomeriggio.
Gece çok sessizdi.|Die Nacht war sehr ruhig.|The night was very quiet.|Noć je bila veoma tiha.|La nuit était très calme.|La noche fue muy tranquila.|La notte era molto tranquilla.
Gece yarısından sonra otobüs yok.|Nach Mitternacht fährt kein Bus.|There are no buses after midnight.|Poslije ponoći nema autobusa.|Après minuit, il n'y a plus de bus.|Después de medianoche no hay autobuses.|Dopo mezzanotte non ci sono autobus.
Her gün erken kalkarım.|Ich stehe jeden Tag früh auf.|I get up early every day.|Svaki dan ustajem rano.|Je me lève tôt tous les jours.|Me levanto temprano todos los días.|Mi alzo presto tutti i giorni.
Saat geç oldu bile.|Es ist schon spät.|It's already late.|Već je kasno.|Il est déjà tard.|Ya es tarde.|È già tardi.`,
t:`Oğlum on üç yaşında.|Mein Sohn ist dreizehn.|My son is thirteen.|Moj sin ima trinaest godina.|Mon fils a treize ans.|Mi hijo tiene trece años.|Mio figlio ha tredici anni.
On dört gün tatilimiz var.|Wir haben vierzehn Tage Urlaub.|We have fourteen days of holiday.|Imamo četrnaest dana odmora.|Nous avons quatorze jours de vacances.|Tenemos catorce días de vacaciones.|Abbiamo quattordici giorni di vacanza.
Görüşme on beş dakika sürüyor.|Das Gespräch dauert fünfzehn Minuten.|The talk takes fifteen minutes.|Razgovor traje petnaest minuta.|L'exposé dure quinze minutes.|La charla dura quince minutos.|Il discorso dura quindici minuti.
Sınıfta on altı çocuk var.|In der Klasse sind sechzehn Kinder.|There are sixteen children in the class.|U razredu je šesnaest djece.|Il y a seize enfants dans la classe.|En la clase hay dieciséis niños.|In classe ci sono sedici bambini.
Otobüs on yedi numara.|Der Bus hat die Nummer siebzehn.|The bus is number seventeen.|Autobus ima broj sedamnaest.|Le bus a le numéro dix-sept.|El autobús es el número diecisiete.|L'autobus è il numero diciassette.
On sekiz yaşında araba kullanabilirsin.|Mit achtzehn darf man Auto fahren.|At eighteen you can drive a car.|Sa osamnaest godina možeš voziti auto.|À dix-huit ans, on peut conduire.|A los dieciocho años se puede conducir.|A diciotto anni si può guidare.
Erkek kardeşim on dokuz yaşında.|Mein Bruder ist neunzehn Jahre alt.|My brother is nineteen years old.|Moj brat ima devetnaest godina.|Mon frère a dix-neuf ans.|Mi hermano tiene diecinueve años.|Mio fratello ha diciannove anni.
Bir saatte altmış dakika vardır.|Eine Stunde hat sechzig Minuten.|An hour has sixty minutes.|Sat ima šezdeset minuta.|Une heure a soixante minutes.|Una hora tiene sesenta minutos.|Un'ora ha sessanta minuti.
Büyükannem yetmiş yaşında.|Meine Oma ist siebzig Jahre alt.|My grandma is seventy years old.|Moja nana ima sedamdeset godina.|Ma grand-mère a soixante-dix ans.|Mi abuela tiene setenta años.|Mia nonna ha settant'anni.
Seksen kilo ağırlığındayım.|Ich wiege achtzig Kilo.|I weigh eighty kilos.|Imam osamdeset kilograma.|Je pèse quatre-vingts kilos.|Peso ochenta kilos.|Peso ottanta chili.
Film doksan dakika sürüyor.|Der Film dauert neunzig Minuten.|The film lasts ninety minutes.|Film traje devedeset minuta.|Le film dure quatre-vingt-dix minutes.|La película dura noventa minutos.|Il film dura novanta minuti.
Dışarısı sıfır derece.|Draußen sind null Grad.|It's zero degrees outside.|Vani je nula stepeni.|Dehors, il fait zéro degré.|Fuera hay cero grados.|Fuori ci sono zero gradi.
Bu benim ikinci kahvem.|Das ist mein zweiter Kaffee.|This is my second coffee.|Ovo je moja druga kafa.|C'est mon deuxième café.|Este es mi segundo café.|Questo è il mio secondo caffè.
Üçüncü katta oturuyoruz.|Wir wohnen im dritten Stock.|We live on the third floor.|Živimo na trećem spratu.|Nous habitons au troisième étage.|Vivimos en el tercer piso.|Abitiamo al terzo piano.
Sonuncu tren gece yarısı kalkıyor.|Der letzte Zug fährt um Mitternacht.|The last train leaves at midnight.|Posljednji voz polazi u ponoć.|Le dernier train part à minuit.|El último tren sale a medianoche.|L'ultimo treno parte a mezzanotte.
Bir milyon insan burada yaşıyor.|Eine Million Menschen leben hier.|One million people live here.|Ovdje živi milion ljudi.|Un million de personnes vivent ici.|Aquí vive un millón de personas.|Qui vive un milione di persone.
Pastanın bir çeyreği kaldı.|Ein Viertel vom Kuchen ist noch da.|A quarter of the cake is left.|Ostala je četvrtina kolača.|Il reste un quart du gâteau.|Queda un cuarto del pastel.|È rimasto un quarto della torta.
Fiyat yüzde on düştü.|Der Preis ist um zehn Prozent gesunken.|The price fell by ten per cent.|Cijena je pala za deset posto.|Le prix a baissé de dix pour cent.|El precio ha bajado un diez por ciento.|Il prezzo è sceso del dieci per cento.
En sevdiğim sayı yedi.|Sieben ist meine liebste Zahl.|My favourite number is seven.|Moj omiljeni broj je sedam.|Mon nombre préféré est le sept.|Mi número favorito es el siete.|Il mio numero preferito è il sette.
Toplam elli avro.|Die Summe ist fünfzig Euro.|The total is fifty euros.|Zbir je pedeset.|La somme est de cinquante euros.|El total es de cincuenta euros.|Il totale è di cinquanta euro.`,
u:`Spor sağlıklıdır.|Sport ist gesund.|Sport is good for you.|Sport je zdrav.|Le sport est bon pour la santé.|El deporte es bueno para la salud.|Lo sport fa bene alla salute.
Çocuklar bahçede futbol oynuyor.|Die Kinder spielen im Garten Fußball.|The children are playing football in the garden.|Djeca igraju fudbal u bašti.|Les enfants jouent au football dans le jardin.|Los niños juegan al fútbol en el jardín.|I bambini giocano a calcio in giardino.
Maç saat sekizde başlıyor.|Das Spiel beginnt um acht Uhr.|The match starts at eight o'clock.|Utakmica počinje u osam sati.|Le match commence à huit heures.|El partido empieza a las ocho.|La partita comincia alle otto.
Takımımız iyi oynadı.|Unsere Mannschaft hat gut gespielt.|Our team played well.|Naš tim je dobro igrao.|Notre équipe a bien joué.|Nuestro equipo ha jugado bien.|La nostra squadra ha giocato bene.
Bugün kazanmak istiyoruz.|Wir wollen heute gewinnen.|We want to win today.|Danas želimo pobijediti.|Nous voulons gagner aujourd'hui.|Hoy queremos ganar.|Oggi vogliamo vincere.
Kimse kaybetmek istemez.|Niemand möchte verlieren.|Nobody wants to lose.|Niko ne želi izgubiti.|Personne ne veut perdre.|Nadie quiere perder.|Nessuno vuole perdere.
İyi yüzebiliyorum.|Ich kann gut schwimmen.|I can swim well.|Znam dobro plivati.|Je sais bien nager.|Sé nadar bien.|So nuotare bene.
Benimle dans etmek ister misin?|Möchtest du mit mir tanzen?|Would you like to dance with me?|Želiš li plesati sa mnom?|Tu veux danser avec moi ?|¿Quieres bailar conmigo?|Vuoi ballare con me?
O çok güzel şarkı söylüyor.|Sie kann sehr schön singen.|She can sing beautifully.|Ona zna lijepo pjevati.|Elle sait très bien chanter.|Ella sabe cantar muy bien.|Lei sa cantare molto bene.
Çalışırken müzik dinlerim.|Beim Arbeiten höre ich Musik.|I listen to music while I work.|Slušam muziku dok radim.|J'écoute de la musique en travaillant.|Escucho música mientras trabajo.|Ascolto la musica mentre lavoro.
Bu şarkıyı seviyorum.|Ich liebe dieses Lied.|I love this song.|Volim ovu pjesmu.|J'adore cette chanson.|Me encanta esta canción.|Adoro questa canzone.
Film iki saat sürüyor.|Der Film dauert zwei Stunden.|The film is two hours long.|Film traje dva sata.|Le film dure deux heures.|La película dura dos horas.|Il film dura due ore.
Bu akşam sinemaya gidiyoruz.|Wir gehen heute Abend ins Kino.|We're going to the cinema this evening.|Večeras idemo u kino.|Ce soir, nous allons au cinéma.|Esta noche vamos al cine.|Stasera andiamo al cinema.
Bu eski bir fotoğraf.|Das ist ein altes Foto.|This is an old photo.|Ovo je stara fotografija.|C'est une vieille photo.|Esta es una foto antigua.|Questa è una vecchia foto.
Parkta çok ağaç var.|Im Park gibt es viele Bäume.|There are many trees in the park.|U parku ima mnogo drveća.|Il y a beaucoup d'arbres dans le parc.|En el parque hay muchos árboles.|Nel parco ci sono molti alberi.
Plaj bugün boş.|Der Strand ist heute leer.|The beach is empty today.|Plaža je danas prazna.|La plage est vide aujourd'hui.|La playa está vacía hoy.|La spiaggia oggi è vuota.
Top bahçede.|Der Ball liegt im Garten.|The ball is in the garden.|Lopta je u bašti.|Le ballon est dans le jardin.|La pelota está en el jardín.|La palla è in giardino.
Benim hobim fotoğrafçılık.|Mein Hobby ist Fotografieren.|My hobby is photography.|Moj hobi je fotografija.|Mon passe-temps est la photographie.|Mi afición es la fotografía.|Il mio hobby è la fotografia.
Parti cumartesi günü.|Die Party ist am Samstag.|The party is on Saturday.|Zabava je u subotu.|La fête est samedi.|La fiesta es el sábado.|La festa è sabato.
Hafta sonu doğa yürüyüşü yapmak istiyoruz.|Am Wochenende wollen wir wandern.|We want to hike at the weekend.|Za vikend želimo planinariti.|Ce week-end, nous voulons faire de la randonnée.|El fin de semana queremos hacer senderismo.|Nel fine settimana vogliamo fare escursioni.`,
v:`Cep telefonum nerede?|Wo ist mein Handy?|Where is my mobile phone?|Gdje je moj mobitel?|Où est mon portable ?|¿Dónde está mi móvil?|Dov'è il mio cellulare?
Bilgisayar çok yavaş.|Der Computer ist sehr langsam.|The computer is very slow.|Računar je veoma spor.|L'ordinateur est très lent.|El ordenador es muy lento.|Il computer è molto lento.
İnternet bugün çalışmıyor.|Das Internet funktioniert heute nicht.|The internet isn't working today.|Internet danas ne radi.|Internet ne marche pas aujourd'hui.|Hoy no funciona internet.|Oggi internet non funziona.
Şifremi unuttum.|Ich habe mein Passwort vergessen.|I have forgotten my password.|Zaboravio sam lozinku.|J'ai oublié mon mot de passe.|He olvidado mi contraseña.|Ho dimenticato la mia password.
Sana bir e-posta yazıyorum.|Ich schreibe dir eine E-Mail.|I'm writing you an email.|Pišem ti e-mail.|Je t'écris un e-mail.|Te escribo un correo electrónico.|Ti scrivo un'e-mail.
Mesajın geldi.|Deine Nachricht ist angekommen.|Your message has arrived.|Tvoja poruka je stigla.|Ton message est arrivé.|Tu mensaje ha llegado.|Il tuo messaggio è arrivato.
Ekran çok parlak.|Der Bildschirm ist zu hell.|The screen is too bright.|Ekran je presvijetao.|L'écran est trop lumineux.|La pantalla es demasiado brillante.|Lo schermo è troppo luminoso.
Batarya neredeyse boş.|Der Akku ist fast leer.|The battery is almost empty.|Baterija je skoro prazna.|La batterie est presque vide.|La batería está casi vacía.|La batteria è quasi scarica.
Şarj aletini bana verir misin?|Kannst du mir das Ladegerät geben?|Can you give me the charger?|Možeš li mi dati punjač?|Tu peux me donner le chargeur ?|¿Me das el cargador?|Mi dai il caricatore?
Bu uygulama ücretsiz.|Diese App ist kostenlos.|This app is free.|Ova aplikacija je besplatna.|Cette application est gratuite.|Esta aplicación es gratis.|Questa app è gratuita.
Dosya çok büyük.|Die Datei ist zu groß.|The file is too big.|Datoteka je prevelika.|Le fichier est trop gros.|El archivo es demasiado grande.|Il file è troppo grande.
Yazıcıda kâğıt yok.|Der Drucker hat kein Papier.|The printer has no paper.|Štampač nema papira.|L'imprimante n'a plus de papier.|La impresora no tiene papel.|La stampante non ha carta.
Televizyon açık.|Der Fernseher ist an.|The television is on.|Televizor je uključen.|La télévision est allumée.|La televisión está encendida.|La televisione è accesa.
Akşamları haberleri izlerim.|Abends sehe ich die Nachrichten.|I watch the news in the evening.|Navečer gledam vijesti.|Le soir, je regarde les informations.|Por la noche veo las noticias.|La sera guardo le notizie.
Gazete masada.|Die Zeitung liegt auf dem Tisch.|The newspaper is on the table.|Novine su na stolu.|Le journal est sur la table.|El periódico está en la mesa.|Il giornale è sul tavolo.
Annemi telefonla aramam lazım.|Ich muss meine Mutter anrufen.|I have to call my mother.|Moram nazvati majku.|Je dois appeler ma mère.|Tengo que llamar a mi madre.|Devo chiamare mia madre.
Sana bir fotoğraf göndermek istiyorum.|Ich möchte dir ein Foto schicken.|I want to send you a photo.|Želim ti poslati fotografiju.|Je veux t'envoyer une photo.|Te quiero enviar una foto.|Ti voglio inviare una foto.
Uygulamayı ücretsiz indirebilirsin.|Du kannst die App kostenlos herunterladen.|You can download the app for free.|Aplikaciju možeš besplatno preuzeti.|On peut télécharger l'application gratuitement.|Se puede descargar la aplicación gratis.|Si può scaricare l'app gratis.
Bağlantı kesildi.|Die Verbindung ist weg.|The connection is lost.|Veza je prekinuta.|La connexion est coupée.|Se ha perdido la conexión.|La connessione è caduta.
Telefonum bozuk.|Mein Handy ist kaputt.|My phone is broken.|Moj telefon je pokvaren.|Mon portable est cassé.|Mi móvil está roto.|Il mio cellulare è rotto.`,
w:`Bir avukata ihtiyacımız var.|Wir brauchen einen Rechtsanwalt.|We need a lawyer.|Treba nam advokat.|Nous avons besoin d'un avocat.|Necesitamos un abogado.|Abbiamo bisogno di un avvocato.
Mühendis bir köprü yapıyor.|Der Ingenieur baut eine Brücke.|The engineer is building a bridge.|Inženjer gradi most.|L'ingénieur construit un pont.|El ingeniero construye un puente.|L'ingegnere costruisce un ponte.
Hemşire hastaya yardım ediyor.|Die Krankenschwester hilft dem Patienten.|The nurse is helping the patient.|Medicinska sestra pomaže pacijentu.|L'infirmière aide le patient.|La enfermera ayuda al paciente.|L'infermiera aiuta il paziente.
Polis memuru yolu gösteriyor.|Der Polizist zeigt uns den Weg.|The police officer is showing us the way.|Policajac nam pokazuje put.|Le policier nous montre le chemin.|El policía nos muestra el camino.|Il poliziotto ci mostra la strada.
Aşçı çorbayı tadıyor.|Der Koch probiert die Suppe.|The cook is tasting the soup.|Kuhar proba supu.|Le cuisinier goûte la soupe.|El cocinero prueba la sopa.|Il cuoco assaggia la zuppa.
Şoför dışarıda bekliyor.|Der Fahrer wartet draußen.|The driver is waiting outside.|Vozač čeka vani.|Le chauffeur attend dehors.|El conductor espera fuera.|L'autista aspetta fuori.
Kuaför saçımı kesiyor.|Der Friseur schneidet mir die Haare.|The hairdresser is cutting my hair.|Frizer mi šiša kosu.|Le coiffeur me coupe les cheveux.|El peluquero me corta el pelo.|Il parrucchiere mi taglia i capelli.
Fırıncı çok erken kalkar.|Der Bäcker steht sehr früh auf.|The baker gets up very early.|Pekar ustaje veoma rano.|Le boulanger se lève très tôt.|El panadero se levanta muy temprano.|Il fornaio si alza molto presto.
Satıcı çok nazik.|Der Verkäufer ist sehr freundlich.|The salesperson is very friendly.|Prodavač je veoma ljubazan.|Le vendeur est très aimable.|El vendedor es muy amable.|Il venditore è molto gentile.
Çiftçinin otuz ineği var.|Der Bauer hat dreißig Kühe.|The farmer has thirty cows.|Poljoprivrednik ima trideset krava.|L'agriculteur a trente vaches.|El agricultor tiene treinta vacas.|Il contadino ha trenta mucche.
Elektrikçi lambayı onarıyor.|Der Elektriker repariert die Lampe.|The electrician is repairing the lamp.|Električar popravlja lampu.|L'électricien répare la lampe.|El electricista repara la lámpara.|L'elettricista ripara la lampada.
Tamirci arabaya bakıyor.|Der Mechaniker schaut sich das Auto an.|The mechanic is looking at the car.|Mehaničar gleda auto.|Le mécanicien regarde la voiture.|El mecánico mira el coche.|Il meccanico guarda la macchina.
İtfaiyeci çocuğu kurtarıyor.|Der Feuerwehrmann rettet das Kind.|The firefighter is rescuing the child.|Vatrogasac spašava dijete.|Le pompier sauve l'enfant.|El bombero salva al niño.|Il pompiere salva il bambino.
Yarın diş hekimine gidiyorum.|Ich gehe morgen zum Zahnarzt.|I'm going to the dentist tomorrow.|Sutra idem zubaru.|Demain, je vais chez le dentiste.|Mañana voy al dentista.|Domani vado dal dentista.
Mimar bir ev çiziyor.|Der Architekt zeichnet ein Haus.|The architect is drawing a house.|Arhitekta crta kuću.|L'architecte dessine une maison.|El arquitecto dibuja una casa.|L'architetto disegna una casa.
Gazeteci çok soru soruyor.|Der Journalist stellt viele Fragen.|The journalist asks many questions.|Novinar postavlja mnogo pitanja.|Le journaliste pose beaucoup de questions.|El periodista hace muchas preguntas.|Il giornalista fa molte domande.
Sanatçı bir resim yapıyor.|Der Künstler malt ein Bild.|The artist is painting a picture.|Umjetnik slika sliku.|L'artiste peint un tableau.|El artista pinta un cuadro.|L'artista dipinge un quadro.
Pilot yolcuları selamlıyor.|Der Pilot begrüßt die Passagiere.|The pilot is greeting the passengers.|Pilot pozdravlja putnike.|Le pilote salue les passagers.|El piloto saluda a los pasajeros.|Il pilota saluta i passeggeri.
İşçi mola veriyor.|Der Arbeiter macht eine Pause.|The worker is taking a break.|Radnik pravi pauzu.|L'ouvrier fait une pause.|El obrero hace una pausa.|L'operaio fa una pausa.
Emekli her gün yürüyüşe çıkıyor.|Der Rentner geht jeden Tag spazieren.|The pensioner goes for a walk every day.|Penzioner svaki dan ide u šetnju.|Le retraité se promène tous les jours.|El jubilado pasea todos los días.|Il pensionato passeggia ogni giorno.`,
x:`Öğretmenimiz hâlâ genç.|Unser Lehrer ist noch jung.|Our teacher is still young.|Naš nastavnik je još mlad.|Notre professeur est encore jeune.|Nuestro profesor todavía es joven.|Il nostro insegnante è ancora giovane.
Yol çok uzun.|Der Weg ist sehr lang.|The road is very long.|Put je veoma dug.|Le chemin est très long.|El camino es muy largo.|Il percorso è molto lungo.
Etek çok kısa.|Der Rock ist zu kurz.|The skirt is too short.|Suknja je prekratka.|La jupe est trop courte.|La falda es demasiado corta.|La gonna è troppo corta.
Kardeşim çok güçlü.|Mein Bruder ist sehr stark.|My brother is very strong.|Moj brat je veoma jak.|Mon frère est très fort.|Mi hermano es muy fuerte.|Mio fratello è molto forte.
Hastalıktan sonra hâlâ zayıf.|Nach der Krankheit ist er noch schwach.|He is still weak after his illness.|Poslije bolesti je još slab.|Il est encore faible après sa maladie.|Todavía está débil después de la enfermedad.|È ancora debole dopo la malattia.
Zengin olmak istiyor.|Er möchte reich werden.|He wants to be rich.|On želi biti bogat.|Il veut être riche.|Quiere ser rico.|Vuole essere ricco.
Ailesi fakirdi.|Seine Familie war arm.|His family was poor.|Njegova porodica je bila siromašna.|Sa famille était pauvre.|Su familia era pobre.|La sua famiglia era povera.
Komşumuz çok nazik.|Unser Nachbar ist sehr freundlich.|Our neighbour is very kind.|Naš komšija je veoma ljubazan.|Notre voisin est très gentil.|Nuestro vecino es muy amable.|Il nostro vicino è molto gentile.
Bu köpek çok akıllı.|Dieser Hund ist sehr klug.|This dog is very clever.|Ovaj pas je veoma pametan.|Ce chien est très intelligent.|Este perro es muy inteligente.|Questo cane è molto intelligente.
Film komikti.|Der Film war lustig.|The film was funny.|Film je bio smiješan.|Le film était drôle.|La película fue divertida.|Il film era divertente.
Bu oyun sıkıcı.|Dieses Spiel ist langweilig.|This game is boring.|Ova igra je dosadna.|Ce jeu est ennuyeux.|Este juego es aburrido.|Questo gioco è noioso.
Kitap ilginç.|Das Buch ist interessant.|The book is interesting.|Knjiga je zanimljiva.|Le livre est intéressant.|El libro es interesante.|Il libro è interessante.
Bu randevu çok önemli.|Dieser Termin ist sehr wichtig.|This appointment is very important.|Ovaj termin je veoma važan.|Ce rendez-vous est très important.|Esta cita es muy importante.|Questo appuntamento è molto importante.
Cevabın doğru.|Deine Antwort ist richtig.|Your answer is correct.|Tvoj odgovor je tačan.|Ta réponse est correcte.|Tu respuesta es correcta.|La tua risposta è corretta.
Bu numara yanlış.|Diese Nummer ist falsch.|This number is wrong.|Ovaj broj je pogrešan.|Ce numéro est faux.|Este número es incorrecto.|Questo numero è sbagliato.
Otobüs dolu.|Der Bus ist voll.|The bus is full.|Autobus je pun.|Le bus est plein.|El autobús está lleno.|L'autobus è pieno.
Şişe boş.|Die Flasche ist leer.|The bottle is empty.|Boca je prazna.|La bouteille est vide.|La botella está vacía.|La bottiglia è vuota.
Burası çok sessiz.|Hier ist es sehr ruhig.|It is very quiet here.|Ovdje je veoma tiho.|C'est très calme ici.|Este lugar es muy tranquilo.|Qui è molto silenzioso.
Müzik çok gürültülü.|Die Musik ist zu laut.|The music is too loud.|Muzika je previše bučna.|La musique est trop bruyante.|La música es demasiado ruidosa.|La musica è troppo rumorosa.
Bu yol tehlikeli.|Diese Straße ist gefährlich.|This road is dangerous.|Ovaj put je opasan.|Cette route est dangereuse.|Esta calle es peligrosa.|Questa strada è pericolosa.`,
y:`Bavulum çok ağır.|Mein Koffer ist sehr schwer.|My suitcase is very heavy.|Moj kofer je veoma težak.|Ma valise est très lourde.|Mi maleta es muy pesada.|La mia valigia è molto pesante.
Haritada oteli arıyoruz.|Wir suchen das Hotel auf der Landkarte.|We're looking for the hotel on the map.|Tražimo hotel na mapi.|Nous cherchons l'hôtel sur la carte.|Buscamos el hotel en el mapa.|Cerchiamo l'albergo sulla mappa.
İki kişilik bir rezervasyonum var.|Ich habe eine Reservierung für zwei Personen.|I have a reservation for two people.|Imam rezervaciju za dvije osobe.|J'ai une réservation pour deux personnes.|Tengo una reserva para dos personas.|Ho una prenotazione per due persone.
Varış saat altıda.|Die Ankunft ist um sechs Uhr.|The arrival is at six o'clock.|Dolazak je u šest sati.|L'arrivée est à six heures.|La llegada es a las seis.|L'arrivo è alle sei.
Giriş arka tarafta.|Der Eingang ist hinten.|The entrance is at the back.|Ulaz je sa zadnje strane.|L'entrée est à l'arrière.|La entrada está atrás.|L'entrata è sul retro.
Çıkış nerede?|Wo ist der Ausgang?|Where is the exit?|Gdje je izlaz?|Où est la sortie ?|¿Dónde está la salida?|Dov'è l'uscita?
Bir sonraki durakta iniyorum.|Ich steige an der nächsten Haltestelle aus.|I'm getting off at the next stop.|Silazim na sljedećem stajalištu.|Je descends au prochain arrêt.|Me bajo en la próxima parada.|Scendo alla prossima fermata.
Gümrükte beklememiz gerekti.|Wir mussten am Zoll warten.|We had to wait at customs.|Morali smo čekati na carini.|Nous avons dû attendre à la douane.|Tuvimos que esperar en la aduana.|Abbiamo dovuto aspettare alla dogana.
Sınır buradan uzak değil.|Die Grenze ist nicht weit von hier.|The border isn't far from here.|Granica nije daleko odavde.|La frontière n'est pas loin d'ici.|La frontera no está lejos de aquí.|Il confine non è lontano da qui.
Uçağın iki saat gecikmesi var.|Das Flugzeug hat zwei Stunden Verspätung.|The plane has a delay of two hours.|Avion ima dva sata kašnjenja.|L'avion a un retard de deux heures.|El avión tiene un retraso de dos horas.|L'aereo ha un ritardo di due ore.
Bize bir taksi çağırır mısınız?|Können Sie uns ein Taxi rufen?|Can you call us a taxi?|Možete li nam pozvati taksi?|Vous pouvez nous appeler un taxi ?|¿Puede llamarnos un taxi?|Può chiamarci un taxi?
Gemi limanda.|Das Schiff liegt im Hafen.|The ship is in the harbour.|Brod je u luci.|Le bateau est dans le port.|El barco está en el puerto.|La nave è nel porto.
Odanız ikinci katta.|Ihr Zimmer ist im zweiten Stock.|Your room is on the second floor.|Vaša soba je na drugom spratu.|Votre chambre est au deuxième étage.|Su habitación está en la segunda planta.|La Sua camera è al secondo piano.
Asansör çalışmıyor.|Der Aufzug funktioniert nicht.|The lift isn't working.|Lift ne radi.|L'ascenseur ne marche pas.|El ascensor no funciona.|L'ascensore non funziona.
Resepsiyon gece de açık.|Die Rezeption ist auch nachts besetzt.|The reception is open at night too.|Recepcija radi i noću.|La réception est ouverte aussi la nuit.|La recepción está abierta también de noche.|La reception è aperta anche di notte.
Turist bir fotoğraf çekiyor.|Der Tourist macht ein Foto.|The tourist is taking a photo.|Turist pravi fotografiju.|Le touriste prend une photo.|El turista hace una foto.|Il turista fa una foto.
Müze pazartesi günleri kapalı.|Das Museum ist montags geschlossen.|The museum is closed on Mondays.|Muzej je ponedjeljkom zatvoren.|Le musée est fermé le lundi.|El museo está cerrado los lunes.|Il museo è chiuso il lunedì.
Kale bir tepenin üzerinde.|Die Burg steht auf einem Hügel.|The castle stands on a hill.|Tvrđava je na brdu.|Le château est sur une colline.|El castillo está en una colina.|Il castello è su una collina.
Meydan insanlarla dolu.|Der Platz ist voller Menschen.|The square is full of people.|Trg je pun ljudi.|La place est pleine de gens.|La plaza está llena de gente.|La piazza è piena di gente.
Bu ülke çok güzel.|Dieses Land ist sehr schön.|This country is very beautiful.|Ova zemlja je veoma lijepa.|Ce pays est très beau.|Este país es muy bonito.|Questo paese è molto bello.`,
z:`Portakal çok sulu.|Die Orange ist sehr saftig.|The orange is very juicy.|Narandža je veoma sočna.|L'orange est très juteuse.|La naranja es muy jugosa.|L'arancia è molto succosa.
Çaya limon istiyorum.|Ich möchte eine Zitrone für den Tee.|I'd like a lemon for my tea.|Želim limun za čaj.|Je voudrais un citron pour mon thé.|Quisiera un limón para el té.|Vorrei un limone per il tè.
Çilek tatlı ve kırmızı.|Die Erdbeere ist süß und rot.|The strawberry is sweet and red.|Jagoda je slatka i crvena.|La fraise est sucrée et rouge.|La fresa es dulce y roja.|La fragola è dolce e rossa.
Pastanın üstünde bir kiraz var.|Auf der Torte liegt eine Kirsche.|There is a cherry on the cake.|Na torti je jedna trešnja.|Il y a une cerise sur le gâteau.|Hay una cereza en el pastel.|C'è una ciliegia sulla torta.
Armut henüz olgun değil.|Die Birne ist noch nicht reif.|The pear isn't ripe yet.|Kruška još nije zrela.|La poire n'est pas encore mûre.|La pera todavía no está madura.|La pera non è ancora matura.
Yazın karpuz yemeyi severiz.|Im Sommer essen wir gern Wassermelone.|In summer we like to eat watermelon.|Ljeti rado jedemo lubenicu.|En été, nous aimons manger de la pastèque.|En verano nos gusta comer sandía.|D'estate ci piace mangiare l'anguria.
Tavşan bir havuç yiyor.|Der Hase frisst eine Karotte.|The rabbit is eating a carrot.|Zec jede mrkvu.|Le lapin mange une carotte.|El conejo come una zanahoria.|Il coniglio mangia una carota.
Biberi dilimliyorum.|Ich schneide die Paprika.|I'm cutting the pepper.|Režem papriku.|Je coupe le poivron.|Corto el pimiento.|Taglio il peperone.
Çorbaya biraz karabiber koy.|Gib etwas Pfeffer in die Suppe.|Put some black pepper in the soup.|Stavi malo bibera u supu.|Mets un peu de poivre dans la soupe.|Pon un poco de pimienta en la sopa.|Metti un po' di pepe nella zuppa.
Sarımsak çok güçlü kokuyor.|Der Knoblauch riecht sehr stark.|The garlic smells very strong.|Bijeli luk ima jak miris.|L'ail sent très fort.|El ajo huele muy fuerte.|L'aglio ha un odore molto forte.
Fasulye çorbada yumuşadı.|Die Bohne ist in der Suppe weich geworden.|The bean has gone soft in the soup.|Grah je omekšao u supi.|Le haricot a ramolli dans la soupe.|La judía se ha ablandado en la sopa.|Il fagiolo si è ammorbidito nella zuppa.
Bu mantar zehirli.|Dieser Pilz ist giftig.|This mushroom is poisonous.|Ova gljiva je otrovna.|Ce champignon est toxique.|Esta seta es venenosa.|Questo fungo è velenoso.
Zeytin siyah.|Die Olive ist schwarz.|The olive is black.|Maslina je crna.|L'olive est noire.|La aceituna es negra.|L'oliva è nera.
Tavaya biraz yağ koy.|Gib etwas Öl in die Pfanne.|Put some oil in the pan.|Stavi malo ulja u tavu.|Mets un peu d'huile dans la poêle.|Pon un poco de aceite en la sartén.|Metti un po' d'olio nella padella.
Çayımı balla içerim.|Ich trinke meinen Tee mit Honig.|I drink my tea with honey.|Pijem čaj s medom.|Je bois mon thé avec du miel.|Tomo el té con miel.|Bevo il tè con il miele.
Yoğurdu meyveyle yerim.|Ich esse den Joghurt mit Obst.|I eat yoghurt with fruit.|Jedem jogurt s voćem.|Je mange un yaourt avec des fruits.|Como yogur con fruta.|Mangio lo yogurt con la frutta.
Sosis ızgarada.|Die Wurst liegt auf dem Grill.|The sausage is on the grill.|Kobasica je na roštilju.|La saucisse est sur le gril.|La salchicha está en la parrilla.|La salsiccia è sulla griglia.
Bu ceviz çok sert.|Diese Walnuss ist sehr hart.|This walnut is very hard.|Ovaj orah je veoma tvrd.|Cette noix est très dure.|Esta nuez es muy dura.|Questa noce è molto dura.
Çikolata yemeyi severim.|Ich esse gern Schokolade.|I like to eat chocolate.|Rado jedem čokoladu.|J'aime manger du chocolat.|Me gusta comer chocolate.|Mi piace mangiare il cioccolato.
Çocuklar dondurma istiyor.|Die Kinder möchten ein Eis.|The children want an ice cream.|Djeca žele sladoled.|Les enfants veulent une glace.|Los niños quieren un helado.|I bambini vogliono un gelato.`,
aa:`Ben Türkiye'den geliyorum.|Ich komme aus der Türkei.|I come from Turkey.|Ja dolazim iz Turske.|Je viens de Turquie.|Yo vengo de Turquía.|Io vengo dalla Turchia.
Sen çok hızlı konuşuyorsun.|Du sprichst sehr schnell.|You speak very fast.|Ti govoriš veoma brzo.|Tu parles très vite.|Tú hablas muy rápido.|Tu parli molto velocemente.
O benim en iyi arkadaşım.|Er ist mein bester Freund.|He is my best friend.|On je moj najbolji prijatelj.|Il est mon meilleur ami.|Él es mi mejor amigo.|Lui è il mio migliore amico.
O bir hastanede çalışıyor.|Sie arbeitet in einem Krankenhaus.|She works in a hospital.|Ona radi u bolnici.|Elle travaille dans un hôpital.|Ella trabaja en un hospital.|Lei lavora in un ospedale.
Biz bu akşam sinemaya gidiyoruz.|Heute Abend gehen wir ins Kino.|Tonight we are going to the cinema.|Mi večeras idemo u kino.|Ce soir, nous allons au cinéma.|Nosotros vamos al cine esta noche.|Stasera noi andiamo al cinema.
Siz nerede oturuyorsunuz?|Wo wohnt ihr?|Where do you all live?|Gdje vi stanujete?|Où habitez-vous ?|¿Dónde vivís vosotros?|Voi dove abitate?
Onlar yarın tatile çıkıyor.|Morgen fahren sie in den Urlaub.|Tomorrow they are going on holiday.|Oni sutra idu na odmor.|Demain, ils partent en vacances.|Ellos se van mañana de vacaciones.|Domani loro vanno in vacanza.
Benim kardeşim on yaşında.|Mein Bruder ist zehn Jahre alt.|My brother is ten years old.|Moj brat ima deset godina.|Mon frère a dix ans.|Mi hermano tiene diez años.|Mio fratello ha dieci anni.
Senin telefonun çalıyor.|Dein Handy klingelt.|Your phone is ringing.|Tvoj mobitel zvoni.|Ton portable sonne.|Tu móvil suena.|Il tuo cellulare squilla.
Bizim arabamız küçük.|Unser Auto ist klein.|Our car is small.|Naš auto je mali.|Notre voiture est petite.|Nuestro coche es pequeño.|La nostra macchina è piccola.
Bu tren Berlin'e gidiyor.|Dieser Zug fährt nach Berlin.|This train goes to Berlin.|Ovaj voz ide u Berlin.|Ce train va à Berlin.|Este tren va a Berlín.|Questo treno va a Berlino.
Sana bir şey sormak istiyorum.|Ich möchte dich etwas fragen.|I want to ask you something.|Želim te nešto pitati.|Je veux te demander quelque chose.|Quiero preguntarte algo.|Voglio chiederti qualcosa.
Kutuda hiçbir şey yok.|In der Kiste ist nichts.|There is nothing in the box.|U kutiji nema ništa.|Il n'y a rien dans la boîte.|No hay nada en la caja.|Non c'è niente nella scatola.
Burada herkes onu tanıyor.|Hier kennt ihn jeder.|Here everyone knows him.|Ovdje ga svi poznaju.|Ici, tout le monde le connaît.|Aquí todos lo conocen.|Qui lo conoscono tutti.
Kapıda birisi var.|Jemand ist an der Tür.|There is someone at the door.|Neko je na vratima.|Il y a quelqu'un à la porte.|Hay alguien en la puerta.|C'è qualcuno alla porta.
Evde hiç kimse yok.|Niemand ist zu Hause.|There is nobody at home.|Niko nije kod kuće.|Il n'y a personne à la maison.|No hay nadie en casa.|Non c'è nessuno a casa.
Diğer öğrenciler okulda.|Die anderen Schüler sind in der Schule.|The other pupils are at school.|Ostali učenici su u školi.|Les autres élèves sont à l'école.|Los otros alumnos están en la escuela.|Gli altri alunni sono a scuola.
Biz aynı otobüse biniyoruz.|Wir nehmen den gleichen Bus.|We take the same bus.|Idemo na isti autobus.|Nous prenons le même bus.|Tomamos el mismo autobús.|Prendiamo lo stesso autobus.
İki cevap da doğru.|Beide Antworten sind richtig.|Both answers are correct.|Oba odgovora su tačna.|Les deux réponses sont correctes.|Ambas respuestas son correctas.|Entrambe le risposte sono giuste.
Hangi otobüs merkeze gidiyor?|Welcher Bus fährt ins Zentrum?|Which bus goes to the centre?|Koji autobus ide u centar?|Quel bus va au centre ?|¿Cuál de los autobuses va al centro?|Quale autobus va in centro?`,
ab:`Bugün evde kalmak istiyorum.|Ich möchte heute zu Hause bleiben.|I want to stay at home today.|Danas želim ostati kod kuće.|Je veux rester à la maison aujourd'hui.|Hoy quiero quedarme en casa.|Oggi voglio rimanere a casa.
Büyük bir şehirde yaşamak istiyoruz.|Wir möchten in einer großen Stadt wohnen.|We want to live in a big city.|Želimo stanovati u velikom gradu.|Nous voulons habiter dans une grande ville.|Queremos vivir en una ciudad grande.|Vogliamo abitare in una grande città.
Yavaş sürmen lazım.|Du musst langsam fahren.|You must drive slowly.|Moraš voziti polako.|Tu dois conduire lentement.|Tienes que conducir despacio.|Devi guidare piano.
Bana bir bardak su getirebilir misin?|Kannst du mir ein Glas Wasser bringen?|Can you bring me a glass of water?|Možeš li mi donijeti čašu vode?|Tu peux m'apporter un verre d'eau ?|¿Me puedes traer un vaso de agua?|Mi puoi portare un bicchiere d'acqua?
Yardımına ihtiyacımız olabilir.|Wir könnten deine Hilfe brauchen.|We might need your help.|Mogla bi nam trebati tvoja pomoć.|Nous pourrions avoir besoin de ton aide.|Podríamos necesitar tu ayuda.|Potremmo avere bisogno del tuo aiuto.
Telefonunu kullanabilir miyim?|Kann ich dein Handy benutzen?|Can I use your phone?|Mogu li koristiti tvoj mobitel?|Je peux utiliser ton portable ?|¿Puedo usar tu móvil?|Posso usare il tuo cellulare?
Bana yolu gösterebilir misiniz?|Können Sie mir den Weg zeigen?|Can you show me the way?|Možete li mi pokazati put?|Vous pouvez me montrer le chemin ?|¿Me puede mostrar el camino?|Mi può mostrare la strada?
Tekrar denemek istiyorum.|Ich möchte es noch einmal versuchen.|I want to try again.|Želim pokušati ponovo.|Je veux essayer encore une fois.|Quiero intentar otra vez.|Voglio provare di nuovo.
Ne zaman başlayabiliriz?|Wann können wir anfangen?|When can we start?|Kada možemo početi?|Quand pouvons-nous commencer ?|¿Cuándo podemos empezar?|Quando possiamo iniziare?
Bu işi bugün bitirmem lazım.|Ich muss die Arbeit heute beenden.|I have to finish the work today.|Moram danas završiti posao.|Je dois finir le travail aujourd'hui.|Tengo que terminar el trabajo hoy.|Devo finire il lavoro oggi.
Pencerenin yanında oturmak istiyorum.|Ich möchte am Fenster sitzen.|I want to sit by the window.|Želim sjediti pored prozora.|Je veux être assis près de la fenêtre.|Quiero estar sentado junto a la ventana.|Voglio sedere vicino alla finestra.
Otobüste ayakta durmak zorundayız.|Im Bus müssen wir stehen.|We have to stand on the bus.|U autobusu moramo stajati.|Dans le bus, nous devons être debout.|En el autobús tenemos que estar de pie.|In autobus dobbiamo stare in piedi.
Çiçekleri masaya koyabilirsin.|Du kannst die Blumen auf den Tisch stellen.|You can put the flowers on the table.|Možeš staviti cvijeće na sto.|Tu peux mettre les fleurs sur la table.|Puedes poner las flores en la mesa.|Puoi mettere i fiori sul tavolo.
Çantanı taşıyabilirim.|Ich kann deine Tasche tragen.|I can carry your bag.|Mogu nositi tvoju torbu.|Je peux porter ton sac.|Puedo llevar tu bolso.|Posso portare la tua borsa.
Planımızı değiştirmek zorundayız.|Wir müssen unseren Plan ändern.|We have to change our plan.|Moramo promijeniti plan.|Nous devons changer notre plan.|Tenemos que cambiar nuestro plan.|Dobbiamo cambiare il nostro programma.
Sana bir hikâye anlatmak istiyorum.|Ich möchte dir eine Geschichte erzählen.|I want to tell you a story.|Želim ti ispričati priču.|Je veux te raconter une histoire.|Te quiero contar una historia.|Ti voglio raccontare una storia.
Bunu bana açıklayabilir misin?|Kannst du mir das erklären?|Can you explain this to me?|Možeš li mi to objasniti?|Tu peux m'expliquer ça ?|¿Me puedes explicar esto?|Mi puoi spiegare questo?
Buna inanmak zor.|Das ist schwer zu glauben.|This is hard to believe.|U to je teško vjerovati.|C'est difficile à croire.|Es difícil de creer.|È difficile da credere.
Arkadaşlarımla gülmeyi severim.|Ich mag es, mit Freunden zu lachen.|I like to laugh with my friends.|Volim se smijati s prijateljima.|J'aime rire avec mes amis.|Me gusta reír con mis amigos.|Mi piace ridere con i miei amici.
Bir renk seçebilirsin.|Du kannst eine Farbe wählen.|You can choose a colour.|Možeš izabrati boju.|Tu peux choisir une couleur.|Puedes elegir un color.|Puoi scegliere un colore.`,
ac:`Spordan sonra duş almak istiyorum.|Nach dem Sport möchte ich duschen.|I want to have a shower after sport.|Poslije sporta želim se tuširati.|Après le sport, je veux prendre une douche.|Después del deporte quiero ducharme.|Dopo lo sport voglio fare la doccia.
Çocuk tek başına giyinebiliyor.|Das Kind kann sich allein anziehen.|The child can get dressed alone.|Dijete se može samo obući.|L'enfant sait s'habiller tout seul.|El niño sabe vestirse solo.|Il bambino sa vestirsi da solo.
Doktorda soyunmam gerekti.|Beim Arzt musste ich mich ausziehen.|I had to get undressed at the doctor's.|Kod doktora sam se morao svući.|Chez le médecin, j'ai dû me déshabiller.|En el médico tuve que desvestirme.|Dal medico ho dovuto spogliarmi.
Ellerimi yıkamam lazım.|Ich muss mir die Hände waschen.|I have to wash my hands.|Moram oprati ruke.|Je dois me laver les mains.|Me tengo que lavar las manos.|Mi devo lavare le mani.
Yarın erken uyanmam lazım.|Morgen muss ich früh aufwachen.|I have to wake up early tomorrow.|Sutra se moram rano probuditi.|Demain, je dois me réveiller tôt.|Mañana tengo que despertarme temprano.|Domani devo svegliarmi presto.
Yürüyebiliriz, uzak değil.|Wir können zu Fuß gehen, es ist nicht weit.|We can walk, it isn't far.|Možemo hodati, nije daleko.|Nous pouvons marcher, ce n'est pas loin.|Podemos caminar, no está lejos.|Possiamo camminare, non è lontano.
Cumartesi alışveriş yapmak istiyoruz.|Am Samstag wollen wir einkaufen.|We want to go shopping on Saturday.|U subotu želimo ići u kupovinu.|Samedi, nous voulons faire les courses.|El sábado queremos ir de compras.|Sabato vogliamo fare la spesa.
Saat altıda buluşabiliriz.|Wir können uns um sechs treffen.|We can meet at six.|Možemo se sresti u šest.|Nous pouvons nous retrouver à six heures.|Podemos encontrarnos a las seis.|Possiamo incontrarci alle sei.
Hafta sonu büyükannemi ziyaret etmek istiyorum.|Ich will am Wochenende meine Oma besuchen.|I want to visit my grandma at the weekend.|Za vikend želim posjetiti nanu.|Ce week-end, je veux rendre visite à ma grand-mère.|El fin de semana quiero visitar a mi abuela.|Nel fine settimana voglio visitare mia nonna.
Komşuları da davet etmek istiyoruz.|Wir möchten auch die Nachbarn einladen.|We also want to invite the neighbours.|Želimo pozvati i komšije.|Nous voulons aussi inviter les voisins.|También queremos invitar a los vecinos.|Vogliamo invitare anche i vicini.
Doğum gününü kutlamak istiyoruz.|Wir wollen deinen Geburtstag feiern.|We want to celebrate your birthday.|Želimo slaviti tvoj rođendan.|Nous voulons fêter ton anniversaire.|Queremos celebrar tu cumpleaños.|Vogliamo festeggiare il tuo compleanno.
Bu akşam televizyon izlemek istiyorum.|Heute Abend möchte ich fernsehen.|I want to watch TV tonight.|Večeras želim gledati televiziju.|Ce soir, je veux regarder la télé.|Esta noche quiero ver la tele.|Stasera voglio guardare la TV.
Beni dinlemen lazım.|Du musst mir gut zuhören.|You have to listen to me.|Moraš me slušati.|Tu dois m'écouter.|Me tienes que escuchar.|Mi devi ascoltare.
Burada sigara içmek yasak.|Hier ist es verboten zu rauchen.|It is forbidden to smoke here.|Ovdje je zabranjeno pušiti.|Il est interdit de fumer ici.|Está prohibido fumar aquí.|È vietato fumare qui.
İşten sonra dinlenmek istiyorum.|Nach der Arbeit will ich mich ausruhen.|I want to rest after work.|Poslije posla želim se odmarati.|Après le travail, je veux me reposer.|Después del trabajo quiero descansar.|Dopo il lavoro voglio riposarmi.
Ekmeği kesebilir misin?|Kannst du das Brot schneiden?|Can you cut the bread?|Možeš li rezati hljeb?|Tu peux couper le pain ?|¿Puedes cortar el pan?|Puoi tagliare il pane?
Bisikletimi onarabilir misiniz?|Können Sie mein Fahrrad reparieren?|Can you repair my bicycle?|Možete li popraviti moj bicikl?|Vous pouvez réparer mon vélo ?|¿Puede reparar mi bicicleta?|Può riparare la mia bicicletta?
Bebek ağlamaya başlıyor.|Das Baby fängt an zu weinen.|The baby is starting to cry.|Beba počinje plakati.|Le bébé commence à pleurer.|El bebé empieza a llorar.|Il bebè comincia a piangere.
Dikkat et, merdivenden düşebilirsin!|Vorsicht, du kannst von der Leiter fallen!|Careful, you can fall off the ladder!|Pazi, možeš pasti s ljestava!|Attention, tu peux tomber de l'échelle !|¡Cuidado, te puedes caer de la escalera!|Attento, puoi cadere dalla scala!
Acele etmemiz lazım, tren beklemez.|Wir müssen uns beeilen, der Zug wartet nicht.|We have to hurry, the train won't wait.|Moramo žuriti, voz ne čeka.|Il faut se dépêcher, le train n'attend pas.|Hay que darse prisa, el tren no espera.|Bisogna sbrigarsi, il treno non aspetta.`,
ad:`Onu sık sık görüyorum.|Ich sehe ihn oft.|I often see him.|Često ga viđam.|Je le vois souvent.|Lo veo a menudo.|Lo vedo spesso.
Nadiren et yerim.|Ich esse selten Fleisch.|I rarely eat meat.|Rijetko jedem meso.|Je mange rarement de la viande.|Rara vez como carne.|Mangio raramente la carne.
Genellikle altıda kalkarım.|Normalerweise stehe ich um sechs auf.|I usually get up at six.|Obično ustajem u šest.|D'habitude, je me lève à six heures.|Normalmente me levanto a las seis.|Di solito mi alzo alle sei.
Tren çoktan gitti.|Der Zug ist schon weg.|The train has already left.|Voz je već otišao.|Le train est déjà parti.|El tren ya ha salido.|Il treno è già partito.
Hâlâ uyuyor musun?|Schläfst du noch?|Are you still asleep?|Spavaš li još?|Tu dors encore ?|¿Todavía duermes?|Dormi ancora?
Sadece beş avrom var.|Ich habe nur fünf Euro.|I only have five euros.|Imam samo pet eura.|J'ai seulement cinq euros.|Solo tengo cinco euros.|Ho solo cinque euro.
Ayrıca Almanca da konuşuyorum.|Ich spreche auch Deutsch.|I also speak German.|Govorim također njemački.|Je parle aussi allemand.|También hablo alemán.|Parlo anche tedesco.
Hemen gelmen lazım!|Du musst sofort kommen!|You must come immediately!|Moraš odmah doći!|Tu dois venir tout de suite !|¡Tienes que venir enseguida!|Devi venire subito!
Yakında tatil var.|Bald ist Urlaub.|The holidays are coming soon.|Uskoro je odmor.|C'est bientôt les vacances.|Pronto son las vacaciones.|Tra poco ci sono le vacanze.
Birlikte yemek yapıyoruz.|Wir kochen zusammen.|We are cooking together.|Kuhamo zajedno.|Nous cuisinons ensemble.|Cocinamos juntos.|Cuciniamo insieme.
Evde kalıyorum çünkü hastayım.|Ich bleibe zu Hause, weil ich krank bin.|I'm staying at home because I'm ill.|Ostajem kod kuće jer sam bolestan.|Je reste à la maison parce que je suis malade.|Me quedo en casa porque estoy enfermo.|Resto a casa perché sono malato.
Eğer yağmur yağarsa evde kalırız.|Wir bleiben zu Hause, wenn es regnet.|We'll stay at home if it rains.|Ostajemo kod kuće ako pada kiša.|Nous restons à la maison s'il pleut.|Nos quedamos en casa si llueve.|Restiamo a casa se piove.
Hastayım, bu yüzden gelemiyorum.|Ich bin krank, deshalb komme ich nicht.|I'm ill, so I can't come.|Bolestan sam, zato ne dolazim.|Je suis malade, donc je ne viens pas.|Estoy enfermo, por eso no voy.|Sono malato, quindi non vengo.
Önce yemek yeriz, ondan sonra gideriz.|Erst essen wir, dann gehen wir.|First we eat, then we go.|Prvo jedemo, onda idemo.|D'abord nous mangeons, puis nous partons.|Primero comemos, luego nos vamos.|Prima mangiamo, poi andiamo.
Neredeyse hazırım.|Ich bin fast fertig.|I'm almost ready.|Skoro sam gotov.|Je suis presque prêt.|Estoy casi listo.|Sono quasi pronto.
Daha fazla zamana ihtiyacım var.|Ich brauche mehr Zeit.|I need more time.|Treba mi više vremena.|Il me faut plus de temps.|Necesito más tiempo.|Ho bisogno di più tempo.
Daha az şeker yemelisin.|Du solltest weniger Zucker essen.|You should eat less sugar.|Trebaš jesti manje šećera.|Tu devrais manger moins de sucre.|Deberías comer menos azúcar.|Dovresti mangiare meno zucchero.
Yeterince paramız var.|Wir haben genug Geld.|We have enough money.|Imamo dovoljno novca.|Nous avons assez d'argent.|Tenemos bastante dinero.|Abbiamo abbastanza soldi.
Bu aşırı fazla.|Das ist zu viel.|That is too much.|To je previše.|C'est trop.|Eso es demasiado.|Questo è troppo.
Yarın tekrar geleceğim.|Morgen komme ich wieder.|I'll come again tomorrow.|Sutra dolazim ponovo.|Demain, je viens de nouveau.|Mañana vuelvo otra vez.|Domani vengo di nuovo.`,
ae:`Anahtar çantanın içinde.|Der Schlüssel ist in der Tasche.|The key is in the bag.|Ključ je u torbi.|La clé est dans le sac.|La llave está en el bolso.|La chiave è in borsa.
Kitap masanın üstünde.|Das Buch liegt auf dem Tisch.|The book is on the table.|Knjiga je na stolu.|Le livre est sur la table.|El libro está encima de la mesa.|Il libro è sopra il tavolo.
Kedi yatağın altında uyuyor.|Die Katze schläft unter dem Bett.|The cat is sleeping under the bed.|Mačka spava ispod kreveta.|Le chat dort sous le lit.|El gato duerme debajo de la cama.|Il gatto dorme sotto il letto.
Bahçe evin arkasında.|Der Garten ist hinter dem Haus.|The garden is behind the house.|Bašta je iza kuće.|Le jardin est derrière la maison.|El jardín está detrás de la casa.|Il giardino è dietro la casa.
Eczane okulun yanında.|Die Apotheke ist neben der Schule.|The pharmacy is next to the school.|Apoteka je pored škole.|La pharmacie est à côté de l'école.|La farmacia está al lado de la escuela.|La farmacia è accanto alla scuola.
Banka, otel ile park arasında.|Die Bank ist zwischen dem Hotel und dem Park.|The bank is between the hotel and the park.|Banka je između hotela i parka.|La banque est entre l'hôtel et le parc.|El banco está entre el hotel y el parque.|La banca è tra l'albergo e il parco.
İstasyon otelin karşısında.|Der Bahnhof ist gegenüber dem Hotel.|The station is opposite the hotel.|Stanica je preko puta hotela.|La gare est en face de l'hôtel.|La estación está enfrente del hotel.|La stazione è di fronte all'albergo.
Banyo yukarıda.|Das Bad ist oben.|The bathroom is upstairs.|Kupatilo je gore.|La salle de bains est en haut.|El baño está arriba.|Il bagno è di sopra.
Mutfak aşağıda.|Die Küche ist unten.|The kitchen is downstairs.|Kuhinja je dolje.|La cuisine est en bas.|La cocina está abajo.|La cucina è di sotto.
Çocuklar dışarıda oynuyor.|Die Kinder spielen draußen.|The children are playing outside.|Djeca se igraju vani.|Les enfants jouent dehors.|Los niños juegan fuera.|I bambini giocano fuori.
İçerisi sıcak.|Hier drinnen ist es warm.|It's warm inside.|Unutra je toplo.|Il fait chaud à l'intérieur.|Dentro hace calor.|Dentro fa caldo.
Her yerde insanlar vardı.|Überall waren Menschen.|There were people everywhere.|Svuda su bili ljudi.|Il y avait des gens partout.|Había gente en todas partes.|C'era gente dappertutto.
Anahtar hiçbir yerde yok.|Der Schlüssel ist nirgendwo.|The key is nowhere to be found.|Ključa nema nigdje.|La clé n'est nulle part.|La llave no está en ninguna parte.|La chiave non è da nessuna parte.
Köşede bir fırın var.|An der Ecke ist eine Bäckerei.|There is a bakery on the corner.|Na uglu je pekara.|Il y a une boulangerie au coin.|Hay una panadería en la esquina.|C'è una panetteria all'angolo.
Masa ortada duruyor.|Der Tisch steht in der Mitte.|The table is in the middle.|Sto je u sredini.|La table est au milieu.|La mesa está en el centro.|Il tavolo è al centro.
Yarın geri gelmem lazım.|Morgen muss ich zurückkommen.|I have to come back tomorrow.|Moram se sutra vratiti.|Je dois revenir demain.|Tengo que volver mañana.|Devo tornare domani.
Rüzgâr kuzeyden geliyor.|Der Wind kommt aus dem Norden.|The wind is coming from the north.|Vjetar dolazi sa sjevera.|Le vent vient du nord.|El viento viene del norte.|Il vento viene da nord.
Güneyde hava daha sıcak.|Im Süden ist es wärmer.|It's warmer in the south.|Na jugu je toplije.|Il fait plus chaud dans le sud.|Hace más calor en el sur.|Fa più caldo a sud.
Güneş doğudan doğar.|Die Sonne geht im Osten auf.|The sun rises in the east.|Sunce izlazi na istoku.|Le soleil se lève à l'est.|El sol sale por el este.|Il sole sorge a est.
Güneş batıdan batar.|Die Sonne geht im Westen unter.|The sun sets in the west.|Sunce zalazi na zapadu.|Le soleil se couche à l'ouest.|El sol se pone por el oeste.|Il sole tramonta a ovest.`,
af:`Buradan binebilirsiniz.|Sie können hier einsteigen.|You can get on here.|Ovdje možete ući.|Vous pouvez monter ici.|Puede subir aquí.|Può salire qui.
Bir sonraki durakta inmem lazım.|Ich muss an der nächsten Haltestelle aussteigen.|I have to get off at the next stop.|Moram izaći na sljedećoj stanici.|Je dois descendre au prochain arrêt.|Tengo que bajar en la próxima parada.|Devo scendere alla prossima fermata.
Münih'te aktarma yapmanız gerekiyor.|In München müssen Sie umsteigen.|You have to change trains in Munich.|U Minhenu morate presjedati.|À Munich, vous devez changer de train.|En Múnich tiene que hacer transbordo.|A Monaco deve cambiare treno.
Peron çok kalabalık.|Der Bahnsteig ist sehr voll.|The platform is very crowded.|Peron je veoma pun.|Le quai est plein de monde.|El andén está muy lleno.|Il binario è molto affollato.
Tramvay beş dakikada bir geliyor.|Die Straßenbahn kommt alle fünf Minuten.|The tram comes every five minutes.|Tramvaj dolazi svakih pet minuta.|Le tramway passe toutes les cinq minutes.|El tranvía pasa cada cinco minutos.|Il tram passa ogni cinque minuti.
Metro hızlı.|Die U-Bahn ist schnell.|The underground is fast.|Metro je brz.|Le métro est rapide.|El metro es rápido.|La metropolitana è veloce.
Trafik ışığı kırmızı.|Die Ampel ist rot.|The traffic light is red.|Semafor je crven.|Le feu est rouge.|El semáforo está en rojo.|Il semaforo è rosso.
Otoyolda trafik sıkışıklığı var.|Auf der Autobahn ist ein Stau.|There is a traffic jam on the motorway.|Na autoputu je saobraćajna gužva.|Il y a un embouteillage sur l'autoroute.|Hay un atasco en la autopista.|C'è un ingorgo in autostrada.
Dün burada bir kaza oldu.|Gestern war hier ein Unfall.|There was an accident here yesterday.|Jučer je ovdje bila nesreća.|Hier, il y a eu un accident ici.|Ayer hubo un accidente aquí.|Ieri qui c'è stato un incidente.
Ehliyetim nerede?|Wo ist mein Führerschein?|Where is my driving licence?|Gdje je moja vozačka dozvola?|Où est mon permis de conduire ?|¿Dónde está mi carné de conducir?|Dov'è la mia patente?
Yakınlarda benzin istasyonu var mı?|Gibt es hier in der Nähe eine Tankstelle?|Is there a petrol station near here?|Je li ovdje blizu neka benzinska pumpa?|Il y a une station-service près d'ici ?|¿Hay una gasolinera cerca?|C'è un distributore di benzina qui vicino?
Park yeri arıyoruz.|Wir suchen einen Parkplatz.|We are looking for a car park.|Tražimo parking.|Nous cherchons un parking.|Buscamos un aparcamiento.|Cerchiamo un parcheggio.
Otoyol bugün boş.|Die Autobahn ist heute leer.|The motorway is empty today.|Autoput je danas prazan.|L'autoroute est vide aujourd'hui.|La autopista está vacía hoy.|L'autostrada oggi è vuota.
Bu kavşak tehlikeli.|Diese Kreuzung ist gefährlich.|This crossroads is dangerous.|Ova raskrsnica je opasna.|Ce carrefour est dangereux.|Este cruce es peligroso.|Questo incrocio è pericoloso.
Kaldırım çok dar.|Der Bürgersteig ist sehr schmal.|The pavement is very narrow.|Trotoar je veoma uzak.|Le trottoir est très étroit.|La acera es muy estrecha.|Il marciapiede è molto stretto.
Lastik patlak.|Der Reifen ist platt.|The tyre is flat.|Guma je probušena.|Le pneu est crevé.|El neumático está pinchado.|La gomma è bucata.
Sefer saatleri internette var.|Der Fahrplan steht im Internet.|The timetable is on the internet.|Red vožnje je na internetu.|L'horaire est sur internet.|El horario está en internet.|L'orario è su internet.
Bu koltuk boş mu?|Ist dieser Sitzplatz frei?|Is this seat free?|Da li je ovo sjedište slobodno?|Ce siège est libre ?|¿Está libre este asiento?|Questo posto è libero?
Bu doğru yön mü?|Ist das die richtige Richtung?|Is this the right direction?|Je li ovo pravi smjer?|C'est la bonne direction ?|¿Es este el sentido correcto?|È la direzione giusta?
Burada sağa dönmen lazım.|Hier musst du rechts abbiegen.|You have to turn right here.|Ovdje moraš skrenuti desno.|Ici, tu dois tourner à droite.|Aquí tienes que girar a la derecha.|Qui devi girare a destra.`,
ag:`Grip çok bulaşıcı.|Die Grippe ist sehr ansteckend.|The flu is very contagious.|Gripa je veoma zarazna.|La grippe est très contagieuse.|La gripe es muy contagiosa.|L'influenza è molto contagiosa.
Sadece bir soğuk algınlığı.|Es ist nur eine Erkältung.|It's only a cold.|To je samo prehlada.|C'est seulement un rhume.|Es solo un resfriado.|È solo un raffreddore.
Öksürük gece daha kötü.|Der Husten ist nachts schlimmer.|The cough is worse at night.|Kašalj je gori noću.|La toux est pire la nuit.|La tos es peor por la noche.|La tosse è peggiore di notte.
Bu bir alerji.|Das ist eine Allergie.|That is an allergy.|To je alergija.|C'est une allergie.|Es una alergia.|È un'allergia.
Bu ilaç için reçete gerekiyor.|Für dieses Medikament brauchen Sie ein Rezept.|You need a prescription for this medicine.|Za ovaj lijek vam treba recept.|Il vous faut une ordonnance pour ce médicament.|Para este medicamento necesita una receta.|Per questa medicina serve la ricetta.
Sabah bir hap yeter.|Morgens reicht eine Tablette.|One tablet in the morning is enough.|Ujutro je dovoljna jedna tableta.|Un comprimé le matin suffit.|Una pastilla por la mañana es suficiente.|Basta una compressa la mattina.
Yara derin değil.|Die Wunde ist nicht tief.|The wound is not deep.|Rana nije duboka.|La blessure n'est pas profonde.|La herida no es profunda.|La ferita non è profonda.
Bir yara bandına ihtiyacım var.|Ich brauche ein Pflaster.|I need a plaster.|Treba mi flaster.|J'ai besoin d'un pansement.|Necesito una tirita.|Ho bisogno di un cerotto.
Parmağında kan var.|Da ist Blut an deinem Finger.|There is blood on your finger.|Na tvom prstu je krv.|Il y a du sang sur ton doigt.|Hay sangre en tu dedo.|C'è sangue sul tuo dito.
Şiddetli baş ağrım var.|Ich habe starke Kopfschmerzen.|I have a bad headache.|Imam jaku glavobolju.|J'ai un fort mal de tête.|Tengo un fuerte dolor de cabeza.|Ho un forte mal di testa.
Diş ağrım var.|Ich habe Zahnschmerzen.|I have toothache.|Imam zubobolju.|J'ai mal aux dents.|Tengo dolor de muelas.|Ho mal di denti.
Acil servis nerede?|Wo ist die Notaufnahme?|Where is the emergency department?|Gdje je hitna pomoć?|Où sont les urgences ?|¿Dónde están las urgencias?|Dov'è il pronto soccorso?
Ambulans yolda.|Der Krankenwagen ist unterwegs.|The ambulance is on its way.|Vozilo hitne pomoći je na putu.|L'ambulance est en route.|La ambulancia está en camino.|L'ambulanza sta arrivando.
Hasta bekleme odasında.|Der Patient ist im Wartezimmer.|The patient is in the waiting room.|Pacijent je u čekaonici.|Le patient est dans la salle d'attente.|El paciente está en la sala de espera.|Il paziente è in sala d'attesa.
Muayene yarın saat dokuzda.|Die Untersuchung ist morgen um neun.|The check-up is tomorrow at nine.|Pregled je sutra u devet.|L'examen médical est demain à neuf heures.|La revisión es mañana a las nueve.|La visita medica è domani alle nove.
Ameliyat başarılı geçti.|Die Operation war erfolgreich.|The operation was successful.|Operacija je uspjela.|L'opération a réussi.|La operación ha sido un éxito.|L'operazione è riuscita.
Ablam hamile.|Meine Schwester ist schwanger.|My sister is pregnant.|Moja sestra je trudna.|Ma sœur est enceinte.|Mi hermana está embarazada.|Mia sorella è incinta.
Aşı ücretsiz.|Die Impfung ist kostenlos.|The vaccination is free.|Vakcina je besplatna.|Le vaccin est gratuit.|La vacuna es gratis.|Il vaccino è gratuito.
Bu acı verecek mi?|Wird das wehtun?|Will it hurt?|Hoće li to boljeti?|Ça va faire mal ?|¿Me va a doler?|Mi può fare male?
Boğazım ağrıyor.|Mir tut der Hals weh.|My throat hurts.|Boli me grlo.|J'ai mal à la gorge.|Me duele la garganta.|Mi fa male la gola.`,
ah:`Tuvalet nerede?|Wo ist die Toilette?|Where is the toilet?|Gdje je toalet?|Où sont les toilettes ?|¿Dónde está el servicio?|Dov'è il gabinetto?
Duş bozuk.|Die Dusche ist kaputt.|The shower is broken.|Tuš je pokvaren.|La douche est cassée.|La ducha está rota.|La doccia è rotta.
Balkon çok büyük.|Der Balkon ist sehr groß.|The balcony is very big.|Balkon je veoma velik.|Le balcon est très grand.|El balcón es muy grande.|Il balcone è molto grande.
Bahçe çok güzel.|Der Garten ist sehr schön.|The garden is very beautiful.|Bašta je veoma lijepa.|Le jardin est très beau.|El jardín es muy bonito.|Il giardino è molto bello.
Oturma odası çok aydınlık.|Das Wohnzimmer ist sehr hell.|The living room is very bright.|Dnevna soba je veoma svijetla.|Le salon est très clair.|El salón es muy luminoso.|Il soggiorno è molto luminoso.
Yatak odası küçük ama sessiz.|Das Schlafzimmer ist klein, aber ruhig.|The bedroom is small but quiet.|Spavaća soba je mala, ali mirna.|La chambre à coucher est petite mais calme.|El dormitorio es pequeño pero tranquilo.|La camera da letto è piccola ma tranquilla.
Kanepe yeni.|Das Sofa ist neu.|The sofa is new.|Kauč je nov.|Le canapé est neuf.|El sofá es nuevo.|Il divano è nuovo.
Bu yastık çok sert.|Dieses Kissen ist zu hart.|This pillow is too hard.|Ovaj jastuk je pretvrd.|Cet oreiller est trop dur.|Esta almohada es demasiado dura.|Questo cuscino è troppo duro.
Yorgan çok sıcak tutuyor.|Die Bettdecke ist sehr warm.|The duvet is very warm.|Jorgan je veoma topao.|La couette est très chaude.|El edredón abriga mucho.|Il piumone è molto caldo.
Halıyı temizlemem lazım.|Ich muss den Teppich reinigen.|I have to clean the carpet.|Moram očistiti tepih.|Je dois nettoyer le tapis.|Tengo que limpiar la alfombra.|Devo pulire il tappeto.
Duvar beyaz.|Die Wand ist weiß.|The wall is white.|Zid je bijel.|Le mur est blanc.|La pared es blanca.|Il muro è bianco.
Kalorifer çalışmıyor.|Die Heizung funktioniert nicht.|The heating isn't working.|Grijanje ne radi.|Le chauffage ne marche pas.|La calefacción no funciona.|Il riscaldamento non funziona.
Ocak yeni.|Der Herd ist neu.|The cooker is new.|Šporet je nov.|La cuisinière est neuve.|El fogón es nuevo.|I fornelli sono nuovi.
Dikkat et, fırın sıcak!|Vorsicht, der Backofen ist heiß!|Careful, the oven is hot!|Pazi, rerna je vruća!|Attention, le four est chaud !|¡Cuidado, el horno está caliente!|Attento, il forno è caldo!
Tencere sıcak!|Der Topf ist heiß!|The pot is hot!|Lonac je vruć!|La casserole est chaude !|¡La olla está caliente!|La pentola è calda!
Tava eski.|Die Pfanne ist alt.|The frying pan is old.|Tava je stara.|La poêle est vieille.|La sartén es vieja.|La padella è vecchia.
Elektrik süpürgesi çok gürültülü.|Der Staubsauger ist sehr laut.|The vacuum cleaner is very loud.|Usisivač je veoma glasan.|L'aspirateur est très bruyant.|La aspiradora es muy ruidosa.|L'aspirapolvere è molto rumoroso.
Lütfen ışığı kapat.|Mach bitte das Licht aus.|Please turn off the light.|Molim te, ugasi svjetlo.|Éteins la lumière, s'il te plaît.|Apaga la luz, por favor.|Spegni la luce, per favore.
Ev sahibi yukarıda oturuyor.|Der Vermieter wohnt oben.|The landlord lives upstairs.|Stanodavac živi gore.|Le propriétaire habite en haut.|El casero vive arriba.|Il padrone di casa abita di sopra.
Gelecek ay taşınmak istiyoruz.|Wir wollen nächsten Monat umziehen.|We want to move house next month.|Sljedeći mjesec se želimo preseliti.|Le mois prochain, nous voulons déménager.|Queremos mudarnos el mes que viene.|Il mese prossimo vogliamo traslocare.`,
ai:`Kocası aşçı.|Ihr Ehemann ist Koch.|Her husband is a cook.|Njen muž je kuhar.|Son mari est cuisinier.|Su marido es cocinero.|Suo marito fa il cuoco.
Karısı doktor.|Seine Ehefrau ist Ärztin.|His wife is a doctor.|Njegova supruga je doktorica.|Son épouse est médecin.|Su esposa es médica.|Sua moglie è medico.
Amcam İzmir'de yaşıyor.|Mein Onkel lebt in Izmir.|My uncle lives in Izmir.|Moj amidža živi u Izmiru.|Mon oncle habite à Izmir.|Mi tío vive en Esmirna.|Mio zio abita a Smirne.
Teyzem çok iyi yemek yapar.|Meine Tante kocht sehr gut.|My aunt cooks very well.|Moja tetka odlično kuha.|Ma tante cuisine très bien.|Mi tía cocina muy bien.|Mia zia cucina molto bene.
Kuzenim Viyana'da okuyor.|Mein Cousin studiert in Wien.|My cousin is studying in Vienna.|Moj rođak studira u Beču.|Mon cousin étudie à Vienne.|Mi primo estudia en Viena.|Mio cugino studia a Vienna.
Kız top oynuyor.|Das Mädchen spielt mit dem Ball.|The girl is playing with the ball.|Djevojčica se igra loptom.|La petite fille joue au ballon.|La chica juega con la pelota.|La ragazza gioca con la palla.
Çocuk altı yaşında.|Der Junge ist sechs Jahre alt.|The boy is six years old.|Dječak ima šest godina.|Le garçon a six ans.|El chico tiene seis años.|Il ragazzo ha sei anni.
Bir yetişkin on avro ödüyor.|Ein Erwachsener zahlt zehn Euro.|An adult pays ten euros.|Odrasla osoba plaća deset eura.|Un adulte paie dix euros.|Un adulto paga diez euros.|Un adulto paga dieci euro.
Erkek kardeşim evli.|Mein Bruder ist verheiratet.|My brother is married.|Moj brat je oženjen.|Mon frère est marié.|Mi hermano está casado.|Mio fratello è sposato.
Hâlâ bekârım.|Ich bin noch ledig.|I am still single.|Još sam neoženjen.|Je suis encore célibataire.|Todavía estoy soltero.|Sono ancora celibe.
Boşanmış ve iki çocuğu var.|Er ist geschieden und hat zwei Kinder.|He is divorced and has two children.|On je razveden i ima dvoje djece.|Il est divorcé et a deux enfants.|Está divorciado y tiene dos hijos.|È divorziato e ha due figli.
Yazın evlenmek istiyoruz.|Wir wollen im Sommer heiraten.|We want to get married in summer.|Želimo se vjenčati na ljeto.|Nous voulons nous marier en été.|Queremos casarnos en verano.|Vogliamo sposarci in estate.
Doğum günün ne zaman?|Wann ist dein Geburtstag?|When is your birthday?|Kada je tvoj rođendan?|C'est quand, ton anniversaire ?|¿Cuándo es tu cumpleaños?|Quando è il tuo compleanno?
Yaş önemli değil.|Das Alter ist nicht wichtig.|Age is not important.|Starost nije važna.|L'âge n'est pas important.|La edad no es importante.|L'età non è importante.
Soyadınız nedir?|Wie ist Ihr Nachname?|What is your surname?|Kako glasi vaše prezime?|Quel est votre nom de famille ?|¿Cuál es su apellido?|Qual è il Suo cognome?
Seni daha iyi tanımak istiyorum.|Ich möchte dich besser kennenlernen.|I want to get to know you better.|Želim te bolje upoznati.|Je veux mieux te connaître.|Te quiero conocer mejor.|Ti voglio conoscere meglio.
Bu güzel bir sohbetti.|Das war ein gutes Gespräch.|That was a good conversation.|To je bio dobar razgovor.|C'était une bonne conversation.|Fue una buena conversación.|È stata una bella conversazione.
Bana güvenebilirsin.|Du kannst mir vertrauen.|You can trust me.|U mene možeš imati povjerenja.|Tu peux me faire confiance.|Puedes confiar en mí.|Ti puoi fidare di me.
Tartışmak istemiyorum.|Ich will nicht streiten.|I don't want to argue.|Ne želim se svađati.|Je ne veux pas me disputer.|No quiero discutir.|Non voglio litigare.
O burada yabancı.|Er ist hier Ausländer.|He is a foreigner here.|On je ovdje stranac.|Il est étranger ici.|Él es extranjero aquí.|Lui qui è uno straniero.`,
aj:`Bugün hava güzel.|Das Wetter ist heute schön.|The weather is nice today.|Danas je lijepo vrijeme.|Le temps est beau aujourd'hui.|Hoy el tiempo es bueno.|Oggi il tempo è bello.
Bu gece fırtına geliyor.|Heute Nacht kommt ein Sturm.|A storm is coming tonight.|Noćas dolazi oluja.|Une tempête arrive cette nuit.|Esta noche llega una tormenta.|Stanotte arriva una tempesta.
Sis bugün çok yoğun.|Der Nebel ist heute sehr dicht.|The fog is very thick today.|Magla je danas veoma gusta.|Le brouillard est très épais aujourd'hui.|La niebla es muy densa hoy.|La nebbia oggi è molto fitta.
Bugün bir derece daha sıcak.|Es ist heute ein Grad wärmer.|It is one degree warmer today.|Danas je jedan stepen toplije.|Il fait un degré de plus aujourd'hui.|Hoy hace un grado más.|Oggi c'è un grado in più.
Göl çok derin.|Der See ist sehr tief.|The lake is very deep.|Jezero je veoma duboko.|Le lac est très profond.|El lago es muy profundo.|Il lago è molto profondo.
Ada küçük ama güzel.|Die Insel ist klein, aber schön.|The island is small but beautiful.|Ostrvo je malo, ali lijepo.|L'île est petite mais belle.|La isla es pequeña pero bonita.|L'isola è piccola ma bella.
Ay bu gece çok parlak.|Der Mond ist heute Nacht sehr hell.|The moon is very bright tonight.|Mjesec je noćas veoma sjajan.|La lune est très claire cette nuit.|La luna brilla mucho esta noche.|La luna è molto luminosa stanotte.
Gökyüzünde bir yıldız var.|Am Himmel ist ein Stern.|There is a star in the sky.|Na nebu je zvijezda.|Il y a une étoile dans le ciel.|Hay una estrella en el cielo.|C'è una stella nel cielo.
Dünya küçük.|Die Welt ist klein.|The world is small.|Svijet je mali.|Le monde est petit.|El mundo es pequeño.|Il mondo è piccolo.
Çevreyi korumalıyız.|Wir müssen die Umwelt schützen.|We must protect the environment.|Moramo čuvati okoliš.|Nous devons protéger l'environnement.|Debemos proteger el medio ambiente.|Dobbiamo proteggere l'ambiente.
Çimen ıslak.|Das Gras ist nass.|The grass is wet.|Trava je mokra.|L'herbe est mouillée.|La hierba está mojada.|L'erba è bagnata.
Ağaçtan bir yaprak düşüyor.|Ein Blatt fällt vom Baum.|A leaf is falling from the tree.|Jedan list pada s drveta.|Une feuille tombe de l'arbre.|Una hoja cae del árbol.|Una foglia cade dall'albero.
Ayakkabımda bir taş var.|Ich habe einen Stein im Schuh.|There is a stone in my shoe.|U cipeli mi je kamen.|J'ai une pierre dans ma chaussure.|Tengo una piedra en el zapato.|Ho una pietra nella scarpa.
Ateş hâlâ sıcak.|Das Feuer ist noch heiß.|The fire is still hot.|Vatra je još vruća.|Le feu est encore chaud.|El fuego todavía está caliente.|Il fuoco è ancora caldo.
Koyun çimen yiyor.|Das Schaf frisst Gras.|The sheep is eating grass.|Ovca jede travu.|Le mouton mange de l'herbe.|La oveja come hierba.|La pecora mangia l'erba.
Tavşan havuç yiyor.|Das Kaninchen frisst eine Karotte.|The rabbit is eating a carrot.|Kunić jede mrkvu.|Le lapin mange une carotte.|El conejo come una zanahoria.|Il coniglio mangia una carota.
Mutfakta bir fare var!|In der Küche ist eine Maus!|There is a mouse in the kitchen!|U kuhinji je miš!|Il y a une souris dans la cuisine !|¡Hay un ratón en la cocina!|C'è un topo in cucina!
Ayı ormanda yaşıyor.|Der Bär lebt im Wald.|The bear lives in the forest.|Medvjed živi u šumi.|L'ours vit dans la forêt.|El oso vive en el bosque.|L'orso vive nel bosco.
Arı çiçeğin üstünde.|Die Biene sitzt auf der Blume.|The bee is on the flower.|Pčela je na cvijetu.|L'abeille est sur la fleur.|La abeja está en la flor.|L'ape è sul fiore.
Bir böceğin altı bacağı vardır.|Ein Insekt hat sechs Beine.|An insect has six legs.|Insekt ima šest nogu.|Un insecte a six pattes.|Un insecto tiene seis patas.|Un insetto ha sei zampe.`,
ak:`Toplantı saat onda başlıyor.|Die Besprechung beginnt um zehn.|The meeting starts at ten.|Sastanak počinje u deset.|La réunion commence à dix heures.|La reunión empieza a las diez.|La riunione comincia alle dieci.
Müşteri memnun.|Der Kunde ist zufrieden.|The customer is satisfied.|Klijent je zadovoljan.|Le client est content.|El cliente está contento.|Il cliente è soddisfatto.
Şirketin elli çalışanı var.|Die Firma hat fünfzig Mitarbeiter.|The company has fifty employees.|Firma ima pedeset radnika.|L'entreprise a cinquante employés.|La empresa tiene cincuenta empleados.|L'azienda ha cinquanta dipendenti.
Fabrika şehrin dışında.|Die Fabrik liegt vor der Stadt.|The factory is outside the city.|Fabrika je izvan grada.|L'usine est en dehors de la ville.|La fábrica está fuera de la ciudad.|La fabbrica è fuori città.
Bu görev kolay değil.|Diese Aufgabe ist nicht einfach.|This task is not easy.|Ovaj zadatak nije lagan.|Cette tâche n'est pas facile.|Esta tarea no es fácil.|Questo compito non è facile.
Proje pazartesi başlıyor.|Das Projekt beginnt am Montag.|The project starts on Monday.|Projekat počinje u ponedjeljak.|Le projet commence lundi.|El proyecto empieza el lunes.|Il progetto comincia lunedì.
Vardiyam altıda başlıyor.|Meine Schicht beginnt um sechs.|My shift starts at six.|Moja smjena počinje u šest.|Je prends mon poste à six heures.|Mi turno empieza a las seis.|Il mio turno comincia alle sei.
Şimdi mola var.|Jetzt ist Pause.|It's time for a break now.|Sada je pauza.|Maintenant, c'est la pause.|Ahora hay una pausa.|Adesso c'è la pausa.
Mesleğiniz nedir?|Was ist Ihr Beruf?|What is your profession?|Koje je vaše zanimanje?|Quel est votre métier ?|¿Cuál es su profesión?|Qual è la Sua professione?
Üç aydır işsiz.|Er ist seit drei Monaten arbeitslos.|He has been unemployed for three months.|On je tri mjeseca nezaposlen.|Il est au chômage depuis trois mois.|Está desempleado desde hace tres meses.|È disoccupato da tre mesi.
Daha çok para kazanmak istiyorum.|Ich möchte mehr Geld verdienen.|I want to earn more money.|Želim više zarađivati.|Je veux gagner plus d'argent.|Quiero ganar más dinero.|Voglio guadagnare di più.
İşten ayrılmak istiyor.|Sie will ihre Stelle kündigen.|She wants to resign.|Ona želi dati otkaz.|Elle veut démissionner.|Ella quiere dimitir.|Lei vuole dimettersi.
Staj üç ay sürüyor.|Das Praktikum dauert drei Monate.|The internship lasts three months.|Praksa traje tri mjeseca.|Le stage dure trois mois.|Las prácticas duran tres meses.|Il tirocinio dura tre mesi.
Meslek eğitimi üç yıl sürüyor.|Die Ausbildung dauert drei Jahre.|The training takes three years.|Obuka traje tri godine.|La formation dure trois ans.|La formación dura tres años.|La formazione dura tre anni.
İş ilanı internette.|Die Stellenanzeige steht im Internet.|The job advert is on the internet.|Oglas za posao je na internetu.|L'offre d'emploi est sur internet.|La oferta de trabajo está en internet.|L'annuncio di lavoro è su internet.
İş görüşmesi yarın.|Das Vorstellungsgespräch ist morgen.|The job interview is tomorrow.|Razgovor za posao je sutra.|L'entretien d'embauche est demain.|La entrevista de trabajo es mañana.|Il colloquio di lavoro è domani.
Bu iyi bir örnek.|Das ist ein gutes Beispiel.|This is a good example.|Ovo je dobar primjer.|C'est un bon exemple.|Este es un buen ejemplo.|Questo è un buon esempio.
Bu doğru alet.|Das ist das richtige Werkzeug.|This is the right tool.|Ovo je pravi alat.|C'est le bon outil.|Esta es la herramienta correcta.|Questo è l'attrezzo giusto.
Bu büyük bir sorumluluk.|Das ist eine große Verantwortung.|That is a big responsibility.|To je velika odgovornost.|C'est une grande responsabilité.|Es una gran responsabilidad.|È una grande responsabilità.
İyi bir planımız var.|Wir haben einen guten Plan.|We have a good plan.|Imamo dobar plan.|Nous avons un bon plan.|Tenemos un buen plan.|Abbiamo un buon programma.`,
al:`Bu kule çok yüksek.|Dieser Turm ist sehr hoch.|This tower is very high.|Ovaj toranj je veoma visok.|Cette tour est très haute.|Esta torre es muy alta.|Questa torre è molto alta.
Masa çok alçak.|Der Tisch ist sehr niedrig.|The table is very low.|Sto je veoma nizak.|La table est très basse.|La mesa es muy baja.|Il tavolo è molto basso.
Bavul çok ağır.|Der Koffer ist sehr schwer.|The suitcase is very heavy.|Kofer je veoma težak.|La valise est très lourde.|La maleta es muy pesada.|La valigia è molto pesante.
Sırt çantam hafif.|Mein Rucksack ist leicht.|My backpack is light.|Moj ruksak je lak.|Mon sac à dos est léger.|Mi mochila es ligera.|Il mio zaino è leggero.
Yatak geniş.|Das Bett ist breit.|The bed is wide.|Krevet je širok.|Le lit est large.|La cama es ancha.|Il letto è largo.
Yol çok dar.|Der Weg ist sehr eng.|The path is very narrow.|Put je veoma uzak.|Le chemin est très étroit.|El camino es muy estrecho.|Il sentiero è molto stretto.
Yorgan kalın.|Die Bettdecke ist dick.|The duvet is thick.|Jorgan je debeo.|La couette est épaisse.|El edredón es grueso.|Il piumone è spesso.
Buz henüz ince.|Das Eis ist noch dünn.|The ice is still thin.|Led je još tanak.|La glace est encore mince.|El hielo todavía es delgado.|Il ghiaccio è ancora sottile.
Kuyu çok derin.|Der Brunnen ist sehr tief.|The well is very deep.|Bunar je veoma dubok.|Le puits est très profond.|El pozo es muy profundo.|Il pozzo è molto profondo.
Havlu hâlâ ıslak.|Das Handtuch ist noch nass.|The towel is still wet.|Peškir je još mokar.|La serviette est encore mouillée.|La toalla todavía está mojada.|L'asciugamano è ancora bagnato.
Havlu kuru.|Das Handtuch ist trocken.|The towel is dry.|Peškir je suh.|La serviette est sèche.|La toalla está seca.|L'asciugamano è asciutto.
Araban kirli.|Dein Auto ist schmutzig.|Your car is dirty.|Tvoj auto je prljav.|Ta voiture est sale.|Tu coche está sucio.|La tua macchina è sporca.
Koridor çok karanlık.|Der Flur ist sehr dunkel.|The hallway is very dark.|Hodnik je veoma mračan.|Le couloir est très sombre.|El pasillo es muy oscuro.|Il corridoio è molto buio.
Daire çok aydınlık.|Die Wohnung ist sehr hell.|The flat is very bright.|Stan je veoma svijetao.|L'appartement est très clair.|El piso es muy luminoso.|L'appartamento è molto luminoso.
Ekmek taze.|Das Brot ist frisch.|The bread is fresh.|Hljeb je svjež.|Le pain est frais.|El pan está fresco.|Il pane è fresco.
Bu sos çok acı.|Diese Soße ist sehr scharf.|This sauce is very spicy.|Ovaj sos je veoma ljut.|Cette sauce est très épicée.|Esta salsa es muy picante.|Questa salsa è molto piccante.
Limon ekşidir.|Die Zitrone ist sauer.|The lemon is sour.|Limun je kiseo.|Le citron est acide.|El limón es ácido.|Il limone è aspro.
Hazır mısın?|Bist du bereit?|Are you ready?|Jesi li spreman?|Tu es prêt ?|¿Estás listo?|Sei pronto?
Bu masa serbest mi?|Ist dieser Tisch frei?|Is this table free?|Je li ovaj sto slobodan?|Cette table est libre ?|¿Está libre esta mesa?|Questo tavolo è libero?
Anlaşma hâlâ mümkün.|Eine Einigung ist noch möglich.|An agreement is still possible.|Dogovor je još moguć.|Un accord est encore possible.|Todavía es posible un acuerdo.|Un accordo è ancora possibile.`
};
