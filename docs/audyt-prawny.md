# Furomat: audyt zgodności prawnej sklepu

Stan prawny i stan strony na 17.12.2026. Oceniany podgląd Emergent i kod w `frontend/`.

## Ślad procedury

```
TRYB: PRAWNIK (raport z podstawami prawnymi)
PRIMARY: prawo-polskie-v2 → dr-02 (mod-ustawa-prawa-konsumenta), ROUTER-WCZYTANY: TAK
SECONDARY: dr-11 (RODO, cookies), ROUTER-WCZYTANY: NIE (RODO oznaczone jako niezweryfikowane, zob. niżej)
ODRZUCONE: analizator-umow-v1 (nie ma jeszcze regulaminu do analizy), pisma-* (to nie jest pismo)
ANONIMIZACJA (KROK 0A): dane w materiale to demo („Anna Kowalska”), fikcyjne konto i firmowy
  e-mail samego sklepu. Danych osób trzecich nie ma, więc próg nie został przekroczony i
  decyzja_sesji = 'raw'.
OŚ-GATE: w stanie faktycznym nie ma dat zdarzeń. Jedyna data w ustaleniach to wejście w życie
  nowelizacji 27.09.2027, ujęta w pkt 9.
Moduł dr-02 wskazuje t.j. u.p.k. Dz.U. 2024 poz. 1796. W ELI jest nowszy t.j. Dz.U. 2026
  poz. 1244 i to on jest podstawą raportu.
```

**Źródło.** Wszystkie przepisy krajowe pochodzą z tekstów jednolitych pobranych 17.12.2026
z API ELI Sejmu (`api.sejm.gov.pl/eli/acts/DU/{rok}/{poz}/text.*`, RZĄD 1). Najnowszy t.j. i
późniejsze nowelizacje ustalono z `/references` każdego aktu. Znacznik `✅ [VER]` przy przepisie
oznacza, że jego treść przeczytano w tym źródle w tej sesji. RODO: EUR-Lex odpowiedział pustą
stroną (HTTP 202), więc numery artykułów RODO mają status ⚠️ [NIEWERYFIKOWANE].

Akty (najnowsze teksty jednolite według ELI):
- u.p.k.: ustawa z 30.05.2014 r. o prawach konsumenta, t.j. Dz.U. 2026 poz. 1244 (zmiana:
  Dz.U. 2026 poz. 1353, wchodzi w życie 27.09.2027)
- u.ś.u.d.e.: ustawa z 18.07.2002 r. o świadczeniu usług drogą elektroniczną, t.j. Dz.U. 2024
  poz. 1513, ze zm. Dz.U. 2026 poz. 1296 (zmiana dotyczy DSA i nie narusza art. 5–8)
- u.i.c.: ustawa z 9.05.2014 r. o informowaniu o cenach towarów i usług, t.j. Dz.U. 2023 poz. 168
- u.p.n.p.r.: ustawa z 23.08.2007 r. o przeciwdziałaniu nieuczciwym praktykom rynkowym,
  t.j. Dz.U. 2023 poz. 845 (zmiana: Dz.U. 2026 poz. 1353, wchodzi w życie 27.09.2027)
- P.p.: ustawa z 6.03.2018 r. Prawo przedsiębiorców, t.j. Dz.U. 2026 poz. 1484
- k.c.: Kodeks cywilny, t.j. Dz.U. 2026 poz. 795
- p.k.e.: ustawa z 12.07.2024 r. Prawo komunikacji elektronicznej, Dz.U. 2024 poz. 1221 (bez t.j.;
  nowelizacje Dz.U. 2025 poz. 637, 820; Dz.U. 2026 poz. 252, 815, 1296. Sprawdzono, że
  Dz.U. 2026 poz. 1296 nie zmienia art. 399. Pozostałych nowelizacji pod kątem art. 399
  nie otwierano: ⚠️ [NIEWERYFIKOWANE — brzmienie art. 399 po zm. 2025/637, 2025/820, 2026/252, 2026/815])

