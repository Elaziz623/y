'use strict';
/* Y Kelime — hazır kelimeler. Her satır: Türkçe|Almanca|İngilizce|Fransızca|İspanyolca|İtalyanca|Boşnakça (KW_DIL sırası).
   Kelimenin kimliği konu harfi (z'den sonra iki harf: aa, ab…) + satır sırasıdır (a1, a2…) ve kullanıcının ilerlemesi bu kimlikle saklanır:
   satır silme, yer değiştirme, araya ekleme; yeni kelimeyi konunun SONUNA, yeni konuyu listenin sonuna ekle (yazım düzeltmek serbest).
   Konunun 4. öğesi 2 ise kelimeleri "Bir üst seviye"dir (A2–B1), yoksa "Temel seviye".
   Her satırın örnek cümlesi cumleler.js'te aynı yerdedir: yeni satıra orada da cümle ekle.
   İsimler tanımlıkla yazılır (der Hund, le chien); Boşnakçada tanımlık yoktur. Aynı dilde aynı kelime ya da aynı Türkçe karşılık iki kez geçmez
   (tests/kelime.spec.js denetler); karışabilecek anlam parantezle ayrılır.
   KW_DIL: [kod, ad, ses dili, dil seçerken görünen ad (yoksa ad)]. İlk altı dil bu dosyanın sütunlarıdır. KW_EK'teki diller kendi dosyasındadır
   (diller/<kod>.js, sadece o dil seçilince iner); buraya satır eklenince o dosyalara da aynı yere eklenir. */
const KW_DIL=[['de','Almanca','de-DE'],['en','İngilizce','en-GB'],['fr','Fransızca','fr-FR'],['es','İspanyolca','es-ES'],['it','İtalyanca','it-IT'],['bs','Boşnakça','bs-BA'],
  ['pt','Portekizce','pt-BR','Portekizce (Brezilya)'],['nl','Felemenkçe','nl-NL'],['sv','İsveççe','sv-SE'],['pl','Lehçe','pl-PL']];
