const skalaFrancuska = document.getElementById("rFRA");
const skalaKurtyki = document.getElementById("rKUR");
const listaTrudnosci = document.getElementById("rPrice");
const nazwaDrogi = document.getElementById("rName");
const formularz = document.getElementById("formula");

const wynikXP = document.getElementById("wynikXP");
const wynikNazwa = document.getElementById("wynikNazwa");
const wynikPunkty = document.getElementById("wynikPunkty");
const wynikSzczegoly = document.getElementById("wynikSzczegoly");

const listaHistorii = document.getElementById("listaHistorii");
const komunikatHistorii = document.getElementById("komunikatHistorii");
const pustaHistoria = document.getElementById("pustaHistoria");
const sumaXPElement = document.getElementById("sumaXP");
const poziomElement = document.getElementById("poziomWspinacza");
const pasekXP = document.getElementById("pasekXP");
const wypelnienieXP = document.getElementById("wypelnienieXP");
const postepXP = document.getElementById("postepXP");

// Sekcja odznak
const listaOdznak = document.getElementById("listaOdznak");
const licznikOdznak = document.getElementById("licznikOdznak");
const noweOdznaki = document.getElementById("noweOdznaki");

const stopnieFrancuskie = [
    "1", "2", "3", "4a", "4b", "4c", "5a", "5b", "5c", "6a",
    "6a+", "6b", "6b+", "6c", "6c+", "7a", "7a+", "7b", "7b+",
    "7c", "7c+", "8a", "8a+", "8b", "8b+", "8c", "8c+", "9a"
];

const stopnieKurtyki = [
    "I", "II", "III", "IV", "IV+", "V-", "V", "V+", "VI-", "VI",
    "VI+", "VI.1", "VI.1+", "VI.2", "VI.2+", "VI.3", "VI.3+",
    "VI.4", "VI.4+", "VI.5", "VI.5+", "VI.6", "VI.6+", "VI.7"
];

const punktyFrancuskie = {
    "1": 5, "2": 10, "3": 15, "4a": 20, "4b": 25, "4c": 30,
    "5a": 50, "5b": 60, "5c": 70, "6a": 100, "6a+": 120,
    "6b": 140, "6b+": 160, "6c": 180, "6c+": 200,
    "7a": 230, "7a+": 260, "7b": 290, "7b+": 320,
    "7c": 350, "7c+": 380, "8a": 420, "8a+": 460,
    "8b": 500, "8b+": 540, "8c": 580, "8c+": 620, "9a": 670
};

const punktyKurtyki = {
    "I": 5, "II": 10, "III": 15, "IV": 20, "IV+": 25,
    "V-": 30, "V": 40, "V+": 50, "VI-": 70, "VI": 100,
    "VI+": 120, "VI.1": 140, "VI.1+": 160,
    "VI.2": 180, "VI.2+": 200, "VI.3": 230, "VI.3+": 260,
    "VI.4": 290, "VI.4+": 320, "VI.5": 350, "VI.5+": 420,
    "VI.6": 460, "VI.6+": 540, "VI.7": 620
};

const mnoznikStylu = {
    OS: 1.5,
    F: 1.3,
    RP: 1,
    KK: 0.75,
    TR: 0.5
};

// Wczytujemy historię. Błędne dane nie powinny zatrzymać całej strony.
let historiaPrzejsc = [];
try {
    const zapis = JSON.parse(localStorage.getItem("historiaPrzejsc") || "[]");
    if (Array.isArray(zapis)) {
        historiaPrzejsc = zapis;
    }
} catch (error) {
    console.warn("Nie udało się odczytać historii:", error);
}