---

## 0. Kluczowa kwalifikacja: kto jest klientem?

Sklep celuje w firmy: ma pole NIP, ceny „netto”, segmenty takie jak restauracje, fryzjerzy,
trenerzy i freelancerzy. Nic jednak nie blokuje zamówienia przez konsumenta (NIP jest opcjonalny).
Do tego wiele docelowych firm to **jednoosobowe działalności**.

- **Art. 7aa ust. 1 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 7aa ust. 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  przepisy o konsumencie z **rozdziałów 4, 5a i 5b** stosuje się do osoby fizycznej zawierającej
  umowę bezpośrednio związaną z jej działalnością, gdy umowa nie ma dla niej charakteru zawodowego
  (ocenianego w szczególności według przedmiotu działalności w CEIDG). Fryzjer czy trener kupujący
  stronę WWW zwykle nie działa w swoim zawodzie, więc **ma prawo odstąpienia od umowy jak konsument**
  (rozdział 4: art. 27–38).
- **Art. 7aa ust. 2 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 7aa ust. 2, RZĄD 1 ELI, odczyt 17.12.2026]:
  klient może złożyć oświadczenie o zawodowym lub niezawodowym charakterze umowy, ale **sklep nie
  może uzależniać zawarcia umowy od takiego oświadczenia**.
- **Granica rozszerzenia (S1, sąsiedztwo):** art. 7aa nie obejmuje rozdziału 3 (art. 12–26:
  obowiązki informacyjne, przycisk zamówienia, potwierdzenie). Wobec jednoosobowej działalności te
  obowiązki nie wynikają więc z u.p.k., ale **wobec prawdziwego konsumenta obowiązują w pełni**.

**Wniosek praktyczny:** dopóki sklep przyjmuje zamówienia bez ograniczeń, trzeba go zbudować pod
pełny reżim konsumencki. Alternatywa to jawny model wyłącznie B2B: obowiązkowy NIP z walidacją
i komunikat „oferta wyłącznie dla przedsiębiorców”. Nawet wtedy prawo odstąpienia z art. 7aa
zostaje dla jednoosobowych działalności, w których działalności strona nie jest „zawodowa”.

---

## 1. 🔴 Przycisk zamówienia: umowa może nie zostać zawarta

Obecnie przycisk brzmi „Zamawiam za 649 zł” i nie ma kroku potwierdzenia obowiązku zapłaty.

- **Art. 17 ust. 3 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 17 ust. 3, RZĄD 1 ELI, odczyt 17.12.2026]:
  przycisk zamówienia oznacza się słowami „zamówienie z obowiązkiem zapłaty” lub innym równoważnym,
  jednoznacznym sformułowaniem.
- **Art. 17 ust. 2 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 17 ust. 2, RZĄD 1 ELI, odczyt 17.12.2026]:
  konsument przy składaniu zamówienia wyraźnie potwierdza, że wie o obowiązku zapłaty.
- **Art. 17 ust. 4 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 17 ust. 4, RZĄD 1 ELI, odczyt 17.12.2026]:
  przy niespełnieniu ust. 2 lub 3 **umowa nie zostaje zawarta**.
- **Art. 17 ust. 1 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 17 ust. 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  bezpośrednio przed zamówieniem trzeba jasno i widocznie pokazać informacje z art. 12 ust. 1
  pkt 1, 5, 16 i 17: główne cechy, łączną cenę z podatkami, a przy umowach na czas nieoznaczony
  także czas trwania i minimalny okres zobowiązań.

**Do zrobienia:** zmienić napis na „Zamawiam i płacę” albo „Zamówienie z obowiązkiem zapłaty
(649 zł brutto)”. Nad przyciskiem pokazać podsumowanie z ceną brutto, terminem realizacji i
informacją o hostingu po 12 miesiącach (jeśli jest płatny, ma to znaczenie dla pkt 16–17).

