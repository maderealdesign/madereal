#!/usr/bin/env python3
"""Join the two public Route Research frame downloads for offline inventory checks.

Source index: https://www.route.org.uk/data/llms.txt
Download frames.json and fixed-frames.json from https://www.route.org.uk/data/data/.
Supply the folder containing both files. Keep the raw downloads out of any web
publish folder. This creates a directory of measured locations, with no claims
about bookability, pricing or rights to distribute the result.
"""
import argparse
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
import re

FORMATS = {"6 sheet size": "D6", "48 sheet size": "D48"}
ENVIRONMENTS = {
    "Roadside (Inventory with a vehicular audience)": "Roadside",
    "Supermarket (exterior)": "Supermarket exterior",
    "Shopping centres (interior)": "Shopping centre interior",
    "Shopping centre (exterior)": "Shopping centre exterior",
    "Motorway service stations": "Motorway services",
    "Rail Station": "Rail station",
    "UndergroundStation-London": "London Underground",
}
OWNER_ALIASES = {
    "gb outdoor ltd": "GB Outdoor Ltd",
    "jcdecaux": "JCDecaux",
    "jcdecaux uk": "JCDecaux",
    "bauer media outdoor": "Bauer Media Outdoor",
    "bauer media outdoor uk": "Bauer Media Outdoor",
    "clear channel uk": "Bauer Media Outdoor",
    "clear channel": "Bauer Media Outdoor",
    "i-media advertising": "i-Media Advertising",
    "eom dooh ltd": "EOM DOOH LTD",
}
COMMON = ["FrameID", "BarbRegion_Name", "Conurbation_Name", "EnvironmentDescription",
          "MediaOwnerName", "Latitude", "Longitude"]
# Route records broad conurbations rather than towns. These four sites were
# individually checked in Colne, where the conurbation field is empty.
CHECKED_TOWNS = {k: "Colne" for k in ("1234852220", "1234852536", "2000204191", "2000357541")}

def read_source(path, required):
    content = path.read_bytes()
    d = json.loads(content)
    meta = {k: d[k] for k in ["release", "quarter"]}
    if not all(meta.values()):
        raise ValueError(f"{path} has no release identifier")
    cols = d["columns"]
    if len(cols) != len(set(cols)) or not set(COMMON+required).issubset(cols):
        raise ValueError(f"{path} has an incompatible schema")
    def records():
        seen = set()
        for fields in d["rows"]:
            if len(fields) != len(cols):
                raise ValueError(f"Invalid row in {path}")
            r = dict(zip(cols, fields))
            fid = r["FrameID"] = str(r["FrameID"])
            if not fid.isdecimal() or fid in seen:
                raise ValueError(f"Invalid or duplicate Frame ID {fid} in {path}")
            seen.add(fid)
            yield r
    return meta, hashlib.sha256(content).hexdigest(), records()

def clean(s):
    if not isinstance(s, str) or not s.strip():
        raise ValueError(f"Missing required field {s!r}")
    # Repair known double encoding in address strings. Retain supplier
    # abbreviations, alphanumeric site codes and direction information.
    for bad, good in (("Â\u00a0"," "), ("Â–","–"), ("Â’","’"), ("Ã©","é"), ("Ã‰","É")):
        s = s.replace(bad, good)
    s = re.sub(r",(?=[^\s\d])", ", ", s)
    return " ".join(s.split()).strip(", ")

def make_inventory(folder):
    release, all_hash, all_rows = read_source(folder/"frames.json", ["FrameTypeClassicDigital", "Postal_District"])
    digital = {}
    for r in all_rows:
        if r["FrameTypeClassicDigital"] == "Digital":
            digital[r["FrameID"]] = r
        elif r["FrameTypeClassicDigital"] != "Classic":
            raise ValueError(f"Unexpected frame type in {r['FrameID']}")
    fixed_release, fixed_hash, fixed_rows = read_source(folder/"fixed-frames.json", ["Address", "Dimension_Code_Description"])
    if fixed_release != release:
        raise ValueError("The two Route releases differ")
    records, owners, exceptions = [], OWNER_ALIASES.copy(), []
    for f in fixed_rows:
        fid = f["FrameID"]
        fmt = FORMATS.get(f["Dimension_Code_Description"])
        if not fmt or fid not in digital:
            continue
        r = digital[fid]
        if any(f[k] != r[k] for k in COMMON):
            raise ValueError(f"Conflicting metadata for {fid}")
        lat, lng = f["Latitude"], f["Longitude"]
        if not (math.isfinite(lat) and math.isfinite(lng) and 49.8 <= lat < 61 and -8.7 <= lng < 2.2):
            raise ValueError(f"Invalid GB location for {fid}")
        if round(lat,3) == lat and round(lng,3) == lng:
            exceptions.append(fid)
        owner = clean(f["MediaOwnerName"])
        provider = owners.setdefault(owner.casefold(), owner)
        district = clean(r["Postal_District"]).upper()
        if not re.fullmatch(r"[A-Z]{1,2}\d[A-Z0-9]?",district):
            raise ValueError(f"Invalid postal district {district} on {fid}")
        place = f["Conurbation_Name"]
        if not place or place == "No conurbation":
            place = CHECKED_TOWNS.get(fid, "") if district == "BB8" else ""
        env = clean(f["EnvironmentDescription"])
        records.append(dict(id=fid, format=fmt, provider=provider, address=clean(f["Address"]),
                            lat=lat, lng=lng, postcode=district, town=place,
                            region=clean(f["BarbRegion_Name"]), environment=ENVIRONMENTS.get(env, env)))
    if not records:
        raise ValueError("No matching digital frames")
    records.sort(key=lambda x: x["id"])
    points = Counter((r["lat"],r["lng"]) for r in records)
    meta = dict(**release, source="https://www.route.org.uk/data/llms.txt",
                sha256={"frames.json":all_hash,"fixed-frames.json":fixed_hash},
                frames=len(records), locations=len(points), maxFramesAtPoint=max(points.values()),
                formats=Counter(r["format"] for r in records),
                providers=Counter(r["provider"] for r in records),
                coordinatesWithAtMostThreeDecimals=exceptions)
    return records, meta

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder",type=Path,nargs="?",default=Path("."))
    parser.add_argument("--output",type=Path,default=Path("screens.json"))
    args = parser.parse_args()
    records, meta = make_inventory(args.folder)
    args.output.write_text(json.dumps(records,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    summary = json.dumps(meta,ensure_ascii=False,indent=2,sort_keys=True)
    args.output.with_suffix(".meta.json").write_text(summary+"\n",encoding="utf-8")
    print(summary)
