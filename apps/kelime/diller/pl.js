'use strict';
/* Y Kelime — Lehçe. Bu dil seçilince iner (kelime.js kwDilYukle). Her satır "kelime|örnek cümle"; konu harfi ve satır sırası
   kelimeler.js ile birebir aynıdır, cümle cumleler.js'teki cümlenin aynısıdır (sen: ty, siz: pan/pani, państwo; iki fiil yazılıysa bitmiş ve bitmemiş görünüşü, cümlede geçen önde). Yazım düzeltmek serbest;
   satır silinmez, araya eklenmez. Telefonda eski hali kalabilir: biçimi değiştirme (sw.js dilden). tests/kelime-diller.spec.js denetler. */
KW_EK.pl={
a:`cześć|Cześć, jestem Emma.
dzień dobry|Dzień dobry, dobrze ci się spało?
dobry wieczór|Dobry wieczór, poproszę stolik dla dwóch osób.
dobranoc|Dobranoc, do jutra.
do widzenia|Do widzenia, panie Weber.
proszę|Jedną kawę, proszę.
dziękuję|Dziękuję ci za pomoc.
nie ma za co|Dzięki! – Nie ma za co.
tak|Tak, to prawda.
nie|Nie, nie mam czasu.
przepraszam|Przepraszam, spóźniłem się.
może|Może przyjdę jutro.
oczywiście|Oczywiście, że ci pomogę.
do jutra|Muszę już iść, do jutra!
Jak się masz?|Cześć Ali, jak się dzisiaj masz?
Nie rozumiem|Przepraszam, nie rozumiem.
Nie wiem|Nie wiem, gdzie on mieszka.
pomoc|Potrzebna mi pomoc.
witaj|Witaj w naszym domu!
powodzenia|Powodzenia na egzaminie!`,
b:`jeden|Jeden, dwa, trzy, start!
dwa|Mam dwoje dzieci.
trzy|Kupujemy trzy bilety.
cztery|Stół ma cztery nogi.
pięć|Przyjdę za pięć minut.
sześć|Moja córka ma sześć lat.
siedem|Tydzień ma siedem dni.
osiem|Każdej nocy śpię osiem godzin.
dziewięć|Sklep otwiera się o dziewiątej.
dziesięć|To kosztuje dziesięć euro.
jedenaście|Drużyna ma jedenastu zawodników.
dwanaście|Rok ma dwanaście miesięcy.
dwadzieścia|Autobus przyjedzie za dwadzieścia minut.
trzydzieści|Jutro kończę trzydzieści lat.
czterdzieści|Pracuję czterdzieści godzin w tygodniu.
pięćdziesiąt|We wsi jest pięćdziesiąt domów.
sto|Moja babcia ma prawie sto lat.
tysiąc|Rower kosztuje tysiąc euro.
pół|Czekałem pół godziny.
pierwszy|To moja pierwsza praca.`,
c:`poniedziałek|W poniedziałek znowu pracuję.
wtorek|We wtorek mam kurs niemieckiego.
środa|W środę odwiedzamy babcię.
czwartek|W czwartek lekarz nie przyjmuje.
piątek|W piątek wieczorem idziemy do kina.
sobota|W sobotę idę na targ.
niedziela|W niedzielę śpimy długo.
dzisiaj / dziś|Dzisiaj pogoda jest bardzo ładna.
jutro|Jutro muszę wcześnie wstać.
wczoraj|Wczoraj byłem w domu.
teraz|Teraz mam czas.
dzień|Dzisiaj jest piękny dzień.
tydzień|Przyszły tydzień spędzam na urlopie.
miesiąc|Mieszkam tu od miesiąca.
rok|W tym roku uczę się niemieckiego.
godzina|Podróż trwa godzinę.
minuta|Poczekaj minutę, proszę.
zawsze|Ona jest zawsze uśmiechnięta.
czasami / czasem|Czasami gotuję wieczorem.
nigdy|On nigdy nie pije kawy.`,
d:`mama / matka|Moja mama bardzo dobrze gotuje.
tata / ojciec|Mój tata pracuje w biurze.
brat|Mój brat gra w piłkę nożną.
siostra|Moja siostra mieszka w Berlinie.
syn|Ich syn chodzi do szkoły.
córka|Nasza córka chce zostać lekarką.
dziecko|Dziecko bawi się w ogrodzie.
babcia|Moja babcia opowiada mi historię.
dziadek|Mój dziadek czyta gazetę.
rodzice|Moi rodzice przyjeżdżają jutro.
przyjaciel|To mój najlepszy przyjaciel.
sąsiad|Nasz sąsiad ma psa.
mężczyzna|Mężczyzna czeka na autobus.
kobieta|Kobieta czyta książkę.
ludzie|Ludzie są tu bardzo mili.
imię|Jak ma pan na imię?
rodzina|Moja rodzina jest duża.
gość|Dziś wieczorem mamy gościa.
niemowlę|Niemowlę śpi.
wesele / ślub|Wesele odbędzie się latem.`,
e:`chleb|Kupuję chleb w piekarni.
ser|Na śniadanie jem ser.
jajko|Codziennie rano jem jajko.
mięso|Ona nie je mięsa.
kurczak|Dziś jest kurczak z ryżem.
ryba|Ryba jest bardzo świeża.
ryż|Ryż musi się gotować piętnaście minut.
ziemniak|Obieram ziemniaka.
pomidor|Pomidor jest czerwony i dojrzały.
cebula|Pokrój drobno cebulę, proszę.
ogórek|Dodaję ogórek do sałatki.
jabłko|Codziennie jem jabłko.
banan|Banan jest żółty.
winogrono|To winogrono jest bardzo słodkie.
masło|Smaruję chleb masłem.
cukier|Piję herbatę bez cukru.
sól|W zupie brakuje soli.
zupa|Zupa jest jeszcze za gorąca.
ciasto / tort|Moja mama piecze ciasto na urodziny.
warzywa|Dzieci powinny jeść więcej warzyw.`,
f:`woda|Czy mogę prosić o szklankę wody?
herbata|Wieczorami piję herbatę.
kawa|Kawa jest za mocna.
mleko|Mleko jest w lodówce.
sok|Sok jest świeżo wyciśnięty.
śniadanie|Śniadanie jest o siódmej.
obiad|Po obiedzie trochę odpoczywam.
kolacja|Kolacja jest gotowa.
szklanka|Szklanka jest pusta.
talerz|Talerz stoi na stole.
nóż|Uważaj, nóż jest ostry!
widelec|Widelec leży po lewej.
łyżka|Potrzebna mi łyżka do zupy.
rachunek|Czy możemy prosić o rachunek?
menu / karta dań|Menu leży na stole.
kelner|Kelner przynosi jedzenie.
głodny|Jestem bardzo głodny.
spragniony|Po treningu zawsze jestem spragniony.
pyszny / smaczny|Jedzenie jest pyszne.
słodki|Tort jest dla mnie za słodki.`,
g:`dom|Nasz dom ma ogród.
mieszkanie|Mieszkanie jest na trzecim piętrze.
pokój (w domu)|Mój pokój jest mały, ale jasny.
kuchnia|Gotujemy razem w kuchni.
łazienka|Łazienka jest zajęta.
drzwi|Zamknij drzwi, proszę.
okno|Okno jest otwarte.
stół|Jedzenie jest na stole.
krzesło|Czy to krzesło jest wolne?
łóżko|Łóżko jest bardzo wygodne.
szafa|Moja kurtka wisi w szafie.
lampa|Możesz zapalić lampę?
lustro|On patrzy w lustro.
klucz|Nie mogę znaleźć klucza.
lodówka|Lodówka jest prawie pusta.
pralka|Pralka jest zepsuta.
ręcznik|Potrzebny mi czysty ręcznik.
mydło|Umyj ręce mydłem.
śmieci|Ja wynoszę śmieci.
schody|Wchodzimy po schodach.`,
h:`miasto|Miasto nocą jest bardzo piękne.
ulica|Dzieci bawią się na ulicy.
samochód / auto|Samochód stoi przed domem.
autobus|Jeżdżę do pracy autobusem.
pociąg|Pociąg ma dziesięć minut opóźnienia.
samolot|Samolot ląduje o ósmej.
rower|Latem jeżdżę na rowerze.
stacja / dworzec|Spotykamy się na stacji.
lotnisko|Taksówka jedzie na lotnisko.
bilet|Gdzie jest mój bilet?
hotel|Hotel jest blisko morza.
szpital|Pracuje w szpitalu.
apteka|Kupuję lek w aptece.
most|Most jest bardzo stary.
w lewo / po lewej|Potem proszę skręcić w lewo.
po prawej / w prawo|Bank jest po prawej.
prosto|Proszę iść prosto aż do świateł.
blisko|Szkoła jest bardzo blisko.
daleko|Czy do stacji jest daleko?
podróż|Podróż trwa trzy dni.`,
i:`sklep|Sklep zamyka się o szóstej wieczorem.
pieniądze|Nie mam przy sobie pieniędzy.
cena|Cena jest za wysoka.
tani|Ten hotel jest tani i dobry.
drogi|Ten telefon jest dla mnie za drogi.
zniżka / rabat|Dla uczniów jest zniżka.
kasa|Proszę zapłacić przy kasie.
torba / reklamówka|Czy potrzebuje pan torby?
rozmiar|Jakiego rozmiaru pani potrzebuje?
koszula|On ma na sobie białą koszulę.
spodnie|Spodnie są za długie.
but|Zginął mi jeden but.
sukienka|Ta sukienka bardzo ci pasuje.
kurtka|Weź kurtkę, jest zimno.
kapelusz|Mój dziadek zawsze nosi kapelusz.
skarpetka|Mam dziurę w skarpetce.
okulary|Bez okularów nic nie widzę.
prezent|Ten prezent jest dla ciebie.
otwarty|Muzeum jest dziś otwarte.
zamknięty|W niedziele bank jest zamknięty.`,
j:`głowa|Bardzo boli mnie głowa.
oko|Moje lewe oko jest czerwone.
ucho|Ona szepcze mi coś do ucha.
nos|Mam zatkany nos.
usta|Proszę otworzyć usta.
ząb|Boli mnie ząb.
włosy|Ona ma długie włosy.
ręka / dłoń|Daj mi rękę.
stopa|Stopa nie mieści mi się w bucie.
noga|On złamał nogę.
plecy|Od długiego siedzenia bolą mnie plecy.
brzuch|Niemowlę leży na brzuchu.
serce|Serce bije mi szybko.
lekarz|Muszę iść do lekarza.
lek / lekarstwo|Proszę brać ten lek dwa razy dziennie.
ból|Ból powoli mija.
gorączka|Dziecko ma gorączkę.
chory|Jestem dziś chory.
zdrowy|Warzywa są zdrowe.
wizyta / termin|Jutro mam wizytę.`,
k:`słońce|Dziś świeci słońce.
deszcz|Deszcz przestał padać.
śnieg|W górach leży śnieg.
wiatr|Wiatr jest bardzo zimny.
chmura|Na niebie nie ma ani jednej chmury.
niebo|Niebo jest niebieskie.
morze|Pływamy w morzu.
rzeka|Rzeka płynie przez miasto.
góra|Ta góra jest bardzo wysoka.
las|Idziemy na spacer do lasu.
drzewo|Pod drzewem stoi ławka.
kwiat|On daje jej kwiat.
pies|Pies śpi przed drzwiami.
kot|Kot pije mleko.
ptak|Na drzewie śpiewa ptak.
koń|Koń biegnie bardzo szybko.
krowa|Krowa je trawę.
lato|Latem jeździmy nad morze.
zima|Zima jest tu bardzo długa.
wiosna|Wiosną wszystko kwitnie.`,
l:`być|Chcę być dobrym przyjacielem.
mieć|Chcę mieć psa.
robić / zrobić|Co chcesz dziś robić?
iść / pójść|Chcę już iść do domu.
przyjść / przychodzić|Możesz przyjść na imprezę?
chcieć|Trzeba tego naprawdę chcieć.
móc|Mogę dziś przyjść.
musieć|Muszę iść do domu.
znać / wiedzieć|Chcę znać prawdę.
zobaczyć / widzieć|Czy mogę cię jutro zobaczyć?
słyszeć / usłyszeć|Słyszysz muzykę?
rozmawiać / mówić|Chcę rozmawiać z szefem.
powiedzieć / mówić|Chcę ci coś powiedzieć.
dać / dawać|Możesz mi dać długopis?
wziąć / brać|Chcemy wziąć taksówkę.
znaleźć / znajdować|On chce znaleźć nową pracę.
kochać|Kocham cię.
zrozumieć / rozumieć|Trudno zrozumieć to zdanie.
zapytać / pytać|Czy mogę pana o coś zapytać?
odpowiedzieć / odpowiadać|Proszę odpowiedzieć na pytanie.`,
m:`zjeść / jeść|Chcemy dziś zjeść pizzę.
pić / wypić|Musisz pić dużo wody.
spać|Jestem zmęczony i chcę spać.
wstać / wstawać|Jutro muszę wstać o szóstej.
pracować|W sobotę też muszę pracować.
uczyć się / nauczyć się|Chcę uczyć się niemieckiego.
czytać / przeczytać|Wieczorami lubię czytać książki.
napisać / pisać|Muszę napisać wiadomość.
kupić / kupować|Oni chcą kupić nowy samochód.
zapłacić / płacić|Czy mogę zapłacić kartą?
gotować / ugotować|Co będziemy gotować dziś wieczorem?
posprzątać / sprzątać|Muszę posprzątać kuchnię.
otworzyć / otwierać|Możesz otworzyć okno?
zamknąć / zamykać|Czy może pan zamknąć drzwi?
czekać / poczekać|Musi pani tu czekać.
pomóc / pomagać|Możesz mi pomóc?
poszukać / szukać|Muszę poszukać klucza.
biec / biegać|Musimy biec, żeby zdążyć na pociąg.
bawić się / grać|Dzieci chcą bawić się na dworze.
zapomnieć / zapominać|Nie mogę zapomnieć o wizycie.`,
n:`dobry|To dobry pomysł.
zły|Pogoda jest dziś zła.
duży|Ich dom jest bardzo duży.
mały|Samochód jest mały, ale szybki.
nowy|Mój telefon jest nowy.
stary|Ten dom jest bardzo stary.
piękny / ładny|Jaki piękny kwiat!
łatwy|To pytanie jest łatwe.
trudny|Egzamin był trudny.
szybki|Pociąg jest bardzo szybki.
wolny / powolny|Internet jest dziś bardzo wolny.
gorący|Uważaj, talerz jest gorący!
zimny|Moja kawa jest już zimna.
czarny|Mój kot jest czarny.
biały|Śnieg jest biały.
czerwony|Jabłko jest czerwone.
niebieski|Jego koszula jest niebieska.
zielony|Drzewa są zielone.
żółty|Cytryna jest żółta.
czysty|Kuchnia jest czysta.`,
o:`kto|Kim jest ta kobieta?
co|Co chcesz pić?
gdzie|Gdzie jest toaleta?
kiedy|Kiedy przyjeżdża pociąg?
dlaczego|Dlaczego płaczesz?
jak|Jak to działa?
ile|Ile masz rodzeństwa?
i|Moja mama i mój tata są tutaj.
ale|Jestem zmęczony, ale szczęśliwy.
czy / albo / lub|Chcesz herbatę czy kawę?
z / ze|Idę z przyjacielem do kina.
bez|Poproszę kawę bez mleka.
dla|Ten list jest dla ciebie.
przed|Przed jedzeniem myję ręce.
po|Po pracy idę do domu.
tutaj / tu|Mieszkam tutaj od pięciu lat.
tam|Tam jest przystanek autobusowy.
bardzo|Film był bardzo długi.
trochę|Mówię trochę po niemiecku.
wszystko|Wszystko jest gotowe.`,
p:`szkoła|Szkoła zaczyna się o ósmej.
nauczyciel|Nauczyciel wyjaśnia pytanie.
uczeń|Uczeń zapomniał pracy domowej.
książka|Ta książka jest bardzo ciekawa.
zeszyt|Zapisuję słowa w zeszycie.
długopis|Masz długopis?
papier|Potrzebuję kartki papieru.
lekcja|Lekcja trwa godzinę.
praca domowa|Moja praca domowa jest gotowa.
egzamin|Egzamin jest jutro o dziesiątej.
uniwersytet|On studiuje na uniwersytecie.
język|Niemiecki to piękny język.
słowo|Nie znam tego słowa.
pytanie|Mam pytanie.
praca|Lubię swoją pracę.
szef|Mojego szefa dzisiaj nie ma.
kolega z pracy|Kolega z pracy mi pomaga.
biuro|Biuro jest na drugim piętrze.
pensja|Pensja przychodzi pod koniec miesiąca.
urlop|Nasz urlop trwa dwa tygodnie.`,
q:`szczęśliwy|Dziecko jest bardzo szczęśliwe.
smutny|Dlaczego jesteś taki smutny?
zmęczony|Po pracy zawsze jestem zmęczony.
zły (na kogoś)|On jest na mnie zły.
strach|Dziecko czuje strach przed psami.
miłość|Miłość jest silniejsza niż wszystko.
nadzieja|Wciąż jest nadzieja.
sen (w nocy)|Miałem wczoraj w nocy piękny sen.
pomysł|Mam pomysł!
problem|Mamy mały problem.
rozwiązanie|Znaleźliśmy rozwiązanie.
prawda|Powiedz mi prawdę, proszę.
kłamstwo|To kłamstwo!
błąd|To był mój błąd.
sukces|Koncert był wielkim sukcesem.
doświadczenie|Ona ma duże doświadczenie w tym zawodzie.
przyszłość|Robimy plany na przyszłość.
przeszłość|Oni rozmawiają o przeszłości.
myśleć|Często o tobie myślę.
pamiętać|Nie pamiętam jego imienia.`,
r:`dowód osobisty|Pani dowód osobisty, proszę.
paszport|Mój paszport jest jeszcze ważny.
wniosek|Chcę złożyć wniosek.
formularz|Proszę wypełnić ten formularz.
podpis|Tutaj brakuje pana podpisu.
adres|Jaki jest pani adres?
data urodzenia|Proszę wpisać datę urodzenia.
umowa|Podpisuję umowę.
czynsz|Czynsz płaci się co miesiąc.
ubezpieczenie|Koszty pokrywa ubezpieczenie.
podatek|Ten podatek jest bardzo wysoki.
konto bankowe|Chcę założyć konto bankowe.
urząd|Urząd zamyka się w południe.
zezwolenie na pobyt|Moje zezwolenie na pobyt jest ważne dwa lata.
dokument|Ten dokument jest ważny.
termin (ostateczny)|Termin mija w piątek.
ustawa|Nowa ustawa obowiązuje od stycznia.
prawo (do czegoś)|Masz do tego prawo.
podanie o pracę|Dziś wysyłam swoje podanie o pracę.
życiorys / CV|Mój życiorys ma jedną stronę.`,
s:`styczeń|W styczniu pada dużo śniegu.
luty|Luty to najkrótszy miesiąc.
marzec|W marcu zaczyna się wiosna.
kwiecień|W kwietniu często pada deszcz.
maj|Moje urodziny są w maju.
czerwiec|W czerwcu dni są długie.
lipiec|W lipcu jedziemy na urlop.
sierpień|W sierpniu jest tu bardzo gorąco.
wrzesień|Szkoła zaczyna się we wrześniu.
październik|W październiku spadają liście.
listopad|Listopad jest często szary.
grudzień|Grudzień to ostatni miesiąc roku.
jesień|Jesień jest kolorową porą roku.
weekend|Co robisz w weekend?
poranek / ranek|Poranek był chłodny.
popołudnie|Byliśmy tu całe popołudnie.
noc|Noc była bardzo cicha.
północ (godzina)|Po północy nie ma autobusów.
wcześnie|Codziennie wstaję wcześnie.
późno|Jest już późno.`,
t:`trzynaście|Mój syn ma trzynaście lat.
czternaście|Mamy czternaście dni urlopu.
piętnaście|Rozmowa trwa piętnaście minut.
szesnaście|W klasie jest szesnaścioro dzieci.
siedemnaście|Autobus ma numer siedemnaście.
osiemnaście|Gdy masz osiemnaście lat, możesz prowadzić samochód.
dziewiętnaście|Mój brat ma dziewiętnaście lat.
sześćdziesiąt|Godzina ma sześćdziesiąt minut.
siedemdziesiąt|Moja babcia ma siedemdziesiąt lat.
osiemdziesiąt|Ważę osiemdziesiąt kilo.
dziewięćdziesiąt|Film trwa dziewięćdziesiąt minut.
zero|Na dworze jest zero stopni.
drugi|To moja druga kawa.
trzeci|Mieszkamy na trzecim piętrze.
ostatni|Ostatni pociąg odjeżdża o północy.
milion|Mieszka tu milion ludzi.
ćwierć / ćwiartka|Została jeszcze ćwierć ciasta.
procent|Cena spadła o dziesięć procent.
liczba|Moja ulubiona liczba to siedem.
suma|Suma wynosi pięćdziesiąt euro.`,
u:`sport|Sport jest zdrowy.
piłka nożna|Dzieci grają w ogrodzie w piłkę nożną.
mecz|Mecz zaczyna się o ósmej.
drużyna|Nasza drużyna dobrze zagrała.
wygrać / wygrywać|Chcemy dziś wygrać.
przegrać / przegrywać|Nikt nie chce przegrać.
pływać|Umiem dobrze pływać.
zatańczyć / tańczyć|Chcesz ze mną zatańczyć?
śpiewać / zaśpiewać|Ona bardzo pięknie śpiewa.
muzyka|Przy pracy słucham muzyki.
piosenka|Uwielbiam tę piosenkę.
film|Film trwa dwie godziny.
kino|Dziś wieczorem idziemy do kina.
zdjęcie|To jest stare zdjęcie.
park|W parku jest dużo drzew.
plaża|Plaża jest dziś pusta.
piłka|Piłka jest w ogrodzie.
hobby|Moje hobby to fotografia.
impreza|Impreza jest w sobotę.
iść na wędrówkę / wędrować|W weekend chcemy iść na wędrówkę.`,
v:`komórka / telefon komórkowy|Gdzie jest moja komórka?
komputer|Komputer jest bardzo wolny.
internet|Internet dziś nie działa.
hasło|Zapomniałem hasła.
e-mail|Piszę do ciebie e-mail.
wiadomość|Twoja wiadomość dotarła.
ekran|Ekran jest za jasny.
bateria|Bateria jest prawie pusta.
ładowarka|Możesz mi dać ładowarkę?
aplikacja|Ta aplikacja jest darmowa.
plik|Plik jest za duży.
drukarka|W drukarce nie ma papieru.
telewizor|Telewizor jest włączony.
wiadomości|Wieczorami oglądam wiadomości.
gazeta|Gazeta leży na stole.
zadzwonić / dzwonić|Muszę zadzwonić do mamy.
wysłać / wysyłać|Chcę ci wysłać zdjęcie.
pobrać / pobierać|Możesz pobrać aplikację za darmo.
połączenie|Połączenie zostało przerwane.
zepsuty|Mój telefon jest zepsuty.`,
w:`adwokat / prawnik|Potrzebny nam adwokat.
inżynier|Inżynier buduje most.
pielęgniarka|Pielęgniarka pomaga pacjentowi.
policjant|Policjant pokazuje nam drogę.
kucharz|Kucharz próbuje zupy.
kierowca|Kierowca czeka na zewnątrz.
fryzjer|Fryzjer obcina mi włosy.
piekarz|Piekarz wstaje bardzo wcześnie.
sprzedawca|Sprzedawca jest bardzo miły.
rolnik|Rolnik ma trzydzieści krów.
elektryk|Elektryk naprawia lampę.
mechanik|Mechanik ogląda samochód.
strażak|Strażak ratuje dziecko.
dentysta|Jutro idę do dentysty.
architekt|Architekt rysuje dom.
dziennikarz|Dziennikarz zadaje dużo pytań.
artysta|Artysta maluje obraz.
pilot|Pilot wita pasażerów.
robotnik / pracownik|Robotnik robi sobie przerwę.
emeryt|Emeryt codziennie chodzi na spacer.`,
x:`młody|Nasz nauczyciel jest jeszcze młody.
długi|Droga jest bardzo długa.
krótki|Spódnica jest za krótka.
silny|Mój brat jest bardzo silny.
słaby|Po chorobie jest jeszcze słaby.
bogaty|On chce być bogaty.
biedny|Jego rodzina była biedna.
miły / uprzejmy|Nasz sąsiad jest bardzo miły.
mądry|Ten pies jest bardzo mądry.
śmieszny / zabawny|Film był śmieszny.
nudny|Ta gra jest nudna.
ciekawy / interesujący|Książka jest ciekawa.
ważny|Ten termin jest bardzo ważny.
prawidłowy / poprawny|Twoja odpowiedź jest prawidłowa.
błędny / nieprawidłowy|Ten numer jest błędny.
pełny|Autobus jest pełny.
pusty|Butelka jest pusta.
cichy|Tu jest bardzo cicho.
głośny|Muzyka jest za głośna.
niebezpieczny|Ta droga jest niebezpieczna.`,
y:`walizka|Moja walizka jest bardzo ciężka.
mapa|Szukamy hotelu na mapie.
rezerwacja|Mam rezerwację na dwie osoby.
przyjazd|Przyjazd jest o szóstej.
wejście|Wejście jest z tyłu.
wyjście|Gdzie jest wyjście?
przystanek|Wysiadam na następnym przystanku.
odprawa celna / cło|Musieliśmy czekać przy odprawie celnej.
granica|Granica nie jest daleko stąd.
opóźnienie|Samolot ma dwie godziny opóźnienia.
taksówka|Czy może nam pan zamówić taksówkę?
statek|Statek stoi w porcie.
piętro|Pana pokój jest na drugim piętrze.
winda|Winda nie działa.
recepcja|Recepcja jest czynna także w nocy.
turysta|Turysta robi zdjęcie.
muzeum|Muzeum jest zamknięte w poniedziałki.
zamek|Zamek stoi na wzgórzu.
plac|Plac jest pełen ludzi.
kraj|Ten kraj jest bardzo piękny.`,
z:`pomarańcza|Pomarańcza jest bardzo soczysta.
cytryna|Poproszę cytrynę do herbaty.
truskawka|Truskawka jest słodka i czerwona.
czereśnia|Na torcie leży czereśnia.
gruszka|Gruszka nie jest jeszcze dojrzała.
arbuz|Latem lubimy jeść arbuza.
marchewka|Zając je marchewkę.
papryka|Kroję paprykę w plasterki.
pieprz|Dodaj trochę pieprzu do zupy.
czosnek|Czosnek bardzo mocno pachnie.
fasola|Fasola w zupie zmiękła.
grzyb|Ten grzyb jest trujący.
oliwka|Oliwka jest czarna.
olej|Wlej trochę oleju na patelnię.
miód|Piję herbatę z miodem.
jogurt|Jem jogurt z owocami.
kiełbasa|Kiełbasa leży na grillu.
orzech włoski|Ten orzech włoski jest bardzo twardy.
czekolada|Lubię jeść czekoladę.
lody|Dzieci chcą lody.`,
aa:`ja|Ja pochodzę z Turcji.
ty|Ty bardzo szybko mówisz.
on|On jest moim najlepszym przyjacielem.
ona|Ona pracuje w szpitalu.
my|My idziemy dziś wieczorem do kina.
wy|Gdzie wy mieszkacie?
oni / one|Oni jutro wyjeżdżają na urlop.
mój|Mój brat ma dziesięć lat.
twój|Twój telefon dzwoni.
nasz|Nasz samochód jest mały.
ten / ta / to|Ten pociąg jedzie do Berlina.
coś|Chcę cię o coś zapytać.
nic|W pudełku nic nie ma.
każdy / wszyscy|Tutaj każdy go zna.
ktoś|Ktoś stoi przy drzwiach.
nikt|W domu nikogo nie ma.
inny|Inni uczniowie są w szkole.
ten sam|Jeździmy tym samym autobusem.
obie / oba|Obie odpowiedzi są prawidłowe.
który|Który autobus jedzie do centrum?`,
ab:`zostać / zostawać|Chcę dziś zostać w domu.
mieszkać|Chcemy mieszkać w dużym mieście.
jechać (samochodem) / prowadzić|Musisz jechać powoli.
przynieść / przynosić|Możesz mi przynieść szklankę wody?
potrzebować|Możemy potrzebować twojej pomocy.
użyć / używać|Czy mogę użyć twojego telefonu?
pokazać / pokazywać|Czy może mi pani pokazać drogę?
spróbować / próbować|Chcę spróbować jeszcze raz.
zacząć / zaczynać|Kiedy możemy zacząć?
skończyć / kończyć|Muszę dziś skończyć tę pracę.
siedzieć|Chcę siedzieć przy oknie.
stać|W autobusie musimy stać.
postawić / stawiać / położyć|Możesz postawić kwiaty na stole.
nieść / nosić|Mogę nieść twoją torbę.
zmienić / zmieniać|Musimy zmienić nasz plan.
opowiedzieć / opowiadać|Chcę ci opowiedzieć historię.
wyjaśnić / wyjaśniać|Możesz mi to wyjaśnić?
uwierzyć / wierzyć|Trudno w to uwierzyć.
śmiać się|Lubię śmiać się razem z przyjaciółmi.
wybrać / wybierać|Możesz wybrać kolor.`,
ac:`wziąć prysznic / brać prysznic|Po treningu chcę wziąć prysznic.
ubrać się / ubierać się|Dziecko umie ubrać się samo.
rozebrać się / rozbierać się|Musiałem rozebrać się u lekarza.
umyć / myć|Muszę umyć ręce.
obudzić się / budzić się|Jutro muszę obudzić się wcześnie.
iść pieszo / chodzić pieszo|Możemy iść pieszo, to niedaleko.
zrobić zakupy / robić zakupy|W sobotę chcemy zrobić zakupy.
spotkać się / spotykać się|Możemy spotkać się o szóstej.
odwiedzić / odwiedzać|W weekend chcę odwiedzić babcię.
zaprosić / zapraszać|Chcemy zaprosić też sąsiadów.
świętować|Chcemy świętować twoje urodziny.
oglądać telewizję|Dziś wieczorem chcę oglądać telewizję.
słuchać / posłuchać|Musisz mnie słuchać.
palić (papierosy)|Tutaj nie wolno palić.
odpocząć / odpoczywać|Po pracy chcę odpocząć.
pokroić / kroić / ciąć|Możesz pokroić chleb?
naprawić / naprawiać|Czy może pan naprawić mój rower?
płakać|Niemowlę zaczyna płakać.
spaść / spadać / upaść|Uważaj, możesz spaść z drabiny!
spieszyć się / pospieszyć się|Musimy się spieszyć, pociąg nie poczeka.`,
ad:`często|Często go widuję.
rzadko|Rzadko jem mięso.
zwykle / zazwyczaj|Zwykle wstaję o szóstej.
już|Pociąg już odjechał.
jeszcze / wciąż|Jeszcze śpisz?
tylko|Mam tylko pięć euro.
też / także|Mówię też po niemiecku.
natychmiast / od razu|Musisz natychmiast przyjść!
wkrótce / niedługo|Wkrótce są wakacje.
razem|Gotujemy razem.
ponieważ / bo|Zostaję w domu, ponieważ jestem chory.
jeśli / jeżeli|Jeśli będzie padać, zostaniemy w domu.
dlatego|Jestem chory, dlatego nie mogę przyjść.
potem|Najpierw zjemy, potem pójdziemy.
prawie|Jestem prawie gotowy.
więcej|Potrzebuję więcej czasu.
mniej|Powinieneś jeść mniej cukru.
wystarczająco / dość|Mamy wystarczająco dużo pieniędzy.
za dużo / zbyt wiele|To za dużo.
znowu / jeszcze raz|Jutro znowu przyjdę.`,
ae:`w / we|Klucz jest w torbie.
na|Książka leży na stole.
pod|Kot śpi pod łóżkiem.
za|Ogród jest za domem.
obok|Apteka jest obok szkoły.
między / pomiędzy|Bank jest między hotelem a parkiem.
naprzeciwko|Stacja jest naprzeciwko hotelu.
na górze|Łazienka jest na górze.
na dole|Kuchnia jest na dole.
na dworze / na zewnątrz|Dzieci bawią się na dworze.
w środku / wewnątrz|W środku jest ciepło.
wszędzie|Wszędzie byli ludzie.
nigdzie|Klucza nigdzie nie ma.
róg|Na rogu jest piekarnia.
środek|Stół stoi na środku.
wrócić / wracać|Jutro muszę wrócić.
północ (kierunek)|Wiatr wieje z północy.
południe|Na południu jest cieplej.
wschód|Słońce wschodzi na wschodzie.
zachód|Słońce zachodzi na zachodzie.`,
af:`wsiąść / wsiadać|Tutaj może pan wsiąść.
wysiąść / wysiadać|Muszę wysiąść na następnym przystanku.
przesiąść się / przesiadać się|W Monachium musi się pan przesiąść.
peron|Peron jest bardzo zatłoczony.
tramwaj|Tramwaj przyjeżdża co pięć minut.
metro|Metro jest szybkie.
światła (na skrzyżowaniu)|Światła są czerwone.
korek|Na autostradzie jest korek.
wypadek|Wczoraj był tu wypadek.
prawo jazdy|Gdzie jest moje prawo jazdy?
stacja benzynowa|Czy jest tu w pobliżu stacja benzynowa?
miejsce parkingowe / parking|Szukamy miejsca parkingowego.
autostrada|Autostrada jest dziś pusta.
skrzyżowanie|To skrzyżowanie jest niebezpieczne.
chodnik|Chodnik jest bardzo wąski.
opona|Opona jest przebita.
rozkład jazdy|Rozkład jazdy jest w internecie.
miejsce (siedzące)|Czy to miejsce jest wolne?
kierunek|Czy to właściwy kierunek?
skręcić / skręcać|Tutaj musisz skręcić w prawo.`,
ag:`grypa|Grypa jest bardzo zaraźliwa.
przeziębienie|To tylko przeziębienie.
kaszel|Kaszel jest gorszy w nocy.
alergia|To jest alergia.
recepta|Na ten lek potrzebna jest recepta.
tabletka|Rano wystarczy jedna tabletka.
rana|Rana nie jest głęboka.
plaster|Potrzebny mi plaster.
krew|Masz krew na palcu.
ból głowy|Mam silny ból głowy.
ból zęba|Mam ból zęba.
oddział ratunkowy / SOR|Gdzie jest oddział ratunkowy?
karetka / ambulans|Karetka jest w drodze.
pacjent|Pacjent jest w poczekalni.
badanie|Badanie jest jutro o dziewiątej.
operacja|Operacja się udała.
w ciąży|Moja siostra jest w ciąży.
szczepienie|Szczepienie jest bezpłatne.
boleć|Czy to będzie boleć?
gardło|Boli mnie gardło.`,
ah:`toaleta|Gdzie jest toaleta?
prysznic|Prysznic jest zepsuty.
balkon|Balkon jest bardzo duży.
ogród|Ogród jest bardzo ładny.
salon|Salon jest bardzo jasny.
sypialnia|Sypialnia jest mała, ale cicha.
kanapa / sofa|Kanapa jest nowa.
poduszka|Ta poduszka jest za twarda.
kołdra|Kołdra jest bardzo ciepła.
dywan|Muszę wyczyścić dywan.
ściana|Ściana jest biała.
ogrzewanie|Ogrzewanie nie działa.
kuchenka|Kuchenka jest nowa.
piekarnik|Uważaj, piekarnik jest gorący!
garnek|Garnek jest gorący!
patelnia|Patelnia jest stara.
odkurzacz|Odkurzacz jest bardzo głośny.
światło|Zgaś światło, proszę.
właściciel (mieszkania)|Właściciel mieszka na górze.
przeprowadzić się / przeprowadzać się|Chcemy przeprowadzić się w przyszłym miesiącu.`,
ai:`mąż|Jej mąż jest kucharzem.
żona|Jego żona jest lekarką.
wujek|Mój wujek mieszka w Izmirze.
ciocia / ciotka|Moja ciocia bardzo dobrze gotuje.
kuzyn|Mój kuzyn studiuje w Wiedniu.
dziewczynka|Dziewczynka bawi się piłką.
chłopiec|Chłopiec ma sześć lat.
dorosły|Dorosły płaci dziesięć euro.
żonaty / zamężna|Mój brat jest żonaty.
nieżonaty / niezamężna|Nadal jestem nieżonaty.
rozwiedziony|On jest rozwiedziony i ma dwoje dzieci.
wziąć ślub / brać ślub|Latem chcemy wziąć ślub.
urodziny|Kiedy masz urodziny?
wiek|Wiek nie jest ważny.
nazwisko|Jak brzmi pani nazwisko?
poznać / poznawać|Chcę cię lepiej poznać.
rozmowa|To była miła rozmowa.
zaufać / ufać|Możesz mi zaufać.
kłócić się / pokłócić się|Nie chcę się kłócić.
cudzoziemiec / obcokrajowiec|On jest tu cudzoziemcem.`,
aj:`pogoda|Pogoda jest dziś ładna.
burza|Dziś w nocy nadejdzie burza.
mgła|Mgła jest dziś bardzo gęsta.
stopień|Dziś jest o jeden stopień cieplej.
jezioro|Jezioro jest bardzo głębokie.
wyspa|Wyspa jest mała, ale piękna.
księżyc|Księżyc jest dziś w nocy bardzo jasny.
gwiazda|Na niebie jest jedna gwiazda.
świat|Świat jest mały.
środowisko|Musimy chronić środowisko.
trawa|Trawa jest mokra.
liść|Z drzewa spada liść.
kamień|Mam kamień w bucie.
ogień|Ogień jest jeszcze gorący.
owca|Owca je trawę.
królik|Królik je marchewkę.
mysz|W kuchni jest mysz!
niedźwiedź|Niedźwiedź żyje w lesie.
pszczoła|Pszczoła siedzi na kwiatku.
owad|Owad ma sześć nóg.`,
ak:`zebranie / spotkanie|Zebranie zaczyna się o dziesiątej.
klient|Klient jest zadowolony.
firma|Firma ma pięćdziesięciu pracowników.
fabryka|Fabryka jest za miastem.
zadanie|To zadanie nie jest łatwe.
projekt|Projekt zaczyna się w poniedziałek.
zmiana (w pracy)|Moja zmiana zaczyna się o szóstej.
przerwa|Teraz jest przerwa.
zawód|Jaki jest pana zawód?
bezrobotny|Od trzech miesięcy jest bezrobotny.
zarabiać / zarobić|Chcę zarabiać więcej pieniędzy.
zrezygnować z pracy / rezygnować z pracy|Ona chce zrezygnować z pracy.
staż|Staż trwa trzy miesiące.
nauka zawodu|Nauka zawodu trwa trzy lata.
ogłoszenie o pracę|Ogłoszenie o pracę jest w internecie.
rozmowa kwalifikacyjna|Rozmowa kwalifikacyjna jest jutro.
przykład|To dobry przykład.
narzędzie|To jest właściwe narzędzie.
odpowiedzialność|To duża odpowiedzialność.
plan|Mamy dobry plan.`,
al:`wysoki|Ta wieża jest bardzo wysoka.
niski|Stół jest bardzo niski.
ciężki|Walizka jest bardzo ciężka.
lekki|Mój plecak jest lekki.
szeroki|Łóżko jest szerokie.
wąski|Droga jest bardzo wąska.
gruby|Kołdra jest gruba.
cienki|Lód jest jeszcze cienki.
głęboki|Studnia jest bardzo głęboka.
mokry|Ręcznik jest jeszcze mokry.
suchy|Ręcznik jest suchy.
brudny|Twój samochód jest brudny.
ciemny|Korytarz jest bardzo ciemny.
jasny|Mieszkanie jest bardzo jasne.
świeży|Chleb jest świeży.
ostry / pikantny|Ten sos jest bardzo ostry.
kwaśny|Cytryna jest kwaśna.
gotowy|Jesteś gotowy?
wolny (niezajęty)|Czy ten stolik jest wolny?
możliwy|Porozumienie jest nadal możliwe.`,
am:`trzymaj się|Trzymaj się, do zobaczenia wkrótce!
nie ma problemu / nie ma sprawy|Nie ma problemu, poczekam.
wszystko mi jedno|Wszystko mi jedno, ty zdecyduj.
to zależy|To zależy: ile masz czasu?
masz rację|Masz rację, jest bardzo zimno.
też tak myślę|Też tak myślę, film był za długi.
niestety|Niestety nie mogę jutro przyjść.
na szczęście|Na szczęście nikt nie został ranny.
przy okazji|Przy okazji, Anna o ciebie pytała.
na przykład|Na przykład możemy się spotkać jutro.
właściwie|Właściwie wcale nie jestem zmęczony.
chwileczkę|Chwileczkę, proszę, już idę.
Możesz powtórzyć?|Możesz powtórzyć? To było za szybko.
Jesteś pewien?|Jesteś pewien? Myślę, że dziś jest wtorek.
mam nadzieję|Mam nadzieję, że jutro nie będzie padać.
gratulacje|Gratulacje, zdałeś egzamin!
wracaj do zdrowia|Wracaj do zdrowia, jutro do ciebie zadzwonię.
smacznego|Smacznego, zupa jest gorąca!
Co masz na myśli?|Co masz na myśli? Nie zrozumiałem.
nie ma pośpiechu|Nie ma pośpiechu, możesz to zrobić też jutro.`,
an:`moim zdaniem|Moim zdaniem to dobry pomysł.
zgadzać się / zgodzić się|W tej sprawie zgadzam się z tobą.
przekonać / przekonywać|Trudno go przekonać.
zaproponować / proponować|Chcę coś zaproponować.
zdecydować / decydować|Musimy dziś zdecydować.
porównać / porównywać|Dobrze jest porównać ceny.
zaleta|Największa zaleta to cena.
wada|Jedyna wada to odległość.
mimo / pomimo|Mimo deszczu wyszliśmy z domu.
chociaż / choć|On pracuje, chociaż jest zmęczony.
inaczej / w przeciwnym razie|Pospiesz się, inaczej się spóźnimy.
zamiast|Piję herbatę zamiast kawy.
szczególnie / zwłaszcza|Szczególnie wieczorami jest tu bardzo cicho.
prawdopodobnie|Prawdopodobnie jest w domu.
koniecznie / na pewno|Koniecznie musisz obejrzeć ten film.
przynajmniej|Przynajmniej pogoda jest ładna.
dokładnie|Co dokładnie się stało?
z drugiej strony|Z drugiej strony tutaj jest taniej.
opinia / zdanie|Jaka jest twoja opinia?
powód / przyczyna|Powód jest bardzo prosty.`,
ao:`przygotować / przygotowywać|Muszę przygotować prezentację.
poprawić / poprawiać|Chcę poprawić swój niemiecki.
obiecać / obiecywać|Nie mogę niczego obiecać.
pozwolić / pozwalać|Nie mogę na to pozwolić.
zabronić / zabraniać|Nikt nie może mi tego zabronić.
spóźnić się / spóźniać się (na pociąg)|Nie chcę spóźnić się na pociąg.
poddać się / poddawać się|Nie możesz się teraz poddać.
martwić się|Nie musisz się martwić.
poskarżyć się / skarżyć się|Chcę poskarżyć się na hałas.
przyzwyczaić się / przyzwyczajać się|Musisz przyzwyczaić się do zimna.
zauważyć / zauważać|Nikt nie zauważył błędu.
pożyczyć / pożyczać|Czy mogę pożyczyć tę książkę?
oddać / oddawać|Muszę jutro oddać książkę.
wypełnić / wypełniać|Musi pan wypełnić ten formularz.
odwołać / odwoływać|Muszę odwołać wizytę.
przełożyć / przekładać|Musimy przełożyć zebranie.
sprawdzić / sprawdzać|Możesz sprawdzić adres?
wyobrazić sobie / wyobrażać sobie|Łatwo mogę to sobie wyobrazić.
zgubić się / gubić się|W tym mieście łatwo się zgubić.
uniknąć / unikać|Chcę uniknąć tego błędu.`,
ap:`wynająć / wynajmować|Chcę wynająć małe mieszkanie.
lokator / najemca|Nowy lokator przyjeżdża jutro.
kaucja|Kaucja wynosi dwa czynsze.
opłaty (za media)|Czy opłaty są wliczone w czynsz?
agent nieruchomości|Agent nieruchomości pokazał nam trzy mieszkania.
umeblowany|Czy mieszkanie jest umeblowane?
meble|Meble przyjadą jutro.
dzielnica|Ta dzielnica jest bardzo spokojna.
parter|Mieszkamy na parterze.
piwnica|Rowery są w piwnicy.
dach|Dach trzeba naprawić.
prąd|Dziś nie ma prądu.
gniazdko|Gniazdko jest za łóżkiem.
kran|Kran cieknie.
zmywarka|Zmywarka jest zepsuta.
skrzynka na listy|Klucz jest w skrzynce na listy.
hałas|W nocy jest duży hałas.
metr kwadratowy|Mieszkanie ma sześćdziesiąt metrów kwadratowych.
przeprowadzka|Przeprowadzka jest w sobotę.
współlokator|Mój współlokator bardzo dobrze gotuje.`,
aq:`bank|Bank zamyka się o czwartej.
gotówka|Nie mam przy sobie gotówki.
karta kredytowa|Czy mogę zapłacić kartą kredytową?
bankomat|Gdzie jest najbliższy bankomat?
przelew|Przelew trwa dwa dni.
oszczędzać / zaoszczędzić|Muszę oszczędzać więcej pieniędzy.
wydawać / wydać|Nie chcę wydawać tylu pieniędzy.
dług|On spłacił wszystkie swoje długi.
kredyt|Poprosiliśmy bank o kredyt.
odsetki|Odsetki są bardzo wysokie.
opłata|Za tę kartę nie ma opłaty.
paragon|Proszę zachować paragon.
budżet|Nasz budżet jest mały.
drobne|Masz drobne?
moneta|Ta moneta jest bardzo stara.
banknot|Znalazłem na ziemi banknot.
wymienić pieniądze / wymieniać pieniądze|Gdzie mogę wymienić pieniądze?
bezpłatny / darmowy|Muzeum jest dziś bezpłatne.
portfel|Zgubiłem portfel.
warto / opłacać się|Warto przyjść wcześnie.`,
ar:`ćwiczyć|Wystarczy ćwiczyć trzy razy w tygodniu.
odżywianie / dieta|Zdrowe odżywianie jest ważne.
schudnąć / chudnąć|Chcę schudnąć.
przytyć / tyć|Nie chcę przytyć.
nawyk|Wczesne wstawanie to dobry nawyk.
sen (odpoczynek)|Sen jest ważny dla zdrowia.
zdrowie|Zdrowie jest ważniejsze niż pieniądze.
stresujący|Moja praca jest bardzo stresująca.
zrelaksować się / relaksować się|Wieczorami chcę się zrelaksować.
oddychać|Nie mogę tu dobrze oddychać.
witamina|W pomarańczach jest witamina C.
tłusty|Ten sos jest za tłusty.
mięsień|Boli mnie każdy mięsień.
kolano|Boli mnie kolano.
ramię / bark|Boli mnie prawe ramię.
żołądek|Mam pusty żołądek.
skóra|Moja skóra jest bardzo sucha.
wyzdrowieć / zdrowieć|Najpierw musisz wyzdrowieć.
uzależniony|On jest uzależniony od telefonu.
uważać|Na schodach musisz uważać.`,
as:`klimat|Klimat się zmienia.
zanieczyszczenie powietrza|Zimą zanieczyszczenie powietrza rośnie.
powietrze|Powietrze w górach jest bardzo czyste.
energia|Ta lampa zużywa mało energii.
chronić|Musimy chronić przyrodę.
natura / przyroda|Lubię przebywać na łonie natury.
oddać do recyklingu / oddawać do recyklingu|Tę butelkę możesz oddać do recyklingu.
plastik|W morzu jest dużo plastiku.
wyrzucać / wyrzucić|Nie powinieneś wyrzucać chleba.
marnować / zmarnować|Nie wolno nam marnować wody.
ziemia / gleba|Ziemia jest bardzo sucha.
pole|Rolnik pracuje na polu.
wieś|Moja babcia mieszka na wsi.
powódź|Powódź zniszczyła most.
trzęsienie ziemi|Trzęsienie ziemi było w nocy.
wybrzeże|Na wybrzeżu jest mała wieś.
cień|Usiądźmy w cieniu.
zwierzę|To zwierzę żyje w lesie.
roślina|Roślina potrzebuje wody.
szkoda|Burza wyrządziła duże szkody.`,
at:`rząd|Rząd przygotowuje nową ustawę.
wybory|Wybory są w niedzielę.
głosować / zagłosować|Jutro chcę głosować.
polityka|Nie lubię rozmawiać o polityce.
społeczeństwo|Społeczeństwo się zmienia.
ludność|Ludność miasta rośnie.
wojna|Wojna skończyła się w 1945 roku.
pokój (na świecie)|Wszyscy chcą pokoju.
gospodarka|Gospodarka rośnie powoli.
policja|Musimy wezwać policję.
złodziej|Policja złapała złodzieja.
ukraść / kraść|Ktoś chciał ukraść mój rower.
sąd|Sąd zdecyduje jutro.
wydarzenie|To było ważne wydarzenie.
program / audycja|Program zaczyna się o ósmej.
demonstracja / protest|Na placu jest demonstracja.
strajk|Jutro jest strajk.
wolność|Wolność jest ważna dla wszystkich.
kultura|Lubię kulturę tego kraju.
historia|Miasto ma długą historię.`,
au:`cierpliwy|Nasz nauczyciel jest bardzo cierpliwy.
nieśmiały|Mój syn jest trochę nieśmiały.
odważny|Jesteś bardzo odważny!
szczery / uczciwy|Bądź szczery, proszę.
leniwy|Mój kot jest bardzo leniwy.
pracowity|Twój brat jest bardzo pracowity.
ciekawski|Kot jest bardzo ciekawski.
zazdrosny|Jesteś zazdrosny?
dumny|Jestem z ciebie dumny.
rozczarowany|Jestem trochę rozczarowany.
zaskoczony|Jestem bardzo zaskoczony wynikiem.
podekscytowany|Mój syn jest dziś bardzo podekscytowany.
zdenerwowany|Przed egzaminami zawsze jestem zdenerwowany.
samotny|Czuję się tu samotny.
zadowolony|Jestem zadowolony z wyniku.
uprzejmy / grzeczny|Kelner był bardzo uprzejmy.
nieuprzejmy / niegrzeczny|Sprzedawca był dla mnie nieuprzejmy.
uczucie|Trudno mi okazywać uczucia.
charakter|Ona ma silny charakter.
tęsknić|Tęsknię za rodziną.`,
av:`przepis|Ten przepis jest bardzo łatwy.
składnik|Brakuje jednego składnika.
mąka|Potrzebujemy mąki i jajek.
wymieszać / mieszać|Musisz wszystko dobrze wymieszać.
dodać / dodawać|Teraz możesz dodać sól.
usmażyć / smażyć|Możesz usmażyć rybę?
piec / upiec|Musisz piec ciasto przez pół godziny.
zagotować / gotować|Najpierw musisz zagotować wodę.
obrać / obierać|Możesz obrać ziemniaki?
spróbować / próbować (jedzenia)|Chcesz spróbować zupy?
surowy|Ryba jest jeszcze surowa.
spalony / przypalony|Chleb jest spalony.
kromka / plasterek|Chcesz kromkę chleba?
miska|W misce jest zupa.
butelka|Poproszę butelkę wody.
sałatka|Na kolację robię sałatkę.
sos|Sos jest za słony.
słony|Ser jest trochę słony.
wegetariański|Czy mają państwo danie wegetariańskie?
przyprawa|Jaka jest twoja ulubiona przyprawa?`,
aw:`zamówić / zamawiać|Taniej jest zamówić przez internet.
zamówienie|Gdzie jest moje zamówienie?
dostarczyć / dostarczać|Czy mogą państwo dostarczyć to w sobotę?
paczka|Paczka przyszła wczoraj.
wymienić / wymieniać|Chcę wymienić te buty.
gwarancja|Gwarancja trwa dwa lata.
skarga / reklamacja|Mam skargę.
obsługa klienta|Proszę zadzwonić do obsługi klienta.
brakować|Niczego nie powinno brakować.
uszkodzony|Paczka jest uszkodzona.
jakość|Jakość jest bardzo dobra.
produkt|Ten produkt jest wyprzedany.
przymierzyć / przymierzać|Czy mogę to przymierzyć?
przymierzalnia|Przymierzalnia jest po lewej.
kolejka|Kolejka do kasy jest bardzo długa.
oferta / promocja|Ta oferta jest ważna tylko dzisiaj.
używany|Kupiliśmy używany samochód.
centrum handlowe|Centrum handlowe jest w niedziele zamknięte.
instrukcja obsługi|Przeczytałeś instrukcję obsługi?
zwrot pieniędzy|Proszę o zwrot pieniędzy.`,
ax:`okazja / szansa|To dobra okazja.
cel|Mój cel to nauczyć się niemieckiego.
decyzja|To była trudna decyzja.
wynik / rezultat|Wynik dostaniemy jutro.
zmiana (planu)|Jest zmiana w planie.
relacja / związek|Mamy dobrą relację.
przyjaźń|Przyjaźń jest dla mnie ważna.
zaufanie|Dziękuję za zaufanie.
zainteresowanie|On wykazuje duże zainteresowanie muzyką.
wsparcie|Potrzebne mi twoje wsparcie.
znaczenie|Jakie jest znaczenie tego słowa?
różnica|Jaka jest różnica?
sytuacja|Sytuacja jest trudna.
zasada / reguła|Zasada jest bardzo prosta.
ryzyko|Ryzyko jest za duże.
informacja|Czy ta informacja jest prawdziwa?
rada|Mam dla ciebie radę.
szczęście|Potrzebujemy trochę szczęścia.
tajemnica / sekret|To tajemnica.
postęp|Widzę duży postęp.`
};