## 2. 🔴 Cena netto prezentowana jako „Do zapłaty”

- **Art. 3 ust. 1 pkt 1 u.i.c.** ✅ [VER: u.i.c., t.j. Dz.U. 2023 poz. 168, art. 3 ust. 1 pkt 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  cena to kwota, którą kupujący jest obowiązany zapłacić. **W cenie uwzględnia się podatek VAT**,
  jeżeli sprzedaż mu podlega.
- **Art. 4 ust. 1 u.i.c.** ✅ [VER: u.i.c., t.j. Dz.U. 2023 poz. 168, art. 4 ust. 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  cenę uwidacznia się jednoznacznie, w sposób niebudzący wątpliwości i umożliwiający porównanie.
- **Art. 5 u.i.c.** ✅ [VER: u.i.c., t.j. Dz.U. 2023 poz. 168, art. 5, RZĄD 1 ELI, odczyt 17.12.2026]:
  przy rozbieżności lub wątpliwości co do ceny **konsument może żądać sprzedaży po cenie dla niego
  najkorzystniejszej**. Dziś strona pokazuje „299 zł netto” na karcie i „Do zapłaty 299 zł” w
  podsumowaniu, czyli dokładnie taką rozbieżność.
- **Art. 12 ust. 1 pkt 5 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 12 ust. 1 pkt 5, RZĄD 1 ELI, odczyt 17.12.2026]:
  konsumenta informuje się o **łącznej cenie wraz z podatkami** oraz o kosztach dostawy. Przy NFC
  wysyłanym kurierem brakuje informacji o koszcie dostawy i ewentualnej opłacie za pobranie.

**Do zrobienia:** ceny brutto jako główne, ewentualnie z dopiskiem „(… zł netto + 23% VAT)”.
Kwota w danych do przelewu i w e-mailu musi być brutto. Jeśli sprzedawca korzysta ze zwolnienia
z VAT, napisać to wprost, a słowo „netto” usunąć.

## 3. 🔴 Brak danych sprzedawcy

Na stronie jest tylko `kontakt.furomat@gmail.com`. Nie ma firmy, NIP, adresu ani telefonu.

- **Art. 20 ust. 3 P.p.** ✅ [VER: P.p., t.j. Dz.U. 2026 poz. 1484, art. 20 ust. 3, RZĄD 1 ELI, odczyt 17.12.2026]:
  przedsiębiorca sprzedający na odległość przez sieci teleinformatyczne umieszcza w ofercie
  **co najmniej firmę, NIP oraz siedzibę albo adres**. Obowiązek dotyczy także sprzedaży B2B.
- **Art. 5 ust. 1–2 u.ś.u.d.e.** ✅ [VER: u.ś.u.d.e., t.j. Dz.U. 2024 poz. 1513, art. 5 ust. 1–2, RZĄD 1 ELI, odczyt 17.12.2026]:
  usługodawca podaje w sposób wyraźny i bezpośrednio dostępny swoje adresy elektroniczne oraz
  nazwę lub firmę, siedzibę i adres.
- **Art. 12 ust. 1 pkt 2–3 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 12 ust. 1 pkt 2–3, RZĄD 1 ELI, odczyt 17.12.2026]:
  wobec konsumenta trzeba dodatkowo podać organ rejestrowy i numer wpisu (np. CEIDG lub KRS),
  **adres, e-mail i numer telefonu**.

**Do zrobienia:** stopka i strona „Kontakt / O firmie” z pełną firmą, NIP, REGON/KRS lub CEIDG,
adresem, telefonem i e-mailem. Nazwa „Furomat Studio” z danych do przelewu musi zgadzać się z
faktycznym przedsiębiorcą.

## 4. 🔴 Brak regulaminu

