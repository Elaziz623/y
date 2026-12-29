'use strict';
/* Y Kelime — hazır kelimelerin örnek cümleleri. Her satır: KW_CUM_DIL sırasıyla aynı cümle. Konu harfi ve satır sırası kelimeler.js ile birebir aynıdır:
   kelimeler.js'e satır eklenirse buraya da aynı yere eklenir (tests/kelime.spec.js denetler). Kelimenin çekimli hali geçebilir.
   Yeni dil: KW_CUM_DIL'in ve her satırın SONUNA eklenir. Listede olmayan dilde cümle gösterilmez. */
const KW_CUM_DIL=['tr','de','en','bs'];
const KW_CUM={
a:`Merhaba, ben Emma.|Hallo, ich bin Emma.|Hello, I'm Emma.|Zdravo, ja sam Emma.
Günaydın, iyi uyudun mu?|Guten Morgen, hast du gut geschlafen?|Good morning, did you sleep well?|Dobro jutro, jesi li dobro spavao?
İyi akşamlar, iki kişilik bir masa lütfen.|Guten Abend, einen Tisch für zwei, bitte.|Good evening, a table for two, please.|Dobro veče, sto za dvoje, molim.
İyi geceler, yarın görüşürüz.|Gute Nacht, bis morgen.|Good night, see you tomorrow.|Laku noć, vidimo se sutra.
Hoşça kalın, Bay Weber.|Auf Wiedersehen, Herr Weber.|Goodbye, Mr Weber.|Doviđenja, gospodine Weber.
Bir kahve lütfen.|Einen Kaffee, bitte.|A coffee, please.|Jednu kafu, molim.
Yardımın için teşekkür ederim.|Danke für deine Hilfe.|Thank you for your help.|Hvala na pomoći.
Teşekkürler! – Rica ederim.|Danke! – Gern geschehen.|Thanks! – You're welcome.|Hvala! – Nema na čemu.
Evet, bu doğru.|Ja, das stimmt.|Yes, that's right.|Da, to je tačno.
Hayır, vaktim yok.|Nein, ich habe keine Zeit.|No, I don't have time.|Ne, nemam vremena.
Özür dilerim, geç kaldım.|Entschuldigung, ich bin zu spät.|Sorry, I'm late.|Izvini, kasnim.
Belki yarın gelirim.|Vielleicht komme ich morgen.|Maybe I'll come tomorrow.|Možda ću doći sutra.
Tabii ki sana yardım ederim.|Natürlich helfe ich dir.|Of course I'll help you.|Naravno da ću ti pomoći.
Şimdi gitmem lazım, yarın görüşürüz!|Ich muss jetzt gehen, bis morgen!|I have to go now, see you tomorrow!|Moram sada ići, vidimo se sutra!
Merhaba Ali, bugün nasılsın?|Hallo Ali, wie geht's dir heute?|Hi Ali, how are you today?|Zdravo Ali, kako si danas?
Üzgünüm, anlamıyorum.|Tut mir leid, ich verstehe nicht.|I'm sorry, I don't understand.|Žao mi je, ne razumijem.
Onun nerede oturduğunu bilmiyorum.|Ich weiß nicht, wo er wohnt.|I don't know where he lives.|Ne znam gdje on živi.
Yardıma ihtiyacım var.|Ich brauche Hilfe.|I need help.|Treba mi pomoć.
Evimize hoş geldin!|Willkommen in unserem Haus!|Welcome to our home!|Dobro došao u našu kuću!
Sınavda iyi şanslar!|Viel Glück bei der Prüfung!|Good luck in the exam!|Sretno na ispitu!`,
b:`Bir, iki, üç, başla!|Eins, zwei, drei, los!|One, two, three, go!|Jedan, dva, tri, kreni!
İki çocuğum var.|Ich habe zwei Kinder.|I have two children.|Imam dvoje djece.
Üç bilet alıyoruz.|Wir kaufen drei Fahrkarten.|We are buying three tickets.|Kupujemo tri karte.
Masanın dört ayağı var.|Der Tisch hat vier Beine.|The table has four legs.|Sto ima četiri noge.
Beş dakika sonra geliyorum.|Ich komme in fünf Minuten.|I'm coming in five minutes.|Dolazim za pet minuta.
Kızım altı yaşında.|Meine Tochter ist sechs Jahre alt.|My daughter is six years old.|Moja kćerka ima šest godina.
Bir haftada yedi gün vardır.|Eine Woche hat sieben Tage.|A week has seven days.|Sedmica ima sedam dana.
Her gece sekiz saat uyuyorum.|Ich schlafe jede Nacht acht Stunden.|I sleep eight hours every night.|Spavam osam sati svake noći.
Dükkân saat dokuzda açılıyor.|Das Geschäft öffnet um neun Uhr.|The shop opens at nine o'clock.|Prodavnica se otvara u devet sati.
Bu on avro.|Das kostet zehn Euro.|That costs ten euros.|To košta deset eura.
Takımda on bir oyuncu var.|Die Mannschaft hat elf Spieler.|The team has eleven players.|Tim ima jedanaest igrača.
Bir yılda on iki ay vardır.|Ein Jahr hat zwölf Monate.|A year has twelve months.|Godina ima dvanaest mjeseci.
Otobüs yirmi dakika sonra geliyor.|Der Bus kommt in zwanzig Minuten.|The bus comes in twenty minutes.|Autobus dolazi za dvadeset minuta.
Yarın otuz yaşına giriyorum.|Ich werde morgen dreißig.|I'm turning thirty tomorrow.|Sutra punim trideset godina.
Haftada kırk saat çalışıyorum.|Ich arbeite vierzig Stunden pro Woche.|I work forty hours a week.|Radim četrdeset sati sedmično.
Köyde elli ev var.|Das Dorf hat fünfzig Häuser.|The village has fifty houses.|Selo ima pedeset kuća.
Büyükannem neredeyse yüz yaşında.|Meine Großmutter ist fast hundert Jahre alt.|My grandmother is almost a hundred years old.|Moja nana ima skoro sto godina.
Bisiklet bin avro.|Das Fahrrad kostet tausend Euro.|The bicycle costs a thousand euros.|Bicikl košta hiljadu eura.
Yarım saat bekledim.|Ich habe eine halbe Stunde gewartet.|I waited for half an hour.|Čekao sam pola sata.
Bu benim birinci işim.|Das ist meine erste Arbeit.|This is my first job.|Ovo je moj prvi posao.`,
c:`Pazartesi yeniden çalışıyorum.|Am Montag arbeite ich wieder.|On Monday I'm working again.|U ponedjeljak opet radim.
Salı günü Almanca kursum var.|Am Dienstag habe ich Deutschkurs.|On Tuesday I have my German course.|U utorak imam kurs njemačkog.
Çarşamba günü büyükannemi ziyaret ediyoruz.|Am Mittwoch besuchen wir meine Oma.|On Wednesday we're visiting my grandma.|U srijedu posjećujemo moju nanu.
Doktor perşembe günü kapalı.|Der Arzt hat am Donnerstag geschlossen.|The doctor's is closed on Thursday.|Doktor ne radi u četvrtak.
Cuma akşamı sinemaya gidiyoruz.|Am Freitag gehen wir abends ins Kino.|On Friday evening we're going to the cinema.|U petak navečer idemo u kino.
Cumartesi günü pazara gidiyorum.|Am Samstag gehe ich auf den Markt.|On Saturday I go to the market.|U subotu idem na pijacu.
Pazar günü uzun uyuyoruz.|Am Sonntag schlafen wir lange.|On Sunday we sleep late.|U nedjelju dugo spavamo.
Bugün hava çok güzel.|Heute ist das Wetter sehr schön.|Today the weather is very nice.|Danas je vrijeme veoma lijepo.
Yarın erken kalkmam lazım.|Ich muss morgen früh aufstehen.|Tomorrow I have to get up early.|Sutra moram rano ustati.
Dün evdeydim.|Gestern war ich zu Hause.|Yesterday I was at home.|Jučer sam bio kod kuće.
Şimdi vaktim var.|Ich habe jetzt Zeit.|I have time now.|Sada imam vremena.
Bugün güzel bir gün.|Heute ist ein schöner Tag.|Today is a beautiful day.|Danas je lijep dan.
Gelecek hafta tatildeyim.|Nächste Woche habe ich Urlaub.|Next week I'm on holiday.|Sljedeće sedmice sam na odmoru.
Bir aydır burada yaşıyorum.|Ich wohne seit einem Monat hier.|I've lived here for a month.|Živim ovdje mjesec dana.
Bu yıl Almanca öğreniyorum.|Dieses Jahr lerne ich Deutsch.|This year I'm learning German.|Ove godine učim njemački.
Yolculuk bir saat sürüyor.|Die Fahrt dauert eine Stunde.|The journey takes an hour.|Vožnja traje jedan sat.
Lütfen bir dakika bekle.|Warte bitte eine Minute.|Please wait a minute.|Sačekaj jednu minutu, molim te.
O her zaman güler yüzlü.|Sie ist immer freundlich.|She is always friendly.|Ona je uvijek ljubazna.
Bazen akşamları yemek yapıyorum.|Manchmal koche ich am Abend.|Sometimes I cook in the evening.|Ponekad kuham navečer.
O asla kahve içmez.|Er trinkt nie Kaffee.|He never drinks coffee.|On nikad ne pije kafu.`,
d:`Annem çok iyi yemek yapar.|Meine Mutter kocht sehr gut.|My mother cooks very well.|Moja majka veoma dobro kuha.
Babam bir ofiste çalışıyor.|Mein Vater arbeitet in einem Büro.|My father works in an office.|Moj otac radi u uredu.
Erkek kardeşim futbol oynuyor.|Mein Bruder spielt Fußball.|My brother plays football.|Moj brat igra fudbal.
Kız kardeşim Berlin'de yaşıyor.|Meine Schwester wohnt in Berlin.|My sister lives in Berlin.|Moja sestra živi u Berlinu.
Oğulları okula gidiyor.|Ihr Sohn geht in die Schule.|Their son goes to school.|Njihov sin ide u školu.
Kızımız doktor olmak istiyor.|Unsere Tochter möchte Ärztin werden.|Our daughter wants to become a doctor.|Naša kćerka želi postati doktorica.
Çocuk bahçede oynuyor.|Das Kind spielt im Garten.|The child is playing in the garden.|Dijete se igra u bašti.
Büyükannem bana bir hikâye anlatıyor.|Meine Großmutter erzählt mir eine Geschichte.|My grandmother is telling me a story.|Moja nana mi priča priču.
Büyükbabam gazete okuyor.|Mein Großvater liest die Zeitung.|My grandfather is reading the newspaper.|Moj djed čita novine.
Annemle babam yarın geliyor.|Meine Eltern kommen morgen.|My parents are coming tomorrow.|Moji roditelji dolaze sutra.
O benim en iyi arkadaşım.|Er ist mein bester Freund.|He is my best friend.|On je moj najbolji prijatelj.
Komşumuzun bir köpeği var.|Unser Nachbar hat einen Hund.|Our neighbour has a dog.|Naš komšija ima psa.
Adam otobüs bekliyor.|Der Mann wartet auf den Bus.|The man is waiting for the bus.|Muškarac čeka autobus.
Kadın bir kitap okuyor.|Die Frau liest ein Buch.|The woman is reading a book.|Žena čita knjigu.
Buradaki insanlar çok nazik.|Die Leute hier sind sehr nett.|The people here are very nice.|Ljudi su ovdje veoma ljubazni.
İsminiz nedir?|Wie ist Ihr Name?|What is your name?|Kako je Vaše ime?
Ailem büyük.|Meine Familie ist groß.|My family is big.|Moja porodica je velika.
Bu akşam misafirimiz var.|Heute Abend haben wir einen Gast.|We have a guest this evening.|Večeras imamo gosta.
Bebek uyuyor.|Das Baby schläft.|The baby is sleeping.|Beba spava.
Düğün yazın.|Die Hochzeit ist im Sommer.|The wedding is in the summer.|Svadba je na ljeto.`,
e:`Fırından ekmek alıyorum.|Ich kaufe Brot beim Bäcker.|I buy bread at the bakery.|Kupujem hljeb u pekari.
Kahvaltıda peynir yerim.|Zum Frühstück esse ich Käse.|I eat cheese for breakfast.|Za doručak jedem sir.
Her sabah bir yumurta yerim.|Ich esse jeden Morgen ein Ei.|I eat an egg every morning.|Svako jutro pojedem jedno jaje.
O et yemiyor.|Sie isst kein Fleisch.|She doesn't eat meat.|Ona ne jede meso.
Bugün tavuk ve pilav var.|Heute gibt es Hähnchen mit Reis.|Today there is chicken with rice.|Danas ima piletina s rižom.
Balık çok taze.|Der Fisch ist ganz frisch.|The fish is very fresh.|Riba je sasvim svježa.
Pirinç on beş dakika pişmeli.|Der Reis muss fünfzehn Minuten kochen.|The rice has to cook for fifteen minutes.|Riža se mora kuhati petnaest minuta.
Patatesi soyuyorum.|Ich schäle die Kartoffel.|I'm peeling the potato.|Gulim krompir.
Domates kırmızı ve olgun.|Die Tomate ist rot und reif.|The tomato is red and ripe.|Paradajz je crven i zreo.
Lütfen soğanı küçük doğra.|Schneide bitte die Zwiebel klein.|Please chop the onion finely.|Isjeckaj luk sitno, molim te.
Salataya bir salatalık koyuyorum.|Ich gebe eine Gurke in den Salat.|I put a cucumber in the salad.|Stavljam krastavac u salatu.
Her gün bir elma yerim.|Ich esse jeden Tag einen Apfel.|I eat an apple every day.|Svaki dan pojedem jabuku.
Muz sarı.|Die Banane ist gelb.|The banana is yellow.|Banana je žuta.
Bu üzüm tanesi çok tatlı.|Diese Traube ist sehr süß.|This grape is very sweet.|Ovo grožđe je veoma slatko.
Ekmeğe tereyağı sürüyorum.|Ich streiche Butter auf das Brot.|I spread butter on the bread.|Mažem maslac na hljeb.
Çayı şekersiz içerim.|Ich trinke den Tee ohne Zucker.|I drink my tea without sugar.|Pijem čaj bez šećera.
Çorbada tuz eksik.|In der Suppe fehlt Salz.|The soup needs salt.|U supi fali so.
Çorba hâlâ çok sıcak.|Die Suppe ist noch zu heiß.|The soup is still too hot.|Supa je još prevruća.
Annem doğum günü için pasta yapıyor.|Meine Mutter backt einen Kuchen zum Geburtstag.|My mother is baking a cake for the birthday.|Moja majka peče kolač za rođendan.
Çocuklar daha çok sebze yemeli.|Kinder sollen mehr Gemüse essen.|Children should eat more vegetables.|Djeca trebaju jesti više povrća.`,
f:`Bir bardak su alabilir miyim?|Kann ich ein Glas Wasser haben?|Can I have a glass of water?|Mogu li dobiti čašu vode?
Akşamları çay içerim.|Abends trinke ich Tee.|I drink tea in the evening.|Navečer pijem čaj.
Kahve çok sert.|Der Kaffee ist zu stark.|The coffee is too strong.|Kafa je prejaka.
Süt buzdolabında.|Die Milch ist im Kühlschrank.|The milk is in the fridge.|Mlijeko je u frižideru.
Meyve suyu taze sıkılmış.|Der Saft ist frisch gepresst.|The juice is freshly squeezed.|Sok je svježe cijeđen.
Kahvaltı saat yedide.|Das Frühstück ist um sieben Uhr.|Breakfast is at seven o'clock.|Doručak je u sedam sati.
Öğle yemeğinden sonra biraz dinleniyorum.|Nach dem Mittagessen ruhe ich mich aus.|After lunch I have a rest.|Poslije ručka se malo odmaram.
Akşam yemeği hazır.|Das Abendessen ist fertig.|Dinner is ready.|Večera je gotova.
Bardak boş.|Das Glas ist leer.|The glass is empty.|Čaša je prazna.
Tabak masanın üstünde.|Der Teller steht auf dem Tisch.|The plate is on the table.|Tanjir je na stolu.
Dikkat, bıçak keskin!|Vorsicht, das Messer ist scharf!|Careful, the knife is sharp!|Pazi, nož je oštar!
Çatal solda durur.|Die Gabel liegt links.|The fork is on the left.|Viljuška je s lijeve strane.
Çorba için bir kaşığa ihtiyacım var.|Ich brauche einen Löffel für die Suppe.|I need a spoon for the soup.|Treba mi kašika za supu.
Hesabı alabilir miyiz lütfen?|Können wir bitte die Rechnung haben?|Can we have the bill, please?|Možemo li dobiti račun, molim?
Yemek listesi masada.|Die Speisekarte liegt auf dem Tisch.|The menu is on the table.|Jelovnik je na stolu.
Garson yemeği getiriyor.|Der Kellner bringt das Essen.|The waiter is bringing the food.|Konobar donosi hranu.
Çok açım.|Ich bin sehr hungrig.|I'm very hungry.|Veoma sam gladan.
Spordan sonra hep susarım.|Nach dem Sport bin ich immer durstig.|I'm always thirsty after sport.|Poslije sporta sam uvijek žedan.
Yemek çok lezzetli.|Das Essen ist sehr lecker.|The food is delicious.|Jelo je veoma ukusno.
Pasta bana fazla tatlı.|Der Kuchen ist mir zu süß.|The cake is too sweet for me.|Kolač mi je presladak.`,
g:`Evimizin bir bahçesi var.|Unser Haus hat einen Garten.|Our house has a garden.|Naša kuća ima baštu.
Daire üçüncü katta.|Die Wohnung ist im dritten Stock.|The flat is on the third floor.|Stan je na trećem spratu.
Odam küçük ama aydınlık.|Mein Zimmer ist klein, aber hell.|My room is small but bright.|Moja soba je mala, ali svijetla.
Mutfakta birlikte yemek yapıyoruz.|Wir kochen zusammen in der Küche.|We cook together in the kitchen.|Kuhamo zajedno u kuhinji.
Banyo dolu.|Das Badezimmer ist besetzt.|The bathroom is occupied.|Kupatilo je zauzeto.
Lütfen kapıyı kapat.|Mach bitte die Tür zu.|Please close the door.|Zatvori vrata, molim te.
Pencere açık.|Das Fenster ist offen.|The window is open.|Prozor je otvoren.
Yemek masada.|Das Essen steht auf dem Tisch.|The food is on the table.|Hrana je na stolu.
Bu sandalye boş mu?|Ist dieser Stuhl frei?|Is this chair free?|Je li ova stolica slobodna?
Yatak çok rahat.|Das Bett ist sehr bequem.|The bed is very comfortable.|Krevet je veoma udoban.
Ceketim dolapta asılı.|Meine Jacke hängt im Schrank.|My jacket is hanging in the wardrobe.|Moja jakna visi u ormaru.
Lambayı yakar mısın?|Kannst du die Lampe anmachen?|Can you turn on the lamp?|Možeš li upaliti lampu?
O aynaya bakıyor.|Er schaut in den Spiegel.|He is looking in the mirror.|On se gleda u ogledalo.
Anahtarımı bulamıyorum.|Ich finde meinen Schlüssel nicht.|I can't find my key.|Ne mogu naći svoj ključ.
Buzdolabı neredeyse boş.|Der Kühlschrank ist fast leer.|The fridge is almost empty.|Frižider je skoro prazan.
Çamaşır makinesi bozuk.|Die Waschmaschine ist kaputt.|The washing machine is broken.|Veš-mašina je pokvarena.
Temiz bir havluya ihtiyacım var.|Ich brauche ein sauberes Handtuch.|I need a clean towel.|Treba mi čist peškir.
Ellerini sabunla yıka.|Wasch dir die Hände mit Seife.|Wash your hands with soap.|Operi ruke sapunom.
Çöpü ben çıkarıyorum.|Ich bringe den Müll raus.|I'm taking out the rubbish.|Ja iznosim smeće.
Merdivenden çıkıyoruz.|Wir nehmen die Treppe.|We're taking the stairs.|Idemo stepenicama.`,
h:`Şehir geceleri çok güzel.|Die Stadt ist nachts sehr schön.|The city is very beautiful at night.|Grad je noću veoma lijep.
Çocuklar sokakta oynuyor.|Die Kinder spielen auf der Straße.|The children are playing in the street.|Djeca se igraju na ulici.
Araba evin önünde duruyor.|Das Auto steht vor dem Haus.|The car is in front of the house.|Auto je ispred kuće.
İşe otobüsle gidiyorum.|Ich fahre mit dem Bus zur Arbeit.|I go to work by bus.|Idem na posao autobusom.
Tren on dakika gecikti.|Der Zug hat zehn Minuten Verspätung.|The train is ten minutes late.|Voz kasni deset minuta.
Uçak saat sekizde iniyor.|Das Flugzeug landet um acht Uhr.|The plane lands at eight o'clock.|Avion slijeće u osam sati.
Yazın bisiklete binerim.|Im Sommer fahre ich mit dem Fahrrad.|In summer I ride my bicycle.|Ljeti vozim bicikl.
İstasyonda buluşuyoruz.|Wir treffen uns am Bahnhof.|We're meeting at the station.|Nalazimo se na stanici.
Taksi havaalanına gidiyor.|Das Taxi fährt zum Flughafen.|The taxi is going to the airport.|Taksi ide na aerodrom.
Biletim nerede?|Wo ist meine Fahrkarte?|Where is my ticket?|Gdje je moja karta?
Otel denize yakın.|Das Hotel liegt nah am Meer.|The hotel is close to the sea.|Hotel je blizu mora.
O hastanede çalışıyor.|Sie arbeitet im Krankenhaus.|She works at the hospital.|Ona radi u bolnici.
İlacı eczaneden alıyorum.|Ich hole das Medikament in der Apotheke.|I'm getting the medicine from the pharmacy.|Uzimam lijek u apoteci.
Köprü çok eski.|Die Brücke ist sehr alt.|The bridge is very old.|Most je veoma star.
Sonra sola dönün.|Biegen Sie dann links ab.|Then turn left.|Zatim skrenite lijevo.
Banka sağda.|Die Bank ist rechts.|The bank is on the right.|Banka je desno.
Trafik ışığına kadar düz gidin.|Gehen Sie geradeaus bis zur Ampel.|Go straight ahead to the traffic lights.|Idite pravo do semafora.
Okul buraya çok yakın.|Die Schule ist ganz nah.|The school is very near.|Škola je veoma blizu.
İstasyon uzak mı?|Ist es weit bis zum Bahnhof?|Is it far to the station?|Je li daleko do stanice?
Yolculuk üç gün sürüyor.|Die Reise dauert drei Tage.|The journey takes three days.|Putovanje traje tri dana.`,
i:`Dükkân akşam altıda kapanıyor.|Das Geschäft schließt um sechs Uhr.|The shop closes at six o'clock.|Prodavnica se zatvara u šest sati.
Yanımda para yok.|Ich habe kein Geld dabei.|I don't have any money with me.|Nemam novac kod sebe.
Fiyat çok yüksek.|Der Preis ist zu hoch.|The price is too high.|Cijena je previsoka.
Bu otel ucuz ve iyi.|Dieses Hotel ist billig und gut.|This hotel is cheap and good.|Ovaj hotel je jeftin i dobar.
Bu telefon bana çok pahalı.|Dieses Handy ist mir zu teuer.|This phone is too expensive for me.|Ovaj telefon mi je preskup.
Öğrencilere indirim var.|Schüler bekommen einen Rabatt.|Pupils get a discount.|Učenici dobiju popust.
Lütfen kasada ödeyin.|Bitte zahlen Sie an der Kasse.|Please pay at the checkout.|Molim, platite na kasi.
Bir poşete ihtiyacınız var mı?|Brauchen Sie eine Tüte?|Do you need a bag?|Treba li Vam kesa?
Hangi bedene ihtiyacınız var?|Welche Größe brauchen Sie?|What size do you need?|Koja veličina Vam treba?
Beyaz bir gömlek giyiyor.|Er trägt ein weißes Hemd.|He is wearing a white shirt.|On nosi bijelu košulju.
Pantolon çok uzun.|Die Hose ist zu lang.|The trousers are too long.|Hlače su preduge.
Bir ayakkabım kayıp.|Ein Schuh von mir ist weg.|One shoe of mine is missing.|Nestala mi je jedna cipela.
Elbise sana çok yakışıyor.|Das Kleid steht dir gut.|The dress suits you.|Haljina ti dobro stoji.
Ceketini al, hava soğuk.|Nimm deine Jacke mit, es ist kalt.|Take your jacket, it's cold.|Ponesi jaknu, hladno je.
Büyükbabam hep şapka takar.|Mein Opa trägt immer einen Hut.|My grandpa always wears a hat.|Moj djed uvijek nosi šešir.
Çorabımda bir delik var.|Meine Socke hat ein Loch.|My sock has a hole in it.|Moja čarapa ima rupu.
Gözlüğüm olmadan hiçbir şey göremiyorum.|Ohne meine Brille sehe ich nichts.|I can't see anything without my glasses.|Bez naočala ne vidim ništa.
Bu hediye senin için.|Dieses Geschenk ist für dich.|This gift is for you.|Ovaj poklon je za tebe.
Müze bugün açık.|Das Museum ist heute geöffnet.|The museum is open today.|Muzej je danas otvoren.
Pazar günleri banka kapalı.|Sonntags ist die Bank geschlossen.|The bank is closed on Sundays.|Banka je nedjeljom zatvorena.`,
j:`Başım çok ağrıyor.|Mein Kopf tut sehr weh.|My head hurts a lot.|Mnogo me boli glava.
Sol gözüm kırmızı.|Mein linkes Auge ist rot.|My left eye is red.|Moje lijevo oko je crveno.
Kulağıma bir şey fısıldıyor.|Sie flüstert mir etwas ins Ohr.|She whispers something in my ear.|Ona mi šapuće nešto na uho.
Burnum tıkalı.|Meine Nase ist zu.|My nose is blocked.|Nos mi je začepljen.
Lütfen ağzınızı açın.|Machen Sie bitte den Mund auf.|Please open your mouth.|Otvorite usta, molim.
Bir dişim ağrıyor.|Mir tut ein Zahn weh.|One tooth hurts.|Boli me zub.
Onun saçı uzun.|Sie hat langes Haar.|She has long hair.|Ona ima dugu kosu.
Bana elini ver.|Gib mir deine Hand.|Give me your hand.|Daj mi ruku.
Ayağım ayakkabıya sığmıyor.|Mein Fuß passt nicht in den Schuh.|My foot doesn't fit in the shoe.|Stopalo mi ne staje u cipelu.
Bacağını kırdı.|Er hat sich das Bein gebrochen.|He broke his leg.|Slomio je nogu.
Çok oturunca sırtım ağrıyor.|Vom langen Sitzen tut mir der Rücken weh.|My back hurts from sitting too long.|Od dugog sjedenja me bole leđa.
Bebek karnının üstünde yatıyor.|Das Baby liegt auf dem Bauch.|The baby is lying on its belly.|Beba leži na stomaku.
Kalbim hızlı atıyor.|Mein Herz schlägt schnell.|My heart is beating fast.|Srce mi brzo kuca.
Doktora gitmem lazım.|Ich muss zum Arzt gehen.|I have to go to the doctor.|Moram ići kod doktora.
Bu ilacı günde iki kez alın.|Nehmen Sie dieses Medikament zweimal am Tag.|Take this medicine twice a day.|Uzimajte ovaj lijek dva puta dnevno.
Ağrı yavaş yavaş geçiyor.|Der Schmerz lässt langsam nach.|The pain is slowly going away.|Bol polako prolazi.
Çocuğun ateşi var.|Das Kind hat Fieber.|The child has a fever.|Dijete ima temperaturu.
Bugün hastayım.|Ich bin heute krank.|I'm ill today.|Danas sam bolestan.
Sebze sağlıklıdır.|Gemüse ist gesund.|Vegetables are healthy.|Povrće je zdravo.
Yarın bir randevum var.|Ich habe morgen einen Termin.|I have an appointment tomorrow.|Sutra imam termin.`,
k:`Bugün güneş parlıyor.|Heute scheint die Sonne.|The sun is shining today.|Danas sija sunce.
Yağmur dindi.|Der Regen hat aufgehört.|The rain has stopped.|Kiša je prestala.
Dağlarda kar var.|In den Bergen liegt Schnee.|There is snow in the mountains.|U planinama ima snijega.
Rüzgâr çok soğuk.|Der Wind ist sehr kalt.|The wind is very cold.|Vjetar je veoma hladan.
Gökyüzünde tek bir bulut yok.|Am Himmel ist keine Wolke.|There isn't a cloud in the sky.|Na nebu nema nijednog oblaka.
Gökyüzü mavi.|Der Himmel ist blau.|The sky is blue.|Nebo je plavo.
Denizde yüzüyoruz.|Wir schwimmen im Meer.|We're swimming in the sea.|Plivamo u moru.
Nehir şehrin içinden akıyor.|Der Fluss fließt durch die Stadt.|The river flows through the city.|Rijeka teče kroz grad.
Bu dağ çok yüksek.|Dieser Berg ist sehr hoch.|This mountain is very high.|Ova planina je veoma visoka.
Ormanda yürüyüş yapıyoruz.|Wir gehen im Wald spazieren.|We're going for a walk in the forest.|Šetamo po šumi.
Ağacın altında bir bank var.|Unter dem Baum steht eine Bank.|There is a bench under the tree.|Ispod drveta je klupa.
Ona bir çiçek veriyor.|Er schenkt ihr eine Blume.|He gives her a flower.|On joj poklanja cvijet.
Köpek kapının önünde uyuyor.|Der Hund schläft vor der Tür.|The dog is sleeping in front of the door.|Pas spava ispred vrata.
Kedi süt içiyor.|Die Katze trinkt Milch.|The cat is drinking milk.|Mačka pije mlijeko.
Ağaçta bir kuş ötüyor.|Im Baum singt ein Vogel.|A bird is singing in the tree.|Na drvetu pjeva ptica.
At çok hızlı koşuyor.|Das Pferd läuft sehr schnell.|The horse runs very fast.|Konj trči veoma brzo.
İnek ot yiyor.|Die Kuh frisst Gras.|The cow is eating grass.|Krava jede travu.
Yazın denize gidiyoruz.|Im Sommer fahren wir ans Meer.|In summer we go to the seaside.|Ljeti idemo na more.
Burada kış çok uzun.|Der Winter ist hier sehr lang.|Winter is very long here.|Zima je ovdje veoma duga.
İlkbaharda her şey çiçek açar.|Im Frühling blüht alles.|In spring everything blooms.|U proljeće sve cvjeta.`,
l:`Yalnız olmak istemiyorum.|Ich möchte nicht allein sein.|I don't want to be alone.|Ne želim biti sam.
Bir köpek sahibi olmak istiyorum.|Ich möchte einen Hund haben.|I would like to have a dog.|Želim imati psa.
Bugün ne yapmak istiyorsun?|Was möchtest du heute machen?|What do you want to do today?|Šta želiš danas uraditi?
Artık eve gitmek istiyorum.|Ich möchte jetzt nach Hause gehen.|I want to go home now.|Želim sada ići kući.
Partiye gelebilir misin?|Kannst du zur Party kommen?|Can you come to the party?|Možeš li doći na zabavu?
İnsan bir şeyi gerçekten istemeli.|Man muss es wirklich wollen.|You have to really want it.|Moraš to zaista htjeti.
Bugün gelebilirim.|Ich kann heute kommen.|I can come today.|Mogu doći danas.
Eve gitmek zorundayım.|Ich muss nach Hause gehen.|I must go home.|Moram ići kući.
Gerçeği bilmek istiyorum.|Ich will die Wahrheit wissen.|I want to know the truth.|Želim znati istinu.
Seni yarın görebilir miyim?|Kann ich dich morgen sehen?|Can I see you tomorrow?|Mogu li te vidjeti sutra?
Müziği duyabiliyor musun?|Kannst du die Musik hören?|Can you hear the music?|Možeš li čuti muziku?
Müdürle konuşmak istiyorum.|Ich möchte mit dem Chef sprechen.|I would like to speak to the boss.|Želim govoriti sa šefom.
Sana bir şey söylemek istiyorum.|Ich möchte dir etwas sagen.|I want to say something to you.|Želim ti nešto reći.
Bana kalemi verebilir misin?|Kannst du mir den Stift geben?|Can you give me the pen?|Možeš li mi dati olovku?
Bir taksi almak istiyoruz.|Wir wollen ein Taxi nehmen.|We want to take a taxi.|Želimo uzeti taksi.
Yeni bir iş bulmak istiyor.|Er möchte eine neue Arbeit finden.|He wants to find a new job.|On želi naći novi posao.
Seni seviyorum.|Ich liebe dich.|I love you.|Volim te.
Bu cümleyi anlamak zor.|Dieser Satz ist schwer zu verstehen.|This sentence is hard to understand.|Ovu rečenicu je teško razumjeti.
Size bir şey sorabilir miyim?|Darf ich Sie etwas fragen?|May I ask you something?|Mogu li Vas nešto pitati?
Lütfen soruya cevap verin.|Bitte antworten Sie auf die Frage.|Please answer the question.|Molim Vas, odgovorite na pitanje.`,
m:`Bugün pizza yemek istiyoruz.|Wir wollen heute Pizza essen.|We want to eat pizza today.|Danas želimo jesti picu.
Çok su içmelisin.|Du musst viel Wasser trinken.|You need to drink a lot of water.|Moraš piti puno vode.
Yorgunum ve uyumak istiyorum.|Ich bin müde und möchte schlafen.|I'm tired and want to sleep.|Umoran sam i želim spavati.
Yarın altıda kalkmam lazım.|Ich muss morgen um sechs aufstehen.|I have to get up at six tomorrow.|Sutra moram ustati u šest.
Cumartesi günü de çalışmam lazım.|Ich muss auch am Samstag arbeiten.|I have to work on Saturday too.|Moram raditi i u subotu.
Almanca öğrenmek istiyorum.|Ich möchte Deutsch lernen.|I want to learn German.|Želim učiti njemački.
Akşamları bir kitap okumayı severim.|Abends mag ich gern ein Buch lesen.|I like to read a book in the evening.|Navečer volim čitati knjigu.
Bir mesaj yazmam lazım.|Ich muss eine Nachricht schreiben.|I have to write a message.|Moram napisati poruku.
Yeni bir araba satın almak istiyorlar.|Sie wollen ein neues Auto kaufen.|They want to buy a new car.|Žele kupiti novi auto.
Kartla ödeyebilir miyim?|Kann ich mit Karte bezahlen?|Can I pay by card?|Mogu li platiti karticom?
Bu akşam ne pişirelim?|Was wollen wir heute Abend kochen?|What shall we cook tonight?|Šta ćemo večeras kuhati?
Mutfağı temizlemem lazım.|Ich muss die Küche putzen.|I have to clean the kitchen.|Moram očistiti kuhinju.
Pencereyi açabilir misin?|Kannst du das Fenster öffnen?|Can you open the window?|Možeš li otvoriti prozor?
Kapıyı kapatabilir misiniz?|Können Sie die Tür schließen?|Can you close the door?|Možete li zatvoriti vrata?
Burada beklemeniz gerekiyor.|Sie müssen hier warten.|You have to wait here.|Morate čekati ovdje.
Bana yardım edebilir misin?|Kannst du mir helfen?|Can you help me?|Možeš li mi pomoći?
Anahtarımı aramam lazım.|Ich muss meinen Schlüssel suchen.|I have to look for my key.|Moram tražiti svoj ključ.
Treni yakalamak için koşmamız lazım.|Wir müssen zum Zug rennen.|We have to run to catch the train.|Moramo trčati da stignemo na voz.
Çocuklar dışarıda oynamak istiyor.|Die Kinder wollen draußen spielen.|The children want to play outside.|Djeca se žele igrati vani.
Randevuyu unutmamalıyım.|Ich darf den Termin nicht vergessen.|I mustn't forget the appointment.|Ne smijem zaboraviti termin.`,
n:`Bu iyi bir fikir.|Das ist eine gute Idee.|That's a good idea.|To je dobra ideja.
Bugün hava kötü.|Das Wetter ist heute schlecht.|The weather is bad today.|Vrijeme je danas loše.
Evleri çok büyük.|Ihr Haus ist sehr groß.|Their house is very big.|Njihova kuća je veoma velika.
Araba küçük ama hızlı.|Das Auto ist klein, aber schnell.|The car is small but fast.|Auto je mali, ali brz.
Telefonum yeni.|Mein Handy ist neu.|My phone is new.|Moj telefon je nov.
Bu ev çok eski.|Dieses Haus ist sehr alt.|This house is very old.|Ova kuća je veoma stara.
Ne güzel bir çiçek!|Was für eine schöne Blume!|What a beautiful flower!|Kako lijep cvijet!
Bu soru kolay.|Diese Frage ist einfach.|This question is easy.|Ovo pitanje je lagano.
Sınav zordu.|Die Prüfung war schwierig.|The exam was difficult.|Ispit je bio težak.
Tren çok hızlı.|Der Zug ist sehr schnell.|The train is very fast.|Voz je veoma brz.
İnternet bugün çok yavaş.|Das Internet ist heute sehr langsam.|The internet is very slow today.|Internet je danas veoma spor.
Dikkat, tabak sıcak!|Vorsicht, der Teller ist heiß!|Careful, the plate is hot!|Pazi, tanjir je vruć!
Kahvem artık soğuk.|Mein Kaffee ist schon kalt.|My coffee is already cold.|Moja kafa je već hladna.
Kedim siyah.|Meine Katze ist schwarz.|My cat is black.|Moja mačka je crna.
Kar beyaz.|Der Schnee ist weiß.|Snow is white.|Snijeg je bijel.
Elma kırmızı.|Der Apfel ist rot.|The apple is red.|Jabuka je crvena.
Onun gömleği mavi.|Sein Hemd ist blau.|His shirt is blue.|Njegova košulja je plava.
Ağaçlar yeşil.|Die Bäume sind grün.|The trees are green.|Drveće je zeleno.
Limon sarı.|Die Zitrone ist gelb.|The lemon is yellow.|Limun je žut.
Mutfak temiz.|Die Küche ist sauber.|The kitchen is clean.|Kuhinja je čista.`,
o:`Bu kadın kim?|Wer ist diese Frau?|Who is this woman?|Ko je ova žena?
Ne içmek istiyorsun?|Was möchtest du trinken?|What would you like to drink?|Šta želiš piti?
Tuvalet nerede?|Wo ist die Toilette?|Where is the toilet?|Gdje je toalet?
Tren ne zaman geliyor?|Wann kommt der Zug?|When does the train arrive?|Kada dolazi voz?
Neden ağlıyorsun?|Warum weinst du?|Why are you crying?|Zašto plačeš?
Bu nasıl çalışıyor?|Wie funktioniert das?|How does it work?|Kako to radi?
Kaç tane kardeşin var?|Wie viele Geschwister hast du?|How many brothers and sisters do you have?|Koliko braće i sestara imaš?
Annem ve babam burada.|Meine Mutter und mein Vater sind hier.|My mother and my father are here.|Moja majka i moj otac su ovdje.
Yorgunum ama mutluyum.|Ich bin müde, aber glücklich.|I'm tired but happy.|Umoran sam, ali sretan.
Çay mı ya da kahve mi istersin?|Möchtest du Tee oder Kaffee?|Would you like tea or coffee?|Želiš li čaj ili kafu?
Arkadaşımla sinemaya gidiyorum.|Ich gehe mit meinem Freund ins Kino.|I'm going to the cinema with my friend.|Idem u kino sa svojim prijateljem.
Sütsüz bir kahve lütfen.|Einen Kaffee ohne Milch, bitte.|A coffee without milk, please.|Kafu bez mlijeka, molim.
Bu mektup senin için.|Dieser Brief ist für dich.|This letter is for you.|Ovo pismo je za tebe.
Yemekten önce ellerimi yıkarım.|Vor dem Essen wasche ich mir die Hände.|I wash my hands before I eat.|Prije jela perem ruke.
İşten sonra eve gidiyorum.|Nach der Arbeit gehe ich nach Hause.|After work I go home.|Poslije posla idem kući.
Beş yıldır burada yaşıyorum.|Ich wohne seit fünf Jahren hier.|I have lived here for five years.|Živim ovdje pet godina.
Orada bir otobüs durağı var.|Dort ist eine Bushaltestelle.|There is a bus stop over there.|Tamo je autobuska stanica.
Film çok uzundu.|Der Film war sehr lang.|The film was very long.|Film je bio veoma dug.
Biraz Almanca konuşuyorum.|Ich spreche ein bisschen Deutsch.|I speak a little German.|Govorim malo njemački.
Hepsi hazır.|Alles ist fertig.|Everything is ready.|Sve je spremno.`,
p:`Okul saat sekizde başlıyor.|Die Schule beginnt um acht Uhr.|School starts at eight o'clock.|Škola počinje u osam sati.
Öğretmen soruyu açıklıyor.|Der Lehrer erklärt die Frage.|The teacher is explaining the question.|Nastavnik objašnjava pitanje.
Öğrenci ödevini unuttu.|Der Schüler hat seine Hausaufgabe vergessen.|The pupil has forgotten his homework.|Učenik je zaboravio zadaću.
Bu kitap çok ilginç.|Dieses Buch ist sehr interessant.|This book is very interesting.|Ova knjiga je veoma zanimljiva.
Kelimeleri defterime yazıyorum.|Ich schreibe die Wörter in mein Heft.|I write the words in my notebook.|Pišem riječi u svesku.
Tükenmez kalemin var mı?|Hast du einen Kugelschreiber?|Do you have a pen?|Imaš li hemijsku olovku?
Bir sayfa kâğıda ihtiyacım var.|Ich brauche ein Blatt Papier.|I need a sheet of paper.|Treba mi list papira.
Ders bir saat sürüyor.|Der Unterricht dauert eine Stunde.|The lesson lasts an hour.|Čas traje jedan sat.
Ödevim bitti.|Meine Hausaufgabe ist fertig.|My homework is finished.|Moja zadaća je gotova.
Sınav yarın saat onda.|Die Prüfung ist morgen um zehn Uhr.|The exam is tomorrow at ten o'clock.|Ispit je sutra u deset sati.
Üniversitede okuyor.|Er studiert an der Universität.|He studies at the university.|On studira na univerzitetu.
Almanca güzel bir dil.|Deutsch ist eine schöne Sprache.|German is a beautiful language.|Njemački je lijep jezik.
Bu kelimeyi bilmiyorum.|Ich kenne dieses Wort nicht.|I don't know this word.|Ne znam ovu riječ.
Bir sorum var.|Ich habe eine Frage.|I have a question.|Imam jedno pitanje.
İşimi seviyorum.|Ich mag meine Arbeit.|I like my job.|Volim svoj posao.
Patronum bugün burada değil.|Mein Chef ist heute nicht da.|My boss isn't here today.|Moj šef danas nije tu.
İş arkadaşım bana yardım ediyor.|Mein Kollege hilft mir.|My colleague is helping me.|Moj kolega mi pomaže.
Ofis ikinci katta.|Das Büro ist im zweiten Stock.|The office is on the second floor.|Ured je na drugom spratu.
Maaş ay sonunda yatıyor.|Das Gehalt kommt am Ende des Monats.|The salary comes at the end of the month.|Plata dolazi na kraju mjeseca.
Tatilimiz iki hafta sürüyor.|Unser Urlaub dauert zwei Wochen.|Our holiday lasts two weeks.|Naš odmor traje dvije sedmice.`,
q:`Çocuk çok mutlu.|Das Kind ist sehr glücklich.|The child is very happy.|Dijete je veoma sretno.
Neden bu kadar üzgünsün?|Warum bist du so traurig?|Why are you so sad?|Zašto si tako tužan?
İşten sonra hep yorgunum.|Nach der Arbeit bin ich immer müde.|I'm always tired after work.|Poslije posla sam uvijek umoran.
Bana kızgın.|Er ist wütend auf mich.|He is angry with me.|On je ljut na mene.
Çocuğun köpek korkusu var.|Das Kind hat Angst vor Hunden.|The child has a fear of dogs.|Dijete ima strah od pasa.
Aşk her şeyden güçlüdür.|Die Liebe ist stärker als alles andere.|Love is stronger than anything.|Ljubav je jača od svega.
Hâlâ umut var.|Es gibt noch Hoffnung.|There is still hope.|Još ima nade.
Dün gece güzel bir rüya gördüm.|Ich hatte letzte Nacht einen schönen Traum.|I had a beautiful dream last night.|Noćas sam imao lijep san.
Bir fikrim var!|Ich habe eine Idee!|I have an idea!|Imam ideju!
Küçük bir sorunumuz var.|Wir haben ein kleines Problem.|We have a small problem.|Imamo mali problem.
Bir çözüm bulduk.|Wir haben eine Lösung gefunden.|We have found a solution.|Našli smo rješenje.
Lütfen bana gerçeği söyle.|Sag mir bitte die Wahrheit.|Please tell me the truth.|Molim te, reci mi istinu.
Bu bir yalan!|Das ist eine Lüge!|That's a lie!|To je laž!
Bu benim hatamdı.|Das war mein Fehler.|That was my mistake.|To je bila moja greška.
Konser büyük bir başarıydı.|Das Konzert war ein großer Erfolg.|The concert was a great success.|Koncert je bio veliki uspjeh.
Bu işte çok deneyimi var.|Sie hat viel Erfahrung in diesem Beruf.|She has a lot of experience in this job.|Ona ima mnogo iskustva u ovom poslu.
Gelecek için planlar yapıyoruz.|Wir machen Pläne für die Zukunft.|We are making plans for the future.|Pravimo planove za budućnost.
Geçmişten konuşuyorlar.|Sie sprechen über die Vergangenheit.|They are talking about the past.|Govore o prošlosti.
Sık sık seni düşünüyorum.|Ich denke oft an dich.|I often think of you.|Često mislim na tebe.
Onun adını hatırlamıyorum.|Ich erinnere mich nicht an seinen Namen.|I don't remember his name.|Ne sjećam se njegovog imena.`,
r:`Kimlik kartınız lütfen.|Ihren Personalausweis, bitte.|Your identity card, please.|Vašu ličnu kartu, molim.
Pasaportum hâlâ geçerli.|Mein Reisepass ist noch gültig.|My passport is still valid.|Moj pasoš još važi.
Bir başvuru yapmak istiyorum.|Ich möchte einen Antrag stellen.|I would like to make an application.|Želim podnijeti zahtjev.
Lütfen bu formu doldurun.|Füllen Sie bitte dieses Formular aus.|Please fill in this form.|Popunite ovaj obrazac, molim.
Burada imzanız eksik.|Hier fehlt Ihre Unterschrift.|Your signature is missing here.|Ovdje nedostaje Vaš potpis.
Adresiniz nedir?|Wie ist Ihre Adresse?|What is your address?|Koja je Vaša adresa?
Lütfen doğum tarihinizi yazın.|Bitte schreiben Sie Ihr Geburtsdatum auf.|Please write down your date of birth.|Upišite svoj datum rođenja, molim.
Sözleşmeyi imzalıyorum.|Ich unterschreibe den Vertrag.|I'm signing the contract.|Potpisujem ugovor.
Kira her ay ödenir.|Die Miete bezahlt man jeden Monat.|The rent is paid every month.|Kirija se plaća svaki mjesec.
Masrafları sigorta ödüyor.|Die Versicherung zahlt die Kosten.|The insurance covers the costs.|Osiguranje plaća troškove.
Bu vergi çok yüksek.|Diese Steuer ist sehr hoch.|This tax is very high.|Ovaj porez je veoma visok.
Bir banka hesabı açmak istiyorum.|Ich möchte ein Bankkonto eröffnen.|I would like to open a bank account.|Želim otvoriti bankovni račun.
Devlet dairesi öğlen kapanıyor.|Die Behörde schließt mittags.|The government office closes at noon.|Državna služba se zatvara u podne.
Oturma iznim iki yıl geçerli.|Meine Aufenthaltserlaubnis gilt zwei Jahre.|My residence permit is valid for two years.|Moja boravišna dozvola važi dvije godine.
Bu belge önemli.|Dieses Dokument ist wichtig.|This document is important.|Ovaj dokument je važan.
Son tarih cuma günü.|Die Frist endet am Freitag.|The deadline is Friday.|Rok ističe u petak.
Yeni yasa ocakta başlıyor.|Das neue Gesetz gilt ab Januar.|The new law applies from January.|Novi zakon važi od januara.
Buna hakkın var.|Du hast das Recht dazu.|You have the right to do that.|Imaš pravo na to.
İş başvurumu bugün gönderiyorum.|Ich schicke meine Bewerbung heute ab.|I'm sending my job application today.|Danas šaljem prijavu za posao.
Özgeçmişim bir sayfa.|Mein Lebenslauf ist eine Seite lang.|My CV is one page long.|Moja biografija ima jednu stranicu.`,
s:`Ocak ayında çok kar yağar.|Im Januar schneit es viel.|It snows a lot in January.|U januaru pada mnogo snijega.
Şubat en kısa aydır.|Der Februar ist der kürzeste Monat.|February is the shortest month.|Februar je najkraći mjesec.
Mart ayında ilkbahar başlar.|Im März beginnt der Frühling.|Spring begins in March.|U martu počinje proljeće.
Nisanda sık sık yağmur yağar.|Im April regnet es oft.|It often rains in April.|U aprilu često pada kiša.
Doğum günüm mayısta.|Ich habe im Mai Geburtstag.|My birthday is in May.|Rođendan mi je u maju.
Haziranda günler uzundur.|Im Juni sind die Tage lang.|The days are long in June.|U junu su dani dugi.
Temmuzda tatile gidiyoruz.|Im Juli fahren wir in den Urlaub.|We're going on holiday in July.|U julu idemo na odmor.
Ağustosta burası çok sıcak olur.|Im August ist es hier sehr heiß.|It's very hot here in August.|U augustu je ovdje veoma vruće.
Okul eylülde başlıyor.|Die Schule beginnt im September.|School starts in September.|Škola počinje u septembru.
Ekimde yapraklar düşer.|Im Oktober fallen die Blätter.|The leaves fall in October.|U oktobru pada lišće.
Kasım çoğu zaman gridir.|Der November ist oft grau.|November is often grey.|Novembar je često siv.
Aralık yılın son ayıdır.|Der Dezember ist der letzte Monat des Jahres.|December is the last month of the year.|Decembar je posljednji mjesec u godini.
Sonbahar renkli bir mevsimdir.|Der Herbst ist bunt.|Autumn is colourful.|Jesen je šarena.
Hafta sonu ne yapıyorsun?|Was machst du am Wochenende?|What are you doing at the weekend?|Šta radiš za vikend?
Sabah serindi.|Der Morgen war kühl.|The morning was cool.|Jutro je bilo svježe.
Bütün öğleden sonra buradaydık.|Wir waren den ganzen Nachmittag hier.|We were here all afternoon.|Cijelo poslijepodne smo bili ovdje.
Gece çok sessizdi.|Die Nacht war sehr ruhig.|The night was very quiet.|Noć je bila veoma tiha.
Gece yarısından sonra otobüs yok.|Nach Mitternacht fährt kein Bus.|There are no buses after midnight.|Poslije ponoći nema autobusa.
Her gün erken kalkarım.|Ich stehe jeden Tag früh auf.|I get up early every day.|Svaki dan ustajem rano.
Artık çok geç.|Es ist schon spät.|It's already late.|Već je kasno.`,
t:`Oğlum on üç yaşında.|Mein Sohn ist dreizehn.|My son is thirteen.|Moj sin ima trinaest godina.
On dört gün tatilimiz var.|Wir haben vierzehn Tage Urlaub.|We have fourteen days of holiday.|Imamo četrnaest dana odmora.
Görüşme on beş dakika sürüyor.|Das Gespräch dauert fünfzehn Minuten.|The talk takes fifteen minutes.|Razgovor traje petnaest minuta.
Sınıfta on altı çocuk var.|In der Klasse sind sechzehn Kinder.|There are sixteen children in the class.|U razredu je šesnaest djece.
Otobüs on yedi numara.|Der Bus hat die Nummer siebzehn.|The bus is number seventeen.|Autobus ima broj sedamnaest.
On sekiz yaşında araba kullanabilirsin.|Mit achtzehn darf man Auto fahren.|At eighteen you can drive a car.|Sa osamnaest godina možeš voziti auto.
Erkek kardeşim on dokuz yaşında.|Mein Bruder ist neunzehn Jahre alt.|My brother is nineteen years old.|Moj brat ima devetnaest godina.
Bir saatte altmış dakika vardır.|Eine Stunde hat sechzig Minuten.|An hour has sixty minutes.|Sat ima šezdeset minuta.
Büyükannem yetmiş yaşında.|Meine Oma ist siebzig Jahre alt.|My grandma is seventy years old.|Moja nana ima sedamdeset godina.
Seksen kilo ağırlığındayım.|Ich wiege achtzig Kilo.|I weigh eighty kilos.|Imam osamdeset kilograma.
Film doksan dakika sürüyor.|Der Film dauert neunzig Minuten.|The film lasts ninety minutes.|Film traje devedeset minuta.
Dışarısı sıfır derece.|Draußen sind null Grad.|It's zero degrees outside.|Vani je nula stepeni.
Bu benim ikinci kahvem.|Das ist mein zweiter Kaffee.|This is my second coffee.|Ovo je moja druga kafa.
Üçüncü katta oturuyoruz.|Wir wohnen im dritten Stock.|We live on the third floor.|Živimo na trećem spratu.
Sonuncu tren gece yarısı kalkıyor.|Der letzte Zug fährt um Mitternacht.|The last train leaves at midnight.|Posljednji voz polazi u ponoć.
Bir milyon insan burada yaşıyor.|Eine Million Menschen leben hier.|One million people live here.|Ovdje živi milion ljudi.
Pastanın bir çeyreği kaldı.|Ein Viertel vom Kuchen ist noch da.|A quarter of the cake is left.|Ostala je četvrtina kolača.
Fiyat yüzde on düştü.|Der Preis ist um zehn Prozent gesunken.|The price fell by ten per cent.|Cijena je pala za deset posto.
En sevdiğim sayı yedi.|Sieben ist meine liebste Zahl.|My favourite number is seven.|Moj omiljeni broj je sedam.
Toplam elli avro.|Die Summe ist fünfzig Euro.|The total is fifty euros.|Zbir je pedeset.`,
u:`Spor sağlıklıdır.|Sport ist gesund.|Sport is good for you.|Sport je zdrav.
Çocuklar bahçede futbol oynuyor.|Die Kinder spielen im Garten Fußball.|The children are playing football in the garden.|Djeca igraju fudbal u bašti.
Maç saat sekizde başlıyor.|Das Spiel beginnt um acht Uhr.|The match starts at eight o'clock.|Utakmica počinje u osam sati.
Takımımız iyi oynadı.|Unsere Mannschaft hat gut gespielt.|Our team played well.|Naš tim je dobro igrao.
Bugün kazanmak istiyoruz.|Wir wollen heute gewinnen.|We want to win today.|Danas želimo pobijediti.
Kimse kaybetmek istemez.|Niemand möchte verlieren.|Nobody wants to lose.|Niko ne želi izgubiti.
İyi yüzebiliyorum.|Ich kann gut schwimmen.|I can swim well.|Znam dobro plivati.
Benimle dans etmek ister misin?|Möchtest du mit mir tanzen?|Would you like to dance with me?|Želiš li plesati sa mnom?
O çok güzel şarkı söylüyor.|Sie kann sehr schön singen.|She can sing beautifully.|Ona zna lijepo pjevati.
Çalışırken müzik dinlerim.|Beim Arbeiten höre ich Musik.|I listen to music while I work.|Slušam muziku dok radim.
Bu şarkıyı seviyorum.|Ich liebe dieses Lied.|I love this song.|Volim ovu pjesmu.
Film iki saat sürüyor.|Der Film dauert zwei Stunden.|The film is two hours long.|Film traje dva sata.
Bu akşam sinemaya gidiyoruz.|Wir gehen heute Abend ins Kino.|We're going to the cinema this evening.|Večeras idemo u kino.
Bu eski bir fotoğraf.|Das ist ein altes Foto.|This is an old photo.|Ovo je stara fotografija.
Parkta çok ağaç var.|Im Park gibt es viele Bäume.|There are many trees in the park.|U parku ima mnogo drveća.
Plaj bugün boş.|Der Strand ist heute leer.|The beach is empty today.|Plaža je danas prazna.
Top bahçede.|Der Ball liegt im Garten.|The ball is in the garden.|Lopta je u bašti.
Benim hobim fotoğrafçılık.|Mein Hobby ist Fotografieren.|My hobby is photography.|Moj hobi je fotografija.
Parti cumartesi günü.|Die Party ist am Samstag.|The party is on Saturday.|Zabava je u subotu.
Hafta sonu doğa yürüyüşü yapmak istiyoruz.|Am Wochenende wollen wir wandern.|We want to hike at the weekend.|Za vikend želimo planinariti.`,
v:`Cep telefonum nerede?|Wo ist mein Handy?|Where is my mobile phone?|Gdje je moj mobitel?
Bilgisayar çok yavaş.|Der Computer ist sehr langsam.|The computer is very slow.|Računar je veoma spor.
İnternet bugün çalışmıyor.|Das Internet funktioniert heute nicht.|The internet isn't working today.|Internet danas ne radi.
Şifremi unuttum.|Ich habe mein Passwort vergessen.|I have forgotten my password.|Zaboravio sam lozinku.
Sana bir e-posta yazıyorum.|Ich schreibe dir eine E-Mail.|I'm writing you an email.|Pišem ti e-mail.
Mesajın geldi.|Deine Nachricht ist angekommen.|Your message has arrived.|Tvoja poruka je stigla.
Ekran çok parlak.|Der Bildschirm ist zu hell.|The screen is too bright.|Ekran je presvijetao.
Batarya neredeyse boş.|Der Akku ist fast leer.|The battery is almost empty.|Baterija je skoro prazna.
Şarj aletini bana verir misin?|Kannst du mir das Ladegerät geben?|Can you give me the charger?|Možeš li mi dati punjač?
Bu uygulama ücretsiz.|Diese App ist kostenlos.|This app is free.|Ova aplikacija je besplatna.
Dosya çok büyük.|Die Datei ist zu groß.|The file is too big.|Datoteka je prevelika.
Yazıcıda kâğıt yok.|Der Drucker hat kein Papier.|The printer has no paper.|Štampač nema papira.
Televizyon açık.|Der Fernseher ist an.|The television is on.|Televizor je uključen.
Akşamları haberleri izlerim.|Abends sehe ich die Nachrichten.|I watch the news in the evening.|Navečer gledam vijesti.
Gazete masada.|Die Zeitung liegt auf dem Tisch.|The newspaper is on the table.|Novine su na stolu.
Annemi telefonla aramam lazım.|Ich muss meine Mutter anrufen.|I have to call my mother.|Moram nazvati majku.
Sana bir fotoğraf göndermek istiyorum.|Ich möchte dir ein Foto schicken.|I want to send you a photo.|Želim ti poslati fotografiju.
Uygulamayı ücretsiz indirebilirsin.|Du kannst die App kostenlos herunterladen.|You can download the app for free.|Aplikaciju možeš besplatno preuzeti.
Bağlantı kesildi.|Die Verbindung ist weg.|The connection is lost.|Veza je prekinuta.
Telefonum bozuk.|Mein Handy ist kaputt.|My phone is broken.|Moj telefon je pokvaren.`,
w:`Bir avukata ihtiyacımız var.|Wir brauchen einen Rechtsanwalt.|We need a lawyer.|Treba nam advokat.
Mühendis bir köprü yapıyor.|Der Ingenieur baut eine Brücke.|The engineer is building a bridge.|Inženjer gradi most.
Hemşire hastaya yardım ediyor.|Die Krankenschwester hilft dem Patienten.|The nurse is helping the patient.|Medicinska sestra pomaže pacijentu.
Polis memuru yolu gösteriyor.|Der Polizist zeigt uns den Weg.|The police officer is showing us the way.|Policajac nam pokazuje put.
Aşçı çorbayı tadıyor.|Der Koch probiert die Suppe.|The cook is tasting the soup.|Kuhar proba supu.
Şoför dışarıda bekliyor.|Der Fahrer wartet draußen.|The driver is waiting outside.|Vozač čeka vani.
Kuaför saçımı kesiyor.|Der Friseur schneidet mir die Haare.|The hairdresser is cutting my hair.|Frizer mi šiša kosu.
Fırıncı çok erken kalkar.|Der Bäcker steht sehr früh auf.|The baker gets up very early.|Pekar ustaje veoma rano.
Satıcı çok nazik.|Der Verkäufer ist sehr freundlich.|The salesperson is very friendly.|Prodavač je veoma ljubazan.
Çiftçinin otuz ineği var.|Der Bauer hat dreißig Kühe.|The farmer has thirty cows.|Poljoprivrednik ima trideset krava.
Elektrikçi lambayı onarıyor.|Der Elektriker repariert die Lampe.|The electrician is repairing the lamp.|Električar popravlja lampu.
Tamirci arabaya bakıyor.|Der Mechaniker schaut sich das Auto an.|The mechanic is looking at the car.|Mehaničar gleda auto.
İtfaiyeci çocuğu kurtarıyor.|Der Feuerwehrmann rettet das Kind.|The firefighter is rescuing the child.|Vatrogasac spašava dijete.
Yarın diş hekimine gidiyorum.|Ich gehe morgen zum Zahnarzt.|I'm going to the dentist tomorrow.|Sutra idem zubaru.
Mimar bir ev çiziyor.|Der Architekt zeichnet ein Haus.|The architect is drawing a house.|Arhitekta crta kuću.
Gazeteci çok soru soruyor.|Der Journalist stellt viele Fragen.|The journalist asks many questions.|Novinar postavlja mnogo pitanja.
Sanatçı bir resim yapıyor.|Der Künstler malt ein Bild.|The artist is painting a picture.|Umjetnik slika sliku.
Pilot yolcuları selamlıyor.|Der Pilot begrüßt die Passagiere.|The pilot is greeting the passengers.|Pilot pozdravlja putnike.
İşçi mola veriyor.|Der Arbeiter macht eine Pause.|The worker is taking a break.|Radnik pravi pauzu.
Emekli her gün yürüyüşe çıkıyor.|Der Rentner geht jeden Tag spazieren.|The pensioner goes for a walk every day.|Penzioner svaki dan ide u šetnju.`,
x:`Öğretmenimiz hâlâ genç.|Unser Lehrer ist noch jung.|Our teacher is still young.|Naš nastavnik je još mlad.
Yol çok uzun.|Der Weg ist sehr lang.|The road is very long.|Put je veoma dug.
Etek çok kısa.|Der Rock ist zu kurz.|The skirt is too short.|Suknja je prekratka.
Kardeşim çok güçlü.|Mein Bruder ist sehr stark.|My brother is very strong.|Moj brat je veoma jak.
Hastalıktan sonra hâlâ zayıf.|Nach der Krankheit ist er noch schwach.|He is still weak after his illness.|Poslije bolesti je još slab.
Zengin olmak istiyor.|Er möchte reich werden.|He wants to be rich.|On želi biti bogat.
Ailesi fakirdi.|Seine Familie war arm.|His family was poor.|Njegova porodica je bila siromašna.
Komşumuz çok nazik.|Unser Nachbar ist sehr freundlich.|Our neighbour is very kind.|Naš komšija je veoma ljubazan.
Bu köpek çok akıllı.|Dieser Hund ist sehr klug.|This dog is very clever.|Ovaj pas je veoma pametan.
Film komikti.|Der Film war lustig.|The film was funny.|Film je bio smiješan.
Bu oyun sıkıcı.|Dieses Spiel ist langweilig.|This game is boring.|Ova igra je dosadna.
Kitap ilginç.|Das Buch ist interessant.|The book is interesting.|Knjiga je zanimljiva.
Bu randevu çok önemli.|Dieser Termin ist sehr wichtig.|This appointment is very important.|Ovaj termin je veoma važan.
Cevabın doğru.|Deine Antwort ist richtig.|Your answer is correct.|Tvoj odgovor je tačan.
Bu numara yanlış.|Diese Nummer ist falsch.|This number is wrong.|Ovaj broj je pogrešan.
Otobüs dolu.|Der Bus ist voll.|The bus is full.|Autobus je pun.
Şişe boş.|Die Flasche ist leer.|The bottle is empty.|Boca je prazna.
Burası çok sessiz.|Hier ist es sehr ruhig.|It is very quiet here.|Ovdje je veoma tiho.
Müzik çok gürültülü.|Die Musik ist zu laut.|The music is too loud.|Muzika je previše bučna.
Bu yol tehlikeli.|Diese Straße ist gefährlich.|This road is dangerous.|Ovaj put je opasan.`,
y:`Bavulum çok ağır.|Mein Koffer ist sehr schwer.|My suitcase is very heavy.|Moj kofer je veoma težak.
Haritada oteli arıyoruz.|Wir suchen das Hotel auf der Landkarte.|We're looking for the hotel on the map.|Tražimo hotel na mapi.
İki kişilik bir rezervasyonum var.|Ich habe eine Reservierung für zwei Personen.|I have a reservation for two people.|Imam rezervaciju za dvije osobe.
Varış saat altıda.|Die Ankunft ist um sechs Uhr.|The arrival is at six o'clock.|Dolazak je u šest sati.
Giriş arka tarafta.|Der Eingang ist hinten.|The entrance is at the back.|Ulaz je sa zadnje strane.
Çıkış nerede?|Wo ist der Ausgang?|Where is the exit?|Gdje je izlaz?
Bir sonraki durakta iniyorum.|Ich steige an der nächsten Haltestelle aus.|I'm getting off at the next stop.|Silazim na sljedećem stajalištu.
Gümrükte beklememiz gerekti.|Wir mussten am Zoll warten.|We had to wait at customs.|Morali smo čekati na carini.
Sınır buradan uzak değil.|Die Grenze ist nicht weit von hier.|The border isn't far from here.|Granica nije daleko odavde.
Uçağın iki saat gecikmesi var.|Das Flugzeug hat zwei Stunden Verspätung.|The plane has a delay of two hours.|Avion ima dva sata kašnjenja.
Bize bir taksi çağırır mısınız?|Können Sie uns ein Taxi rufen?|Can you call us a taxi?|Možete li nam pozvati taksi?
Gemi limanda.|Das Schiff liegt im Hafen.|The ship is in the harbour.|Brod je u luci.
Odanız ikinci katta.|Ihr Zimmer ist im zweiten Stock.|Your room is on the second floor.|Vaša soba je na drugom spratu.
Asansör çalışmıyor.|Der Aufzug funktioniert nicht.|The lift isn't working.|Lift ne radi.
Resepsiyon gece de açık.|Die Rezeption ist auch nachts besetzt.|The reception is open at night too.|Recepcija radi i noću.
Turist bir fotoğraf çekiyor.|Der Tourist macht ein Foto.|The tourist is taking a photo.|Turist pravi fotografiju.
Müze pazartesi günleri kapalı.|Das Museum ist montags geschlossen.|The museum is closed on Mondays.|Muzej je ponedjeljkom zatvoren.
Kale bir tepenin üzerinde.|Die Burg steht auf einem Hügel.|The castle stands on a hill.|Tvrđava je na brdu.
Meydan insanlarla dolu.|Der Platz ist voller Menschen.|The square is full of people.|Trg je pun ljudi.
Bu ülke çok güzel.|Dieses Land ist sehr schön.|This country is very beautiful.|Ova zemlja je veoma lijepa.`,
z:`Portakal çok sulu.|Die Orange ist sehr saftig.|The orange is very juicy.|Narandža je veoma sočna.
Çaya limon istiyorum.|Ich möchte eine Zitrone für den Tee.|I'd like a lemon for my tea.|Želim limun za čaj.
Çilek tatlı ve kırmızı.|Die Erdbeere ist süß und rot.|The strawberry is sweet and red.|Jagoda je slatka i crvena.
Pastanın üstünde bir kiraz var.|Auf der Torte liegt eine Kirsche.|There is a cherry on the cake.|Na torti je jedna trešnja.
Armut henüz olgun değil.|Die Birne ist noch nicht reif.|The pear isn't ripe yet.|Kruška još nije zrela.
Yazın karpuz yemeyi severiz.|Im Sommer essen wir gern Wassermelone.|In summer we like to eat watermelon.|Ljeti rado jedemo lubenicu.
Tavşan bir havuç yiyor.|Der Hase frisst eine Karotte.|The rabbit is eating a carrot.|Zec jede mrkvu.
Biberi dilimliyorum.|Ich schneide die Paprika.|I'm cutting the pepper.|Režem papriku.
Çorbaya biraz karabiber koy.|Gib etwas Pfeffer in die Suppe.|Put some black pepper in the soup.|Stavi malo bibera u supu.
Sarımsak çok güçlü kokuyor.|Der Knoblauch riecht sehr stark.|The garlic smells very strong.|Bijeli luk ima jak miris.
Fasulye çorbada yumuşadı.|Die Bohne ist in der Suppe weich geworden.|The bean has gone soft in the soup.|Grah je omekšao u supi.
Bu mantar zehirli.|Dieser Pilz ist giftig.|This mushroom is poisonous.|Ova gljiva je otrovna.
Zeytin siyah.|Die Olive ist schwarz.|The olive is black.|Maslina je crna.
Tavaya biraz yağ koy.|Gib etwas Öl in die Pfanne.|Put some oil in the pan.|Stavi malo ulja u tavu.
Çayımı balla içerim.|Ich trinke meinen Tee mit Honig.|I drink my tea with honey.|Pijem čaj s medom.
Yoğurdu meyveyle yerim.|Ich esse den Joghurt mit Obst.|I eat yoghurt with fruit.|Jedem jogurt s voćem.
Sosis ızgarada.|Die Wurst liegt auf dem Grill.|The sausage is on the grill.|Kobasica je na roštilju.
Bu ceviz çok sert.|Diese Walnuss ist sehr hart.|This walnut is very hard.|Ovaj orah je veoma tvrd.
Çikolata yemeyi severim.|Ich esse gern Schokolade.|I like to eat chocolate.|Rado jedem čokoladu.
Çocuklar dondurma istiyor.|Die Kinder möchten ein Eis.|The children want an ice cream.|Djeca žele sladoled.`
};