// Warunki odznak. Odblokowanie wynika z historii, nie z osobnego zapisu.
const definicjeOdznak = [
    { id: "pierwsza", ikona: "🧗", nazwa: "Pierwsza droga",
      opis: "Dodaj pierwsze przejście", cel: 1,
      postep: s => s.liczbaDrog },
    { id: "piec", ikona: "🪨", nazwa: "Rozgrzewka",
      opis: "Zapisz 5 dróg", cel: 5,
      postep: s => s.liczbaDrog },
    { id: "dwadziescia", ikona: "🏔️", nazwa: "Stały bywalec",
      opis: "Zapisz 20 dróg", cel: 20,
      postep: s => s.liczbaDrog },
    { id: "piecdziesiat", ikona: "🏆", nazwa: "Legenda ściany",
      opis: "Zapisz 50 dróg", cel: 50,
      postep: s => s.liczbaDrog },
    { id: "os", ikona: "🎯", nazwa: "Czysty OS",
      opis: "Pokonaj pierwszą drogę OS", cel: 1,
      postep: s => s.liczbaOS },
    { id: "os10", ikona: "👁️", nazwa: "Mistrz OS",
      opis: "Zapisz 10 przejść OS", cel: 10,
      postep: s => s.liczbaOS },
    { id: "flash", ikona: "⚡", nazwa: "Błyskawica",
      opis: "Zapisz przejście Flash", cel: 1,
      postep: s => s.liczbaFlash },
    { id: "style", ikona: "🧩", nazwa: "Wszechstronny",
      opis: "Użyj 3 różnych stylów przejścia", cel: 3,
      postep: s => s.liczbaStyli },
    { id: "poziom2", ikona: "🥉", nazwa: "Pierwszy awans",
      opis: "Zdobądź 500 łącznych XP", cel: 500,
      postep: s => s.sumaXP },
    { id: "poziom5", ikona: "🥇", nazwa: "Wspinaczkowa elita",
      opis: "Zdobądź 5000 łącznych XP", cel: 5000,
      postep: s => s.sumaXP }
];

// Zapamiętujemy stan tylko na czas działania strony, aby komunikować
// wyłącznie NOWE odznaki, a nie wszystkie po każdym odświeżeniu.
let zdobyteOdznaki = new Set();
let ostatniePrzejscie = null;

function normalizujStyl(styl) {
    // Starsze wersje aplikacji zapisywały Flash pod innymi nazwami.
    if (styl === "Flash" || styl === "FR") return "F";
    return styl;
}

function statystykiOdznak(sumaXP) {
    let liczbaDrog = 0;
    let liczbaOS = 0;
    let liczbaFlash = 0;
    const uzyteStyle = new Set();

    for (const przejscie of historiaPrzejsc) {
        if (!przejscie || typeof przejscie !== "object") continue;
        liczbaDrog++;

        const styl = normalizujStyl(przejscie.styl);
        if (styl === "OS") liczbaOS++;
        if (styl === "F") liczbaFlash++;
        if (["OS", "F", "RP", "KK", "TR"].includes(styl)) {
            uzyteStyle.add(styl);
        }
    }

    return {
        liczbaDrog, liczbaOS, liczbaFlash,
        liczbaStyli: uzyteStyle.size, sumaXP
    };
}

function aktualizujOdznaki(sumaXP, pokazPowiadomienie = false) {
    const statystyki = statystykiOdznak(sumaXP);
    const terazZdobyte = new Set();
    const nowe = [];
    const fragment = document.createDocumentFragment();

    for (const odznaka of definicjeOdznak) {
        const wartosc = odznaka.postep(statystyki);
        const zdobyta = wartosc >= odznaka.cel;

        if (zdobyta) {
            terazZdobyte.add(odznaka.id);
            if (pokazPowiadomienie && !zdobyteOdznaki.has(odznaka.id)) {
                nowe.push(odznaka.nazwa);
            }
        }

        const karta = document.createElement("li");
        karta.classList.add("odznaka");
        if (zdobyta) karta.classList.add("odznaka-zdobyta");

        const ikona = document.createElement("span");
        ikona.className = "odznaka-ikona";
        ikona.textContent = odznaka.ikona;
        ikona.setAttribute("aria-hidden", "true");

        const tresc = document.createElement("div");
        tresc.className = "odznaka-tresc";

        const nazwa = document.createElement("strong");
        nazwa.textContent = odznaka.nazwa;

        const opis = document.createElement("p");
        opis.textContent = odznaka.opis;

        const postep = document.createElement("span");
        postep.className = "odznaka-postep";
        postep.textContent = zdobyta
            ? "✓ Zdobyta"
            : `${Math.min(wartosc, odznaka.cel)} / ${odznaka.cel}`;

        const pasek = document.createElement("div");
        pasek.className = "odznaka-pasek";
        const wypelnienie = document.createElement("div");
        wypelnienie.className = "odznaka-wypelnienie";
        wypelnienie.style.width = `${Math.max(0, Math.min(100, wartosc / odznaka.cel * 100))}%`;
        pasek.appendChild(wypelnienie);

        tresc.append(nazwa, opis, postep, pasek);
        karta.append(ikona, tresc);
        fragment.appendChild(karta);
    }

    listaOdznak.replaceChildren(fragment);
    licznikOdznak.textContent =
        `${terazZdobyte.size} / ${definicjeOdznak.length} zdobytych`;

    if (pokazPowiadomienie) {
        if (nowe.length > 0) {
            noweOdznaki.textContent = `🏅 Nowa odznaka: ${nowe.join(", ")}!`;
            noweOdznaki.classList.remove("ukryty");
        } else {
            noweOdznaki.textContent = "";
            noweOdznaki.classList.add("ukryty");
        }
    }

    zdobyteOdznaki = terazZdobyte;
}