- **Art. 8 ust. 1 u.ś.u.d.e.** ✅ [VER: u.ś.u.d.e., t.j. Dz.U. 2024 poz. 1513, art. 8 ust. 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  usługodawca określa regulamin i nieodpłatnie udostępnia go przed zawarciem umowy, w sposób
  pozwalający go pobrać, odtworzyć i utrwalić. Sklep świadczy usługi elektroniczne co najmniej
  w postaci konta klienta, formularza zapytań i formularza zamówienia.
- **Art. 8 ust. 3 u.ś.u.d.e.** ✅ [VER: u.ś.u.d.e., t.j. Dz.U. 2024 poz. 1513, art. 8 ust. 3, RZĄD 1 ELI, odczyt 17.12.2026]:
  minimalna treść regulaminu: rodzaje i zakres usług, wymagania techniczne, zakaz treści
  bezprawnych, warunki zawierania i rozwiązywania umów, tryb reklamacji.
- **Art. 8 ust. 2 u.ś.u.d.e.** ✅ [VER: u.ś.u.d.e., t.j. Dz.U. 2024 poz. 1513, art. 8 ust. 2, RZĄD 1 ELI, odczyt 17.12.2026]:
  usługobiorca nie jest związany postanowieniami regulaminu, których mu tak nie udostępniono.
- **Art. 384 § 1 i § 4 k.c.** ✅ [VER: k.c., t.j. Dz.U. 2026 poz. 795, art. 384 § 1 i § 4, RZĄD 1 ELI, odczyt 17.12.2026]:
  wzorzec wiąże, jeśli doręczono go przed zawarciem umowy. Wzorzec elektroniczny trzeba udostępnić
  tak, by druga strona mogła go przechowywać i odtwarzać. Dotyczy to także klientów B2B.
- **Art. 66¹ § 2 k.c.** ✅ [VER: k.c., t.j. Dz.U. 2026 poz. 795, art. 66[1] § 2, RZĄD 1 ELI, odczyt 17.12.2026]:
  przed zawarciem umowy elektronicznej przedsiębiorca informuje o czynnościach technicznych
  zawarcia umowy, skutkach potwierdzenia otrzymania oferty, utrwalaniu treści umowy, metodach
  korygowania błędów, językach i kodeksach etycznych. Według **§ 4** w relacjach B2B strony mogą
  ten obowiązek wyłączyć, ale wymaga to postanowienia umownego, czyli znowu regulaminu.

**Do zrobienia:** strona `/regulamin` (usługi elektroniczne i sprzedaż: przedmiot pakietów,
etapy realizacji, akceptacja projektu, poprawki, terminy, płatność, reklamacje, odstąpienie,
licencja lub przeniesienie praw autorskich do projektu, hosting po 12 miesiącach) oraz checkbox
„Zapoznałem się z regulaminem” w formularzu zamówienia z linkiem i możliwością pobrania PDF.

## 5. 🔴 Prawo odstąpienia: realne ryzyko finansowe przy realizacji w 48 h

- **Art. 27 ust. 1 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 27 ust. 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  konsument (oraz jednoosobowa działalność z art. 7aa) może odstąpić od umowy na odległość
  w terminie 14 dni bez podania przyczyny.
- **Art. 29 ust. 1 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 29 ust. 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  bez informacji o prawie odstąpienia termin **wydłuża się o 12 miesięcy**.
- **Art. 36 pkt 1 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 36 pkt 1 lit. a–b, RZĄD 1 ELI, odczyt 17.12.2026]:
  konsument **nie ponosi kosztów usługi** wykonanej do chwili odstąpienia, jeżeli nie został
  poinformowany o prawie odstąpienia (art. 12 ust. 1 pkt 9) albo nie zażądał rozpoczęcia
  świadczenia przed upływem terminu (art. 15 ust. 3 i art. 21 ust. 2). Przy obecnym kształcie
  sklepu klient może więc dostać gotową stronę i odstąpić bez zapłaty.
- **Art. 35 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 35 ust. 1–2, RZĄD 1 ELI, odczyt 17.12.2026]:
  jeśli klient zażądał wcześniejszego rozpoczęcia usługi, przy odstąpieniu płaci proporcjonalnie
  do wykonanego świadczenia.
