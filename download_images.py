import json
import time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlencode, unquote
from urllib.error import HTTPError

root = Path(__file__).resolve().parent
folder = root / "images"
folder.mkdir(exist_ok=True)

with open(root / "artworks.json", encoding="utf-8") as file:
    catalogo = json.load(file)

def request(url):
    req = Request(url, headers={
        "User-Agent": "ArtHub-School-Project/1.0"
    })
    return urlopen(req, timeout=30)

ids = " ".join(
    f'"{opera["id"]}"'
    for opera in catalogo["data"]
)

query = f"""
SELECT ?id ?image WHERE {{
    VALUES ?id {{ {ids} }}
    ?opera wdt:P4610 ?id ;
           wdt:P18 ?image .
}}
"""

url = "https://query.wikidata.org/sparql?" + urlencode({
    "query": query,
    "format": "json"
})

with request(url) as response:
    data = json.load(response)

for opera in data["results"]["bindings"]:

    id = opera["id"]["value"]
    path = folder / f"{id}.jpg"

    if path.exists():
        continue

    filename = unquote(
        opera["image"]["value"].split("/")[-1]
    )

    url = "https://commons.wikimedia.org/w/api.php?" + urlencode({
        "action": "query",
        "titles": "File:" + filename,
        "prop": "imageinfo",
        "iiprop": "url|extmetadata",
        "iiurlwidth": 800,
        "format": "json"
    })

    try:
        with request(url) as response:
            info = json.load(response)

        for result in info["query"]["pages"].values():

            if "imageinfo" not in result:
                continue

            image = result["imageinfo"][0]

            license = image.get("extmetadata", {}).get(
                "LicenseShortName", {}
            ).get("value", "")

            if license not in ("Public domain", "CC0", "PDM"):
                continue

            time.sleep(2)

            with request(image.get("thumburl", image["url"])) as response:
                if response.headers.get_content_type() == "image/jpeg":
                    path.write_bytes(response.read())

                    with open(root / "image_sources.txt", "a",
                              encoding="utf-8") as sources:
                        sources.write(
                            f"{id}: {image['descriptionurl']} - {license}\n"
                        )

                    print("Scaricata:", id)

    except HTTPError as error:
        print("Errore:", error.code)
        print("Retry-After:", error.headers.get("Retry-After"))

        if error.code in (403, 429):
            break

    time.sleep(15)

print("Operazione terminata.")