function ustawStopnie(stopnie) {
    listaTrudnosci.innerHTML = "";
    for (const stopien of stopnie) {
        const opcja = document.createElement("option");
        opcja.value = stopien;
        opcja.textContent = stopien;
        listaTrudnosci.appendChild(opcja);
    }
}

// Zapis całej historii w tym samym kluczu co w poprzednich wersjach.
function zapiszHistorie() {
    try {
        localStorage.setItem("historiaPrzejsc", JSON.stringify(historiaPrzejsc));
        return true;
    } catch (error) {
        console.error("Nie udało się zapisać historii:", error);
        window.alert("Nie udało się zapisać zmian. Sprawdź ustawienia pamięci przeglądarki.");
        return false;
    }
}

function aktualizujPustaHistorie() {
    pustaHistoria.hidden = historiaPrzejsc.length > 0;
}

// Stare przejścia nie mają pola "skala", dlatego rozpoznajemy ją po wycenie.
function skalaPrzejscia(przejscie) {
    if (przejscie.skala === "fr" || przejscie.skala === "kurtyka") {
        return przejscie.skala;
    }
    if (Object.prototype.hasOwnProperty.call(punktyKurtyki, przejscie.trudnosc)) {
        return "kurtyka";
    }
    return "fr";
}

function przerysujHistorie() {
    listaHistorii.replaceChildren();
    historiaPrzejsc.forEach(function(przejscie) {
        dodajKarteHistorii(przejscie);
    });
    aktualizujPustaHistorie();
}

function pokazOstatniWynik(przejscie) {
    wynikNazwa.textContent = przejscie.nazwa;
    wynikPunkty.textContent = `+${przejscie.xp} XP`;
    wynikSzczegoly.textContent = `${przejscie.trudnosc} • ${przejscie.styl}`;
    wynikXP.classList.remove("ukryty");
}