- **Art. 38 ust. 1 pkt 1 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 38 ust. 1 pkt 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  prawo odstąpienia nie przysługuje, jeżeli przedsiębiorca **w pełni wykonał usługę** za wyraźną
  i uprzednią zgodą konsumenta, poinformowanego, że po wykonaniu utraci prawo odstąpienia, który
  przyjął to do wiadomości.
- **Art. 38 ust. 1 pkt 3 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 38 ust. 1 pkt 3, RZĄD 1 ELI, odczyt 17.12.2026]:
  wyjątek dla towaru nieprefabrykowanego, wyprodukowanego według specyfikacji konsumenta. Może
  obejmować **personalizowane karty NFC z nadrukiem**, ale nie samą usługę zaprojektowania strony.
- **Art. 12 ust. 1 pkt 9 i 12 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 12 ust. 1 pkt 9 i 12, RZĄD 1 ELI, odczyt 17.12.2026]:
  obowiązek poinformowania o sposobie i terminie odstąpienia, o wzorze formularza (załącznik nr 2)
  oraz o braku prawa odstąpienia lub okolicznościach jego utraty.
- **S2 (krawędzie jednostki):** art. 38 ust. 2 wyłącza pkt 1–3 i 5 tylko dla umów z nieumówionej
  wizyty i wycieczki, więc w sklepie internetowym nie ma zastosowania. Art. 38a jest uchylony
  (stan t.j. 2026).

**Do zrobienia w formularzu zamówienia:**
1. Osobny, niezaznaczony domyślnie checkbox: „Żądam rozpoczęcia realizacji przed upływem 14 dni
   na odstąpienie od umowy. Przyjmuję do wiadomości, że po pełnym wykonaniu usługi utracę prawo
   odstąpienia, a przy odstąpieniu w trakcie zapłacę za wykonaną część.”
2. Pouczenie o odstąpieniu i wzór formularza w regulaminie oraz w e-mailu potwierdzającym.
3. Realizację rozpoczynać dopiero po tym żądaniu. Bez niego czekać 14 dni albo liczyć się z ryzykiem z art. 36.

## 6. 🟠 Potwierdzenie zamówienia na trwałym nośniku

- **Art. 21 ust. 1 u.p.k.** ✅ [VER: u.p.k., t.j. Dz.U. 2026 poz. 1244, art. 21 ust. 1, RZĄD 1 ELI, odczyt 17.12.2026]:
  potwierdzenie zawarcia umowy na trwałym nośniku (np. e-mail z PDF) najpóźniej przed rozpoczęciem
  usługi, z informacjami z art. 12 ust. 1. Dziś klient widzi tylko ekran „Zamówienie przyjęte”
  i nie dostaje e-maila.

**Do zrobienia:** automatyczny e-mail z numerem zamówienia, ceną brutto, danymi do przelewu lub
proformą, regulaminem w PDF, pouczeniem o odstąpieniu i treścią złożonego żądania wcześniejszej realizacji.

## 7. 🟠 Twierdzenia marketingowe

- **Art. 4 ust. 1–2 u.p.n.p.r.** ✅ [VER: u.p.n.p.r., t.j. Dz.U. 2023 poz. 845, art. 4 ust. 1–2, RZĄD 1 ELI, odczyt 17.12.2026]:
  praktyka wprowadzająca w błąd jest nieuczciwa z mocy samego przepisu.
- **Art. 5 ust. 1 i ust. 2 pkt 1–2 u.p.n.p.r.** ✅ [VER: u.p.n.p.r., t.j. Dz.U. 2023 poz. 845, art. 5 ust. 1, ust. 2 pkt 1–2, RZĄD 1 ELI, odczyt 17.12.2026]:
  wprowadzające w błąd jest rozpowszechnianie nieprawdziwych informacji albo prawdziwych w sposób
  mogący wprowadzać w błąd, jeżeli może to wpłynąć na decyzję przeciętnego konsumenta.