/* Kendi dosyasındaki diller: dosya inince {konu: satırlar} olur */
const KW_EK={pt:null,nl:null,sv:null,pl:null};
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
dondurma|das Eis|ice cream|la glace|el helado|il gelato|sladoled`],
['aa','Zamirler ve küçük sözcükler',`ben|ich|I|je|yo|io|ja
sen|du|you|tu|tú|tu|ti
o (erkek)|er|he|il|él|lui|on
o (kadın)|sie (Einzahl)|she|elle|ella|lei|ona
biz|wir|we|nous|nosotros|noi|mi
siz (çoğul)|ihr|you (plural)|vous|vosotros|voi|vi
onlar|sie (Mehrzahl)|they|ils|ellos|loro|oni
benim|mein|my|mon|mi|mio|moj
senin|dein|your|ton|tu|tuo|tvoj
bizim|unser|our|notre|nuestro|nostro|naš
bu|dieser|this|ce|este|questo|ovaj
bir şey|etwas|something|quelque chose|algo|qualcosa|nešto
hiçbir şey|nichts|nothing|rien|nada|niente|ništa
herkes|jeder|everyone|tout le monde|todos|tutti|svi
birisi|jemand|someone|quelqu'un|alguien|qualcuno|neko
hiç kimse|niemand|nobody|personne|nadie|nessuno|niko
diğer|andere|other|autre|otro|altro|ostali
aynı|gleich|same|même|mismo|stesso|isti
ikisi de|beide|both|les deux|ambos|entrambi|oba
hangi|welcher|which|quel|cuál|quale|koji`],
['ab','En çok kullanılan fiiller',`kalmak|bleiben|to stay|rester|quedarse|rimanere|ostati
yaşamak (bir yerde)|wohnen|to live|habiter|vivir|abitare|stanovati
araba sürmek|fahren|to drive|conduire|conducir|guidare|voziti
getirmek|bringen|to bring|apporter|traer|portare|donijeti
ihtiyacı olmak|brauchen|to need|avoir besoin de|necesitar|avere bisogno di|trebati
kullanmak|benutzen|to use|utiliser|usar|usare|koristiti
göstermek|zeigen|to show|montrer|mostrar|mostrare|pokazati
denemek|versuchen|to try|essayer|intentar|provare|pokušati
başlamak|anfangen|to start|commencer|empezar|iniziare|početi
bitirmek|beenden|to finish|finir|terminar|finire|završiti
oturmak (sandalyede)|sitzen|to sit|être assis|estar sentado|sedere|sjediti
ayakta durmak|stehen|to stand|être debout|estar de pie|stare in piedi|stajati
koymak|stellen|to put|mettre|poner|mettere|staviti
taşımak (elinde)|tragen|to carry|porter|llevar|portare (in mano)|nositi
değiştirmek|ändern|to change|changer|cambiar|cambiare|promijeniti
anlatmak|erzählen|to tell|raconter|contar|raccontare|ispričati
açıklamak|erklären|to explain|expliquer|explicar|spiegare|objasniti
inanmak|glauben|to believe|croire|creer|credere|vjerovati
gülmek|lachen|to laugh|rire|reír|ridere|smijati se
seçmek|wählen|to choose|choisir|elegir|scegliere|izabrati`],
['ac','Bir gün boyunca',`duş almak|duschen|to have a shower|prendre une douche|ducharse|fare la doccia|tuširati se
giyinmek|sich anziehen|to get dressed|s'habiller|vestirse|vestirsi|obući se
soyunmak|sich ausziehen|to get undressed|se déshabiller|desvestirse|spogliarsi|svući se
yıkamak|waschen|to wash|laver|lavar|lavare|prati
uyanmak|aufwachen|to wake up|se réveiller|despertarse|svegliarsi|probuditi se
yürümek|zu Fuß gehen|to walk|marcher|caminar|camminare|hodati
alışveriş yapmak|einkaufen|to go shopping|faire les courses|ir de compras|fare la spesa|ići u kupovinu
buluşmak|sich treffen|to meet|se retrouver|encontrarse|incontrarsi|sresti se
ziyaret etmek|besuchen|to visit|rendre visite|visitar|visitare|posjetiti
davet etmek|einladen|to invite|inviter|invitar|invitare|pozvati
kutlamak|feiern|to celebrate|fêter|celebrar|festeggiare|slaviti
televizyon izlemek|fernsehen|to watch TV|regarder la télé|ver la tele|guardare la TV|gledati televiziju
dinlemek|zuhören|to listen|écouter|escuchar|ascoltare|slušati
sigara içmek|rauchen|to smoke|fumer|fumar|fumare|pušiti
dinlenmek|sich ausruhen|to rest|se reposer|descansar|riposarsi|odmarati se
kesmek|schneiden|to cut|couper|cortar|tagliare|rezati
onarmak|reparieren|to repair|réparer|reparar|riparare|popraviti
ağlamak|weinen|to cry|pleurer|llorar|piangere|plakati
düşmek|fallen|to fall|tomber|caer|cadere|pasti
acele etmek|sich beeilen|to hurry|se dépêcher|darse prisa|sbrigarsi|žuriti`],
['ad','Zarflar ve bağlaçlar',`sık sık|oft|often|souvent|a menudo|spesso|često
nadiren|selten|rarely|rarement|rara vez|raramente|rijetko
genellikle|normalerweise|usually|d'habitude|normalmente|di solito|obično
çoktan|schon|already|déjà|ya|già|već
hâlâ|noch|still|encore|todavía|ancora|još
sadece|nur|only|seulement|solo|solo|samo
ayrıca|auch|also|aussi|también|anche|također
hemen|sofort|immediately|tout de suite|enseguida|subito|odmah
yakında|bald|soon|bientôt|pronto|tra poco|uskoro
birlikte|zusammen|together|ensemble|juntos|insieme|zajedno
çünkü|weil|because|parce que|porque|perché (risposta)|jer
eğer|wenn|if|si|si|se|ako
bu yüzden|deshalb|so|donc|por eso|quindi|zato
ondan sonra|dann|then|puis|luego|poi|onda
neredeyse|fast|almost|presque|casi|quasi|skoro
daha fazla|mehr|more|plus|más|più|više
daha az|weniger|less|moins|menos|meno|manje
yeterince|genug|enough|assez|bastante|abbastanza|dovoljno
aşırı fazla|zu viel|too much|trop|demasiado|troppo|previše
tekrar, yine|wieder|again|de nouveau|otra vez|di nuovo|ponovo`],
['ae','Yer ve yön',`içinde|in|in|dans|en|in|u
üstünde|auf|on|sur|encima de|sopra|na
altında|unter|under|sous|debajo de|sotto|ispod
arkasında|hinter|behind|derrière|detrás de|dietro|iza
yanında|neben|next to|à côté de|al lado de|accanto a|pored
arasında|zwischen|between|entre|entre|tra|između
karşısında|gegenüber|opposite|en face de|enfrente de|di fronte a|preko puta
yukarıda|oben|upstairs|en haut|arriba|di sopra|gore
aşağıda|unten|downstairs|en bas|abajo|di sotto|dolje
dışarıda|draußen|outside|dehors|fuera|fuori|vani
içeride|drinnen|inside|à l'intérieur|dentro|dentro|unutra
her yerde|überall|everywhere|partout|en todas partes|dappertutto|svuda
hiçbir yerde|nirgendwo|nowhere|nulle part|en ninguna parte|da nessuna parte|nigdje
köşe|die Ecke|corner|le coin|la esquina|l'angolo|ugao
orta|die Mitte|middle|le milieu|el centro|il centro|sredina
geri gelmek|zurückkommen|to come back|revenir|volver|tornare|vratiti se
kuzey|der Norden|north|le nord|el norte|il nord|sjever
güney|der Süden|south|le sud|el sur|il sud|jug
doğu|der Osten|east|l'est|el este|l'est|istok
batı|der Westen|west|l'ouest|el oeste|l'ovest|zapad`],
['af','Yolda ve trafikte',`binmek (araca)|einsteigen|to get on|monter|subir|salire|ući
inmek (araçtan)|aussteigen|to get off|descendre|bajar|scendere|izaći
aktarma yapmak|umsteigen|to change trains|changer de train|hacer transbordo|cambiare treno|presjedati
peron|der Bahnsteig|platform|le quai|el andén|il binario|peron
tramvay|die Straßenbahn|tram|le tramway|el tranvía|il tram|tramvaj
metro|die U-Bahn|underground|le métro|el metro|la metropolitana|metro
trafik ışığı|die Ampel|traffic light|le feu rouge|el semáforo|il semaforo|semafor
trafik sıkışıklığı|der Stau|traffic jam|l'embouteillage|el atasco|l'ingorgo|saobraćajna gužva
kaza|der Unfall|accident|l'accident|el accidente|l'incidente|nesreća
ehliyet|der Führerschein|driving licence|le permis de conduire|el carné de conducir|la patente|vozačka dozvola
benzin istasyonu|die Tankstelle|petrol station|la station-service|la gasolinera|il distributore di benzina|benzinska pumpa
park yeri|der Parkplatz|car park|le parking|el aparcamiento|il parcheggio|parking
otoyol|die Autobahn|motorway|l'autoroute|la autopista|l'autostrada|autoput
kavşak|die Kreuzung|crossroads|le carrefour|el cruce|l'incrocio|raskrsnica
kaldırım|der Bürgersteig|pavement|le trottoir|la acera|il marciapiede|trotoar
lastik (araba)|der Reifen|tyre|le pneu|el neumático|la gomma|guma
sefer saatleri|der Fahrplan|timetable|l'horaire|el horario|l'orario|red vožnje
koltuk (yolcu)|der Sitzplatz|seat|le siège|el asiento|il posto|sjedište
yön|die Richtung|direction|la direction|el sentido|la direzione|smjer
dönmek (sağa, sola)|abbiegen|to turn|tourner|girar|girare|skrenuti`],
['ag','Doktorda ve eczanede',`grip|die Grippe|flu|la grippe|la gripe|l'influenza|gripa
soğuk algınlığı|die Erkältung|a cold|le rhume|el resfriado|il raffreddore|prehlada
öksürük|der Husten|cough|la toux|la tos|la tosse|kašalj
alerji|die Allergie|allergy|l'allergie|la alergia|l'allergia|alergija
reçete|das Rezept|prescription|l'ordonnance|la receta|la ricetta|recept
hap|die Tablette|tablet|le comprimé|la pastilla|la compressa|tableta
yara|die Wunde|wound|la blessure|la herida|la ferita|rana
yara bandı|das Pflaster|plaster|le pansement|la tirita|il cerotto|flaster
kan|das Blut|blood|le sang|la sangre|il sangue|krv
baş ağrısı|die Kopfschmerzen|headache|le mal de tête|el dolor de cabeza|il mal di testa|glavobolja
diş ağrısı|die Zahnschmerzen|toothache|le mal de dents|el dolor de muelas|il mal di denti|zubobolja
acil servis|die Notaufnahme|emergency department|les urgences|las urgencias|il pronto soccorso|hitna pomoć
ambulans|der Krankenwagen|ambulance|l'ambulance|la ambulancia|l'ambulanza|vozilo hitne pomoći
hasta (kişi)|der Patient|patient|le patient|el paciente|il paziente|pacijent
muayene|die Untersuchung|check-up|l'examen médical|la revisión|la visita medica|pregled
ameliyat|die Operation|operation|l'opération|la operación|l'operazione|operacija
hamile|schwanger|pregnant|enceinte|embarazada|incinta|trudna
aşı|die Impfung|vaccination|le vaccin|la vacuna|il vaccino|vakcina
acı vermek|wehtun|to hurt|faire mal|doler|fare male|boljeti
boğaz|der Hals|throat|la gorge|la garganta|la gola|grlo`],
['ah','Evin içi',`tuvalet|die Toilette|toilet|les toilettes|el servicio|il gabinetto|toalet
duş|die Dusche|shower|la douche|la ducha|la doccia|tuš
balkon|der Balkon|balcony|le balcon|el balcón|il balcone|balkon
bahçe|der Garten|garden|le jardin|el jardín|il giardino|bašta
oturma odası|das Wohnzimmer|living room|le salon|el salón|il soggiorno|dnevna soba
yatak odası|das Schlafzimmer|bedroom|la chambre à coucher|el dormitorio|la camera da letto|spavaća soba
kanepe|das Sofa|sofa|le canapé|el sofá|il divano|kauč
yastık|das Kissen|pillow|l'oreiller|la almohada|il cuscino|jastuk
yorgan|die Bettdecke|duvet|la couette|el edredón|il piumone|jorgan
halı|der Teppich|carpet|le tapis|la alfombra|il tappeto|tepih
duvar|die Wand|wall|le mur|la pared|il muro|zid
kalorifer, ısıtma|die Heizung|heating|le chauffage|la calefacción|il riscaldamento|grijanje
ocak (mutfak)|der Herd|cooker|la cuisinière|el fogón|i fornelli|šporet
fırın (mutfak)|der Backofen|oven|le four|el horno|il forno|rerna
tencere|der Topf|pot|la casserole|la olla|la pentola|lonac
tava|die Pfanne|frying pan|la poêle|la sartén|la padella|tava
elektrik süpürgesi|der Staubsauger|vacuum cleaner|l'aspirateur|la aspiradora|l'aspirapolvere|usisivač
ışık|das Licht|light|la lumière|la luz|la luce|svjetlo
ev sahibi (kiralayan)|der Vermieter|landlord|le propriétaire|el casero|il padrone di casa|stanodavac
taşınmak|umziehen|to move house|déménager|mudarse|traslocare|preseliti se`],
['ai','Akrabalar ve ilişkiler',`koca|der Ehemann|husband|le mari|el marido|il marito|muž
karı (eş)|die Ehefrau|wife|l'épouse|la esposa|la moglie|supruga
amca, dayı|der Onkel|uncle|l'oncle|el tío|lo zio|amidža / daidža
teyze, hala|die Tante|aunt|la tante|la tía|la zia|tetka
kuzen|der Cousin|cousin|le cousin|el primo|il cugino|rođak
kız çocuk|das Mädchen|girl|la petite fille|la chica|la ragazza|djevojčica
erkek çocuk|der Junge|boy|le garçon|el chico|il ragazzo|dječak
yetişkin|der Erwachsene|adult|l'adulte|el adulto|l'adulto|odrasla osoba
evli|verheiratet|married|marié|casado|sposato|oženjen
bekâr|ledig|single|célibataire|soltero|celibe|neoženjen
boşanmış|geschieden|divorced|divorcé|divorciado|divorziato|razveden
evlenmek|heiraten|to get married|se marier|casarse|sposarsi|vjenčati se
doğum günü|der Geburtstag|birthday|l'anniversaire|el cumpleaños|il compleanno|rođendan
yaş|das Alter|age|l'âge|la edad|l'età|starost
soyadı|der Nachname|surname|le nom de famille|el apellido|il cognome|prezime
tanışmak|kennenlernen|to get to know|faire la connaissance de|conocer|conoscere|upoznati
sohbet, konuşma|das Gespräch|conversation|la conversation|la conversación|la conversazione|razgovor
güvenmek|vertrauen|to trust|faire confiance|confiar|fidarsi|imati povjerenja
tartışmak (kavga)|streiten|to argue|se disputer|discutir|litigare|svađati se
yabancı (başka ülkeden)|der Ausländer|foreigner|l'étranger|el extranjero|lo straniero|stranac`],
['aj','Doğa, hava ve hayvanlar 2',`hava (güneşli, yağmurlu)|das Wetter|weather|le temps|el tiempo|il tempo|vrijeme
fırtına|der Sturm|storm|la tempête|la tormenta|la tempesta|oluja
sis|der Nebel|fog|le brouillard|la niebla|la nebbia|magla
derece (sıcaklık)|der Grad|degree|le degré|el grado|il grado|stepen
göl|der See|lake|le lac|el lago|il lago|jezero
ada|die Insel|island|l'île|la isla|l'isola|ostrvo
ay (gökyüzü)|der Mond|moon|la lune|la luna|la luna|mjesec (na nebu)
yıldız|der Stern|star|l'étoile|la estrella|la stella|zvijezda
dünya|die Welt|world|le monde|el mundo|il mondo|svijet
çevre (doğa)|die Umwelt|environment|l'environnement|el medio ambiente|l'ambiente|okoliš
çimen|das Gras|grass|l'herbe|la hierba|l'erba|trava
yaprak|das Blatt|leaf|la feuille|la hoja|la foglia|list
taş|der Stein|stone|la pierre|la piedra|la pietra|kamen
ateş (yanan)|das Feuer|fire|le feu|el fuego|il fuoco|vatra
koyun|das Schaf|sheep|le mouton|la oveja|la pecora|ovca
tavşan|das Kaninchen|rabbit|le lapin|el conejo|il coniglio|kunić
fare|die Maus|mouse|la souris|el ratón|il topo|miš
ayı|der Bär|bear|l'ours|el oso|l'orso|medvjed
arı|die Biene|bee|l'abeille|la abeja|l'ape|pčela
böcek|das Insekt|insect|l'insecte|el insecto|l'insetto|insekt`],
['ak','İş hayatı',`toplantı|die Besprechung|meeting|la réunion|la reunión|la riunione|sastanak
müşteri|der Kunde|customer|le client|el cliente|il cliente|klijent
şirket|die Firma|company|l'entreprise|la empresa|l'azienda|firma
fabrika|die Fabrik|factory|l'usine|la fábrica|la fabbrica|fabrika
görev|die Aufgabe|task|la tâche|la tarea|il compito|zadatak
proje|das Projekt|project|le projet|el proyecto|il progetto|projekat
vardiya|die Schicht|shift|le poste|el turno|il turno|smjena
mola|die Pause|break|la pause|la pausa|la pausa|pauza
meslek|der Beruf|profession|le métier|la profesión|la professione|zanimanje
işsiz|arbeitslos|unemployed|au chômage|desempleado|disoccupato|nezaposlen
para kazanmak|verdienen|to earn|gagner sa vie|ganar dinero|guadagnare|zarađivati
işten ayrılmak|kündigen|to resign|démissionner|dimitir|dimettersi|dati otkaz
staj|das Praktikum|internship|le stage|las prácticas|il tirocinio|praksa
meslek eğitimi|die Ausbildung|training|la formation|la formación|la formazione|obuka
iş ilanı|die Stellenanzeige|job advert|l'offre d'emploi|la oferta de trabajo|l'annuncio di lavoro|oglas za posao
iş görüşmesi|das Vorstellungsgespräch|job interview|l'entretien d'embauche|la entrevista de trabajo|il colloquio di lavoro|razgovor za posao
örnek|das Beispiel|example|l'exemple|el ejemplo|l'esempio|primjer
alet|das Werkzeug|tool|l'outil|la herramienta|l'attrezzo|alat
sorumluluk|die Verantwortung|responsibility|la responsabilité|la responsabilidad|la responsabilità|odgovornost
plan|der Plan|plan|le plan|el plan|il programma|plan`],
['al','Daha çok sıfat',`yüksek|hoch|high|haut|alto|alto|visok
alçak, düşük|niedrig|low|bas|bajo|basso|nizak
ağır|schwer|heavy|lourd|pesado|pesante|težak (teret)
hafif|leicht|light (weight)|léger|ligero|leggero|lak
geniş|breit|wide|large|ancho|largo|širok
dar|eng|narrow|étroit|estrecho|stretto|uzak
kalın|dick|thick|épais|grueso|spesso (misura)|debeo
ince|dünn|thin|mince|delgado|sottile|tanak
derin|tief|deep|profond|profundo|profondo|dubok
ıslak|nass|wet|mouillé|mojado|bagnato|mokar
kuru|trocken|dry|sec|seco|asciutto|suh
kirli|schmutzig|dirty|sale|sucio|sporco|prljav
karanlık|dunkel|dark|sombre|oscuro|buio|mračan
aydınlık|hell|bright|clair|luminoso|luminoso|svijetao
taze|frisch|fresh|frais|fresco|fresco|svjež
acı (baharatlı)|scharf|spicy|épicé|picante|piccante|ljut (hrana)
ekşi|sauer|sour|acide|ácido|aspro|kiseo
hazır|bereit|ready|prêt|listo|pronto|spreman
serbest|frei|free|libre|libre|libero|slobodan
mümkün|möglich|possible|possible|posible|possibile|moguć`],
['am','Sohbette işe yarayan sözler',`kendine iyi bak|mach's gut|take care|prends soin de toi|cuídate|stammi bene|čuvaj se
sorun değil|kein Problem|no problem|pas de problème|no pasa nada|nessun problema|nema problema
bana fark etmez|es ist mir egal|I don't mind|ça m'est égal|me da igual|per me è uguale|svejedno mi je
duruma göre değişir|es kommt darauf an|it depends|ça dépend|depende|dipende|zavisi
haklısın|du hast recht|you're right|tu as raison|tienes razón|hai ragione|u pravu si
bence de|ich sehe das auch so|I think so too|je suis du même avis|yo también lo creo|anche secondo me|i ja tako mislim
ne yazık ki|leider|unfortunately|malheureusement|por desgracia|purtroppo|nažalost
neyse ki|zum Glück|luckily|heureusement|por suerte|per fortuna|srećom
bu arada|übrigens|by the way|au fait|por cierto|a proposito|usput
mesela|zum Beispiel|for example|par exemple|por ejemplo|per esempio|na primjer
aslında|eigentlich|actually|en fait|en realidad|in realtà|zapravo
bir dakika|einen Moment|just a moment|un instant|un momento|un attimo|trenutak
tekrar eder misin?|Kannst du das wiederholen?|Can you repeat that?|Tu peux répéter ?|¿Puedes repetirlo?|Puoi ripetere?|Možeš li ponoviti?
emin misin?|Bist du sicher?|Are you sure?|Tu es sûr ?|¿Estás seguro?|Sei sicuro?|Jesi li siguran?
umarım|hoffentlich|hopefully|j'espère|ojalá|speriamo|nadam se
tebrikler|herzlichen Glückwunsch|congratulations|félicitations|felicidades|congratulazioni|čestitam
geçmiş olsun|gute Besserung|get well soon|bon rétablissement|que te mejores|buona guarigione|brzo ozdravi
afiyet olsun|guten Appetit|enjoy your meal|bon appétit|buen provecho|buon appetito|prijatno
ne demek istiyorsun?|Was meinst du damit?|What do you mean?|Qu'est-ce que tu veux dire ?|¿Qué quieres decir?|Che cosa vuoi dire?|Kako to misliš?
acelesi yok|es eilt nicht|there's no rush|ça ne presse pas|no hay prisa|non c'è fretta|nije hitno`,2],
['an','Fikrini söyleme',`bence|meiner Meinung nach|in my opinion|à mon avis|en mi opinión|secondo me|po mom mišljenju
aynı fikirde olmak|zustimmen|to agree|être d'accord|estar de acuerdo|essere d'accordo|složiti se
ikna etmek|überzeugen|to convince|convaincre|convencer|convincere|uvjeriti
önermek|vorschlagen|to suggest|proposer|proponer|proporre|predložiti
karar vermek|entscheiden|to decide|décider|decidir|decidere|odlučiti
karşılaştırmak|vergleichen|to compare|comparer|comparar|confrontare|uporediti
avantaj|der Vorteil|advantage|l'avantage|la ventaja|il vantaggio|prednost
dezavantaj|der Nachteil|disadvantage|l'inconvénient|la desventaja|lo svantaggio|nedostatak
-e rağmen|trotz|despite|malgré|a pesar de|nonostante|uprkos
-dığı halde|obwohl|although|bien que|aunque|anche se|iako
aksi halde|sonst|otherwise|sinon|si no|altrimenti|inače
-in yerine|statt|instead of|au lieu de|en vez de|invece di|umjesto
özellikle|besonders|especially|surtout|sobre todo|soprattutto|posebno
muhtemelen|wahrscheinlich|probably|probablement|probablemente|probabilmente|vjerovatno
kesinlikle|auf jeden Fall|definitely|absolument|sin duda|assolutamente|svakako
en azından|wenigstens|at least|au moins|al menos|almeno|barem
tam olarak|genau|exactly|exactement|exactamente|esattamente|tačno
öte yandan|andererseits|on the other hand|d'un autre côté|por otro lado|d'altra parte|s druge strane
görüş|die Meinung|opinion|l'opinion|la opinión|l'opinione|mišljenje
sebep|der Grund|reason|la raison|la razón|il motivo|razlog`,2],
['ao','Daha çok fiil',`hazırlamak|vorbereiten|to prepare|préparer|preparar|preparare|pripremiti
geliştirmek|verbessern|to improve|améliorer|mejorar|migliorare|poboljšati
söz vermek|versprechen|to promise|promettre|prometer|promettere|obećati
izin vermek|erlauben|to allow|permettre|permitir|permettere|dozvoliti
yasaklamak|verbieten|to forbid|interdire|prohibir|vietare|zabraniti
kaçırmak (tren)|verpassen|to miss (a train)|rater|perder (el tren)|perdere (il treno)|propustiti
pes etmek|aufgeben|to give up|abandonner|rendirse|arrendersi|odustati
endişelenmek|sich Sorgen machen|to worry|s'inquiéter|preocuparse|preoccuparsi|brinuti se
şikâyet etmek|sich beschweren|to complain|se plaindre|quejarse|lamentarsi|žaliti se
alışmak|sich gewöhnen|to get used to|s'habituer|acostumbrarse|abituarsi|naviknuti se
fark etmek|bemerken|to notice|remarquer|darse cuenta|accorgersi|primijetiti
ödünç almak|ausleihen|to borrow|emprunter|pedir prestado|prendere in prestito|posuditi
geri vermek|zurückgeben|to give back|rendre|devolver|restituire|vratiti
doldurmak (form)|ausfüllen|to fill in|remplir|rellenar|compilare|ispuniti
iptal etmek|absagen|to cancel|annuler|cancelar|annullare|otkazati
ertelemek|verschieben|to postpone|reporter|aplazar|rimandare|odgoditi
kontrol etmek|überprüfen|to check|vérifier|comprobar|controllare|provjeriti
hayal etmek|sich vorstellen|to imagine|imaginer|imaginarse|immaginare|zamisliti
kaybolmak|sich verlaufen|to get lost|se perdre|perderse|perdersi|izgubiti se
-den kaçınmak|vermeiden|to avoid|éviter|evitar|evitare|izbjeći`,2],
['ap','Ev kiralama',`kiralamak|mieten|to rent|louer|alquilar|affittare|iznajmiti
kiracı|der Mieter|tenant|le locataire|el inquilino|l'inquilino|stanar
depozito|die Kaution|deposit|la caution|la fianza|la cauzione|depozit
yan giderler|die Nebenkosten|utility costs|les charges|los gastos de comunidad|le spese condominiali|režije
emlakçı|der Immobilienmakler|estate agent|l'agent immobilier|el agente inmobiliario|l'agente immobiliare|agent za nekretnine
mobilyalı|möbliert|furnished|meublé|amueblado|arredato|namješten
mobilya|die Möbel|furniture|les meubles|los muebles|i mobili|namještaj
mahalle|der Stadtteil|neighbourhood|le quartier|el barrio|il quartiere|naselje
zemin kat|das Erdgeschoss|ground floor|le rez-de-chaussée|la planta baja|il piano terra|prizemlje
bodrum|der Keller|cellar|la cave|el sótano|la cantina|podrum
çatı|das Dach|roof|le toit|el tejado|il tetto|krov
elektrik|der Strom|electricity|l'électricité|la electricidad|l'elettricità|struja
priz|die Steckdose|socket|la prise|el enchufe|la presa|utičnica
musluk|der Wasserhahn|tap|le robinet|el grifo|il rubinetto|slavina
bulaşık makinesi|der Geschirrspüler|dishwasher|le lave-vaisselle|el lavavajillas|la lavastoviglie|mašina za suđe
posta kutusu|der Briefkasten|letterbox|la boîte aux lettres|el buzón|la cassetta delle lettere|poštanski sandučić
gürültü|der Lärm|noise|le bruit|el ruido|il rumore|buka
metrekare|der Quadratmeter|square metre|le mètre carré|el metro cuadrado|il metro quadrato|kvadratni metar
taşınma|der Umzug|move (to a new home)|le déménagement|la mudanza|il trasloco|selidba
ev arkadaşı|der Mitbewohner|flatmate|le colocataire|el compañero de piso|il coinquilino|cimer`,2],
['aq','Banka ve para',`banka|die Bank|bank|la banque|el banco|la banca|banka
nakit para|das Bargeld|cash|les espèces|el efectivo|i contanti|gotovina
kredi kartı|die Kreditkarte|credit card|la carte de crédit|la tarjeta de crédito|la carta di credito|kreditna kartica
bankamatik|der Geldautomat|cash machine|le distributeur|el cajero automático|il bancomat|bankomat
havale|die Überweisung|bank transfer|le virement|la transferencia|il bonifico|bankovni transfer
para biriktirmek|sparen|to save (money)|économiser|ahorrar|risparmiare|štedjeti
harcamak|ausgeben|to spend|dépenser|gastar|spendere|potrošiti
borç|die Schulden|debt|la dette|la deuda|il debito|dug (novčani)
kredi|der Kredit|loan|le prêt|el préstamo|il prestito|kredit
faiz|die Zinsen|interest (on money)|les intérêts|los intereses|gli interessi|kamata
hizmet ücreti|die Gebühr|fee|les frais|la comisión|la commissione|naknada
fiş (kasadan)|der Kassenbon|receipt|le ticket de caisse|el recibo|lo scontrino|fiskalni račun
bütçe|das Budget|budget|le budget|el presupuesto|il budget|budžet
bozuk para|das Kleingeld|change (coins)|la monnaie|el dinero suelto|gli spiccioli|sitniš
madeni para|die Münze|coin|la pièce|la moneda|la moneta|kovanica
kâğıt para|der Geldschein|banknote|le billet de banque|el billete de banco|la banconota|novčanica
para bozdurmak|Geld wechseln|to exchange money|changer de l'argent|cambiar dinero|cambiare i soldi|promijeniti novac
bedava|kostenlos|free of charge|gratuit|gratis|gratuito|besplatan
cüzdan|die Geldbörse|wallet|le portefeuille|la cartera|il portafoglio|novčanik
değmek (buna değer)|sich lohnen|to be worth it|valoir la peine|valer la pena|valere la pena|isplatiti se`,2],
['ar','Sağlıklı yaşam',`egzersiz yapmak|trainieren|to exercise|faire de l'exercice|hacer ejercicio|fare esercizio|vježbati
beslenme|die Ernährung|diet|l'alimentation|la alimentación|l'alimentazione|prehrana
kilo vermek|abnehmen|to lose weight|maigrir|adelgazar|dimagrire|smršati
kilo almak|zunehmen|to gain weight|grossir|engordar|ingrassare|udebljati se
alışkanlık|die Gewohnheit|habit|l'habitude|el hábito|l'abitudine|navika
uyku|der Schlaf|sleep|le sommeil|el sueño (dormir)|il sonno|spavanje
sağlık|die Gesundheit|health|la santé|la salud|la salute|zdravlje
stresli|stressig|stressful|stressant|estresante|stressante|stresan
rahatlamak|sich entspannen|to relax|se détendre|relajarse|rilassarsi|opustiti se
nefes almak|atmen|to breathe|respirer|respirar|respirare|disati
vitamin|das Vitamin|vitamin|la vitamine|la vitamina|la vitamina|vitamin
yağlı|fettig|greasy|gras|grasiento|grasso|mastan
kas|der Muskel|muscle|le muscle|el músculo|il muscolo|mišić
diz|das Knie|knee|le genou|la rodilla|il ginocchio|koljeno
omuz|die Schulter|shoulder|l'épaule|el hombro|la spalla|rame
mide|der Magen|stomach|l'estomac|el estómago|lo stomaco|želudac
cilt|die Haut|skin|la peau|la piel|la pelle|koža
iyileşmek|gesund werden|to get better|guérir|curarse|guarire|ozdraviti
bağımlı|süchtig|addicted|dépendant|adicto|dipendente|ovisan
dikkat etmek|aufpassen|to be careful|faire attention|tener cuidado|fare attenzione|paziti`,2],
['as','Çevre ve iklim',`iklim|das Klima|climate|le climat|el clima|il clima|klima
hava kirliliği|die Luftverschmutzung|air pollution|la pollution de l'air|la contaminación del aire|l'inquinamento dell'aria|zagađenje zraka
hava (solunan)|die Luft|air|l'air|el aire|l'aria|zrak
enerji|die Energie|energy|l'énergie|la energía|l'energia|energija
korumak|schützen|to protect|protéger|proteger|proteggere|zaštititi
doğa|die Natur|nature|la nature|la naturaleza|la natura|priroda
geri dönüştürmek|recyceln|to recycle|recycler|reciclar|riciclare|reciklirati
plastik|das Plastik|plastic|le plastique|el plástico|la plastica|plastika
çöpe atmak|wegwerfen|to throw away|jeter|tirar|buttare via|bacati
israf etmek|verschwenden|to waste|gaspiller|desperdiciar|sprecare|rasipati
toprak|die Erde|soil|la terre|la tierra|la terra|tlo
tarla|das Feld|field|le champ|el campo|il campo|polje
köy|das Dorf|village|le village|el pueblo|il villaggio|selo
sel|das Hochwasser|flood|l'inondation|la inundación|l'alluvione|poplava
deprem|das Erdbeben|earthquake|le tremblement de terre|el terremoto|il terremoto|zemljotres
kıyı|die Küste|coast|la côte|la costa|la costa|obala
gölge|der Schatten|shade|l'ombre|la sombra|l'ombra|hlad
hayvan|das Tier|animal|l'animal|el animal|l'animale|životinja
bitki|die Pflanze|plant|la plante|la planta (vegetal)|la pianta|biljka
zarar, hasar|der Schaden|damage|les dégâts|los daños|i danni|šteta`,2],
['at','Haberler ve toplum',`hükümet|die Regierung|government|le gouvernement|el gobierno|il governo|vlada
seçim (oylama)|die Wahl|election|les élections|las elecciones|le elezioni|izbori
oy vermek|wählen gehen|to vote|voter|votar|votare|glasati
siyaset|die Politik|politics|la politique|la política|la politica|politika
toplum|die Gesellschaft|society|la société|la sociedad|la società|društvo
nüfus|die Bevölkerung|population|la population|la población|la popolazione|stanovništvo
savaş|der Krieg|war|la guerre|la guerra|la guerra|rat
barış|der Frieden|peace|la paix|la paz|la pace|mir
ekonomi|die Wirtschaft|economy|l'économie|la economía|l'economia|ekonomija
polis (kurum)|die Polizei|police|la police|la policía|la polizia|policija
hırsız|der Dieb|thief|le voleur|el ladrón|il ladro|lopov
çalmak (hırsızlık)|stehlen|to steal|voler|robar|rubare|ukrasti
mahkeme|das Gericht|court|le tribunal|el tribunal|il tribunale|sud
olay|das Ereignis|event|l'événement|el acontecimiento|l'evento|događaj
program (TV, radyo)|die Sendung|programme|l'émission|el programa|la trasmissione|emisija
protesto yürüyüşü|die Demonstration|protest|la manifestation|la manifestación|la manifestazione|protest
grev|der Streik|strike|la grève|la huelga|lo sciopero|štrajk
özgürlük|die Freiheit|freedom|la liberté|la libertad|la libertà|sloboda
kültür|die Kultur|culture|la culture|la cultura|la cultura|kultura
tarih (geçmiş)|die Geschichte|history|l'histoire|la historia|la storia|historija`,2],
['au','Karakter ve ruh hali',`sabırlı|geduldig|patient (calm)|patient|paciente|paziente|strpljiv
utangaç|schüchtern|shy|timide|tímido|timido|stidljiv
cesur|mutig|brave|courageux|valiente|coraggioso|hrabar
dürüst|ehrlich|honest|honnête|honesto|onesto|iskren
tembel|faul|lazy|paresseux|perezoso|pigro|lijen
çalışkan|fleißig|hard-working|travailleur|trabajador|laborioso|vrijedan
meraklı|neugierig|curious|curieux|curioso|curioso|znatiželjan
kıskanç|eifersüchtig|jealous|jaloux|celoso|geloso|ljubomoran
gururlu|stolz|proud|fier|orgulloso|orgoglioso|ponosan
hayal kırıklığına uğramış|enttäuscht|disappointed|déçu|decepcionado|deluso|razočaran
şaşırmış|überrascht|surprised|surpris|sorprendido|sorpreso|iznenađen
heyecanlı|aufgeregt|excited|excité|emocionado|emozionato|uzbuđen
gergin|nervös|nervous|nerveux|nervioso|nervoso|nervozan
yalnız|einsam|lonely|seul|solo (sin compañía)|solo (senza compagnia)|usamljen
memnun|zufrieden|satisfied|satisfait|satisfecho|soddisfatto|zadovoljan
kibar|höflich|polite|poli|educado|educato|učtiv
kaba|unhöflich|rude|impoli|maleducado|maleducato|neučtiv
duygu|das Gefühl|feeling|le sentiment|el sentimiento|il sentimento|osjećaj
karakter|der Charakter|character|le caractère|el carácter|il carattere|karakter
özlemek|vermissen|to miss (a person)|manquer (à quelqu'un)|echar de menos|sentire la mancanza|nedostajati`,2],
['av','Yemek yaparken',`yemek tarifi|das Kochrezept|recipe|la recette|la receta de cocina|la ricetta di cucina|kuharski recept
malzeme (yemek)|die Zutat|ingredient|l'ingrédient|el ingrediente|l'ingrediente|sastojak
un|das Mehl|flour|la farine|la harina|la farina|brašno
karıştırmak|mischen|to mix|mélanger|mezclar|mescolare|pomiješati
eklemek|hinzufügen|to add|ajouter|añadir|aggiungere|dodati
kızartmak|braten|to fry|faire frire|freír|friggere|ispržiti
fırında pişirmek|backen|to bake|cuire au four|hornear|cuocere al forno|peći
kaynatmak|zum Kochen bringen|to boil|faire bouillir|hervir|far bollire|prokuhati
soymak (sebze)|schälen|to peel|éplucher|pelar|sbucciare|oguliti
tadına bakmak|probieren|to taste|goûter|probar|assaggiare|probati
çiğ|roh|raw|cru|crudo|crudo|sirov
yanmış (yemek)|verbrannt|burnt|brûlé|quemado|bruciato|zagorio
dilim|die Scheibe|slice|la tranche|la rebanada|la fetta|kriška
kâse|die Schüssel|bowl|le bol|el bol|la ciotola|zdjela
şişe|die Flasche|bottle|la bouteille|la botella|la bottiglia|flaša
salata|der Salat|salad|la salade|la ensalada|l'insalata|salata
sos|die Soße|sauce|la sauce|la salsa|la salsa|sos
tuzlu|salzig|salty|salé|salado|salato|slan
vejetaryen|vegetarisch|vegetarian|végétarien|vegetariano|vegetariano|vegetarijanski
baharat|das Gewürz|spice|l'épice|la especia|la spezia|začin`,2],
['aw','Sipariş, iade ve garanti',`sipariş etmek|bestellen|to order|commander|pedir|ordinare|naručiti
sipariş|die Bestellung|order|la commande|el pedido|l'ordine|narudžba
teslim etmek|liefern|to deliver|livrer|entregar|consegnare|dostaviti
paket|das Paket|parcel|le colis|el paquete|il pacco|paket
değiştirmek (ürün)|umtauschen|to exchange|échanger|cambiar (un producto)|cambiare (un prodotto)|zamijeniti
garanti|die Garantie|guarantee|la garantie|la garantía|la garanzia|garancija
şikâyet|die Beschwerde|complaint|la réclamation|la queja|il reclamo|žalba
müşteri hizmetleri|der Kundendienst|customer service|le service client|la atención al cliente|l'assistenza clienti|korisnička služba
eksik olmak|fehlen|to be missing|manquer|faltar|mancare|faliti
hasarlı|beschädigt|damaged|endommagé|dañado|danneggiato|oštećen
kalite|die Qualität|quality|la qualité|la calidad|la qualità|kvalitet
ürün|das Produkt|product|le produit|el producto|il prodotto|proizvod
üstünde denemek|anprobieren|to try on|essayer (un vêtement)|probarse|provare (un vestito)|isprobati
deneme kabini|die Umkleidekabine|fitting room|la cabine d'essayage|el probador|il camerino|kabina za presvlačenje
kuyruk (sıra)|die Schlange|queue|la queue|la cola|la fila|red (za čekanje)
teklif, kampanya|das Angebot|offer|l'offre|la oferta|l'offerta|ponuda
ikinci el|gebraucht|second-hand|d'occasion|de segunda mano|di seconda mano|polovan
alışveriş merkezi|das Einkaufszentrum|shopping centre|le centre commercial|el centro comercial|il centro commerciale|tržni centar
kullanım kılavuzu|die Gebrauchsanweisung|instruction manual|le mode d'emploi|las instrucciones|le istruzioni|uputstvo
para iadesi|die Rückerstattung|refund|le remboursement|el reembolso|il rimborso|povrat novca`,2],
['ax','Kavramlar',`fırsat|die Gelegenheit|opportunity|l'occasion|la oportunidad|l'occasione|prilika
hedef|das Ziel|goal|le but|el objetivo|l'obiettivo|cilj
karar|die Entscheidung|decision|la décision|la decisión|la decisione|odluka
sonuç|das Ergebnis|result|le résultat|el resultado|il risultato|rezultat
değişiklik|die Änderung|change (alteration)|le changement|el cambio|il cambiamento|promjena
ilişki|die Beziehung|relationship|la relation|la relación|la relazione|odnos
arkadaşlık|die Freundschaft|friendship|l'amitié|la amistad|l'amicizia|prijateljstvo
güven|das Vertrauen|trust|la confiance|la confianza|la fiducia|povjerenje
ilgi|das Interesse|interest|l'intérêt|el interés|l'interesse|interes
destek|die Unterstützung|support|le soutien|el apoyo|il sostegno|podrška
anlam|die Bedeutung|meaning|la signification|el significado|il significato|značenje
fark|der Unterschied|difference|la différence|la diferencia|la differenza|razlika
durum|die Situation|situation|la situation|la situación|la situazione|situacija
kural|die Regel|rule|la règle|la regla|la regola|pravilo
risk|das Risiko|risk|le risque|el riesgo|il rischio|rizik
bilgi|die Information|information|l'information|la información|l'informazione|informacija
tavsiye|der Rat|advice|le conseil|el consejo|il consiglio|savjet
şans|das Glück|luck|la chance|la suerte|la fortuna|sreća
sır|das Geheimnis|secret|le secret|el secreto|il segreto|tajna
ilerleme|der Fortschritt|progress|le progrès|el progreso|il progresso|napredak`,2]
];
/* Konuların ekrandaki ve öğrenme sırası: en çok gerekenler önce. Kimliklerle ilgisi yok, istenince değişir; her konu bir kez geçer. */
const KW_KSIRA='a aa b l o c ab d ad e ae f n g m h ac i j ag k p ak q x al ah ai af u v s t z y aj w r am an ao au av ap aq aw ar ax as at'.split(' ').map(k=>KW_KONU.find(x=>x[0]===k));
