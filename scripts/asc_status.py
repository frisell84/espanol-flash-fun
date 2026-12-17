"""Print the App Store review status of the app (read-only), via the App Store Connect API.

Used by .github/workflows/app-store-status.yml. Needs env:
  ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 (key text) or ASC_KEY_P8_BASE64, BUNDLE_ID
Each line is also written as a GitHub notice so it shows on the check run.
"""

import base64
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


def get(path, **params):
    r = S.get(API + path, params=params)
    if r.status_code >= 400:
        sys.exit(f"GET {path} -> {r.status_code}\n{r.text}")
    return r.json()


def say(line):
    print(line)
    print(f"::notice title=App Store::{line}")


def main():
    apps = get("/apps", **{"filter[bundleId]": os.environ["BUNDLE_ID"]})["data"]
    if not apps:
        say("Ingen app med det Bundle ID:t hittades i App Store Connect.")
        return
    app = apps[0]
    say(f"App: {app['attributes']['name']} – https://apps.apple.com/se/app/id{app['id']}")

    versions = get(f"/apps/{app['id']}/appStoreVersions", limit=5)["data"]
    for v in versions:
        a = v["attributes"]
        say(f"Version {a['versionString']}: {a.get('appVersionState') or a.get('appStoreState')}")

    subs = get(f"/apps/{app['id']}/reviewSubmissions", limit=5, **{"filter[platform]": "IOS"})["data"]
    for s in subs:
        a = s["attributes"]
        say(f"Granskning skickad {a.get('submittedDate') or '-'}: {a.get('state')}")

    builds = get("/builds", limit=3, sort="-uploadedDate", **{"filter[app]": app["id"]})["data"]
    for b in builds:
        a = b["attributes"]
        say(f"Bygge {a['version']} ({a['uploadedDate'][:10]}): {a['processingState']}, utgånget={a.get('expired')}")
        d = get(f"/builds/{b['id']}/buildBetaDetail")["data"]["attributes"]
        say(f"Bygge {a['version']} TestFlight: intern={d.get('internalBuildState')}, extern={d.get('externalBuildState')}")
        r = S.get(f"{API}/builds/{b['id']}/betaAppReviewSubmission")
        sub = r.json().get("data") if r.ok else None
        if sub:
            say(f"Bygge {a['version']} betagranskning: {sub['attributes'].get('betaReviewState')}")

    # TestFlight groups and tester states (no names or e-mail addresses: the log is public).
    groups = get(f"/apps/{app['id']}/betaGroups", limit=20)["data"]
    for g in groups:
        a = g["attributes"]
        testers = get(f"/betaGroups/{g['id']}/betaTesters", limit=50)["data"]
        states = [t["attributes"].get("state") for t in testers]
        gb = get(f"/betaGroups/{g['id']}/builds", limit=10)["data"]
        say(
            f"TestFlight-grupp '{a['name']}': intern={a.get('isInternalGroup')}, "
            f"alla byggen={a.get('hasAccessToAllBuilds')}, byggen={[x['attributes']['version'] for x in gb]}, "
            f"testare={len(testers)} {states}, publik länk={a.get('publicLinkEnabled')}"
        )


if __name__ == "__main__":
    main()