Twierdzenia do udokumentowania lub usunięcia: **„300+ wdrożonych wizytówek”**, **„48h szybka
realizacja”** (w ofercie 48 h ma tylko Premium), **„wynik 95+ w PageSpeed”**, **„Ładuje się w
mniej niż sekundę”** (zmierzony start sklepu to ok. 6–7 s), **„0 zł abonamentu”** przy hostingu
gratis tylko przez 12 miesięcy. Ustawa chroni konsumentów, a wobec firm podobny skutek może mieć
ustawa o zwalczaniu nieuczciwej konkurencji ⚠️ [NIEWERYFIKOWANE: u.z.n.k., przepis nieotwarty w tej sesji].

## 8. 🟠 Ochrona danych osobowych (RODO) i cookies

Sklep zbiera imię i nazwisko, e-mail, telefon, adres, NIP i treść briefu (zamówienie) oraz imię,
e-mail, telefon i wiadomość (zapytanie). Konta obsługuje Clerk (dostawca z USA), a zdjęcia
pochodzą z Unsplash i Pexels.

- Obowiązek informacyjny przy zbieraniu danych od osoby, której dotyczą (RODO, art. 13)
  ⚠️ [NIEWERYFIKOWANE: rozporządzenie (UE) 2016/679, art. 13; EUR-Lex niedostępny w tej sesji, HTTP 202]:
  dziś **brak polityki prywatności** i brak notki przy formularzach.
- Umowa powierzenia z Clerk i z dostawcą hostingu, mechanizm transferu danych do USA,
  rejestr czynności przetwarzania ⚠️ [NIEWERYFIKOWANE: RODO art. 28, 30, 44 i n.]
- **Art. 399 ust. 1 i 3 p.k.e.** ✅ [VER: p.k.e., Dz.U. 2024 poz. 1221, art. 399 ust. 1 i 3, RZĄD 1 ELI (tekst pierwotny), odczyt 17.12.2026; brzmienie po późniejszych zmianach ⚠️ niezweryfikowane]:
  zapisywanie informacji w urządzeniu użytkownika (cookies, localStorage) wymaga uprzedniej
  informacji i zgody, **chyba że jest niezbędne** do świadczenia usługi, której użytkownik żąda.
  Sesja Clerk mieści się w tym wyjątku. **Cloudflare Web Analytics** (`static.cloudflareinsights.com`
  wykryty na podglądzie Emergent) oraz ewentualna przyszła analityka i marketing już nie, więc
  potrzebny jest baner zgody albo rezygnacja z takich narzędzi.

**Do zrobienia:** `/polityka-prywatnosci` (administrator, cele i podstawy, odbiorcy w tym Clerk,
transfer poza EOG, okresy przechowywania, prawa osób, skarga do PUODO). Notka pod formularzami
z linkiem. Umowy powierzenia. Baner cookies, jeśli zostanie analityka.

## 9. 🟡 Zmiany prawa w przygotowaniu

- **Dz.U. 2026 poz. 1353** (zmiana u.p.n.p.r. i u.p.k.), wchodzi w życie **27.09.2027** ✅ [VER: ELI /references u.p.k. i Dz.U. 2026 poz. 1353 art. 3, RZĄD 1, odczyt 17.12.2026].
  Między innymi rozszerza katalog informacji z art. 17 ust. 1 u.p.k. o nowy art. 12 ust. 1
  pkt 14a. Treści pkt 14a nie analizowano ⚠️ [NIEWERYFIKOWANE: brzmienie art. 12 ust. 1 pkt 14a
  po zmianie]. Regulamin i formularz trzeba będzie zaktualizować przed tą datą.

---

## Kontrola wyjątków (WYJ-GATE)

