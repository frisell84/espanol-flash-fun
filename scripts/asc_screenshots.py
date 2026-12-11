"""Upload docs/screenshots/*.png to the App Store version via the App Store Connect API.

Used by .github/workflows/app-store-screenshots.yml. Needs env:
  ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 (key text) or ASC_KEY_P8_BASE64
  BUNDLE_ID, VERSION, LOCALE, DISPLAY_TYPE, REPLACE ("1" to delete existing screenshots first)
"""

import base64
import glob
import hashlib
import os
import sys
import time

import jwt
import requests

API = "https://api.appstoreconnect.apple.com/v1"


def token():
    key = os.environ.get("ASC_KEY_P8") or base64.b64decode(os.environ["ASC_KEY_P8_BASE64"]).decode()
    now = int(time.time())
    return jwt.encode(
        {"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1200, "aud": "appstoreconnect-v1"},
        key,
        algorithm="ES256",
        headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"},
    )


S = requests.Session()
S.headers["Authorization"] = f"Bearer {token()}"


def call(method, path, **kw):
    r = S.request(method, path if path.startswith("http") else API + path, **kw)
    if r.status_code >= 400:
        sys.exit(f"{method} {path} -> {r.status_code}\n{r.text}")
    return r.json() if r.content else {}


def main():
    bundle, version = os.environ["BUNDLE_ID"], os.environ["VERSION"]
    locale, display = os.environ["LOCALE"], os.environ["DISPLAY_TYPE"]

    app = call("GET", "/apps", params={"filter[bundleId]": bundle})["data"][0]
    print("App:", app["attributes"]["name"], app["id"])

    versions = call("GET", f"/apps/{app['id']}/appStoreVersions",
                    params={"filter[versionString]": version, "filter[platform]": "IOS"})["data"]
    ver = versions[0]
    print("Version:", version, ver["attributes"]["appStoreState"])

    locs = call("GET", f"/appStoreVersions/{ver['id']}/appStoreVersionLocalizations")["data"]
    loc = next((l for l in locs if l["attributes"]["locale"].lower().startswith(locale.lower())), None)
    if not loc:
        sys.exit(f"No localization for {locale}; found {[l['attributes']['locale'] for l in locs]}")
    print("Locale:", loc["attributes"]["locale"])

    sets = call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]
    sset = next((s for s in sets if s["attributes"]["screenshotDisplayType"] == display), None)
    if not sset:
        sset = call("POST", "/appScreenshotSets", json={"data": {
            "type": "appScreenshotSets",
            "attributes": {"screenshotDisplayType": display},
            "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"]}}},
        }})["data"]
        print("Created screenshot set", display)

    existing = call("GET", f"/appScreenshotSets/{sset['id']}/appScreenshots")["data"]
    if existing and os.environ.get("REPLACE") != "1":
        print(f"{len(existing)} screenshots already there; set REPLACE=1 to replace them.")
        return
    for shot in existing:
        call("DELETE", f"/appScreenshots/{shot['id']}")
        print("Deleted", shot["attributes"]["fileName"])

    for path in sorted(glob.glob("docs/screenshots/*.png")):
        data = open(path, "rb").read()
        name = os.path.basename(path)
        shot = call("POST", "/appScreenshots", json={"data": {
            "type": "appScreenshots",
            "attributes": {"fileName": name, "fileSize": len(data)},
            "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": sset["id"]}}},
        }})["data"]
        for op in shot["attributes"]["uploadOperations"]:
            chunk = data[op["offset"]: op["offset"] + op["length"]]
            headers = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
            r = requests.request(op["method"], op["url"], data=chunk, headers=headers)
            r.raise_for_status()
        call("PATCH", f"/appScreenshots/{shot['id']}", json={"data": {
            "type": "appScreenshots", "id": shot["id"],
            "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()},
        }})
        print("Uploaded", name)


if __name__ == "__main__":
    main()