// Edytor jest tworzony przy wskazanej karcie: można zmienić nazwę, skalę,
// wycenę i styl. Anulowanie nie zmienia danych.
function otworzEdycje(przejscie, karta, przyciskEdytuj) {
    const poprzedniEdytor = karta.querySelector(".historia-edycja");
    if (poprzedniEdytor) {
        poprzedniEdytor.remove();
        przyciskEdytuj.setAttribute("aria-expanded", "false");
        return;
    }

    const edytor = document.createElement("form");
    edytor.className = "historia-edycja";
    edytor.setAttribute("aria-label", `Edytowanie przejścia ${przejscie.nazwa}`);

    const pola = document.createElement("div");
    pola.className = "historia-edycja-pola";

    function dodajPole(etykieta, pole) {
        const label = document.createElement("label");
        label.textContent = etykieta;
        label.appendChild(pole);
        pola.appendChild(label);
    }

    const poleNazwa = document.createElement("input");
    poleNazwa.type = "text";
    poleNazwa.required = true;
    poleNazwa.maxLength = 200;
    poleNazwa.value = przejscie.nazwa;
    dodajPole("Nazwa drogi", poleNazwa);

    const poleSkala = document.createElement("select");
    for (const [wartosc, nazwa] of [["fr", "Francuska"], ["kurtyka", "Kurtyki"]]) {
        const opcja = document.createElement("option");
        opcja.value = wartosc;
        opcja.textContent = nazwa;
        poleSkala.appendChild(opcja);
    }
    poleSkala.value = skalaPrzejscia(przejscie);
    dodajPole("Skala trudności", poleSkala);

    const poleTrudnosc = document.createElement("select");
    poleTrudnosc.required = true;
    dodajPole("Wycena drogi", poleTrudnosc);

    function wypelnijWyceny() {
        const stopnie = poleSkala.value === "fr" ? stopnieFrancuskie : stopnieKurtyki;
        const poprzedniaWycena = poleTrudnosc.value;
        poleTrudnosc.replaceChildren();
        for (const stopien of stopnie) {
            const opcja = document.createElement("option");
            opcja.value = stopien;
            opcja.textContent = stopien;
            poleTrudnosc.appendChild(opcja);
        }
        if (stopnie.includes(poprzedniaWycena)) {
            poleTrudnosc.value = poprzedniaWycena;
        }
    }

    wypelnijWyceny();
    const dostepneStopnie = poleSkala.value === "fr"
        ? stopnieFrancuskie : stopnieKurtyki;
    if (dostepneStopnie.includes(przejscie.trudnosc)) {
        poleTrudnosc.value = przejscie.trudnosc;
    }
    poleSkala.addEventListener("change", wypelnijWyceny);

    const poleStyl = document.createElement("select");
    for (const [wartosc, nazwa] of [
        ["OS", "OS — Onsight"],
        ["F", "Flash"],
        ["RP", "RP — Redpoint"],
        ["KK", "Klasyczny"],
        ["TR", "TR — Na wędkę"]
    ]) {
        const opcja = document.createElement("option");
        opcja.value = wartosc;
        opcja.textContent = nazwa;
        poleStyl.appendChild(opcja);
    }
    poleStyl.value = normalizujStyl(przejscie.styl);
    poleStyl.required = true;
    dodajPole("Styl przejścia", poleStyl);

    const przyciski = document.createElement("div");
    przyciski.className = "historia-edycja-przyciski";

    const przyciskZapisz = document.createElement("button");
    przyciskZapisz.type = "submit";
    przyciskZapisz.className = "historia-edycja-zapisz";
    przyciskZapisz.textContent = "Zapisz zmiany";

    const przyciskAnuluj = document.createElement("button");
    przyciskAnuluj.type = "button";
    przyciskAnuluj.className = "historia-edycja-anuluj";
    przyciskAnuluj.textContent = "Anuluj";
    przyciskAnuluj.addEventListener("click", function() {
        edytor.remove();
        przyciskEdytuj.setAttribute("aria-expanded", "false");
        przyciskEdytuj.focus();
    });

    edytor.addEventListener("submit", function(event) {
        event.preventDefault();

        const nazwa = poleNazwa.value.trim();
        const skala = poleSkala.value;
        const trudnosc = poleTrudnosc.value;
        const styl = poleStyl.value;
        const punktyBazowe = skala === "fr"
            ? punktyFrancuskie[trudnosc]
            : punktyKurtyki[trudnosc];
        const xp = Math.round(punktyBazowe * mnoznikStylu[styl] * 100) / 100;

        if (!nazwa || !Number.isFinite(xp)) {
            window.alert("Sprawdź nazwę, wycenę i styl przejścia.");
            return;
        }

        // indexOf odnajduje dokładnie wybrany obiekt, nawet przy identycznych nazwach.
        const indeks = historiaPrzejsc.indexOf(przejscie);
        if (indeks === -1) return;

        const poprawionePrzejscie = {
            ...przejscie, nazwa, skala, trudnosc, styl, xp
        };
        historiaPrzejsc[indeks] = poprawionePrzejscie;
        if (!zapiszHistorie()) {
            historiaPrzejsc[indeks] = przejscie; // cofamy nieudany zapis
            return;
        }

        if (ostatniePrzejscie === przejscie) {
            ostatniePrzejscie = poprawionePrzejscie;
            pokazOstatniWynik(poprawionePrzejscie);
        }

        przerysujHistorie();
        const sumaXP = obliczSumeXP();
        aktualizujOdznaki(sumaXP, true);

        komunikatHistorii.textContent =
            `Zapisano zmiany w przejściu „${nazwa}” (${xp} XP).`;
        komunikatHistorii.classList.remove("ukryty");
    });

    przyciski.append(przyciskZapisz, przyciskAnuluj);
    edytor.append(pola, przyciski);
    karta.appendChild(edytor);
    przyciskEdytuj.setAttribute("aria-expanded", "true");
    poleNazwa.focus();
}

