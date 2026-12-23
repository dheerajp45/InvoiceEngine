import json,sys
r=json.load(open(sys.argv[1]))
print(r.pop("assets"))
for k,d in r.items():
    print("\n##",k,"sw",d["sw"],"/",d["W"],"sh",d["sh"],"targets",d["targets"],"lt44",d["lt44"],"inputs<16",d["smallInputs"],"/",d["inputs"],"errs",d["errors"])
    if k.endswith(("|mobile","|desktop")):print("h1",d["h1"]);print("font",d["fontPct"])
    print("under24",len(d["under"]),"fail",sum(u["fails"] for u in d["under"]),sorted({(u["n"],u["w"],u["h"],u["fails"]) for u in d["under"]})[:25])
    if d["over"]:print("over",d["over"][:4])
    if k.endswith(("|mobile","|desktop","|laptop")):print("atf",[(a["n"],a["w"],a["h"],a["y"]) for a in d["atf"]])
    if k.endswith("|mobile"):print("imgs",d["imgs"],"\nsvg",len(d["svg"]),"unlabelled-unhidden",sum(1 for s in d["svg"] if not s["hidden"] and not s["label"]),"bg",d["bg"],"\nicons",d["icons"],"meta",d["meta"])