| Akt | S1 sąsiedztwo | S2 krawędzie | S3 akty powiązane | S4 przejściowe |
|---|---|---|---|---|
| u.p.k. | art. 7aa: zakres tylko rozdziały 4, 5a, 5b, nie 3; art. 38a uchylony | art. 38 ust. 2 (wyłączenie tylko dla wizyt i wycieczek, tu brak) | k.c. art. 66¹, 384 (wzorce, umowy elektroniczne); u.i.c. (cena) | zm. Dz.U. 2026/1353 od 27.09.2027 |
| u.ś.u.d.e. | art. 6–7 (informacja o zagrożeniach, możliwość zakończenia usługi), do regulaminu | art. 5 ust. 4 odsyła do P.p. (NIP) | P.p. art. 20 ust. 3 | zm. Dz.U. 2026/1296 (DSA), art. 5 i 8 bez zmian |
| u.i.c. | art. 4 ust. 2–3: informacja o najniższej cenie z 30 dni przy promocjach, do zastosowania przy przyszłych obniżkach | art. 2: wyłączenie tylko obrotu między nieprzedsiębiorcami, tu brak | u.p.k. art. 12 ust. 1 pkt 5 | brak nowelizacji po t.j. 2023 (według ELI) |
| u.p.n.p.r. | art. 4 ust. 2: praktyki wprowadzające w błąd są nieuczciwe bez badania przesłanek z ust. 1 | art. 2 pkt 2: definicja konsumenta z k.c. | u.z.n.k. (B2B), nieotwarta | zm. Dz.U. 2026/1353 od 27.09.2027 |
| P.p. | art. 20 ust. 2: NIP w oświadczeniach | art. 20 ust. 5: przepisy odrębne | u.ś.u.d.e. art. 5 | zm. Dz.U. 2026/1542 od 01.01.2027, nie badano jej zakresu |
| k.c. | art. 384¹, 385 § 2: wzorzec jednoznaczny, wątpliwości na korzyść konsumenta | art. 66¹ § 4: możliwość wyłączenia w B2B | u.p.k. | brak nowelizacji po t.j. 2026/795 (według ELI) |
| p.k.e. | art. 399 ust. 2 (zgoda przez ustawienia), ust. 4 | art. 399 ust. 3 (wyjątki) | RODO | nowelizacje 2025–2026 nie sprawdzone pod kątem art. 399 |

## Lista zmian w sklepie (kolejność wdrożenia)

1. Dane firmy w stopce i na stronie kontaktowej (firma, NIP, adres, telefon, e-mail w domenie).
2. Ceny brutto spójnie na karcie, w podsumowaniu, w danych do przelewu i w e-mailu, plus koszty dostawy NFC i pobrania.
3. Regulamin i polityka prywatności jako strony oraz PDF, linki w stopce i w formularzach.
4. Formularz zamówienia: akceptacja regulaminu, żądanie wcześniejszej realizacji z pouczeniem, przycisk „Zamówienie z obowiązkiem zapłaty”.
5. E-mail potwierdzający zamówienie (trwały nośnik) z regulaminem, pouczeniem i formularzem odstąpienia.
6. Weryfikacja lub zmiana twierdzeń marketingowych.
7. Notka RODO przy formularzu zapytania, umowy powierzenia, baner cookies albo wyłączenie analityki.
8. Przed 27.09.2027: aktualizacja pod Dz.U. 2026 poz. 1353.

---
⚖️ **Zastrzeżenie:** Niniejsza analiza ma charakter informacyjny. Nie stanowi
porady prawnej ani opinii prawnej w rozumieniu art. 4 Prawa o adwokaturze
(Dz.U. z 2024 r. poz. 1564 (t.j.)) ani art. 6 ustawy o radcach prawnych
(Dz.U. z 2024 r. poz. 499 (t.j.)). Weryfikacja przepisów: isap.sejm.gov.pl.
Orzecznictwo: orzeczenia.ms.gov.pl / sn.pl. Każda analiza wymaga weryfikacji
pod kątem aktualnego stanu prawnego i okoliczności konkretnej sprawy.