// Usuń dokładnie to przejście, którego przycisk został naciśnięty.
// Działa również wtedy, gdy kilka dróg ma identyczną nazwę i wycenę.
function usunPrzejscie(przejscie, karta) {
    const indeks = historiaPrzejsc.indexOf(przejscie);
    if (indeks === -1) return;

    const potwierdzenie = window.confirm(
        `Usunąć przejście „${przejscie.nazwa}” (${przejscie.trudnosc} • ${przejscie.styl}, ${przejscie.xp} XP)?\n` +
        "Spowoduje to ponowne przeliczenie XP, poziomu i odznak."
    );
    if (!potwierdzenie) return;

    historiaPrzejsc.splice(indeks, 1);
    if (!zapiszHistorie()) {
        // Jeśli zapis się nie powiedzie, przywracamy usunięty obiekt.
        historiaPrzejsc.splice(indeks, 0, przejscie);
        return;
    }

    karta.remove();
    aktualizujPustaHistorie();

    const sumaXP = obliczSumeXP();
    aktualizujOdznaki(sumaXP); // bez powiadomienia o nowych odznakach
    noweOdznaki.textContent = "";
    noweOdznaki.classList.add("ukryty");

    // Nie pokazuj już nagrody za przejście, które przed chwilą usunięto.
    if (ostatniePrzejscie === przejscie) {
        wynikXP.classList.add("ukryty");
        ostatniePrzejscie = null;
    }

    komunikatHistorii.textContent =
        `Usunięto „${przejscie.nazwa}” z historii (−${przejscie.xp} XP).`;
    komunikatHistorii.classList.remove("ukryty");
}

function dodajKarteHistorii(przejscie) {
    const nowaDroga = document.createElement("li");
    const nazwaHistorii = document.createElement("span");
    const punktyHistorii = document.createElement("span");
    const szczegolyHistorii = document.createElement("span");
    const przyciskUsun = document.createElement("button");
    const przyciskEdytuj = document.createElement("button");
    const przyciski = document.createElement("div");
    przyciski.className = "historia-akcje";

    nazwaHistorii.textContent = przejscie.nazwa;
    punktyHistorii.textContent = `+${przejscie.xp} XP`;
    szczegolyHistorii.textContent = `${przejscie.trudnosc} • ${przejscie.styl}`;

    przyciskEdytuj.type = "button";
    przyciskEdytuj.textContent = "Edytuj";
    przyciskEdytuj.classList.add("historia-edytuj");
    przyciskEdytuj.setAttribute("aria-expanded", "false");
    przyciskEdytuj.setAttribute("aria-label", `Edytuj przejście: ${przejscie.nazwa}`);
    przyciskEdytuj.addEventListener("click", function() {
        otworzEdycje(przejscie, nowaDroga, przyciskEdytuj);
    });

    przyciskUsun.type = "button"; // nie wysyła formularza
    przyciskUsun.textContent = "Usuń";
    przyciskUsun.classList.add("historia-usun");
    przyciskUsun.setAttribute(
        "aria-label",
        `Usuń przejście: ${przejscie.nazwa}, ${przejscie.trudnosc}, ${przejscie.styl}, ${przejscie.xp} XP`
    );
    przyciskUsun.addEventListener("click", function() {
        usunPrzejscie(przejscie, nowaDroga);
    });

    nowaDroga.classList.add("karta-drogi");
    nazwaHistorii.classList.add("historia-nazwa");
    punktyHistorii.classList.add("historia-punkty");
    szczegolyHistorii.classList.add("historia-szczegoly");

    nowaDroga.appendChild(nazwaHistorii);
    nowaDroga.appendChild(punktyHistorii);
    nowaDroga.appendChild(szczegolyHistorii);
    przyciski.append(przyciskEdytuj, przyciskUsun);
    nowaDroga.appendChild(przyciski);
    listaHistorii.appendChild(nowaDroga);
}

