const form = document.getElementById("search-form");
const results = document.getElementById("results");
const statusText = document.getElementById("status");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const search = document.getElementById("search")
        .value.trim().toLowerCase();

    results.replaceChildren();
    statusText.textContent = "Caricamento...";

    let data;
    let locale = false;

    try {
        const url = new URL(
            "https://api.artic.edu/api/v1/artworks/search"
        );

        url.searchParams.set("q", search);
        url.searchParams.set("limit", "12");
        url.searchParams.set("query[term][is_public_domain]", "true");
        url.searchParams.set(
            "fields", "id,title,artist_display,image_id"
        );

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API non disponibile");
        }

        data = await response.json();

    } catch (error) {

        try {
            const response = await fetch("./artworks.json");

            if (!response.ok) {
                throw new Error("Catalogo non disponibile");
            }

            data = await response.json();

            data.data = data.data.filter(opera => {
                const titolo = opera.title || "";
                const artista = opera.artist_display || "";

                return (titolo + " " + artista)
                    .toLowerCase().includes(search);
            }).slice(0, 12);

            locale = true;

        } catch (error) {
            statusText.textContent = error.message;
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

            img.src = data.config.iiif_url +
                "/" + opera.image_id +
                "/full/843,/0/default.jpg";

            img.alt = opera.title;
            img.loading = "lazy";

           img.onerror = function () {

            img.onerror = function () {
            img.replaceWith(
            document.createTextNode(
                "Immagine non disponibile"
            )
        );
    };

    img.src = "images/" + opera.id + ".jpg";
};

            card.appendChild(img);
        }

        const title = document.createElement("h3");
        title.textContent = opera.title;

        const artist = document.createElement("p");
        artist.textContent = opera.artist_display
            || "Artista sconosciuto";

        card.append(title, artist);
        results.appendChild(card);
    });
});