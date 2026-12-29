'use strict';
/* Y Kelime — hazır kelimeler. Her satır: Türkçe|Almanca|İngilizce|Fransızca|İspanyolca|İtalyanca|Boşnakça (KW_DIL sırası).
   Kelimenin kimliği konu harfi + satır sırasıdır (a1, a2…) ve kullanıcının ilerlemesi bu kimlikle saklanır:
   satır silme, yer değiştirme, araya ekleme; yeni kelimeyi konunun SONUNA, yeni konuyu listenin sonuna ekle (yazım düzeltmek serbest).
   Her satırın örnek cümlesi cumleler.js'te aynı yerdedir: yeni satıra orada da cümle ekle.
   İsimler tanımlıkla yazılır (der Hund, le chien); Boşnakçada tanımlık yoktur. Aynı dilde aynı kelime ya da aynı Türkçe karşılık iki kez geçmez
   (tests/kelime.spec.js denetler); karışabilecek anlam parantezle ayrılır. */
const KW_DIL=[['de','Almanca','de-DE'],['en','İngilizce','en-GB'],['fr','Fransızca','fr-FR'],['es','İspanyolca','es-ES'],['it','İtalyanca','it-IT'],['bs','Boşnakça','bs-BA']];
const KW_KONU=[
['a','Selamlaşma ve günlük sözler',`merhaba|hallo|hello|salut|hola|ciao|zdravo
günaydın|guten Morgen|good morning|bonjour|buenos días|buongiorno|dobro jutro
iyi akşamlar|guten Abend|good evening|bonsoir|buenas tardes|buonasera|dobro veče
iyi geceler|gute Nacht|good night|bonne nuit|buenas noches|buonanotte|laku noć
hoşça kal|auf Wiedersehen|goodbye|au revoir|adiós|arrivederci|doviđenja
lütfen|bitte|please|s'il vous plaît|por favor|per favore|molim
teşekkür ederim|danke|thank you|merci|gracias|grazie|hvala
rica ederim|gern geschehen|you're welcome|de rien|de nada|prego|nema na čemu
evet|ja|yes|oui|sí|sì|da
hayır|nein|no|non|no|no|ne
özür dilerim|Entschuldigung|sorry|pardon|perdón|scusa|izvini
belki|vielleicht|maybe|peut-être|quizás|forse|možda
tabii ki|natürlich|of course|bien sûr|claro|certo|naravno
yarın görüşürüz|bis morgen|see you tomorrow|à demain|hasta mañana|a domani|vidimo se sutra
nasılsın?|Wie geht's?|How are you?|Comment ça va ?|¿Cómo estás?|Come stai?|Kako si?
anlamıyorum|Ich verstehe nicht|I don't understand|Je ne comprends pas|No entiendo|Non capisco|Ne razumijem
bilmiyorum|Ich weiß nicht|I don't know|Je ne sais pas|No sé|Non lo so|Ne znam
yardım|die Hilfe|help|l'aide|la ayuda|l'aiuto|pomoć
hoş geldin|willkommen|welcome|bienvenue|bienvenido|benvenuto|dobro došao
iyi şanslar|viel Glück|good luck|bonne chance|buena suerte|buona fortuna|sretno`],
['b','Sayılar',`bir|eins|one|un|uno|uno|jedan
iki|zwei|two|deux|dos|due|dva
üç|drei|three|trois|tres|tre|tri
dört|vier|four|quatre|cuatro|quattro|četiri
beş|fünf|five|cinq|cinco|cinque|pet
altı|sechs|six|six|seis|sei|šest
yedi|sieben|seven|sept|siete|sette|sedam
sekiz|acht|eight|huit|ocho|otto|osam
dokuz|neun|nine|neuf|nueve|nove|devet
on|zehn|ten|dix|diez|dieci|deset
on bir|elf|eleven|onze|once|undici|jedanaest
on iki|zwölf|twelve|douze|doce|dodici|dvanaest
yirmi|zwanzig|twenty|vingt|veinte|venti|dvadeset
otuz|dreißig|thirty|trente|treinta|trenta|trideset
kırk|vierzig|forty|quarante|cuarenta|quaranta|četrdeset
elli|fünfzig|fifty|cinquante|cincuenta|cinquanta|pedeset
yüz (100)|hundert|hundred|cent|cien|cento|sto
bin (1000)|tausend|thousand|mille|mil|mille|hiljada
yarım|halb|half|demi|medio|mezzo|pola
birinci|erste|first|premier|primero|primo|prvi`],
['c','Günler ve zaman',`pazartesi|der Montag|Monday|lundi|el lunes|lunedì|ponedjeljak
salı|der Dienstag|Tuesday|mardi|el martes|martedì|utorak
çarşamba|der Mittwoch|Wednesday|mercredi|el miércoles|mercoledì|srijeda
perşembe|der Donnerstag|Thursday|jeudi|el jueves|giovedì|četvrtak
cuma|der Freitag|Friday|vendredi|el viernes|venerdì|petak
cumartesi|der Samstag|Saturday|samedi|el sábado|sabato|subota
pazar (gün)|der Sonntag|Sunday|dimanche|el domingo|domenica|nedjelja
bugün|heute|today|aujourd'hui|hoy|oggi|danas
yarın|morgen|tomorrow|demain|mañana|domani|sutra
dün|gestern|yesterday|hier|ayer|ieri|jučer
şimdi|jetzt|now|maintenant|ahora|adesso|sada
gün|der Tag|day|le jour|el día|il giorno|dan
hafta|die Woche|week|la semaine|la semana|la settimana|sedmica
ay (takvim)|der Monat|month|le mois|el mes|il mese|mjesec
yıl|das Jahr|year|l'année|el año|l'anno|godina
saat (süre)|die Stunde|hour|l'heure|la hora|l'ora|sat
dakika|die Minute|minute|la minute|el minuto|il minuto|minuta
her zaman|immer|always|toujours|siempre|sempre|uvijek
bazen|manchmal|sometimes|parfois|a veces|a volte|ponekad
asla|nie|never|jamais|nunca|mai|nikad`],
['d','Aile ve insanlar',`anne|die Mutter|mother|la mère|la madre|la madre|majka
baba|der Vater|father|le père|el padre|il padre|otac
erkek kardeş|der Bruder|brother|le frère|el hermano|il fratello|brat
kız kardeş|die Schwester|sister|la sœur|la hermana|la sorella|sestra
oğul|der Sohn|son|le fils|el hijo|il figlio|sin
kız evlat|die Tochter|daughter|la fille|la hija|la figlia|kćerka
çocuk|das Kind|child|l'enfant|el niño|il bambino|dijete
büyükanne|die Großmutter|grandmother|la grand-mère|la abuela|la nonna|nana
büyükbaba|der Großvater|grandfather|le grand-père|el abuelo|il nonno|djed
anne ve baba|die Eltern|parents|les parents|los padres|i genitori|roditelji
arkadaş|der Freund|friend|l'ami|el amigo|l'amico|prijatelj
komşu|der Nachbar|neighbour|le voisin|el vecino|il vicino|komšija
adam|der Mann|man|l'homme|el hombre|l'uomo|muškarac
kadın|die Frau|woman|la femme|la mujer|la donna|žena
insanlar|die Leute|people|les gens|la gente|la gente|ljudi
isim|der Name|name|le nom|el nombre|il nome|ime
aile|die Familie|family|la famille|la familia|la famiglia|porodica
misafir|der Gast|guest|l'invité|el invitado|l'ospite|gost
bebek|das Baby|baby|le bébé|el bebé|il bebè|beba
düğün|die Hochzeit|wedding|le mariage|la boda|il matrimonio|svadba`],
['e','Yiyecekler',`ekmek|das Brot|bread|le pain|el pan|il pane|hljeb
peynir|der Käse|cheese|le fromage|el queso|il formaggio|sir
yumurta|das Ei|egg|l'œuf|el huevo|l'uovo|jaje
et|das Fleisch|meat|la viande|la carne|la carne|meso
tavuk|das Hähnchen|chicken|le poulet|el pollo|il pollo|piletina
balık|der Fisch|fish|le poisson|el pescado|il pesce|riba
pirinç|der Reis|rice|le riz|el arroz|il riso|riža
patates|die Kartoffel|potato|la pomme de terre|la patata|la patata|krompir
domates|die Tomate|tomato|la tomate|el tomate|il pomodoro|paradajz
soğan|die Zwiebel|onion|l'oignon|la cebolla|la cipolla|luk
salatalık|die Gurke|cucumber|le concombre|el pepino|il cetriolo|krastavac
elma|der Apfel|apple|la pomme|la manzana|la mela|jabuka
muz|die Banane|banana|la banane|el plátano|la banana|banana
üzüm|die Traube|grape|le raisin|la uva|l'uva|grožđe
tereyağı|die Butter|butter|le beurre|la mantequilla|il burro|maslac
şeker|der Zucker|sugar|le sucre|el azúcar|lo zucchero|šećer
tuz|das Salz|salt|le sel|la sal|il sale|so
çorba|die Suppe|soup|la soupe|la sopa|la zuppa|supa
pasta (kek)|der Kuchen|cake|le gâteau|el pastel|la torta|kolač
sebze|das Gemüse|vegetables|les légumes|la verdura|la verdura|povrće`],
['f','İçecek ve restoran',`su|das Wasser|water|l'eau|el agua|l'acqua|voda
çay|der Tee|tea|le thé|el té|il tè|čaj
kahve|der Kaffee|coffee|le café|el café|il caffè|kafa
süt|die Milch|milk|le lait|la leche|il latte|mlijeko
meyve suyu|der Saft|juice|le jus|el zumo|il succo|sok
kahvaltı|das Frühstück|breakfast|le petit déjeuner|el desayuno|la colazione|doručak
öğle yemeği|das Mittagessen|lunch|le déjeuner|el almuerzo|il pranzo|ručak
akşam yemeği|das Abendessen|dinner|le dîner|la cena|la cena|večera
bardak|das Glas|glass|le verre|el vaso|il bicchiere|čaša
tabak|der Teller|plate|l'assiette|el plato|il piatto|tanjir
bıçak|das Messer|knife|le couteau|el cuchillo|il coltello|nož
çatal|die Gabel|fork|la fourchette|el tenedor|la forchetta|viljuška
kaşık|der Löffel|spoon|la cuillère|la cuchara|il cucchiaio|kašika
hesap (restoran)|die Rechnung|bill|l'addition|la cuenta|il conto|račun
yemek listesi|die Speisekarte|menu|la carte|el menú|il menù|jelovnik
garson|der Kellner|waiter|le serveur|el camarero|il cameriere|konobar
aç|hungrig|hungry|affamé|hambriento|affamato|gladan
susamış|durstig|thirsty|assoiffé|sediento|assetato|žedan
lezzetli|lecker|delicious|délicieux|delicioso|delizioso|ukusan
tatlı (tat)|süß|sweet|sucré|dulce|dolce|sladak`],
['g','Ev ve eşyalar',`ev|das Haus|house|la maison|la casa|la casa|kuća
daire (konut)|die Wohnung|flat|l'appartement|el piso|l'appartamento|stan
oda|das Zimmer|room|la chambre|la habitación|la camera|soba
mutfak|die Küche|kitchen|la cuisine|la cocina|la cucina|kuhinja
banyo|das Badezimmer|bathroom|la salle de bains|el baño|il bagno|kupatilo
kapı|die Tür|door|la porte|la puerta|la porta|vrata
pencere|das Fenster|window|la fenêtre|la ventana|la finestra|prozor
masa|der Tisch|table|la table|la mesa|il tavolo|sto (namještaj)
sandalye|der Stuhl|chair|la chaise|la silla|la sedia|stolica
yatak|das Bett|bed|le lit|la cama|il letto|krevet
dolap|der Schrank|wardrobe|l'armoire|el armario|l'armadio|ormar
lamba|die Lampe|lamp|la lampe|la lámpara|la lampada|lampa
ayna|der Spiegel|mirror|le miroir|el espejo|lo specchio|ogledalo
anahtar|der Schlüssel|key|la clé|la llave|la chiave|ključ
buzdolabı|der Kühlschrank|fridge|le réfrigérateur|la nevera|il frigorifero|frižider
çamaşır makinesi|die Waschmaschine|washing machine|la machine à laver|la lavadora|la lavatrice|veš-mašina
havlu|das Handtuch|towel|la serviette|la toalla|l'asciugamano|peškir
sabun|die Seife|soap|le savon|el jabón|il sapone|sapun
çöp|der Müll|rubbish|les ordures|la basura|la spazzatura|smeće
merdiven|die Treppe|stairs|l'escalier|la escalera|la scala|stepenice`],
['h','Şehir ve yol',`şehir|die Stadt|city|la ville|la ciudad|la città|grad
sokak|die Straße|street|la rue|la calle|la strada|ulica
araba|das Auto|car|la voiture|el coche|la macchina|auto
otobüs|der Bus|bus|le bus|el autobús|l'autobus|autobus
tren|der Zug|train|le train|el tren|il treno|voz
uçak|das Flugzeug|plane|l'avion|el avión|l'aereo|avion
bisiklet|das Fahrrad|bicycle|le vélo|la bicicleta|la bicicletta|bicikl
istasyon|der Bahnhof|station|la gare|la estación|la stazione|stanica
havaalanı|der Flughafen|airport|l'aéroport|el aeropuerto|l'aeroporto|aerodrom
bilet|die Fahrkarte|ticket|le billet|el billete|il biglietto|karta
otel|das Hotel|hotel|l'hôtel|el hotel|l'albergo|hotel
hastane|das Krankenhaus|hospital|l'hôpital|el hospital|l'ospedale|bolnica
eczane|die Apotheke|pharmacy|la pharmacie|la farmacia|la farmacia|apoteka
köprü|die Brücke|bridge|le pont|el puente|il ponte|most
sol|links|left|à gauche|a la izquierda|a sinistra|lijevo
sağ|rechts|right|à droite|a la derecha|a destra|desno
düz (yön)|geradeaus|straight ahead|tout droit|todo recto|sempre dritto|pravo
yakın|nah|near|proche|cerca|vicino|blizu
uzak|weit|far|loin|lejos|lontano|daleko
yolculuk|die Reise|journey|le voyage|el viaje|il viaggio|putovanje`],
['i','Alışveriş ve giysi',`dükkân|das Geschäft|shop|le magasin|la tienda|il negozio|prodavnica
para|das Geld|money|l'argent|el dinero|il denaro|novac
fiyat|der Preis|price|le prix|el precio|il prezzo|cijena
ucuz|billig|cheap|bon marché|barato|economico|jeftin
pahalı|teuer|expensive|cher|caro|costoso|skup
indirim|der Rabatt|discount|la réduction|el descuento|lo sconto|popust
kasa|die Kasse|checkout|la caisse|la caja|la cassa|kasa
poşet|die Tüte|bag|le sac|la bolsa|il sacchetto|kesa
beden (giysi)|die Größe|size|la taille|la talla|la taglia|veličina
gömlek|das Hemd|shirt|la chemise|la camisa|la camicia|košulja
pantolon|die Hose|trousers|le pantalon|los pantalones|i pantaloni|hlače
ayakkabı|der Schuh|shoe|la chaussure|el zapato|la scarpa|cipela
elbise|das Kleid|dress|la robe|el vestido|il vestito|haljina
ceket|die Jacke|jacket|la veste|la chaqueta|la giacca|jakna
şapka|der Hut|hat|le chapeau|el sombrero|il cappello|šešir
çorap|die Socke|sock|la chaussette|el calcetín|il calzino|čarapa
gözlük|die Brille|glasses|les lunettes|las gafas|gli occhiali|naočale
hediye|das Geschenk|gift|le cadeau|el regalo|il regalo|poklon
açık (dükkân)|geöffnet|open|ouvert|abierto|aperto|otvoreno
kapalı (dükkân)|geschlossen|closed|fermé|cerrado|chiuso|zatvoreno`],
['j','Vücut ve sağlık',`baş|der Kopf|head|la tête|la cabeza|la testa|glava
göz|das Auge|eye|l'œil|el ojo|l'occhio|oko
kulak|das Ohr|ear|l'oreille|la oreja|l'orecchio|uho
burun|die Nase|nose|le nez|la nariz|il naso|nos
ağız|der Mund|mouth|la bouche|la boca|la bocca|usta
diş|der Zahn|tooth|la dent|el diente|il dente|zub
saç|das Haar|hair|les cheveux|el pelo|i capelli|kosa
el|die Hand|hand|la main|la mano|la mano|ruka
ayak|der Fuß|foot|le pied|el pie|il piede|stopalo
bacak|das Bein|leg|la jambe|la pierna|la gamba|noga
sırt|der Rücken|back|le dos|la espalda|la schiena|leđa
karın|der Bauch|belly|le ventre|la barriga|la pancia|stomak
kalp|das Herz|heart|le cœur|el corazón|il cuore|srce
doktor|der Arzt|doctor|le médecin|el médico|il medico|doktor
ilaç|das Medikament|medicine|le médicament|el medicamento|la medicina|lijek
ağrı|der Schmerz|pain|la douleur|el dolor|il dolore|bol
ateş (hastalık)|das Fieber|fever|la fièvre|la fiebre|la febbre|temperatura
hasta|krank|ill|malade|enfermo|malato|bolestan
sağlıklı|gesund|healthy|en bonne santé|sano|sano|zdrav
randevu|der Termin|appointment|le rendez-vous|la cita|l'appuntamento|termin`],
['k','Doğa, hava, hayvanlar',`güneş|die Sonne|sun|le soleil|el sol|il sole|sunce
yağmur|der Regen|rain|la pluie|la lluvia|la pioggia|kiša
kar|der Schnee|snow|la neige|la nieve|la neve|snijeg
rüzgâr|der Wind|wind|le vent|el viento|il vento|vjetar
bulut|die Wolke|cloud|le nuage|la nube|la nuvola|oblak
gökyüzü|der Himmel|sky|le ciel|el cielo|il cielo|nebo
deniz|das Meer|sea|la mer|el mar|il mare|more
nehir|der Fluss|river|la rivière|el río|il fiume|rijeka
dağ|der Berg|mountain|la montagne|la montaña|la montagna|planina
orman|der Wald|forest|la forêt|el bosque|il bosco|šuma
ağaç|der Baum|tree|l'arbre|el árbol|l'albero|drvo
çiçek|die Blume|flower|la fleur|la flor|il fiore|cvijet
köpek|der Hund|dog|le chien|el perro|il cane|pas
kedi|die Katze|cat|le chat|el gato|il gatto|mačka
kuş|der Vogel|bird|l'oiseau|el pájaro|l'uccello|ptica
at|das Pferd|horse|le cheval|el caballo|il cavallo|konj
inek|die Kuh|cow|la vache|la vaca|la mucca|krava
yaz (mevsim)|der Sommer|summer|l'été|el verano|l'estate|ljeto
kış|der Winter|winter|l'hiver|el invierno|l'inverno|zima
ilkbahar|der Frühling|spring|le printemps|la primavera|la primavera|proljeće`],
['l','Temel fiiller',`olmak|sein|to be|être|ser|essere|biti
sahip olmak|haben|to have|avoir|tener|avere|imati
yapmak|machen|to do|faire|hacer|fare|uraditi
gitmek|gehen|to go|aller|ir|andare|ići
gelmek|kommen|to come|venir|venir|venire|doći
istemek|wollen|to want|vouloir|querer|volere|htjeti
-ebilmek|können|can|pouvoir|poder|potere|moći
zorunda olmak|müssen|must|devoir|deber|dovere|morati
bilmek|wissen|to know|savoir|saber|sapere|znati
görmek|sehen|to see|voir|ver|vedere|vidjeti
duymak|hören|to hear|entendre|oír|sentire|čuti
konuşmak|sprechen|to speak|parler|hablar|parlare|govoriti
söylemek|sagen|to say|dire|decir|dire|reći
vermek|geben|to give|donner|dar|dare|dati
almak|nehmen|to take|prendre|tomar|prendere|uzeti
bulmak|finden|to find|trouver|encontrar|trovare|naći
sevmek|lieben|to love|aimer|amar|amare|voljeti
anlamak|verstehen|to understand|comprendre|entender|capire|razumjeti
sormak|fragen|to ask|demander|preguntar|chiedere|pitati
cevap vermek|antworten|to answer|répondre|responder|rispondere|odgovoriti`],
['m','Günlük fiiller',`yemek yemek|essen|to eat|manger|comer|mangiare|jesti
içmek|trinken|to drink|boire|beber|bere|piti
uyumak|schlafen|to sleep|dormir|dormir|dormire|spavati
kalkmak|aufstehen|to get up|se lever|levantarse|alzarsi|ustati
çalışmak (iş)|arbeiten|to work|travailler|trabajar|lavorare|raditi
öğrenmek|lernen|to learn|apprendre|aprender|imparare|učiti
okumak|lesen|to read|lire|leer|leggere|čitati
yazmak|schreiben|to write|écrire|escribir|scrivere|pisati
satın almak|kaufen|to buy|acheter|comprar|comprare|kupiti
ödemek|bezahlen|to pay|payer|pagar|pagare|platiti
pişirmek|kochen|to cook|cuisiner|cocinar|cucinare|kuhati
temizlemek|putzen|to clean|nettoyer|limpiar|pulire|čistiti
açmak|öffnen|to open|ouvrir|abrir|aprire|otvoriti
kapatmak|schließen|to close|fermer|cerrar|chiudere|zatvoriti
beklemek|warten|to wait|attendre|esperar|aspettare|čekati
yardım etmek|helfen|to help|aider|ayudar|aiutare|pomoći
aramak (kayıp)|suchen|to look for|chercher|buscar|cercare|tražiti
koşmak|rennen|to run|courir|correr|correre|trčati
oynamak|spielen|to play|jouer|jugar|giocare|igrati
unutmak|vergessen|to forget|oublier|olvidar|dimenticare|zaboraviti`],
['n','Sıfatlar ve renkler',`iyi|gut|good|bon|bueno|buono|dobar
kötü|schlecht|bad|mauvais|malo|cattivo|loš
büyük|groß|big|grand|grande|grande|velik
küçük|klein|small|petit|pequeño|piccolo|mali
yeni|neu|new|nouveau|nuevo|nuovo|nov
eski|alt|old|vieux|viejo|vecchio|star
güzel|schön|beautiful|beau|bonito|bello|lijep
kolay|einfach|easy|facile|fácil|facile|lagan
zor|schwierig|difficult|difficile|difícil|difficile|težak
hızlı|schnell|fast|rapide|rápido|veloce|brz
yavaş|langsam|slow|lent|lento|lento|spor
sıcak|heiß|hot|chaud|caliente|caldo|vruć
soğuk|kalt|cold|froid|frío|freddo|hladan
siyah|schwarz|black|noir|negro|nero|crn
beyaz|weiß|white|blanc|blanco|bianco|bijel
kırmızı|rot|red|rouge|rojo|rosso|crven
mavi|blau|blue|bleu|azul|blu|plav
yeşil|grün|green|vert|verde|verde|zelen
sarı|gelb|yellow|jaune|amarillo|giallo|žut
temiz|sauber|clean|propre|limpio|pulito|čist`],
['o','Soru ve bağlama sözcükleri',`kim|wer|who|qui|quién|chi|ko
ne|was|what|quoi|qué|cosa|šta
nerede|wo|where|où|dónde|dove|gdje
ne zaman|wann|when|quand|cuándo|quando|kada
neden|warum|why|pourquoi|por qué|perché|zašto
nasıl|wie|how|comment|cómo|come|kako
kaç tane|wie viele|how many|combien|cuántos|quanti|koliko
ve|und|and|et|y|e|i
ama|aber|but|mais|pero|ma|ali
ya da|oder|or|ou|o|o|ili
ile|mit|with|avec|con|con|sa
-siz|ohne|without|sans|sin|senza|bez
için|für|for|pour|para|per|za
önce|vor|before|avant|antes|prima|prije
sonra|nach|after|après|después|dopo|poslije
burada|hier|here|ici|aquí|qui|ovdje
orada|dort|there|là-bas|allí|là|tamo
çok|sehr|very|très|muy|molto|veoma
biraz|ein bisschen|a little|un peu|un poco|un po'|malo
hepsi|alles|everything|tout|todo|tutto|sve`],
['p','Okul ve iş',`okul|die Schule|school|l'école|la escuela|la scuola|škola
öğretmen|der Lehrer|teacher|le professeur|el profesor|l'insegnante|nastavnik
öğrenci (okul)|der Schüler|pupil|l'élève|el alumno|l'alunno|učenik
kitap|das Buch|book|le livre|el libro|il libro|knjiga
defter|das Heft|notebook|le cahier|el cuaderno|il quaderno|sveska
tükenmez kalem|der Kugelschreiber|pen|le stylo|el bolígrafo|la penna|hemijska olovka
kâğıt|das Papier|paper|le papier|el papel|la carta|papir
ders|der Unterricht|lesson|le cours|la clase|la lezione|čas
ödev|die Hausaufgabe|homework|les devoirs|los deberes|i compiti|zadaća
sınav|die Prüfung|exam|l'examen|el examen|l'esame|ispit
üniversite|die Universität|university|l'université|la universidad|l'università|univerzitet
dil|die Sprache|language|la langue|el idioma|la lingua|jezik
kelime|das Wort|word|le mot|la palabra|la parola|riječ
soru|die Frage|question|la question|la pregunta|la domanda|pitanje
iş|die Arbeit|job|le travail|el trabajo|il lavoro|posao
patron|der Chef|boss|le patron|el jefe|il capo|šef
iş arkadaşı|der Kollege|colleague|le collègue|el compañero|il collega|kolega
ofis|das Büro|office|le bureau|la oficina|l'ufficio|ured
maaş|das Gehalt|salary|le salaire|el sueldo|lo stipendio|plata
tatil|der Urlaub|holiday|les vacances|las vacaciones|la vacanza|odmor`],
['q','Duygular ve düşünceler',`mutlu|glücklich|happy|heureux|feliz|felice|sretan
üzgün|traurig|sad|triste|triste|triste|tužan
yorgun|müde|tired|fatigué|cansado|stanco|umoran
kızgın|wütend|angry|en colère|enfadado|arrabbiato|ljut
korku|die Angst|fear|la peur|el miedo|la paura|strah
aşk|die Liebe|love|l'amour|el amor|l'amore|ljubav
umut|die Hoffnung|hope|l'espoir|la esperanza|la speranza|nada
rüya|der Traum|dream|le rêve|el sueño|il sogno|san
fikir|die Idee|idea|l'idée|la idea|l'idea|ideja
sorun|das Problem|problem|le problème|el problema|il problema|problem
çözüm|die Lösung|solution|la solution|la solución|la soluzione|rješenje
gerçek|die Wahrheit|truth|la vérité|la verdad|la verità|istina
yalan|die Lüge|lie|le mensonge|la mentira|la bugia|laž
hata|der Fehler|mistake|l'erreur|el error|l'errore|greška
başarı|der Erfolg|success|le succès|el éxito|il successo|uspjeh
deneyim|die Erfahrung|experience|l'expérience|la experiencia|l'esperienza|iskustvo
gelecek|die Zukunft|future|l'avenir|el futuro|il futuro|budućnost
geçmiş|die Vergangenheit|past|le passé|el pasado|il passato|prošlost
düşünmek|denken|to think|penser|pensar|pensare|misliti
hatırlamak|sich erinnern|to remember|se souvenir|recordar|ricordare|sjećati se`],
['r','Resmî işler ve başvuru',`kimlik kartı|der Personalausweis|identity card|la carte d'identité|el carné de identidad|la carta d'identità|lična karta
pasaport|der Reisepass|passport|le passeport|el pasaporte|il passaporto|pasoš
başvuru|der Antrag|application|la demande|la solicitud|la richiesta|zahtjev
form|das Formular|form|le formulaire|el formulario|il modulo|obrazac
imza|die Unterschrift|signature|la signature|la firma|la firma|potpis
adres|die Adresse|address|l'adresse|la dirección|l'indirizzo|adresa
doğum tarihi|das Geburtsdatum|date of birth|la date de naissance|la fecha de nacimiento|la data di nascita|datum rođenja
sözleşme|der Vertrag|contract|le contrat|el contrato|il contratto|ugovor
kira|die Miete|rent|le loyer|el alquiler|l'affitto|kirija
sigorta|die Versicherung|insurance|l'assurance|el seguro|l'assicurazione|osiguranje
vergi|die Steuer|tax|l'impôt|el impuesto|la tassa|porez
banka hesabı|das Bankkonto|bank account|le compte bancaire|la cuenta bancaria|il conto bancario|bankovni račun
devlet dairesi|die Behörde|government office|l'administration|la oficina pública|l'ente pubblico|državna služba
oturma izni|die Aufenthaltserlaubnis|residence permit|le titre de séjour|el permiso de residencia|il permesso di soggiorno|boravišna dozvola
belge|das Dokument|document|le document|el documento|il documento|dokument
son tarih|die Frist|deadline|la date limite|el plazo|la scadenza|rok
yasa|das Gesetz|law|la loi|la ley|la legge|zakon
hak|das Recht|right (law)|le droit|el derecho|il diritto|pravo (zakon)
iş başvurusu|die Bewerbung|job application|la candidature|la solicitud de empleo|la candidatura|prijava za posao
özgeçmiş|der Lebenslauf|CV|le curriculum vitae|el currículum|il curriculum|biografija`],
['s','Aylar ve günün saatleri',`ocak (ay)|der Januar|January|janvier|enero|gennaio|januar
şubat|der Februar|February|février|febrero|febbraio|februar
mart|der März|March|mars|marzo|marzo|mart
nisan|der April|April|avril|abril|aprile|april
mayıs|der Mai|May|mai|mayo|maggio|maj
haziran|der Juni|June|juin|junio|giugno|juni
temmuz|der Juli|July|juillet|julio|luglio|juli
ağustos|der August|August|août|agosto|agosto|august
eylül|der September|September|septembre|septiembre|settembre|septembar
ekim|der Oktober|October|octobre|octubre|ottobre|oktobar
kasım|der November|November|novembre|noviembre|novembre|novembar
aralık|der Dezember|December|décembre|diciembre|dicembre|decembar
sonbahar|der Herbst|autumn|l'automne|el otoño|l'autunno|jesen
hafta sonu|das Wochenende|weekend|le week-end|el fin de semana|il fine settimana|vikend
sabah|der Morgen|morning|le matin|la mañana|la mattina|jutro
öğleden sonra|der Nachmittag|afternoon|l'après-midi|la tarde|il pomeriggio|poslijepodne
gece|die Nacht|night|la nuit|la noche|la notte|noć
gece yarısı|die Mitternacht|midnight|minuit|la medianoche|la mezzanotte|ponoć
erken|früh|early|tôt|temprano|presto|rano
geç|spät|late|tard|tarde|tardi|kasno`],
['t','Daha çok sayı',`on üç|dreizehn|thirteen|treize|trece|tredici|trinaest
on dört|vierzehn|fourteen|quatorze|catorce|quattordici|četrnaest
on beş|fünfzehn|fifteen|quinze|quince|quindici|petnaest
on altı|sechzehn|sixteen|seize|dieciséis|sedici|šesnaest
on yedi|siebzehn|seventeen|dix-sept|diecisiete|diciassette|sedamnaest
on sekiz|achtzehn|eighteen|dix-huit|dieciocho|diciotto|osamnaest
on dokuz|neunzehn|nineteen|dix-neuf|diecinueve|diciannove|devetnaest
altmış|sechzig|sixty|soixante|sesenta|sessanta|šezdeset
yetmiş|siebzig|seventy|soixante-dix|setenta|settanta|sedamdeset
seksen|achtzig|eighty|quatre-vingts|ochenta|ottanta|osamdeset
doksan|neunzig|ninety|quatre-vingt-dix|noventa|novanta|devedeset
sıfır|null|zero|zéro|cero|zero|nula
ikinci|zweite|second|deuxième|segundo|secondo|drugi
üçüncü|dritte|third|troisième|tercero|terzo|treći
sonuncu|letzte|last|dernier|último|ultimo|posljednji
milyon|die Million|million|le million|el millón|il milione|milion
çeyrek|das Viertel|quarter|le quart|el cuarto|il quarto|četvrtina
yüzde|das Prozent|per cent / percent|pour cent|por ciento|per cento|posto
sayı|die Zahl|number|le nombre|el número|il numero|broj
toplam|die Summe|total|la somme|el total|il totale|zbir`],
['u','Spor ve boş zaman',`spor|der Sport|sport|le sport|el deporte|lo sport|sport
futbol|der Fußball|football|le football|el fútbol|il calcio|fudbal
maç|das Spiel|match|le match|el partido|la partita|utakmica
takım|die Mannschaft|team|l'équipe|el equipo|la squadra|tim
kazanmak|gewinnen|to win|gagner|ganar|vincere|pobijediti
kaybetmek|verlieren|to lose|perdre|perder|perdere|izgubiti
yüzmek|schwimmen|to swim|nager|nadar|nuotare|plivati
dans etmek|tanzen|to dance|danser|bailar|ballare|plesati
şarkı söylemek|singen|to sing|chanter|cantar|cantare|pjevati
müzik|die Musik|music|la musique|la música|la musica|muzika
şarkı|das Lied|song|la chanson|la canción|la canzone|pjesma
film|der Film|film|le film|la película|il film|film
sinema|das Kino|cinema|le cinéma|el cine|il cinema|kino
fotoğraf|das Foto|photo|la photo|la foto|la foto|fotografija
park|der Park|park|le parc|el parque|il parco|park
plaj|der Strand|beach|la plage|la playa|la spiaggia|plaža
top|der Ball|ball|le ballon|la pelota|la palla|lopta
hobi|das Hobby|hobby|le passe-temps|la afición|l'hobby|hobi
parti (eğlence)|die Party|party|la fête|la fiesta|la festa|zabava
doğa yürüyüşü yapmak|wandern|to hike|faire de la randonnée|hacer senderismo|fare escursioni|planinariti`],
['v','Telefon ve bilgisayar',`cep telefonu|das Handy|mobile phone|le portable|el móvil|il cellulare|mobitel
bilgisayar|der Computer|computer|l'ordinateur|el ordenador|il computer|računar
internet|das Internet|internet|internet|internet|internet|internet
şifre|das Passwort|password|le mot de passe|la contraseña|la password|lozinka
e-posta|die E-Mail|email|l'e-mail|el correo electrónico|l'e-mail|e-mail
mesaj|die Nachricht|message|le message|el mensaje|il messaggio|poruka
ekran|der Bildschirm|screen|l'écran|la pantalla|lo schermo|ekran
batarya|der Akku|battery|la batterie|la batería|la batteria|baterija
şarj aleti|das Ladegerät|charger|le chargeur|el cargador|il caricatore|punjač
uygulama|die App|app|l'application|la aplicación|l'app|aplikacija
dosya|die Datei|file|le fichier|el archivo|il file|datoteka
yazıcı|der Drucker|printer|l'imprimante|la impresora|la stampante|štampač
televizyon|der Fernseher|television|la télévision|la televisión|la televisione|televizor
haberler|die Nachrichten|news|les informations|las noticias|le notizie|vijesti
gazete|die Zeitung|newspaper|le journal|el periódico|il giornale|novine
telefonla aramak|anrufen|to call|appeler|llamar|chiamare|nazvati
göndermek|schicken|to send|envoyer|enviar|inviare|poslati
indirmek (dosya)|herunterladen|to download|télécharger|descargar|scaricare|preuzeti
bağlantı|die Verbindung|connection|la connexion|la conexión|la connessione|veza
bozuk|kaputt|broken|cassé|roto|rotto|pokvaren`],
['w','Meslekler',`avukat|der Rechtsanwalt|lawyer|l'avocat|el abogado|l'avvocato|advokat
mühendis|der Ingenieur|engineer|l'ingénieur|el ingeniero|l'ingegnere|inženjer
hemşire|die Krankenschwester|nurse|l'infirmière|la enfermera|l'infermiera|medicinska sestra
polis memuru|der Polizist|police officer|le policier|el policía|il poliziotto|policajac
aşçı|der Koch|cook|le cuisinier|el cocinero|il cuoco|kuhar
şoför|der Fahrer|driver|le chauffeur|el conductor|l'autista|vozač
kuaför|der Friseur|hairdresser|le coiffeur|el peluquero|il parrucchiere|frizer
fırıncı|der Bäcker|baker|le boulanger|el panadero|il fornaio|pekar
satıcı|der Verkäufer|salesperson|le vendeur|el vendedor|il venditore|prodavač
çiftçi|der Bauer|farmer|l'agriculteur|el agricultor|il contadino|poljoprivrednik
elektrikçi|der Elektriker|electrician|l'électricien|el electricista|l'elettricista|električar
tamirci|der Mechaniker|mechanic|le mécanicien|el mecánico|il meccanico|mehaničar
itfaiyeci|der Feuerwehrmann|firefighter|le pompier|el bombero|il pompiere|vatrogasac
diş hekimi|der Zahnarzt|dentist|le dentiste|el dentista|il dentista|zubar
mimar|der Architekt|architect|l'architecte|el arquitecto|l'architetto|arhitekta
gazeteci|der Journalist|journalist|le journaliste|el periodista|il giornalista|novinar
sanatçı|der Künstler|artist|l'artiste|el artista|l'artista|umjetnik
pilot|der Pilot|pilot|le pilote|el piloto|il pilota|pilot
işçi|der Arbeiter|worker|l'ouvrier|el obrero|l'operaio|radnik
emekli|der Rentner|pensioner|le retraité|el jubilado|il pensionato|penzioner`],
['x','İnsanı ve eşyayı anlatmak',`genç|jung|young|jeune|joven|giovane|mlad
uzun|lang|long|long|largo|lungo|dug
kısa|kurz|short|court|corto|corto|kratak
güçlü|stark|strong|fort|fuerte|forte|jak
zayıf (güçsüz)|schwach|weak|faible|débil|debole|slab
zengin|reich|rich|riche|rico|ricco|bogat
fakir|arm|poor|pauvre|pobre|povero|siromašan
nazik|freundlich|kind|gentil|amable|gentile|ljubazan
akıllı|klug|clever|intelligent|inteligente|intelligente|pametan
komik|lustig|funny|drôle|divertido|divertente|smiješan
sıkıcı|langweilig|boring|ennuyeux|aburrido|noioso|dosadan
ilginç|interessant|interesting|intéressant|interesante|interessante|zanimljiv
önemli|wichtig|important|important|importante|importante|važan
doğru|richtig|correct|correct|correcto|corretto|tačan
yanlış|falsch|wrong|faux|incorrecto|sbagliato|pogrešan
dolu|voll|full|plein|lleno|pieno|pun
boş|leer|empty|vide|vacío|vuoto|prazan
sessiz|ruhig|quiet|calme|tranquilo|silenzioso|tih
gürültülü|laut|loud|bruyant|ruidoso|rumoroso|bučan
tehlikeli|gefährlich|dangerous|dangereux|peligroso|pericoloso|opasan`],
['y','Seyahat ve otel',`bavul|der Koffer|suitcase|la valise|la maleta|la valigia|kofer
harita|die Landkarte|map|la carte (géographique)|el mapa|la mappa|mapa
rezervasyon|die Reservierung|reservation|la réservation|la reserva|la prenotazione|rezervacija
varış|die Ankunft|arrival|l'arrivée|la llegada|l'arrivo|dolazak
giriş (kapı)|der Eingang|entrance|l'entrée|la entrada|l'entrata|ulaz
çıkış (kapı)|der Ausgang|exit|la sortie|la salida|l'uscita|izlaz
durak|die Haltestelle|stop|l'arrêt|la parada|la fermata|stajalište
gümrük|der Zoll|customs|la douane|la aduana|la dogana|carina
sınır|die Grenze|border|la frontière|la frontera|il confine|granica
gecikme|die Verspätung|delay|le retard|el retraso|il ritardo|kašnjenje
taksi|das Taxi|taxi|le taxi|el taxi|il taxi|taksi
gemi|das Schiff|ship|le bateau|el barco|la nave|brod
kat (bina)|der Stock|floor|l'étage|la planta|il piano|sprat
asansör|der Aufzug|lift|l'ascenseur|el ascensor|l'ascensore|lift
resepsiyon|die Rezeption|reception|la réception|la recepción|la reception|recepcija
turist|der Tourist|tourist|le touriste|el turista|il turista|turist
müze|das Museum|museum|le musée|el museo|il museo|muzej
kale|die Burg|castle|le château|el castillo|il castello|tvrđava
meydan|der Platz|square|la place|la plaza|la piazza|trg
ülke|das Land|country|le pays|el país|il paese|zemlja`],
['z','Meyve, sebze ve mutfak',`portakal|die Orange|orange|l'orange|la naranja|l'arancia|narandža
limon|die Zitrone|lemon|le citron|el limón|il limone|limun
çilek|die Erdbeere|strawberry|la fraise|la fresa|la fragola|jagoda
kiraz|die Kirsche|cherry|la cerise|la cereza|la ciliegia|trešnja
armut|die Birne|pear|la poire|la pera|la pera|kruška
karpuz|die Wassermelone|watermelon|la pastèque|la sandía|l'anguria|lubenica
havuç|die Karotte|carrot|la carotte|la zanahoria|la carota|mrkva
biber (sebze)|die Paprika|pepper|le poivron|el pimiento|il peperone|paprika
karabiber|der Pfeffer|black pepper|le poivre|la pimienta|il pepe|biber
sarımsak|der Knoblauch|garlic|l'ail|el ajo|l'aglio|bijeli luk
fasulye|die Bohne|bean|le haricot|la judía|il fagiolo|grah
mantar|der Pilz|mushroom|le champignon|la seta|il fungo|gljiva
zeytin|die Olive|olive|l'olive|la aceituna|l'oliva|maslina
yağ (sıvı)|das Öl|oil|l'huile|el aceite|l'olio|ulje
bal|der Honig|honey|le miel|la miel|il miele|med
yoğurt|der Joghurt|yoghurt / yogurt|le yaourt|el yogur|lo yogurt|jogurt
sosis|die Wurst|sausage|la saucisse|la salchicha|la salsiccia|kobasica
ceviz|die Walnuss|walnut|la noix|la nuez|la noce|orah
çikolata|die Schokolade|chocolate|le chocolat|el chocolate|il cioccolato|čokolada
dondurma|das Eis|ice cream|la glace|el helado|il gelato|sladoled`]
];