// Próg całkowitego XP dla danego poziomu:
// poz. 1 = 0, poz. 2 = 500, poz. 3 = 1500, poz. 4 = 3000 itd.
function progPoziomu(poziom) {
    return 250 * poziom * (poziom - 1);
}

function obliczSumeXP() {
    let sumaXP = 0;

    for (const przejscie of historiaPrzejsc) {
        const xp = Number(przejscie.xp);
        if (Number.isFinite(xp) && xp >= 0) {
            sumaXP += xp;
        }
    }

    sumaXP = Math.round(sumaXP * 100) / 100;
    let poziom = 1;

    while (sumaXP >= progPoziomu(poziom + 1)) {
        poziom++;
    }

    const xpPoczatku = progPoziomu(poziom);
    const xpNastepnego = progPoziomu(poziom + 1);
    const zdobyteWPoziomie = sumaXP - xpPoczatku;
    const wymaganeWPoziomie = xpNastepnego - xpPoczatku;
    const brakujaceXP = xpNastepnego - sumaXP;
    const procent = zdobyteWPoziomie / wymaganeWPoziomie * 100;

    sumaXPElement.textContent = `${sumaXP} XP`;
    poziomElement.textContent = poziom;
    wypelnienieXP.style.width = `${procent}%`;
    postepXP.textContent =
        `${zdobyteWPoziomie} / ${wymaganeWPoziomie} XP — brakuje ${brakujaceXP} XP`;

    pasekXP.setAttribute("aria-valuemax", String(wymaganeWPoziomie));
    pasekXP.setAttribute("aria-valuenow", String(zdobyteWPoziomie));

    return sumaXP;
}

skalaFrancuska.addEventListener("change", function() {
    if (skalaFrancuska.checked) ustawStopnie(stopnieFrancuskie);
});

skalaKurtyki.addEventListener("change", function() {
    if (skalaKurtyki.checked) ustawStopnie(stopnieKurtyki);
});

formularz.addEventListener("submit", function(event) {
    event.preventDefault();

    const nazwa = nazwaDrogi.value.trim();
    if (!nazwa) {
        console.log("Podaj nazwę drogi!");
        return;
    }

    const wybranyStyl = document.querySelector('input[name="rStyle"]:checked');
    if (!wybranyStyl) {
        console.log("Wybierz styl przejścia!");
        return;
    }

    const trudnosc = listaTrudnosci.value;
    const punktyBazowe = skalaFrancuska.checked
        ? punktyFrancuskie[trudnosc]
        : punktyKurtyki[trudnosc];
    const mnoznik = mnoznikStylu[wybranyStyl.value];
    const zdobytePunkty = Math.round(punktyBazowe * mnoznik * 100) / 100;

    if (!Number.isFinite(zdobytePunkty)) {
        console.log("Błąd obliczania XP!");
        return;
    }

    const nowePrzejscie = {
        nazwa: nazwa,
        skala: skalaFrancuska.checked ? "fr" : "kurtyka",
        trudnosc: trudnosc,
        styl: wybranyStyl.value,
        xp: zdobytePunkty
    };

    historiaPrzejsc.push(nowePrzejscie);
    if (!zapiszHistorie()) {
        historiaPrzejsc.pop();
        return;
    }

    dodajKarteHistorii(nowePrzejscie);
    aktualizujPustaHistorie();
    komunikatHistorii.textContent = "";
    komunikatHistorii.classList.add("ukryty");
    ostatniePrzejscie = nowePrzejscie;

    const sumaXP = obliczSumeXP();
    aktualizujOdznaki(sumaXP, true);

    pokazOstatniWynik(nowePrzejscie);
});

// Uruchamiane po wejściu na stronę
ustawStopnie(skalaFrancuska.checked ? stopnieFrancuskie : stopnieKurtyki);

przerysujHistorie();

aktualizujOdznaki(obliczSumeXP());
