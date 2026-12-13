import json, glob, os, itertools, sys
root=sys.argv[1]; errs=[]
course=json.load(open(f"{root}/content/course.json"))
ready=[l["id"] for u in course["units"] for l in u["lessons"] if l["status"]=="ready"]
DIAG={"nested-circles","neuron-bio","neuron-formal","turing-test","neural-network"}
VIS={"emoji-scene","keyfact","quote","comparison","timeline","diagram","flow","bars","table"}
def frange(a,b,s):
    x=a; out=[]
    while x<=b+1e-9: out.append(round(x,3)); x+=s
    return out
for lid in ready:
    p=f"{root}/content/lessons/{lid}.json"
    if not os.path.exists(p): errs.append(f"missing {p}"); continue
    L=json.load(open(p)); E=lambda m: errs.append(f"{lid}: {m}")
    for k in ["id","unitId","kind","title","subtitle","durationMin","xp","theory","practice","examples","quiz","goFurther"]:
        if k not in L: E(f"missing {k}")
    if L["id"]!=lid: E("id mismatch")
    for c in L["theory"]:
        v=c.get("visual")
        if v and v["kind"] not in VIS: E(f"bad visual {v['kind']}")
        if v and v["kind"]=="diagram" and v["diagram"] not in DIAG: E(f"bad diagram {v['diagram']}")
        if len(c["body"].split())>75: E(f"card {c['id']} long: {len(c['body'].split())} words")
    pr=L["practice"]; t=pr["type"]
    if t=="swipe-sort":
        assert all(c["answer"] in("left","right") for c in pr["cards"])
    elif t=="drag-to-bucket":
        b={x["id"] for x in pr["buckets"]}
        for it in pr["items"]:
            if it["bucket"] not in b: E(f"bad bucket {it}")
    elif t=="timeline-order":
        ys=[e["year"] for e in pr["events"]]
        if ys!=sorted(ys): E("timeline not sorted")
    elif t=="neuron-playground":
        W=frange(*pr["weightRange"],pr["step"]); T=frange(*pr["thresholdRange"],pr["step"])
        for ch in pr["challenges"]:
            ok=any(all((int(a*w1+b*w2>=th)==o) for a,b,o in ch["truthTable"]) for w1 in W for w2 in W for th in T)
            if ok==bool(ch.get("impossible")): E(f"challenge {ch['id']} solvable={ok} impossible={ch.get('impossible')}")
    elif t=="chat-judge":
        assert all(c["answer"] in("humain","machine") for c in pr["conversations"])
    elif t=="scenario":
        for st in pr["steps"]:
            if not any(c["quality"]=="best" for c in st["choices"]): E(f"scenario step {st['id']} has no best")
    elif t=="slider-explorer":
        if not 0<=pr["question"]["correctState"]<len(pr["states"]): E("slider correctState out of range")
        for stt in pr["states"]:
            for m in stt.get("metrics",[]):
                if m["value"]>m["max"]: E(f"metric over max {m}")
    else: E(f"unknown practice {t}")
    if L["unitId"]!=lid[:3]: E("unitId mismatch")
    for q in L["quiz"]["questions"]:
        if q["type"]=="mcq" and not 0<=q["answer"]<len(q["options"]): E(f"{q['id']} bad answer")
    ids=[q["id"] for q in L["quiz"]["questions"]]
    if len(ids)!=len(set(ids)): E("dup quiz ids")
    print(lid, t, len(L["theory"]),"cards", len(L["quiz"]["questions"]),"q")
print("ERRORS:",errs if errs else "none")
