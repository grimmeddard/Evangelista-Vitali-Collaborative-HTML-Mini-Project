const form = document.getElementById("search-form");
const results = document.getElementById("results");
const statusText = document.getElementById("status");
const pagination = document.getElementById("pagination");

let search = "";
let page = 1;
let totalPages = 1;
let locale = false;

const limit = 12;

form.addEventListener("submit", function (event) {
    event.preventDefault();

    search = document.getElementById("search")
        .value.trim().toLowerCase();

    page = 1;
    locale = false;

    cercaOpere();
});

document.getElementById("filter-form")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        search = document.getElementById("search")
            .value.trim().toLowerCase();

        page = 1;
        locale = true;

        cercaOpere();
    });

async function cercaOpere() {

    results.replaceChildren();
    pagination.replaceChildren();
    statusText.textContent = "Caricamento...";

    let data;

    try {
        if (locale) {
            throw new Error("Catalogo locale");
        }

        const url = new URL(
            "https://api.artic.edu/api/v1/artworks/search"
        );

        url.searchParams.set("q", search);
        url.searchParams.set("limit", limit);
        url.searchParams.set("page", page);
        url.searchParams.set(
            "query[term][is_public_domain]", "true"
        );
        url.searchParams.set(
            "fields", "id,title,artist_display,image_id"
        );

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API non disponibile");
        }

        data = await response.json();

        totalPages = Math.min(
            data.pagination.total_pages, 83
        );

    } catch (error) {

        try {
            if (!locale) page = 1;

            locale = true;

            const response = await fetch("./artworks_extended.json");
            data = await response.json();
const artistaFiltro = document
    .getElementById("artist-filter")
    .value.toLowerCase().trim();

const periodoFiltro = document
    .getElementById("period-filter").value;

const tecnicaFiltro = document
    .getElementById("medium-filter")
    .value.toLowerCase().trim();

const opere = data.data.filter(opera => {

    const titolo = (opera.title || "").toLowerCase();

    const artista = (opera.artist_display || "")
        .toLowerCase();

    const tecnica = (opera.medium_display || "")
        .toLowerCase();

    const anno = opera.date_start;

    const ricerca = (titolo + " " + artista)
        .includes(search);

    const filtroArtista = artista.includes(artistaFiltro);

    const filtroTecnica = tecnica.includes(tecnicaFiltro);

    const filtroPeriodo = !periodoFiltro ||
        (anno != null &&
         anno >= Number(periodoFiltro) &&
         anno <= Number(periodoFiltro) + 99);

    return ricerca &&
        filtroArtista &&
        filtroTecnica &&
        filtroPeriodo;
});

            totalPages = Math.ceil(opere.length / limit);

            data.data = opere.slice(
                (page - 1) * limit,
                page * limit
            );

        } catch (error) {
            statusText.textContent =
                "Catalogo non disponibile.";
            return;
        }
    }

    statusText.textContent = data.data.length
        ? (locale ? "Risultati dal catalogo locale"
                  : "Risultati della ricerca")
        : "Nessuna opera trovata";

    data.data.forEach(opera => {

        const card = document.createElement("div");
        card.className = "artwork";

       if (opera.image_id) {

    const img = document.createElement("img");

    const original = data.config.iiif_url +
        "/" + opera.image_id +
        "/full/843,/0/default.jpg";

    img.src = locale
        ? "images/" + opera.id + ".jpg"
        : original;

    img.alt = opera.title;
    img.loading = "lazy";

    img.onerror = function () {

        const link = document.createElement("a");

        link.href = original;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Visualizza opera originale";
        link.style.color = "#c6a674";

        img.replaceWith(link);
    };

    card.appendChild(img);
}

        const title = document.createElement("h3");
        title.textContent = opera.title;

        const artist = document.createElement("p");
        artist.textContent = opera.artist_display
            || "Artista sconosciuto";
const detailsButton = document.createElement("button");

detailsButton.textContent = "Dettagli";

detailsButton.onclick = function () {
    mostraDettagli(opera);
};

card.append(title, artist, detailsButton);
results.appendChild(card);
    });

    mostraPaginazione();
}

function mostraPaginazione() {

    if (totalPages <= 1) return;

    const precedente = document.createElement("button");
    precedente.textContent = "Precedente";
    precedente.disabled = page === 1;

    precedente.onclick = function () {
        page--;
        cercaOpere();
    };

    const numero = document.createElement("span");
    numero.textContent = "Pagina " + page +
        " di " + totalPages;

    const successiva = document.createElement("button");
    successiva.textContent = "Successiva";
    successiva.disabled = page >= totalPages;

    successiva.onclick = function () {
        page++;
        cercaOpere();
    };

    pagination.append(
        precedente, numero, successiva
    );
}
const dialog = document.getElementById("artwork-details");

function mostraDettagli(opera) {

    const img = document.getElementById("detail-image");

    img.hidden = false;
    img.src = "images/" + opera.id + ".jpg";
    img.alt = opera.title;

    img.onerror = function () {
        img.hidden = true;
    };

    document.getElementById("detail-title")
        .textContent = opera.title;

    document.getElementById("detail-artist")
        .textContent = opera.artist_display
        || "Artista sconosciuto";

    document.getElementById("detail-date")
        .textContent = "Data: " +
        (opera.date_display || "Non disponibile");

    document.getElementById("detail-medium")
        .textContent = "Tecnica: " +
        (opera.medium_display || "Non disponibile");

    document.getElementById("detail-origin")
        .textContent = "Origine: " +
        (opera.place_of_origin || "Non disponibile");

    document.getElementById("detail-dimensions")
        .textContent = "Dimensioni: " +
        (opera.dimensions || "Non disponibili");

    document.getElementById("detail-credit")
        .textContent = "Crediti: " +
        (opera.credit_line || "Art Institute of Chicago");

    document.getElementById("detail-source")
        .href = "https://www.artic.edu/artworks/" + opera.id;

    dialog.showModal();
}

document.getElementById("close-details")
    .onclick = function () {
        dialog.close();
    };