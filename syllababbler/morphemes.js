const MORPHEMES = {
  // ---------- PREFIXES ----------
  prefixes: [
    // Greek
    { form: "a", meaning: "without, not", origin: "gk", variants: ["an"], tags: ["absence","negation","lack","void","not"] },
    { form: "amphi", meaning: "both, around", origin: "gk", variants: ["amph"], tags: ["both","around","dual","double"] },
    { form: "ana", meaning: "up, back, again", origin: "gk", variants: ["an"], tags: ["up","back","again","return","reversal"] },
    { form: "anti", meaning: "against, opposite", origin: "gk", variants: ["ant"], tags: ["against","opposite","counter","resistance","reverse"] },
    { form: "apo", meaning: "from, away", origin: "gk", variants: ["aph"], tags: ["away","from","separation","departure"] },
    { form: "cata", meaning: "down, against", origin: "gk", variants: ["kata","cat"], tags: ["down","collapse","fall","against"] },
    { form: "dia", meaning: "through, across", origin: "gk", variants: ["di"], tags: ["through","across","between","passage"] },
    { form: "dys", meaning: "bad, difficult", origin: "gk", variants: ["dis"], tags: ["bad","broken","difficult","disorder","fault"] },
    { form: "ecto", meaning: "outside, external", origin: "gk", variants: ["ect","exo","ex"], tags: ["outside","external","outer"] },
    { form: "en", meaning: "in, within", origin: "gk", variants: ["em","endo","ento"], tags: ["in","within","inside","internal"] },
    { form: "epi", meaning: "upon, over, after", origin: "gk", variants: ["ep","eph"], tags: ["upon","over","surface","above","after"] },
    { form: "eu", meaning: "good, well, true", origin: "gk", variants: [], tags: ["good","well","true","right","beauty"] },
    { form: "hyper", meaning: "over, excessive", origin: "gk", variants: ["hyp"], tags: ["over","excess","beyond","too much","extreme"] },
    { form: "hypo", meaning: "under, beneath", origin: "gk", variants: ["hyp"], tags: ["under","beneath","below","deficiency","sub"] },
    { form: "meta", meaning: "beyond, change", origin: "gk", variants: ["met","meth"], tags: ["beyond","change","transformation","self-reference","after"] },
    { form: "para", meaning: "beside, beyond", origin: "gk", variants: ["par"], tags: ["beside","alongside","beyond","near","abnormal"] },
    { form: "peri", meaning: "around, about", origin: "gk", variants: [], tags: ["around","surrounding","about","near"] },
    { form: "pro", meaning: "before, forward", origin: "gk", variants: [], tags: ["before","forward","ahead","favor","forth"] },
    { form: "syn", meaning: "together, with", origin: "gk", variants: ["sym","syl","sys","sy"], tags: ["together","with","union","join","fusion","collective"] },
    { form: "tele", meaning: "distant, far", origin: "gk", variants: ["tel"], tags: ["distant","far","remote","end","goal"] },
    { form: "auto", meaning: "self", origin: "gk", variants: ["aut"], tags: ["self","automatic","own","alone"] },
    { form: "allo", meaning: "other, different", origin: "gk", variants: ["all"], tags: ["other","different","alternate","variant"] },
    { form: "homo", meaning: "same", origin: "gk", variants: ["hom"], tags: ["same","identical","alike","uniform"] },
    { form: "hetero", meaning: "different, other", origin: "gk", variants: ["heter"], tags: ["different","mixed","varied","other"] },
    { form: "iso", meaning: "equal", origin: "gk", variants: [], tags: ["equal","same","balance","equivalent"] },
    { form: "mono", meaning: "one, single", origin: "gk", variants: ["mon"], tags: ["one","single","alone","sole"] },
    { form: "poly", meaning: "many", origin: "gk", variants: [], tags: ["many","multiple","much","plural"] },
    { form: "macro", meaning: "large, long", origin: "gk", variants: ["macr"], tags: ["large","big","long","great"] },
    { form: "micro", meaning: "small", origin: "gk", variants: ["micr"], tags: ["small","tiny","minute","little"] },
    { form: "neo", meaning: "new", origin: "gk", variants: ["ne"], tags: ["new","recent","novel","fresh"] },
    { form: "palaeo", meaning: "old, ancient", origin: "gk", variants: ["paleo","palae"], tags: ["old","ancient","past","primitive"] },
    { form: "pan", meaning: "all, every", origin: "gk", variants: ["pant","panto"], tags: ["all","every","whole","total","universal"] },
    { form: "proto", meaning: "first, original", origin: "gk", variants: ["prot"], tags: ["first","original","primary","earliest"] },
    { form: "crypto", meaning: "hidden, secret", origin: "gk", variants: ["crypt"], tags: ["hidden","secret","concealed","obscure"] },
    { form: "pseudo", meaning: "false, fake", origin: "gk", variants: ["pseud"], tags: ["false","fake","pretend","spurious"] },

    // Latin
    { form: "ab", meaning: "away from", origin: "la", variants: ["abs","a"], tags: ["away","from","off","separation"] },
    { form: "ad", meaning: "to, toward", origin: "la", variants: ["ac","af","ag","al","ap","ar","as","at","a"], tags: ["to","toward","approach","addition"] },
    { form: "ante", meaning: "before", origin: "la", variants: ["ant"], tags: ["before","prior","front","preceding"] },
    { form: "circum", meaning: "around", origin: "la", variants: ["circu"], tags: ["around","circular","about","surrounding"] },
    { form: "co", meaning: "with, together", origin: "la", variants: ["com","con","col","cor"], tags: ["with","together","joint","co"] },
    { form: "contra", meaning: "against, opposite", origin: "la", variants: ["contro","counter"], tags: ["against","opposite","contrary","counter"] },
    { form: "de", meaning: "down, away, reverse", origin: "la", variants: [], tags: ["down","remove","reverse","reduction","off"] },
    { form: "dis", meaning: "apart, not", origin: "la", variants: ["di","dif"], tags: ["apart","not","reversal","separation","negation"] },
    { form: "ex", meaning: "out, former", origin: "la", variants: ["e","ef","ec"], tags: ["out","former","outward","exit","emergence"] },
    { form: "extra", meaning: "beyond, outside", origin: "la", variants: ["extro"], tags: ["beyond","outside","extra","additional"] },
    { form: "in", meaning: "in, into / not", origin: "la", variants: ["im","il","ir"], tags: ["in","into","inward","not","negation"] },
    { form: "inter", meaning: "between, among", origin: "la", variants: ["intel"], tags: ["between","among","mutual","inter","reciprocal"] },
    { form: "intra", meaning: "within, inside", origin: "la", variants: ["intro"], tags: ["within","inside","internal","inner"] },
    { form: "ob", meaning: "against, toward", origin: "la", variants: ["oc","of","op","o"], tags: ["against","toward","blocking","obstacle"] },
    { form: "per", meaning: "through, thoroughly", origin: "la", variants: [], tags: ["through","thorough","completely","permeation"] },
    { form: "post", meaning: "after, behind", origin: "la", variants: [], tags: ["after","behind","later","subsequent"] },
    { form: "prae", meaning: "before, in front", origin: "la", variants: ["pre"], tags: ["before","front","pre","prior","anticipation"] },
    { form: "preter", meaning: "past, beyond", origin: "la", variants: [], tags: ["past","beyond","exceeding"] },
    { form: "re", meaning: "again, back", origin: "la", variants: ["red"], tags: ["again","back","return","repeat","restore","recursion"] },
    { form: "retro", meaning: "backward", origin: "la", variants: [], tags: ["backward","back","past","retro"] },
    { form: "se", meaning: "apart, aside", origin: "la", variants: ["sed"], tags: ["apart","aside","separation","without"] },
    { form: "sub", meaning: "under, below", origin: "la", variants: ["suc","suf","sug","sup","sus","su"], tags: ["under","below","sub","beneath","secondary"] },
    { form: "super", meaning: "above, over", origin: "la", variants: ["supra","sur"], tags: ["above","over","super","beyond","excess"] },
    { form: "trans", meaning: "across, beyond", origin: "la", variants: ["tran","tra"], tags: ["across","beyond","through","transfer","change"] },
    { form: "ultra", meaning: "beyond, extreme", origin: "la", variants: [], tags: ["beyond","extreme","ultra","excessive"] },
    { form: "uni", meaning: "one", origin: "la", variants: ["un"], tags: ["one","single","unity","unified"] },
    { form: "ambi", meaning: "both", origin: "la", variants: ["amb"], tags: ["both","two","dual","ambiguous"] },
    { form: "bi", meaning: "two", origin: "la", variants: ["bin","bis"], tags: ["two","double","twice","pair"] },
    { form: "multi", meaning: "many", origin: "la", variants: ["mult"], tags: ["many","multiple","much"] },
    { form: "omni", meaning: "all", origin: "la", variants: ["omn"], tags: ["all","every","total","universal"] },
    { form: "semi", meaning: "half, partly", origin: "la", variants: ["sem"], tags: ["half","partial","semi","partly"] },
    { form: "vice", meaning: "in place of", origin: "la", variants: ["vic"], tags: ["place","deputy","substitute","instead"] },
    { form: "non", meaning: "not", origin: "la", variants: [], tags: ["not","negation","absence","without"] },
    { form: "mal", meaning: "bad, ill", origin: "la", variants: ["male"], tags: ["bad","ill","wrong","evil","poor"] }
  ],

  // ---------- ROOTS ----------
  roots: [
    // Greek roots
    { form: "log", meaning: "word, reason, study", origin: "gk", variants: ["logo","logy","logue","leg"], tags: ["word","language","reason","study","logic","discourse","speech"] },
    { form: "graph", meaning: "write, draw, record", origin: "gk", variants: ["gram","grapho"], tags: ["write","writing","draw","record","mark","inscription","letter"] },
    { form: "phon", meaning: "sound, voice", origin: "gk", variants: ["phono","phone","phthong"], tags: ["sound","voice","audio","noise","tone","acoustic","speech"] },
    { form: "morph", meaning: "form, shape", origin: "gk", variants: ["morpho"], tags: ["form","shape","structure","transformation","figure"] },
    { form: "phos", meaning: "light", origin: "gk", variants: ["phot","photo","phosph"], tags: ["light","glow","illumination","bright","radiance"] },
    { form: "chron", meaning: "time", origin: "gk", variants: ["chrono"], tags: ["time","duration","temporal","clock","period"] },
    { form: "top", meaning: "place", origin: "gk", variants: ["topo"], tags: ["place","location","site","position","space","ground"] },
    { form: "cosm", meaning: "world, order", origin: "gk", variants: ["cosmo"], tags: ["world","universe","order","cosmos","arrangement"] },
    { form: "the", meaning: "god", origin: "gk", variants: ["theo"], tags: ["god","divine","sacred","deity","worship","religion"] },
    { form: "psych", meaning: "soul, mind", origin: "gk", variants: ["psycho"], tags: ["soul","mind","spirit","psyche","mental","consciousness"] },
    { form: "anthrop",meaning: "human", origin: "gk", variants: ["anthropo"], tags: ["human","person","people","mankind","folk"] },
    { form: "bio", meaning: "life", origin: "gk", variants: ["bi"], tags: ["life","living","organism","vital","alive"] },
    { form: "gen", meaning: "birth, origin, kind", origin: "gk", variants: ["gene","geno","gon"], tags: ["birth","origin","creation","kind","generation","produce","seed"] },
    { form: "path", meaning: "feeling, suffering", origin: "gk", variants: ["patho","pathy"], tags: ["feeling","suffering","disease","emotion","sympathy"] },
    { form: "phil", meaning: "love, fondness", origin: "gk", variants: ["philo","phile"], tags: ["love","fondness","affinity","attraction","liking"] },
    { form: "phob", meaning: "fear", origin: "gk", variants: ["phobo","phobia"], tags: ["fear","dread","aversion","phobia"] },
    { form: "soph", meaning: "wisdom", origin: "gk", variants: ["sopho"], tags: ["wisdom","knowledge","wise","learning"] },
    { form: "tech", meaning: "art, skill, craft", origin: "gk", variants: ["techn","techno"], tags: ["art","skill","craft","technique","technology","making"] },
    { form: "poie", meaning: "make, create", origin: "gk", variants: ["poi","poet"], tags: ["make","create","compose","poetry","production"] },
    { form: "dyn", meaning: "power, force", origin: "gk", variants: ["dynam","dynamo"], tags: ["power","force","energy","strength","dynamic"] },
    { form: "kine", meaning: "movement", origin: "gk", variants: ["kine","cine","kinet","kin"], tags: ["movement","motion","moving","kinetic","activity"] },
    { form: "scop", meaning: "look, observe", origin: "gk", variants: ["scope","skop"], tags: ["look","observe","watch","examine","view","scope"] },
    { form: "phan", meaning: "appear, show", origin: "gk", variants: ["phen","phant","phen"], tags: ["appear","show","phenomenon","manifest","apparition","reveal"] },
    { form: "gno", meaning: "know", origin: "gk", variants: ["gnos","gnost"], tags: ["know","knowledge","recognition","understanding"] },
    { form: "mne", meaning: "memory", origin: "gk", variants: ["mnem","mnemo","mnes"], tags: ["memory","remember","recall","retention","recollection"] },
    { form: "arch", meaning: "rule, origin, chief", origin: "gk", variants: ["arche","archi","archeo"], tags: ["rule","origin","chief","ancient","beginning","principle","authority"] },
    { form: "dem", meaning: "people", origin: "gk", variants: ["demo"], tags: ["people","public","population","crowd","democracy","civic"] },
    { form: "poli", meaning: "city", origin: "gk", variants: ["polis","polit"], tags: ["city","state","civic","political","urban","municipal"] },
    { form: "aesth", meaning: "sensation, perceive", origin: "gk", variants: ["esth","aesthe"], tags: ["sensation","perception","feeling","beauty","aesthetic","sense"] },
    { form: "chrom", meaning: "color", origin: "gk", variants: ["chromo","chroma"], tags: ["color","hue","chroma","pigment","tint"] },
    { form: "hydr", meaning: "water", origin: "gk", variants: ["hydro"], tags: ["water","fluid","liquid","wet","aquatic"] },
    { form: "geo", meaning: "earth", origin: "gk", variants: ["ge"], tags: ["earth","ground","land","terrain","soil"] },
    { form: "aer", meaning: "air", origin: "gk", variants: ["aero","air"], tags: ["air","atmosphere","wind","gas","sky"] },
    { form: "pyr", meaning: "fire", origin: "gk", variants: ["pyro"], tags: ["fire","heat","flame","burning"] },
    { form: "neur", meaning: "nerve", origin: "gk", variants: ["neuro"], tags: ["nerve","neural","brain","network","wiring"] },
    { form: "cyt", meaning: "cell", origin: "gk", variants: ["cyto","cyte"], tags: ["cell","container","unit","cavity"] },
    { form: "haem", meaning: "blood", origin: "gk", variants: ["hem","haemo","hemo"], tags: ["blood","vital fluid"] },
    { form: "derm", meaning: "skin", origin: "gk", variants: ["dermo","dermat"], tags: ["skin","surface","covering","layer"] },
    { form: "phyt", meaning: "plant, growth", origin: "gk", variants: ["phyto","phyte"], tags: ["plant","growth","vegetation","flora"] },
    { form: "zo", meaning: "animal, life", origin: "gk", variants: ["zoo","zoa"], tags: ["animal","creature","life","beast","fauna"] },
    { form: "lith", meaning: "stone", origin: "gk", variants: ["litho"], tags: ["stone","rock","mineral","hard","monument"] },
    { form: "metr", meaning: "measure", origin: "gk", variants: ["meter","metro","metr"], tags: ["measure","metric","measurement","gauge","quantity"] },
    { form: "gram", meaning: "letter, written", origin: "gk", variants: ["gramm"], tags: ["letter","written","record","weight","mark"] },
    { form: "crat", meaning: "power, rule", origin: "gk", variants: ["cracy","crac"], tags: ["power","rule","government","authority","strength"] },
    { form: "erg", meaning: "work, energy", origin: "gk", variants: ["ergo","urg"], tags: ["work","energy","labor","action","function"] },
    { form: "rhe", meaning: "flow", origin: "gk", variants: ["rheo","rrh"], tags: ["flow","stream","current","discharge"] },
    { form: "stas", meaning: "standing, stoppage", origin: "gk", variants: ["stat","stasis","sta"], tags: ["standing","stable","stop","balance","equilibrium","static"] },
    { form: "tax", meaning: "arrangement, order", origin: "gk", variants: ["taxo","taxi","tact"], tags: ["arrangement","order","classification","ranking","sequence"] },
    { form: "sem", meaning: "sign, meaning", origin: "gk", variants: ["semio","sema","semat"], tags: ["sign","meaning","signal","semantic","symbol","mark"] },
    { form: "icon", meaning: "image, likeness", origin: "gk", variants: ["icono"], tags: ["image","likeness","icon","picture","representation"] },
    { form: "myth", meaning: "story, myth", origin: "gk", variants: ["mytho"], tags: ["story","myth","legend","narrative","tale"] },
    { form: "harm", meaning: "fitting, joining", origin: "gk", variants: ["harmo","harmon"], tags: ["harmony","fit","join","concord","music","agreement"] },
    { form: "rhythm", meaning: "measured flow", origin: "gk", variants: ["rhyth","rhythmo"], tags: ["rhythm","flow","beat","cadence","pulse","measure"] },
    { form: "melo", meaning: "song, music", origin: "gk", variants: ["mel","melos"], tags: ["song","music","melody","tune","singing"] },
    { form: "chor", meaning: "dance, chorus", origin: "gk", variants: ["choro","chore"], tags: ["dance","chorus","group","movement","choir"] },

    // Latin roots
    { form: "voc", meaning: "voice, call", origin: "la", variants: ["voca","voke","vok"], tags: ["voice","call","speak","summon","vocal"] },
    { form: "verb", meaning: "word", origin: "la", variants: ["verbo"], tags: ["word","verbal","speech","term"] },
    { form: "dict", meaning: "say, speak", origin: "la", variants: ["dic","dicta"], tags: ["say","speak","tell","declare","command","word"] },
    { form: "scrib", meaning: "write", origin: "la", variants: ["script","scrip"], tags: ["write","writing","script","record","text"] },
    { form: "lect", meaning: "read, choose", origin: "la", variants: ["leg","lig","lex"], tags: ["read","choose","gather","select","collect","law","reading"] },
    { form: "loqu", meaning: "speak", origin: "la", variants: ["locu","loc"], tags: ["speak","talk","speech","eloquent","conversation"] },
    { form: "nomen", meaning: "name", origin: "la", variants: ["nomin","nom"], tags: ["name","naming","title","designation","noun"] },
    { form: "sign", meaning: "mark, sign", origin: "la", variants: ["signi"], tags: ["sign","mark","signal","symbol","indication"] },
    { form: "form", meaning: "shape", origin: "la", variants: ["forma"], tags: ["form","shape","figure","structure","mold","pattern"] },
    { form: "struct", meaning: "build", origin: "la", variants: ["stru"], tags: ["build","structure","construct","arrangement","frame"] },
    { form: "fact", meaning: "make, do", origin: "la", variants: ["fac","fic","fect","fy"], tags: ["make","do","produce","create","manufacture","build"] },
    { form: "gener", meaning: "produce, kind", origin: "la", variants: ["gen","genit"], tags: ["produce","generate","kind","origin","birth","create"] },
    { form: "loc", meaning: "place", origin: "la", variants: ["loco","local"], tags: ["place","location","site","position","locale","local"] },
    { form: "terr", meaning: "land, earth", origin: "la", variants: ["terra","territ"], tags: ["land","earth","ground","territory","soil"] },
    { form: "urb", meaning: "city", origin: "la", variants: ["urba","urban"], tags: ["city","urban","town","municipal","civic"] },
    { form: "civ", meaning: "citizen, city", origin: "la", variants: ["civi","civil"], tags: ["citizen","city","civic","civil","public","community"] },
    { form: "domus", meaning: "house, home", origin: "la", variants: ["dom","domi","domest"], tags: ["house","home","domestic","dwelling","household"] },
    { form: "aqua", meaning: "water", origin: "la", variants: ["aqu","aque"], tags: ["water","fluid","liquid","aquatic"] },
    { form: "luc", meaning: "light", origin: "la", variants: ["lux","lumin","lumen"], tags: ["light","bright","illumination","clarity","shine"] },
    { form: "temp", meaning: "time", origin: "la", variants: ["tempor","tempo"], tags: ["time","temporal","duration","period","tempo","season"] },
    { form: "mort", meaning: "death", origin: "la", variants: ["morti","mors"], tags: ["death","mortal","dying","fatal","end"] },
    { form: "vit", meaning: "life", origin: "la", variants: ["viv","vita","viva"], tags: ["life","living","vital","alive","lively"] },
    { form: "corp", meaning: "body", origin: "la", variants: ["corpor","corpus"], tags: ["body","corporate","physical","mass","material"] },
    { form: "mens", meaning: "mind", origin: "la", variants: ["ment","menta"], tags: ["mind","mental","thought","intellect","reason"] },
    { form: "cogn", meaning: "know", origin: "la", variants: ["cogni","gnos","cognit"], tags: ["know","knowledge","recognition","cognition","awareness"] },
    { form: "sci", meaning: "know", origin: "la", variants: ["scio","scien"], tags: ["know","knowledge","science","understanding"] },
    { form: "sens", meaning: "feel, perceive", origin: "la", variants: ["sent","senti"], tags: ["feel","sense","perception","sensation","emotion"] },
    { form: "vid", meaning: "see", origin: "la", variants: ["vis","visi","view"], tags: ["see","sight","vision","view","look","watch"] },
    { form: "aud", meaning: "hear", origin: "la", variants: ["audi","audio"], tags: ["hear","listen","sound","audio","hearing"] },
    { form: "tang", meaning: "touch", origin: "la", variants: ["tact","tang","tig"], tags: ["touch","contact","tactile","feel"] },
    { form: "mov", meaning: "move", origin: "la", variants: ["mot","mob","mov"], tags: ["move","motion","movement","motor","mobile"] },
    { form: "flu", meaning: "flow", origin: "la", variants: ["flux","fluc","fluv"], tags: ["flow","fluid","flux","stream","current"] },
    { form: "ten", meaning: "hold, stretch", origin: "la", variants: ["tain","tent","tin"], tags: ["hold","keep","stretch","tension","contain","maintain"] },
    { form: "duc", meaning: "lead", origin: "la", variants: ["duct","duce"], tags: ["lead","conduct","guide","bring","produce","channel"] },
    { form: "ten2", meaning: "stretch, thin", origin: "la", variants: ["tenu","tend","tens"], tags: ["thin","stretch","tend","extend","tension"] },
    { form: "ver", meaning: "true", origin: "la", variants: ["veri","vera"], tags: ["true","truth","real","verify","genuine"] },
    { form: "fid", meaning: "faith, trust", origin: "la", variants: ["fide","fed"], tags: ["faith","trust","belief","loyalty","confidence"] },
    { form: "leg", meaning: "law", origin: "la", variants: ["legi","legis","legal"], tags: ["law","legal","statute","rule","legislation"] },
    { form: "jur", meaning: "law, oath, right", origin: "la", variants: ["juris","jus","jud"], tags: ["law","right","oath","justice","judge","legal"] },
    { form: "pop", meaning: "people", origin: "la", variants: ["popul","publ","pub"], tags: ["people","public","population","popular","crowd"] },
    { form: "reg", meaning: "rule, king", origin: "la", variants: ["rect","reig","regi"], tags: ["rule","king","govern","direct","regulate","right","straight"] },
    { form: "pot", meaning: "power, able", origin: "la", variants: ["poss","poten"], tags: ["power","able","capacity","potential","might"] },
    { form: "val", meaning: "strength, worth", origin: "la", variants: ["vail","valu"], tags: ["strength","worth","value","power","valid"] },
    { form: "fort", meaning: "strong", origin: "la", variants: ["forti","force","forc"], tags: ["strong","force","power","strength","fortify"] },
    { form: "firm", meaning: "firm, strong", origin: "la", variants: ["firma"], tags: ["firm","strong","stable","solid","steady"] },
    { form: "lib", meaning: "free, book", origin: "la", variants: ["liber","libr"], tags: ["free","freedom","liberty","book","independent"] },
    { form: "aequ", meaning: "equal, even", origin: "la", variants: ["equ","equi","aequi"], tags: ["equal","even","fair","balance","equivalent","level"] },
    { form: "magn", meaning: "great, large", origin: "la", variants: ["magni","maj","max"], tags: ["great","large","big","magnificent","major","grand"] },
    { form: "min", meaning: "small, less", origin: "la", variants: ["mini","minu","minor"], tags: ["small","less","minor","diminish","minimum","reduce"] },
    { form: "plen", meaning: "full", origin: "la", variants: ["pleni","plet","plere"], tags: ["full","complete","fill","plenty","abundance"] },
    { form: "vac", meaning: "empty", origin: "la", variants: ["vacu","van","void"], tags: ["empty","void","vacant","hollow","vacuum"] },
    { form: "sol", meaning: "alone, sun, whole", origin: "la", variants: ["soli","solo"], tags: ["alone","sole","single","sun","solitary","whole"] },
    { form: "junct", meaning: "join", origin: "la", variants: ["junc","join","jug"], tags: ["join","connect","junction","link","unite","couple"] },
    { form: "greg", meaning: "flock, gather", origin: "la", variants: ["grega"], tags: ["flock","gather","group","herd","collective","crowd"] },
    { form: "fract", meaning: "break", origin: "la", variants: ["frag","frang","fring"], tags: ["break","fracture","fragment","shatter","split"] },
    { form: "rupt", meaning: "break, burst", origin: "la", variants: ["rupture","rup"], tags: ["break","burst","rupture","disrupt","interrupt"] },
    { form: "sect", meaning: "cut", origin: "la", variants: ["sec","seg"], tags: ["cut","section","divide","segment","separate"] },
    { form: "und", meaning: "wave", origin: "la", variants: ["unda","ound"], tags: ["wave","flood","undulate","surge","abundance"] },
    { form: "son", meaning: "sound", origin: "la", variants: ["soni","sono","soun"], tags: ["sound","sonic","resonance","noise","tone","audio"] },
    { form: "lingu", meaning: "tongue, language", origin: "la", variants: ["lingua","langu"], tags: ["tongue","language","speech","linguistic","words"] },
    { form: "anim", meaning: "soul, breath, life", origin: "la", variants: ["anima","animo"], tags: ["soul","breath","life","spirit","mind","animate"] },
    { form: "spir", meaning: "breathe, spirit", origin: "la", variants: ["spiro","spira"], tags: ["breathe","spirit","breath","air","inspiration"] },
    { form: "grad", meaning: "step, go", origin: "la", variants: ["gress","gred"], tags: ["step","go","walk","progress","degree","gradient"] },
    { form: "ven", meaning: "come", origin: "la", variants: ["vent","veni"], tags: ["come","arrive","approach","event","convene"] },
    { form: "cur", meaning: "run, care", origin: "la", variants: ["curr","curs","cours"], tags: ["run","flow","course","current","care","running"] },
    { form: "ord", meaning: "order, row", origin: "la", variants: ["ordin","ordo"], tags: ["order","arrangement","rank","sequence","ordinal"] },
    { form: "norm", meaning: "rule, standard", origin: "la", variants: ["norma"], tags: ["rule","standard","norm","pattern","measure"] },
    { form: "centr", meaning: "center", origin: "la", variants: ["centro","center"], tags: ["center","middle","core","central","hub"] },
    { form: "later", meaning: "side", origin: "la", variants: ["latero","lateral"], tags: ["side","lateral","edge","flank"] },
    { form: "medi", meaning: "middle", origin: "la", variants: ["media","medio"], tags: ["middle","mediate","medium","between","intermediate","media"] },
    { form: "fin", meaning: "end, limit", origin: "la", variants: ["fini","finis"], tags: ["end","limit","finish","boundary","final","finite"] },
    { form: "cap", meaning: "take, head", origin: "la", variants: ["capit","cip","cept","ceive"], tags: ["take","seize","capture","head","capital","receive","hold"] },
    { form: "ped", meaning: "foot", origin: "la", variants: ["pedi","pod"], tags: ["foot","walk","pedal","base"] },
    { form: "man", meaning: "hand", origin: "la", variants: ["manu","mani"], tags: ["hand","manual","handle","make","manipulate"] }
  ],

  // ---------- SUFFIXES ----------
  suffixes: [
    // Greek
    { form: "logy", meaning: "study of", origin: "gk", variants: ["ology","ologie"], tags: ["study","science","discourse","field"] },
    { form: "graphy", meaning: "writing about", origin: "gk", variants: ["ography"], tags: ["writing","recording","description","field"] },
    { form: "graph", meaning: "device that records", origin: "gk", variants: ["gram"], tags: ["device","record","instrument","writing"] },
    { form: "phone", meaning: "sound, voice", origin: "gk", variants: ["phon"], tags: ["sound","voice","instrument"] },
    { form: "scope", meaning: "instrument to view", origin: "gk", variants: [], tags: ["view","instrument","observe","device"] },
    { form: "meter", meaning: "measuring device", origin: "gk", variants: ["metre"], tags: ["measure","device","instrument","gauge"] },
    { form: "ics", meaning: "art, science of", origin: "gk", variants: ["ic","tics"], tags: ["science","study","practice","field"] },
    { form: "ism", meaning: "doctrine, practice", origin: "gk", variants: ["asm"], tags: ["doctrine","belief","practice","system","movement"] },
    { form: "ist", meaning: "one who practices", origin: "gk", variants: ["yst"], tags: ["person","practitioner","agent","one who"] },
    { form: "oid", meaning: "resembling", origin: "gk", variants: ["oidal"], tags: ["resembling","like","form","shape"] },
    { form: "osis", meaning: "process, condition", origin: "gk", variants: ["sis","esis"], tags: ["process","condition","state","action"] },
    { form: "itis", meaning: "inflammation", origin: "gk", variants: [], tags: ["inflammation","condition","disease"] },
    { form: "phobia", meaning: "fear of", origin: "gk", variants: ["phobe"], tags: ["fear","aversion","dread"] },
    { form: "philia", meaning: "love of", origin: "gk", variants: ["phile","phily"], tags: ["love","affinity","attraction"] },
    { form: "cracy", meaning: "rule by", origin: "gk", variants: ["crat"], tags: ["rule","government","power","authority"] },
    { form: "archy", meaning: "rule, government", origin: "gk", variants: ["arch"], tags: ["rule","government","order","authority"] },
    { form: "gon", meaning: "angle, figure", origin: "gk", variants: ["gonal"], tags: ["angle","figure","shape","sided"] },
    { form: "naut", meaning: "voyager, sailor", origin: "gk", variants: ["nautic"], tags: ["voyager","sailor","traveler","explorer"] },
    { form: "y", meaning: "state, quality of", origin: "gk", variants: [], tags: ["state","quality","condition"] },

    // Latin
    { form: "tion", meaning: "act, state of", origin: "la", variants: ["sion","ation","ition"], tags: ["act","state","process","condition","result"] },
    { form: "ment", meaning: "result, means", origin: "la", variants: ["mentum"], tags: ["result","means","state","instrument","action"] },
    { form: "ance", meaning: "quality, state", origin: "la", variants: ["ence","ancy","ency"], tags: ["quality","state","condition","action"] },
    { form: "ure", meaning: "act, result", origin: "la", variants: ["ature","iture"], tags: ["act","result","process","state"] },
    { form: "or", meaning: "one who, state", origin: "la", variants: ["er","ator"], tags: ["agent","one who","doer","state"] },
    { form: "arium", meaning: "place for", origin: "la", variants: ["aria","ary","arry"], tags: ["place","location","container","receptacle"] },
    { form: "orium", meaning: "place for", origin: "la", variants: ["ory","oria"], tags: ["place","location","room","space"] },
    { form: "itude", meaning: "quality, state", origin: "la", variants: ["tude"], tags: ["quality","state","condition","degree"] },
    { form: "ity", meaning: "quality, state", origin: "la", variants: ["ety","ty"], tags: ["quality","state","condition","character"] },
    { form: "ous", meaning: "full of", origin: "la", variants: ["ose","eous","ious"], tags: ["full of","having","characterized by"] },
    { form: "al", meaning: "relating to", origin: "la", variants: ["ial","eal"], tags: ["relating to","pertaining","characteristic"] },
    { form: "ive", meaning: "tending to", origin: "la", variants: ["ative","itive"], tags: ["tending","inclined","nature","function"] },
    { form: "able", meaning: "capable of", origin: "la", variants: ["ible","ble"], tags: ["capable","able","worthy","possible"] },
    { form: "ant", meaning: "performing, agent", origin: "la", variants: ["ent"], tags: ["performing","agent","doing","one who"] },
    { form: "fy", meaning: "to make", origin: "la", variants: ["ify","efy"], tags: ["make","cause","render","produce"] },
    { form: "ate", meaning: "to make, having", origin: "la", variants: ["iate"], tags: ["make","cause","having","characterized"] },
    { form: "esce", meaning: "to become", origin: "la", variants: ["escent","escence"], tags: ["become","begin","grow","process"] },
    { form: "ory", meaning: "relating to, place", origin: "la", variants: ["orial"], tags: ["relating","place","function","serving"] }
  ]
};

// Linking vowels for joining morphemes (Greek -o-, Latin -i-)




// ============================================================
// SYLLABABBLER v2 — ENGINE
// ============================================================

// Build a flat lookup of every surface form -> morpheme entry.
// Longer forms first so the segmenter prefers maximal matches.
function buildIndex(MORPHEMES) {
  const all = [];
  for (const cls of ["prefixes", "roots", "suffixes"]) {
    for (const m of MORPHEMES[cls]) {
      const forms = [m.form.replace(/\d+$/, ""), ...m.variants];
      for (const f of forms) {
        if (!f) continue;
        all.push({ surface: f.toLowerCase(), cls, ...m, form: m.form.replace(/\d+$/, "") });
      }
    }
  }
  // dedupe by surface, keep entry with the most tags
  const bySurface = {};
  for (const e of all) {
    if (!bySurface[e.surface] || e.tags.length > bySurface[e.surface].tags.length) {
      bySurface[e.surface] = e;
    }
  }
  const list = Object.values(bySurface).sort((a, b) => b.surface.length - a.surface.length);
  return list;
}

// ============================================================
// v3 ADDITIONS
// Auditing v2's decode failures against a list of high-frequency
// classical roots showed ~45 missing — mostly Latin verb roots,
// which is why English coinages fell apart mid-word.
// ============================================================

// v2 filed this with the clipped combining form as canonical, so every
// compression involving worship/divinity came out spelled "-the-".
(function fixCanonical() {
  const t = MORPHEMES.roots.find(r => r.form === "the" && r.meaning === "god");
  if (t) { t.form = "theo"; t.variants = ["the"]; }
})();

MORPHEMES.roots.push(
  // ---- Latin verb roots ----
  { form: "spec",   meaning: "look, watch",        origin: "la", variants: ["spect","spic","scop"], tags: ["look","watch","see","observe","inspect","spectacle"] },
  { form: "vert",   meaning: "turn",               origin: "la", variants: ["vers"], tags: ["turn","rotate","reverse","version","conversion","pivot"] },
  { form: "tract",  meaning: "pull, draw",         origin: "la", variants: ["trah"], tags: ["pull","draw","drag","traction","attract","extract"] },
  { form: "posit",  meaning: "place, put",         origin: "la", variants: ["pos","pon"], tags: ["place","put","position","set","deposit","posture"] },
  { form: "sist",   meaning: "stand, cause to stand", origin: "la", variants: ["st","stit"], tags: ["stand","persist","resist","remain","endure"] },
  { form: "flect",  meaning: "bend",               origin: "la", variants: ["flex"], tags: ["bend","flex","curve","deflect","inflection"] },
  { form: "fer",    meaning: "carry, bear",        origin: "la", variants: ["lat"], tags: ["carry","bear","bring","transfer","yield"] },
  { form: "mit",    meaning: "send, release",      origin: "la", variants: ["miss"], tags: ["send","release","transmit","emit","dispatch","message"] },
  { form: "sequ",   meaning: "follow",             origin: "la", variants: ["secut","sec"], tags: ["follow","sequence","consequence","pursue","order"] },
  { form: "volv",   meaning: "roll, turn",         origin: "la", variants: ["volut","volu"], tags: ["roll","revolve","turn","evolve","wrap","spiral"] },
  { form: "cid",    meaning: "cut, kill",          origin: "la", variants: ["cis","cid"], tags: ["cut","kill","incision","sever","slice"] },
  { form: "clud",   meaning: "close, shut",        origin: "la", variants: ["clus","claus"], tags: ["close","shut","enclose","exclude","seal"] },
  { form: "lud",    meaning: "play",               origin: "la", variants: ["lus"], tags: ["play","game","illusion","joke","sport"] },
  { form: "mut",    meaning: "change",             origin: "la", variants: ["muta"], tags: ["change","mutate","exchange","alter","shift"] },
  { form: "nasc",   meaning: "be born",            origin: "la", variants: ["nat"], tags: ["born","birth","native","origin","nascent"] },
  { form: "pend",   meaning: "hang, weigh",        origin: "la", variants: ["pens"], tags: ["hang","weigh","suspend","pending","balance"] },
  { form: "pet",    meaning: "seek, strive",       origin: "la", variants: ["petit"], tags: ["seek","strive","appetite","compete","request"] },
  { form: "plic",   meaning: "fold, weave",        origin: "la", variants: ["plex","ply"], tags: ["fold","weave","complex","implicate","layer","entangle"] },
  { form: "prem",   meaning: "press",              origin: "la", variants: ["press","prim"], tags: ["press","compress","squeeze","print","impress"] },
  { form: "quaer",  meaning: "ask, seek",          origin: "la", variants: ["quisit","quer"], tags: ["ask","seek","query","question","inquiry","search"] },
  { form: "sal",    meaning: "leap",               origin: "la", variants: ["sil","sult"], tags: ["leap","jump","salient","assault","spring"] },
  { form: "solv",   meaning: "loosen, free",       origin: "la", variants: ["solut"], tags: ["loosen","dissolve","solve","free","release","untie"] },
  { form: "string", meaning: "bind tight",         origin: "la", variants: ["strict"], tags: ["bind","tight","strict","constrain","restrict"] },
  { form: "tor",    meaning: "twist",              origin: "la", variants: ["tort"], tags: ["twist","torque","distort","wring","torsion"] },
  { form: "trud",   meaning: "thrust, push",       origin: "la", variants: ["trus"], tags: ["push","thrust","intrude","protrude","shove"] },
  { form: "vinc",   meaning: "conquer",            origin: "la", variants: ["vict"], tags: ["conquer","win","victory","overcome","defeat"] },
  { form: "vest",   meaning: "clothe",             origin: "la", variants: ["vesti"], tags: ["clothe","dress","garment","invest","cover"] },
  { form: "und",    meaning: "wave, flow",         origin: "la", variants: ["unda"], tags: ["wave","flow","tide","surge","abundance","inundate","swell","water"] },
  { form: "puls",   meaning: "beat, drive",        origin: "la", variants: ["pel"], tags: ["beat","pulse","drive","strike","percussion","impulse","throb","drum"] },
  { form: "sonu",   meaning: "sound aloud",        origin: "la", variants: ["son"], tags: ["sound","resonate","tone","noise","ring"] },
  { form: "rid",    meaning: "laugh",              origin: "la", variants: ["ris"], tags: ["laugh","ridicule","smile","mock"] },

  // ---- Greek roots ----
  { form: "necro",  meaning: "death, corpse",      origin: "gk", variants: ["necr"], tags: ["death","dead","corpse","decay","mortality"] },
  { form: "pneum",  meaning: "breath, spirit",     origin: "gk", variants: ["pneumat","pneu"], tags: ["breath","air","spirit","wind","lung","inhale"] },
  { form: "rhiz",   meaning: "root",               origin: "gk", variants: ["rhizo"], tags: ["root","rootstock","underground","rhizome","network"] },
  { form: "sphair", meaning: "sphere, ball",       origin: "gk", variants: ["sphaer","spher"], tags: ["sphere","ball","globe","round","orb"] },
  { form: "therm",  meaning: "heat",               origin: "gk", variants: ["thermo"], tags: ["heat","warm","temperature","thermal","fire"] },
  { form: "heli",   meaning: "sun",                origin: "gk", variants: ["helio"], tags: ["sun","solar","daylight","star"] },
  { form: "xen",    meaning: "stranger, guest",    origin: "gk", variants: ["xeno"], tags: ["stranger","foreign","guest","alien","other"] },
  { form: "myc",    meaning: "fungus",             origin: "gk", variants: ["myco","mycet"], tags: ["fungus","mushroom","mold","mycelium"] },
  { form: "ichthy", meaning: "fish",               origin: "gk", variants: ["ichthyo"], tags: ["fish","aquatic","sea creature"] },
  { form: "phyc",   meaning: "seaweed, algae",     origin: "gk", variants: ["phyco"], tags: ["seaweed","algae","kelp","marine plant","weed"] },
  { form: "kym",    meaning: "wave, swell",        origin: "gk", variants: ["cym","kymo"], tags: ["wave","swell","tide","surge","undulation","ocean"] },
  { form: "krot",   meaning: "beating, striking",  origin: "gk", variants: ["croto","crot"], tags: ["beat","strike","percussion","clap","knock","drum"] },
  { form: "stell",  meaning: "star",               origin: "la", variants: ["stella"], tags: ["star","stellar","constellation","celestial"] },
  { form: "hal",    meaning: "salt, sea",          origin: "gk", variants: ["halo"], tags: ["salt","sea","brine","ocean","saline"] },
  { form: "opsis",  meaning: "appearance, view",   origin: "gk", variants: ["ops","opt"], tags: ["appearance","view","sight","eye","vision","seem"] }
);

// tide / drift / percussion had no route into the lattice at all
(function widenTags() {
  const add = (form, tags) => {
    const e = MORPHEMES.roots.find(r => r.form === form);
    if (e) e.tags = [...new Set([...e.tags, ...tags])];
  };
  add("chron",  ["duration","clock","tempo"]);
  add("phon",   ["audio","sonic","noise","tone"]);
  add("hydr",   ["ocean","sea","tide","marine","liquid"]);
  add("aqu",    ["ocean","sea","tide","marine","liquid"]);
  add("mov",    ["drift","motion","travel","migration"]);
  add("flu",    ["drift","current","stream","tide","flux"]);
})();
// ============================================================
// v3.1 — COMPREHENSIVE ROOT EXPANSION
// Every obvious classical root, Greek and Latin, organized by the
// domain it serves. Duplicates against the existing database are
// dropped at load, so this list can overlap freely.
// ============================================================

const EXPANSION = [
  // ---------- body ----------
  { form: "oss", meaning: "bone", origin: "la", variants: ["osse","ossi"], tags: ["bone","skeleton","frame","hard"] },
  { form: "oste", meaning: "bone", origin: "gk", variants: ["osteo"], tags: ["bone","skeleton"] },
  { form: "cardi", meaning: "heart", origin: "gk", variants: ["cardio"], tags: ["heart","core","centre","pulse"] },
  { form: "cord", meaning: "heart", origin: "la", variants: ["cordi"], tags: ["heart","courage","core","feeling"] },
  { form: "hepat", meaning: "liver", origin: "gk", variants: ["hepato"], tags: ["liver","organ"] },
  { form: "nephr", meaning: "kidney", origin: "gk", variants: ["nephro"], tags: ["kidney","filter","organ"] },
  { form: "ren", meaning: "kidney", origin: "la", variants: ["reni"], tags: ["kidney","organ"] },
  { form: "gastr", meaning: "stomach, belly", origin: "gk", variants: ["gastro"], tags: ["stomach","belly","digestion","hunger","gut"] },
  { form: "ventr", meaning: "belly, underside", origin: "la", variants: ["ventri"], tags: ["belly","underside","stomach","front"] },
  { form: "pulmo", meaning: "lung", origin: "la", variants: ["pulmon"], tags: ["lung","breath","air"] },
  { form: "pneumon", meaning: "lung", origin: "gk", variants: ["pneumo"], tags: ["lung","breath","air"] },
  { form: "derm", meaning: "skin", origin: "gk", variants: ["dermat","dermo"], tags: ["skin","surface","hide","membrane"] },
  { form: "cut", meaning: "skin", origin: "la", variants: ["cuti"], tags: ["skin","surface","hide"] },
  { form: "sarc", meaning: "flesh", origin: "gk", variants: ["sarco"], tags: ["flesh","meat","body","tissue"] },
  { form: "carn", meaning: "flesh, meat", origin: "la", variants: ["carni"], tags: ["flesh","meat","body","appetite"] },
  { form: "my", meaning: "muscle", origin: "gk", variants: ["myo","mys"], tags: ["muscle","strength","sinew"] },
  { form: "muscul", meaning: "muscle", origin: "la", variants: ["muscl"], tags: ["muscle","strength","sinew"] },
  { form: "neur", meaning: "nerve, sinew", origin: "gk", variants: ["neuro"], tags: ["nerve","signal","network","sinew","brain"] },
  { form: "nerv", meaning: "nerve, strength", origin: "la", variants: ["nervi"], tags: ["nerve","signal","strength","tension"] },
  { form: "arthr", meaning: "joint", origin: "gk", variants: ["arthro"], tags: ["joint","articulation","hinge","connection"] },
  { form: "artic", meaning: "joint, division", origin: "la", variants: ["articul"], tags: ["joint","articulation","segment","speech"] },
  { form: "crani", meaning: "skull", origin: "gk", variants: ["cranio"], tags: ["skull","head","dome","vault"] },
  { form: "odont", meaning: "tooth", origin: "gk", variants: ["odonto"], tags: ["tooth","bite","edge"] },
  { form: "dent", meaning: "tooth", origin: "la", variants: ["denti"], tags: ["tooth","bite","edge","notch"] },
  { form: "ot", meaning: "ear", origin: "gk", variants: ["oto"], tags: ["ear","hearing","listen"] },
  { form: "aur", meaning: "ear", origin: "la", variants: ["auri"], tags: ["ear","hearing","listen"] },
  { form: "rhin", meaning: "nose", origin: "gk", variants: ["rhino"], tags: ["nose","smell","snout"] },
  { form: "nas", meaning: "nose", origin: "la", variants: ["nasi"], tags: ["nose","smell","snout"] },
  { form: "stom", meaning: "mouth, opening", origin: "gk", variants: ["stomato","stoma"], tags: ["mouth","opening","aperture","pore"] },
  { form: "or", meaning: "mouth, speech", origin: "la", variants: ["ori","oro"], tags: ["mouth","speech","oral","utterance"] },
  { form: "trich", meaning: "hair", origin: "gk", variants: ["tricho","thrix"], tags: ["hair","filament","strand","fur"] },
  { form: "capill", meaning: "hair", origin: "la", variants: ["capilli"], tags: ["hair","filament","strand","fine"] },
  { form: "phleb", meaning: "vein", origin: "gk", variants: ["phlebo"], tags: ["vein","channel","conduit","blood"] },
  { form: "ven", meaning: "vein", origin: "la", variants: ["veni","veno"], tags: ["vein","channel","conduit","blood"] },
  { form: "arteri", meaning: "artery", origin: "gk", variants: ["arterio"], tags: ["artery","channel","blood","flow"] },
  { form: "thorac", meaning: "chest", origin: "gk", variants: ["thoraco"], tags: ["chest","cavity","trunk"] },
  { form: "pector", meaning: "breast, chest", origin: "la", variants: ["pectori"], tags: ["chest","breast","front","courage"] },
  { form: "dors", meaning: "back", origin: "la", variants: ["dorsi","dorso"], tags: ["back","spine","rear","behind"] },
  { form: "not", meaning: "back", origin: "gk", variants: ["noto"], tags: ["back","spine","rear"] },
  { form: "genu", meaning: "knee", origin: "la", variants: ["genic"], tags: ["knee","bend","joint"] },
  { form: "chondr", meaning: "cartilage, grain", origin: "gk", variants: ["chondro"], tags: ["cartilage","grain","granule"] },
  { form: "viscer", meaning: "inner organs", origin: "la", variants: ["viscero"], tags: ["organ","entrails","inside","gut","instinct"] },
  { form: "splanchn", meaning: "entrails", origin: "gk", variants: ["splanchno"], tags: ["entrails","gut","organ","inside"] },
  { form: "onych", meaning: "nail, claw", origin: "gk", variants: ["onycho"], tags: ["nail","claw","talon"] },
  { form: "ungu", meaning: "nail, hoof", origin: "la", variants: ["unguic"], tags: ["nail","hoof","claw"] },

  // ---------- sky, weather, earth ----------
  { form: "selen", meaning: "moon", origin: "gk", variants: ["seleno"], tags: ["moon","lunar","month","reflected light"] },
  { form: "lun", meaning: "moon", origin: "la", variants: ["luni","luna"], tags: ["moon","lunar","month","madness"] },
  { form: "nub", meaning: "cloud", origin: "la", variants: ["nubi","nebul"], tags: ["cloud","mist","haze","obscurity","vague"] },
  { form: "nephel", meaning: "cloud", origin: "gk", variants: ["nepho","nephelo"], tags: ["cloud","mist","haze"] },
  { form: "pluv", meaning: "rain", origin: "la", variants: ["pluvi"], tags: ["rain","shower","downpour","wet"] },
  { form: "hyet", meaning: "rain", origin: "gk", variants: ["hyeto"], tags: ["rain","shower","precipitation"] },
  { form: "niv", meaning: "snow", origin: "la", variants: ["nivi"], tags: ["snow","white","cold","winter"] },
  { form: "chion", meaning: "snow", origin: "gk", variants: ["chiono"], tags: ["snow","white","cold"] },
  { form: "glaci", meaning: "ice", origin: "la", variants: ["glacio"], tags: ["ice","frozen","glacier","cold"] },
  { form: "cry", meaning: "icy cold, frost", origin: "gk", variants: ["cryo","krymo"], tags: ["ice","cold","frost","freeze","preserve"] },
  { form: "frig", meaning: "cold", origin: "la", variants: ["frigo","frigid"], tags: ["cold","chill","frost","indifference"] },
  { form: "psychr", meaning: "cold", origin: "gk", variants: ["psychro"], tags: ["cold","chill","cool"] },
  { form: "calor", meaning: "heat, warmth", origin: "la", variants: ["calori"], tags: ["heat","warmth","fever","energy"] },
  { form: "nyct", meaning: "night", origin: "gk", variants: ["nycti","nycto"], tags: ["night","dark","nocturnal","sleep"] },
  { form: "noct", meaning: "night", origin: "la", variants: ["nocti","nocturn"], tags: ["night","dark","nocturnal","evening"] },
  { form: "hemer", meaning: "day", origin: "gk", variants: ["hemero"], tags: ["day","daily","daytime","ephemeral"] },
  { form: "di", meaning: "day", origin: "la", variants: ["diurn","diei"], tags: ["day","daily","daytime","journal"] },
  { form: "vesper", meaning: "evening", origin: "la", variants: ["vespert"], tags: ["evening","dusk","west","twilight"] },
  { form: "aur", meaning: "dawn", origin: "la", variants: ["auror"], tags: ["dawn","daybreak","east","first light"] },
  { form: "eo", meaning: "dawn, early", origin: "gk", variants: ["eos"], tags: ["dawn","early","first","daybreak"] },
  { form: "scot", meaning: "darkness", origin: "gk", variants: ["scoto","skoto"], tags: ["dark","darkness","blind","shadow","obscure"] },
  { form: "tenebr", meaning: "darkness, shadow", origin: "la", variants: ["tenebri"], tags: ["dark","darkness","shadow","gloom","obscure"] },
  { form: "umbr", meaning: "shade, shadow", origin: "la", variants: ["umbri"], tags: ["shadow","shade","ghost","trace"] },
  { form: "sci", meaning: "shadow", origin: "gk", variants: ["scia","skia"], tags: ["shadow","shade","silhouette"] },
  { form: "ann", meaning: "year", origin: "la", variants: ["anni","enn"], tags: ["year","annual","cycle","age"] },
  { form: "et", meaning: "age, lifetime", origin: "la", variants: ["aetat","aev"], tags: ["age","era","lifetime","epoch"] },
  { form: "mens", meaning: "month", origin: "la", variants: ["mensi"], tags: ["month","monthly","lunar cycle"] },
  { form: "men", meaning: "month, moon", origin: "gk", variants: ["meno"], tags: ["month","monthly","moon","cycle"] },
  { form: "hor", meaning: "hour, season", origin: "gk", variants: ["horo"], tags: ["hour","time","season","clock"] },
  { form: "sider", meaning: "star, constellation", origin: "la", variants: ["sidero"], tags: ["star","constellation","celestial","sky"] },
  { form: "astr", meaning: "star", origin: "gk", variants: ["astro","aster"], tags: ["star","celestial","sky","cosmos"] },
  { form: "ur", meaning: "sky, heaven", origin: "gk", variants: ["urano","ourano"], tags: ["sky","heaven","firmament","celestial"] },
  { form: "cael", meaning: "sky, heaven", origin: "la", variants: ["cel","coel"], tags: ["sky","heaven","celestial","vault"] },
  { form: "tellur", meaning: "earth, soil", origin: "la", variants: ["telluri"], tags: ["earth","soil","ground","land"] },
  { form: "petr", meaning: "rock, stone", origin: "gk", variants: ["petro"], tags: ["rock","stone","hard","cliff"] },
  { form: "lapid", meaning: "stone", origin: "la", variants: ["lapis","lapill"], tags: ["stone","rock","gem","pebble"] },
  { form: "sax", meaning: "rock, boulder", origin: "la", variants: ["saxi"], tags: ["rock","boulder","stone","crag"] },
  { form: "arg", meaning: "clay, white", origin: "gk", variants: ["argill"], tags: ["clay","earth","white","mud"] },
  { form: "psamm", meaning: "sand", origin: "gk", variants: ["psammo","ammo"], tags: ["sand","grain","dune","beach"] },
  { form: "aren", meaning: "sand", origin: "la", variants: ["areni"], tags: ["sand","arena","grit","dust"] },
  { form: "pulv", meaning: "dust, powder", origin: "la", variants: ["pulver"], tags: ["dust","powder","grind","ash"] },
  { form: "coni", meaning: "dust", origin: "gk", variants: ["conio"], tags: ["dust","particle","powder"] },
  { form: "spele", meaning: "cave", origin: "gk", variants: ["speleo","spelun"], tags: ["cave","cavern","hollow","underground"] },
  { form: "font", meaning: "spring, source", origin: "la", variants: ["fonti"], tags: ["spring","source","fountain","origin","well"] },
  { form: "creno", meaning: "spring, wellhead", origin: "gk", variants: ["cren"], tags: ["spring","source","wellhead"] },
  { form: "limn", meaning: "lake, marsh", origin: "gk", variants: ["limno"], tags: ["lake","marsh","pond","still water"] },
  { form: "palud", meaning: "marsh, swamp", origin: "la", variants: ["paludi"], tags: ["marsh","swamp","bog","wetland"] },
  { form: "flumin", meaning: "river", origin: "la", variants: ["fluvi","fluvio"], tags: ["river","stream","current","flow"] },
  { form: "potam", meaning: "river", origin: "gk", variants: ["potamo"], tags: ["river","stream","current","flow"] },
  { form: "mont", meaning: "mountain", origin: "la", variants: ["monti"], tags: ["mountain","peak","height","climb"] },
  { form: "or", meaning: "mountain", origin: "gk", variants: ["oro","orei"], tags: ["mountain","peak","height","range"] },
  { form: "vall", meaning: "valley", origin: "la", variants: ["valli"], tags: ["valley","hollow","low","basin"] },
  { form: "insul", meaning: "island", origin: "la", variants: ["insuli"], tags: ["island","isolation","separate","alone"] },
  { form: "nes", meaning: "island", origin: "gk", variants: ["neso"], tags: ["island","archipelago","isolated"] },
  { form: "act", meaning: "shore, coast", origin: "gk", variants: ["acto"], tags: ["shore","coast","beach","edge"] },
  { form: "litor", meaning: "shore", origin: "la", variants: ["litori","littor"], tags: ["shore","coast","beach","margin"] },
  { form: "abyss", meaning: "bottomless depth", origin: "gk", variants: ["abysso"], tags: ["depth","abyss","bottomless","deep","void"] },
  { form: "bath", meaning: "depth", origin: "gk", variants: ["batho","bathy"], tags: ["depth","deep","descent","profound"] },
  { form: "alt", meaning: "high, deep", origin: "la", variants: ["alti"], tags: ["high","height","deep","altitude","tall"] },

  // ---------- plants & living things ----------
  { form: "dendr", meaning: "tree", origin: "gk", variants: ["dendro"], tags: ["tree","branching","wood","forest"] },
  { form: "arbor", meaning: "tree", origin: "la", variants: ["arbori"], tags: ["tree","wood","branching","orchard"] },
  { form: "silv", meaning: "forest, wood", origin: "la", variants: ["silvi","sylv"], tags: ["forest","wood","wild","trees"] },
  { form: "hyl", meaning: "wood, matter", origin: "gk", variants: ["hylo"], tags: ["wood","matter","material","substance","forest"] },
  { form: "phyll", meaning: "leaf", origin: "gk", variants: ["phyllo"], tags: ["leaf","foliage","page","layer"] },
  { form: "foli", meaning: "leaf", origin: "la", variants: ["folio"], tags: ["leaf","foliage","page","sheet"] },
  { form: "anth", meaning: "flower", origin: "gk", variants: ["antho"], tags: ["flower","bloom","blossom","flourish"] },
  { form: "flor", meaning: "flower", origin: "la", variants: ["flori"], tags: ["flower","bloom","blossom","flourish"] },
  { form: "carp", meaning: "fruit", origin: "gk", variants: ["carpo"], tags: ["fruit","yield","produce","harvest"] },
  { form: "fruct", meaning: "fruit", origin: "la", variants: ["frugi","fructi"], tags: ["fruit","yield","produce","profit"] },
  { form: "sperm", meaning: "seed", origin: "gk", variants: ["spermato","spermo"], tags: ["seed","germ","sowing","origin"] },
  { form: "semin", meaning: "seed", origin: "la", variants: ["semini"], tags: ["seed","sowing","germ","dissemination","origin"] },
  { form: "gramin", meaning: "grass", origin: "la", variants: ["gramini"], tags: ["grass","lawn","meadow","blade"] },
  { form: "poa", meaning: "grass, herb", origin: "gk", variants: ["poo"], tags: ["grass","herb","meadow"] },
  { form: "herb", meaning: "herb, green plant", origin: "la", variants: ["herbi"], tags: ["herb","plant","green","grass","weed"] },
  { form: "bry", meaning: "moss", origin: "gk", variants: ["bryo"], tags: ["moss","lichen","soft growth"] },
  { form: "cort", meaning: "bark, rind", origin: "la", variants: ["cortic"], tags: ["bark","rind","shell","outer layer","cortex"] },
  { form: "gran", meaning: "grain", origin: "la", variants: ["grani"], tags: ["grain","seed","corn","granule"] },
  { form: "cocc", meaning: "berry, grain", origin: "gk", variants: ["cocco"], tags: ["berry","grain","seed","round"] },
  { form: "orni", meaning: "bird", origin: "gk", variants: ["ornith","ornitho"], tags: ["bird","flight","wing","song"] },
  { form: "av", meaning: "bird", origin: "la", variants: ["avi"], tags: ["bird","flight","wing","aviary"] },
  { form: "pter", meaning: "wing, feather", origin: "gk", variants: ["ptero","pteryg"], tags: ["wing","feather","flight","fin"] },
  { form: "penn", meaning: "feather, wing", origin: "la", variants: ["penni","pinn"], tags: ["feather","wing","quill","pen","flight"] },
  { form: "entom", meaning: "insect", origin: "gk", variants: ["entomo"], tags: ["insect","bug","segmented","swarm"] },
  { form: "insect", meaning: "insect, cut into", origin: "la", variants: ["insecti"], tags: ["insect","bug","segmented"] },
  { form: "helminth", meaning: "worm", origin: "gk", variants: ["helmintho"], tags: ["worm","parasite","burrow"] },
  { form: "verm", meaning: "worm", origin: "la", variants: ["vermi"], tags: ["worm","burrow","vermin","crawl"] },
  { form: "arachn", meaning: "spider", origin: "gk", variants: ["arachno"], tags: ["spider","web","weaving","eight"] },
  { form: "apis", meaning: "bee", origin: "la", variants: ["api"], tags: ["bee","hive","honey","swarm"] },
  { form: "meli", meaning: "honey, bee", origin: "gk", variants: ["melitt","melisso"], tags: ["honey","bee","sweet","hive"] },
  { form: "mell", meaning: "honey", origin: "la", variants: ["melli"], tags: ["honey","sweet","mellifluous"] },
  { form: "lup", meaning: "wolf", origin: "la", variants: ["lupi"], tags: ["wolf","predator","wild","pack"] },
  { form: "lyc", meaning: "wolf", origin: "gk", variants: ["lyco"], tags: ["wolf","predator","wild"] },
  { form: "cyn", meaning: "dog", origin: "gk", variants: ["cyno","kyn"], tags: ["dog","hound","cynic","loyalty"] },
  { form: "can", meaning: "dog", origin: "la", variants: ["cani"], tags: ["dog","hound","pack"] },
  { form: "ail", meaning: "cat", origin: "gk", variants: ["ailur","aeluro"], tags: ["cat","feline","stealth"] },
  { form: "fel", meaning: "cat", origin: "la", variants: ["feli"], tags: ["cat","feline","stealth"] },
  { form: "equ", meaning: "horse", origin: "la", variants: ["equi"], tags: ["horse","riding","steed"] },
  { form: "hipp", meaning: "horse", origin: "gk", variants: ["hippo"], tags: ["horse","riding","steed","cavalry"] },
  { form: "bov", meaning: "ox, cattle", origin: "la", variants: ["bovi"], tags: ["cattle","ox","cow","herd"] },
  { form: "ov", meaning: "sheep", origin: "la", variants: ["ovi"], tags: ["sheep","flock","wool","herd"] },
  { form: "serp", meaning: "snake, creeping", origin: "la", variants: ["serpent"], tags: ["snake","serpent","creep","coil"] },
  { form: "ophi", meaning: "snake", origin: "gk", variants: ["ophio"], tags: ["snake","serpent","coil","venom"] },
  { form: "cet", meaning: "whale", origin: "gk", variants: ["ceto"], tags: ["whale","leviathan","sea beast","huge"] },
  { form: "ov", meaning: "egg", origin: "la", variants: ["ovo","ovi"], tags: ["egg","origin","oval","germ"] },
  { form: "o", meaning: "egg", origin: "gk", variants: ["oo"], tags: ["egg","ovum","germ"] },
  { form: "the", meaning: "beast, wild animal", origin: "gk", variants: ["ther","therio"], tags: ["beast","wild","animal","predator"] },
  { form: "fer", meaning: "wild, savage", origin: "la", variants: ["fero","feroc"], tags: ["wild","savage","fierce","untamed"] },

  // ---------- kinship & people ----------
  { form: "matr", meaning: "mother", origin: "la", variants: ["matri","mater"], tags: ["mother","maternal","origin","matrix","womb"] },
  { form: "metr", meaning: "mother, womb", origin: "gk", variants: ["metro"], tags: ["mother","maternal","womb","origin"] },
  { form: "patr", meaning: "father", origin: "la", variants: ["patri","pater"], tags: ["father","paternal","ancestor","fatherland"] },
  { form: "frater", meaning: "brother", origin: "la", variants: ["fratr","fratern"], tags: ["brother","sibling","fraternity","kin"] },
  { form: "adelph", meaning: "sibling, brother", origin: "gk", variants: ["adelpho"], tags: ["sibling","brother","kin","together"] },
  { form: "soror", meaning: "sister", origin: "la", variants: ["sorori"], tags: ["sister","sibling","kin"] },
  { form: "fili", meaning: "son, child", origin: "la", variants: ["filio"], tags: ["child","son","offspring","descendant"] },
  { form: "puer", meaning: "child, boy", origin: "la", variants: ["pueri"], tags: ["child","boy","youth","young"] },
  { form: "paed", meaning: "child", origin: "gk", variants: ["paedo","ped"], tags: ["child","youth","upbringing","education"] },
  { form: "senex", meaning: "old person", origin: "la", variants: ["seni","senil"], tags: ["old","age","elder","aged"] },
  { form: "ger", meaning: "old age", origin: "gk", variants: ["gero","geront"], tags: ["old","age","elder","aged"] },
  { form: "neani", meaning: "youth", origin: "gk", variants: ["neanis"], tags: ["youth","young","adolescent"] },
  { form: "juven", meaning: "young", origin: "la", variants: ["juveni"], tags: ["young","youth","fresh","junior"] },
  { form: "vir", meaning: "man, strength", origin: "la", variants: ["viri"], tags: ["man","virility","courage","strength"] },
  { form: "andr", meaning: "man, male", origin: "gk", variants: ["andro"], tags: ["man","male","human"] },
  { form: "femin", meaning: "woman", origin: "la", variants: ["femini"], tags: ["woman","female","feminine"] },
  { form: "gyn", meaning: "woman", origin: "gk", variants: ["gyno","gynec"], tags: ["woman","female","feminine"] },
  { form: "amic", meaning: "friend", origin: "la", variants: ["amici"], tags: ["friend","friendly","amity","ally"] },
  { form: "hetair", meaning: "companion", origin: "gk", variants: ["hetaer"], tags: ["friend","companion","comrade","ally"] },
  { form: "host", meaning: "enemy, stranger", origin: "la", variants: ["hosti"], tags: ["enemy","stranger","hostile","host","guest"] },
  { form: "inimic", meaning: "enemy", origin: "la", variants: ["inimi"], tags: ["enemy","hostile","adversary","foe"] },
  { form: "famil", meaning: "household, family", origin: "la", variants: ["famili"], tags: ["family","household","kin","domestic","familiar"] },
  { form: "oik", meaning: "house, household", origin: "gk", variants: ["oiko","eco"], tags: ["house","household","dwelling","economy","habitat"] },
  { form: "gen", meaning: "clan, kind", origin: "la", variants: ["gener","genit"], tags: ["kind","clan","lineage","kin","genus"] },
  { form: "ethn", meaning: "people, nation", origin: "gk", variants: ["ethno"], tags: ["people","nation","tribe","culture","folk"] },
  { form: "vulg", meaning: "the common people", origin: "la", variants: ["vulgi"], tags: ["common","crowd","popular","vulgar","ordinary"] },
  { form: "turb", meaning: "crowd, disturbance", origin: "la", variants: ["turbi","turbul"], tags: ["crowd","throng","disturbance","turbulence","stir"] },
  { form: "ochl", meaning: "mob, crowd", origin: "gk", variants: ["ochlo"], tags: ["crowd","mob","throng","mass"] },
  { form: "xen", meaning: "guest, host", origin: "gk", variants: ["xeno"], tags: ["guest","hospitality","stranger","foreign"] },
  { form: "hospit", meaning: "guest, host", origin: "la", variants: ["hospiti"], tags: ["guest","host","hospitality","shelter","welcome"] },

  // ---------- mind, feeling, spirit ----------
  { form: "elpi", meaning: "hope", origin: "gk", variants: ["elpid"], tags: ["hope","expectation","anticipation"] },
  { form: "sper", meaning: "hope", origin: "la", variants: ["speran"], tags: ["hope","expectation","aspiration","desperate"] },
  { form: "ir", meaning: "anger, wrath", origin: "la", variants: ["irasc","ira"], tags: ["anger","wrath","rage","irritation","fury"] },
  { form: "org", meaning: "anger, swelling", origin: "gk", variants: ["orge"], tags: ["anger","rage","swelling","passion"] },
  { form: "gaud", meaning: "joy, gladness", origin: "la", variants: ["gaudi"], tags: ["joy","gladness","delight","rejoice"] },
  { form: "chair", meaning: "joy, rejoicing", origin: "gk", variants: ["char","chara"], tags: ["joy","delight","grace","rejoice"] },
  { form: "luct", meaning: "grief, mourning", origin: "la", variants: ["lugu"], tags: ["grief","mourning","sorrow","lament"] },
  { form: "penth", meaning: "grief, mourning", origin: "gk", variants: ["pentho"], tags: ["grief","mourning","sorrow","lament"] },
  { form: "dol", meaning: "pain, sorrow", origin: "la", variants: ["dolor"], tags: ["pain","sorrow","grief","ache","suffering"] },
  { form: "alg", meaning: "pain", origin: "gk", variants: ["algo","algia"], tags: ["pain","ache","suffering","nostalgia"] },
  { form: "onir", meaning: "dream", origin: "gk", variants: ["oneiro"], tags: ["dream","vision","sleep","reverie"] },
  { form: "somn", meaning: "sleep", origin: "la", variants: ["somni"], tags: ["sleep","dream","slumber","drowsy"] },
  { form: "hypn", meaning: "sleep", origin: "gk", variants: ["hypno"], tags: ["sleep","trance","hypnosis","drowsy"] },
  { form: "vigil", meaning: "wakefulness, watch", origin: "la", variants: ["vigili"], tags: ["awake","watch","vigilance","alert","attention"] },
  { form: "tens", meaning: "stretch, attend", origin: "la", variants: ["tent","tend"], tags: ["attention","stretch","tension","intent","strain","reach"] },
  { form: "prosoch", meaning: "attention", origin: "gk", variants: ["prosech"], tags: ["attention","heed","notice","focus"] },
  { form: "cur", meaning: "care, concern", origin: "la", variants: ["curi","cura"], tags: ["care","concern","cure","attention","curator"] },
  { form: "mel", meaning: "care, concern", origin: "gk", variants: ["mele"], tags: ["care","concern","heed","attention"] },
  { form: "obliv", meaning: "forgetting", origin: "la", variants: ["oblivi"], tags: ["forget","oblivion","erasure","loss"] },
  { form: "leth", meaning: "forgetting, concealment", origin: "gk", variants: ["letho"], tags: ["forget","oblivion","concealment","lethal","hidden"] },
  { form: "mnem", meaning: "memory", origin: "gk", variants: ["mnemo","mnes"], tags: ["memory","remember","recall","mnemonic"] },
  { form: "memor", meaning: "memory, mindful", origin: "la", variants: ["memori"], tags: ["memory","remember","recall","memorial"] },
  { form: "dox", meaning: "opinion, belief", origin: "gk", variants: ["doxa","doxo"], tags: ["opinion","belief","doctrine","glory","seeming"] },
  { form: "credo", meaning: "belief, trust", origin: "la", variants: ["cred","credit"], tags: ["belief","faith","trust","credit","creed"] },
  { form: "fid", meaning: "faith, trust", origin: "la", variants: ["fidel","fide"], tags: ["faith","trust","loyalty","confidence"] },
  { form: "pist", meaning: "faith, trust", origin: "gk", variants: ["pisto"], tags: ["faith","trust","belief","conviction"] },
  { form: "dub", meaning: "doubt, waver", origin: "la", variants: ["dubi"], tags: ["doubt","uncertainty","hesitation","waver"] },
  { form: "phren", meaning: "mind, diaphragm", origin: "gk", variants: ["phreno"], tags: ["mind","thought","reason","temper"] },
  { form: "noe", meaning: "mind, intellect", origin: "gk", variants: ["noo","nous"], tags: ["mind","intellect","thought","understanding"] },
  { form: "cogit", meaning: "think, ponder", origin: "la", variants: ["cogita"], tags: ["think","ponder","reflect","consider"] },
  { form: "cens", meaning: "judge, assess", origin: "la", variants: ["censi"], tags: ["judge","assess","estimate","census","criticize"] },
  { form: "crit", meaning: "judge, separate", origin: "gk", variants: ["crito","krin"], tags: ["judge","criticize","decide","separate","crisis"] },
  { form: "opt", meaning: "choose, wish", origin: "la", variants: ["opta"], tags: ["choose","option","wish","prefer","adopt"] },
  { form: "vol", meaning: "will, wish", origin: "la", variants: ["voli","volunt"], tags: ["will","wish","desire","volition","choice"] },
  { form: "cupi", meaning: "desire, long for", origin: "la", variants: ["cupid"], tags: ["desire","longing","greed","appetite","want"] },
  { form: "epithym", meaning: "desire, craving", origin: "gk", variants: ["epithymo"], tags: ["desire","craving","longing","appetite"] },
  { form: "hedon", meaning: "pleasure", origin: "gk", variants: ["hedono"], tags: ["pleasure","delight","enjoyment","indulgence"] },
  { form: "volupt", meaning: "pleasure", origin: "la", variants: ["volupta"], tags: ["pleasure","delight","luxury","sensuality"] },
  { form: "thym", meaning: "spirit, temper", origin: "gk", variants: ["thymo"], tags: ["spirit","temper","mood","heart","courage"] },
  { form: "anim", meaning: "breath, soul, mind", origin: "la", variants: ["animi"], tags: ["soul","spirit","mind","breath","animation","life"] },
  { form: "psych", meaning: "soul, breath", origin: "gk", variants: ["psycho"], tags: ["soul","mind","spirit","breath","psyche"] },
  { form: "sanct", meaning: "holy, consecrated", origin: "la", variants: ["sancti"], tags: ["holy","sacred","saint","consecrate","sanctuary"] },
  { form: "hier", meaning: "sacred, priestly", origin: "gk", variants: ["hiero"], tags: ["sacred","holy","priest","hierarchy","temple"] },
  { form: "hagi", meaning: "holy, saint", origin: "gk", variants: ["hagio"], tags: ["holy","saint","sacred","venerate"] },
  { form: "rit", meaning: "rite, custom", origin: "la", variants: ["ritu"], tags: ["ritual","rite","ceremony","custom","observance"] },
  { form: "sacr", meaning: "sacred, consecrate", origin: "la", variants: ["sacri","secr"], tags: ["sacred","holy","sacrament","consecrate","rite"] },
  { form: "myst", meaning: "secret rite, initiate", origin: "gk", variants: ["mysto","myster"], tags: ["mystery","secret","initiation","hidden","rite"] },
  { form: "orac", meaning: "speak, prophesy", origin: "la", variants: ["oracul"], tags: ["oracle","prophecy","utterance","divination"] },
  { form: "mant", meaning: "divination, seer", origin: "gk", variants: ["manto","mancy"], tags: ["divination","prophecy","seer","augury","oracle"] },

  // ---------- making, tools, materials ----------
  { form: "mechan", meaning: "machine, contrivance", origin: "gk", variants: ["mechano"], tags: ["machine","mechanism","device","contrivance","engine"] },
  { form: "machin", meaning: "machine, device", origin: "la", variants: ["machini"], tags: ["machine","device","engine","apparatus","contraption"] },
  { form: "organ", meaning: "instrument, tool", origin: "gk", variants: ["organo"], tags: ["instrument","tool","organ","apparatus","implement"] },
  { form: "instrument", meaning: "tool, equipment", origin: "la", variants: ["instrum"], tags: ["instrument","tool","implement","equipment"] },
  { form: "rot", meaning: "wheel", origin: "la", variants: ["roti","rota"], tags: ["wheel","rotation","turn","circle","spin"] },
  { form: "trochl", meaning: "wheel, pulley", origin: "gk", variants: ["troch","trocho"], tags: ["wheel","pulley","rotation","circle"] },
  { form: "cultr", meaning: "knife, blade", origin: "la", variants: ["cultri"], tags: ["knife","blade","cutting","edge"] },
  { form: "machaer", meaning: "knife, blade", origin: "gk", variants: ["machaero"], tags: ["knife","blade","sword","cutting"] },
  { form: "fun", meaning: "rope, cord", origin: "la", variants: ["funi","funicul"], tags: ["rope","cord","cable","line","tether"] },
  { form: "schoin", meaning: "rope, rush", origin: "gk", variants: ["schoeno"], tags: ["rope","cord","reed","line"] },
  { form: "ret", meaning: "net", origin: "la", variants: ["reti","reticul"], tags: ["net","network","mesh","web","lattice"] },
  { form: "dicty", meaning: "net", origin: "gk", variants: ["dictyo"], tags: ["net","network","mesh","web"] },
  { form: "fil", meaning: "thread", origin: "la", variants: ["fili"], tags: ["thread","filament","strand","line","fibre"] },
  { form: "nem", meaning: "thread", origin: "gk", variants: ["nemat","nemato"], tags: ["thread","filament","strand","fibre"] },
  { form: "tex", meaning: "weave", origin: "la", variants: ["text","texti"], tags: ["weave","fabric","text","texture","cloth"] },
  { form: "hyph", meaning: "web, weaving", origin: "gk", variants: ["hypho"], tags: ["weave","web","fabric","thread"] },
  { form: "pann", meaning: "cloth, rag", origin: "la", variants: ["panni"], tags: ["cloth","fabric","rag","panel"] },
  { form: "chart", meaning: "paper, papyrus", origin: "gk", variants: ["charto"], tags: ["paper","chart","map","sheet","document"] },
  { form: "papyr", meaning: "paper, reed", origin: "gk", variants: ["papyro"], tags: ["paper","papyrus","reed","sheet"] },
  { form: "atrament", meaning: "ink, black liquid", origin: "la", variants: ["atrament"], tags: ["ink","black","stain","writing fluid"] },
  { form: "melan", meaning: "black, ink", origin: "gk", variants: ["melano"], tags: ["black","dark","ink","melancholy","pigment"] },
  { form: "vitr", meaning: "glass", origin: "la", variants: ["vitri","vitro"], tags: ["glass","transparent","brittle","vitreous","window"] },
  { form: "hyal", meaning: "glass, transparent", origin: "gk", variants: ["hyalo"], tags: ["glass","transparent","clear","vitreous"] },
  { form: "metall", meaning: "metal, mine", origin: "gk", variants: ["metallo"], tags: ["metal","ore","mine","mineral"] },
  { form: "ferr", meaning: "iron", origin: "la", variants: ["ferri","ferro"], tags: ["iron","metal","hard","ferrous","rust"] },
  { form: "sider", meaning: "iron", origin: "gk", variants: ["sidero"], tags: ["iron","metal","hard"] },
  { form: "chalc", meaning: "copper, bronze", origin: "gk", variants: ["chalco"], tags: ["copper","bronze","brass","metal"] },
  { form: "cupr", meaning: "copper", origin: "la", variants: ["cupri","cupro"], tags: ["copper","metal","conductor"] },
  { form: "aur", meaning: "gold", origin: "la", variants: ["auri","auro"], tags: ["gold","precious","gilded","wealth"] },
  { form: "chrys", meaning: "gold", origin: "gk", variants: ["chryso"], tags: ["gold","golden","precious","gilded"] },
  { form: "argent", meaning: "silver", origin: "la", variants: ["argenti"], tags: ["silver","money","precious","white metal"] },
  { form: "argyr", meaning: "silver", origin: "gk", variants: ["argyro"], tags: ["silver","precious","white metal"] },
  { form: "plumb", meaning: "lead", origin: "la", variants: ["plumbi"], tags: ["lead","heavy","weight","plumb","dull"] },
  { form: "fabr", meaning: "craftsman, make", origin: "la", variants: ["fabri","fabric"], tags: ["craft","make","fabricate","smith","build"] },
  { form: "techn", meaning: "craft, skill", origin: "gk", variants: ["techno"], tags: ["craft","skill","technique","art","technology"] },
  { form: "oper", meaning: "work, labor", origin: "la", variants: ["operi"], tags: ["work","labor","operation","effort","deed"] },
  { form: "pon", meaning: "toil, hardship", origin: "gk", variants: ["ponos"], tags: ["labor","toil","hardship","effort","pain"] },
  { form: "forg", meaning: "forge, workshop", origin: "la", variants: ["fabril"], tags: ["forge","workshop","smithy","hammer"] },
  { form: "cauter", meaning: "burning iron", origin: "gk", variants: ["cautero"], tags: ["burn","brand","sear","iron"] },
  { form: "cera", meaning: "wax", origin: "la", variants: ["cer","cerat"], tags: ["wax","seal","malleable","candle"] },
  { form: "ker", meaning: "wax, horn", origin: "gk", variants: ["kero","cerat"], tags: ["wax","horn","hard","keratin"] },
  { form: "resin", meaning: "resin, gum", origin: "la", variants: ["resini"], tags: ["resin","gum","sap","sticky","amber"] },
  { form: "gliss", meaning: "glue", origin: "gk", variants: ["glia","gli"], tags: ["glue","adhesion","stick","bind"] },

  // ---------- exchange, value, law ----------
  { form: "pecun", meaning: "money", origin: "la", variants: ["pecuni"], tags: ["money","wealth","cash","currency","finance"] },
  { form: "chrem", meaning: "money, goods", origin: "gk", variants: ["chremato"], tags: ["money","wealth","goods","property","finance"] },
  { form: "numm", meaning: "coin", origin: "la", variants: ["nummi"], tags: ["coin","money","currency","token"] },
  { form: "nomism", meaning: "coin, currency", origin: "gk", variants: ["numismat"], tags: ["coin","currency","money","token"] },
  { form: "merc", meaning: "trade, wages", origin: "la", variants: ["merci","mercat"], tags: ["trade","market","merchant","commerce","wages"] },
  { form: "empor", meaning: "trade, market", origin: "gk", variants: ["emporio"], tags: ["trade","market","commerce","merchant"] },
  { form: "agor", meaning: "marketplace, assembly", origin: "gk", variants: ["agora"], tags: ["market","assembly","public square","gathering","speech"] },
  { form: "deb", meaning: "owe, debt", origin: "la", variants: ["debit"], tags: ["debt","owe","obligation","credit","due"] },
  { form: "don", meaning: "gift, give", origin: "la", variants: ["dona","dat"], tags: ["gift","give","donation","grant","present"] },
  { form: "dor", meaning: "gift", origin: "gk", variants: ["doro","doron"], tags: ["gift","give","offering","present"] },
  { form: "prec", meaning: "price, value", origin: "la", variants: ["preci","preti"], tags: ["price","value","worth","cost","precious"] },
  { form: "tim", meaning: "honour, price", origin: "gk", variants: ["timo"], tags: ["honour","value","price","esteem","worth"] },
  { form: "lucr", meaning: "gain, profit", origin: "la", variants: ["lucri"], tags: ["profit","gain","lucre","earnings","greed"] },
  { form: "damn", meaning: "loss, harm", origin: "la", variants: ["damni"], tags: ["loss","harm","damage","condemn","penalty"] },
  { form: "jur", meaning: "law, oath", origin: "la", variants: ["juri","jus","just"], tags: ["law","oath","justice","right","legal"] },
  { form: "leg", meaning: "law", origin: "la", variants: ["legi","legis"], tags: ["law","legal","statute","legislate","rule"] },
  { form: "them", meaning: "law, that which is laid down", origin: "gk", variants: ["themi","themis"], tags: ["law","custom","right","order","divine law"] },
  { form: "dik", meaning: "justice, custom", origin: "gk", variants: ["dico","dike"], tags: ["justice","right","custom","judgment"] },
  { form: "poen", meaning: "penalty, punishment", origin: "la", variants: ["poeni","pen"], tags: ["penalty","punishment","pain","fine","atonement"] },
  { form: "crim", meaning: "charge, crime", origin: "la", variants: ["crimin"], tags: ["crime","accusation","charge","guilt","offence"] },
  { form: "pact", meaning: "agreement", origin: "la", variants: ["pacti"], tags: ["agreement","pact","treaty","covenant","bargain"] },
  { form: "foeder", meaning: "treaty, league", origin: "la", variants: ["foedus","feder"], tags: ["treaty","league","federation","alliance","covenant"] },
  { form: "symbol", meaning: "token, sign thrown together", origin: "gk", variants: ["symbolo"], tags: ["symbol","token","sign","emblem","pledge"] },

  // ---------- war, peace, power ----------
  { form: "bell", meaning: "war", origin: "la", variants: ["belli","belliger"], tags: ["war","combat","conflict","battle","belligerent"] },
  { form: "polem", meaning: "war, dispute", origin: "gk", variants: ["polemo"], tags: ["war","conflict","dispute","polemic","battle"] },
  { form: "mach", meaning: "battle, fight", origin: "gk", variants: ["macho","machia"], tags: ["battle","fight","combat","struggle"] },
  { form: "pugn", meaning: "fight, fist", origin: "la", variants: ["pugni","pugnac"], tags: ["fight","combat","struggle","fist","repugnant"] },
  { form: "pac", meaning: "peace", origin: "la", variants: ["paci","pax"], tags: ["peace","calm","truce","pacify","quiet"] },
  { form: "iren", meaning: "peace", origin: "gk", variants: ["ireno","eiren"], tags: ["peace","calm","truce","serenity"] },
  { form: "milit", meaning: "soldier, army", origin: "la", variants: ["militi"], tags: ["soldier","army","military","service","campaign"] },
  { form: "strat", meaning: "army, encamped", origin: "gk", variants: ["strato","strateg"], tags: ["army","strategy","general","campaign","host"] },
  { form: "arm", meaning: "weapon, arm", origin: "la", variants: ["armi"], tags: ["weapon","arms","armour","equip","army"] },
  { form: "hopl", meaning: "weapon, armour", origin: "gk", variants: ["hoplo"], tags: ["weapon","armour","arms","shield"] },
  { form: "scut", meaning: "shield", origin: "la", variants: ["scuti"], tags: ["shield","protection","cover","defence"] },
  { form: "aspid", meaning: "shield", origin: "gk", variants: ["aspido"], tags: ["shield","protection","defence"] },
  { form: "vict", meaning: "conquest, victory", origin: "la", variants: ["victor"], tags: ["victory","conquest","triumph","win"] },
  { form: "nic", meaning: "victory", origin: "gk", variants: ["nico","nike"], tags: ["victory","conquest","triumph","win"] },
  { form: "domin", meaning: "master, lordship", origin: "la", variants: ["domini"], tags: ["master","rule","dominion","lord","control"] },
  { form: "despot", meaning: "master, absolute ruler", origin: "gk", variants: ["despoto"], tags: ["master","ruler","tyrant","absolute","control"] },
  { form: "tyrann", meaning: "absolute ruler", origin: "gk", variants: ["tyranno"], tags: ["tyrant","ruler","absolute","oppression"] },
  { form: "reg", meaning: "king, rule", origin: "la", variants: ["regi","rex"], tags: ["king","rule","reign","royal","regime"] },
  { form: "basil", meaning: "king", origin: "gk", variants: ["basileo"], tags: ["king","royal","sovereign","basilica"] },
  { form: "serv", meaning: "slave, serve", origin: "la", variants: ["servi"], tags: ["serve","slave","servant","service","bondage"] },
  { form: "doul", meaning: "slave, servitude", origin: "gk", variants: ["doulo"], tags: ["slave","servitude","bondage","serve"] },
  { form: "liber", meaning: "free", origin: "la", variants: ["liberi"], tags: ["free","liberty","freedom","release"] },
  { form: "eleuther", meaning: "free", origin: "gk", variants: ["eleuthero"], tags: ["free","liberty","freedom","emancipation"] },

  // ---------- food, growth, sustenance ----------
  { form: "cib", meaning: "food", origin: "la", variants: ["cibi"], tags: ["food","nourishment","meal","eat"] },
  { form: "sit", meaning: "food, grain", origin: "gk", variants: ["sito"], tags: ["food","grain","nourishment","eat","appetite"] },
  { form: "troph", meaning: "nourishment, growth", origin: "gk", variants: ["tropho"], tags: ["nourishment","food","growth","feeding","nurture"] },
  { form: "nutri", meaning: "nourish", origin: "la", variants: ["nutrit"], tags: ["nourish","feed","nurture","food","growth"] },
  { form: "pan", meaning: "bread", origin: "la", variants: ["pani"], tags: ["bread","loaf","food","pantry","companion"] },
  { form: "art", meaning: "bread, loaf", origin: "gk", variants: ["arto"], tags: ["bread","loaf","food"] },
  { form: "lact", meaning: "milk", origin: "la", variants: ["lacti","lacto"], tags: ["milk","dairy","nursing","white"] },
  { form: "galact", meaning: "milk", origin: "gk", variants: ["galacto","gala"], tags: ["milk","dairy","galaxy","white"] },
  { form: "vin", meaning: "wine", origin: "la", variants: ["vini"], tags: ["wine","vine","grape","ferment","drink"] },
  { form: "oen", meaning: "wine", origin: "gk", variants: ["oeno","oino"], tags: ["wine","vine","grape","drink"] },
  { form: "ole", meaning: "oil", origin: "la", variants: ["olei","oleo"], tags: ["oil","olive","grease","unguent"] },
  { form: "elae", meaning: "olive, oil", origin: "gk", variants: ["elaeo","elaio"], tags: ["oil","olive","grease"] },
  { form: "fam", meaning: "hunger, famine", origin: "la", variants: ["fami"], tags: ["hunger","famine","starvation","want","appetite"] },
  { form: "lim", meaning: "hunger, famine", origin: "gk", variants: ["limo"], tags: ["hunger","famine","starvation","want"] },
  { form: "sit", meaning: "thirst", origin: "la", variants: ["siti"], tags: ["thirst","dryness","craving","drink"] },
  { form: "dips", meaning: "thirst", origin: "gk", variants: ["dipso"], tags: ["thirst","craving","drink"] },
  { form: "mess", meaning: "harvest, reaping", origin: "la", variants: ["messi"], tags: ["harvest","reap","crop","gather"] },
  { form: "amet", meaning: "harvest, reaping", origin: "gk", variants: ["ameto"], tags: ["harvest","reap","crop","gather"] },
  { form: "agr", meaning: "field, land", origin: "la", variants: ["agri","agro"], tags: ["field","farm","land","agriculture","cultivation"] },
  { form: "arv", meaning: "ploughed field", origin: "la", variants: ["arvi"], tags: ["field","farm","plough","tillage"] },
  { form: "cult", meaning: "till, cultivate, worship", origin: "la", variants: ["culti","coli"], tags: ["cultivate","farm","culture","worship","tend"] },
  { form: "past", meaning: "feed, pasture", origin: "la", variants: ["pasc","pastor"], tags: ["pasture","graze","feed","shepherd","herd"] },
  { form: "ferment", meaning: "leaven, ferment", origin: "la", variants: ["fermenti"], tags: ["ferment","leaven","yeast","brew","transform"] },
  { form: "zym", meaning: "leaven, ferment", origin: "gk", variants: ["zymo"], tags: ["ferment","leaven","yeast","enzyme","brew"] },

  // ---------- structure, building, place ----------
  { form: "domus", meaning: "house, home", origin: "la", variants: ["domi","domest"], tags: ["house","home","domestic","dwelling","household"] },
  { form: "aedi", meaning: "building, temple", origin: "la", variants: ["aedific","edifi"], tags: ["building","edifice","construct","temple"] },
  { form: "mur", meaning: "wall", origin: "la", variants: ["muri","muro"], tags: ["wall","rampart","enclosure","barrier","immure"] },
  { form: "teich", meaning: "wall", origin: "gk", variants: ["teicho"], tags: ["wall","rampart","fortification","barrier"] },
  { form: "port", meaning: "gate, door", origin: "la", variants: ["porti","portal"], tags: ["door","gate","portal","entrance","threshold"] },
  { form: "thyr", meaning: "door", origin: "gk", variants: ["thyro"], tags: ["door","gate","entrance","opening"] },
  { form: "limin", meaning: "threshold", origin: "la", variants: ["limini"], tags: ["threshold","doorway","boundary","liminal","edge"] },
  { form: "fenestr", meaning: "window", origin: "la", variants: ["fenestri"], tags: ["window","opening","aperture","view"] },
  { form: "turr", meaning: "tower", origin: "la", variants: ["turri"], tags: ["tower","height","fortress","spire"] },
  { form: "pyrg", meaning: "tower", origin: "gk", variants: ["pyrgo"], tags: ["tower","fortress","height","spire"] },
  { form: "pont", meaning: "bridge", origin: "la", variants: ["ponti"], tags: ["bridge","crossing","span","link","pontiff"] },
  { form: "gephyr", meaning: "bridge", origin: "gk", variants: ["gephyro"], tags: ["bridge","crossing","span","link"] },
  { form: "via", meaning: "road, way", origin: "la", variants: ["vi","viat"], tags: ["road","way","path","route","journey","street"] },
  { form: "hod", meaning: "road, way", origin: "gk", variants: ["hodo","od"], tags: ["road","way","path","route","journey","method"] },
  { form: "trit", meaning: "worn path, rubbing", origin: "gk", variants: ["trito"], tags: ["path","worn","rub","friction","trite"] },
  { form: "column", meaning: "column, pillar", origin: "la", variants: ["columni"], tags: ["column","pillar","support","upright"] },
  { form: "styl", meaning: "pillar, pointed instrument", origin: "gk", variants: ["stylo"], tags: ["pillar","column","style","pointed","stake"] },
  { form: "fund", meaning: "bottom, foundation", origin: "la", variants: ["fundi","fundament"], tags: ["foundation","bottom","base","ground","fundamental"] },
  { form: "tect", meaning: "roof, cover", origin: "la", variants: ["tecti"], tags: ["roof","cover","shelter","protect","conceal"] },
  { form: "steg", meaning: "roof, cover", origin: "gk", variants: ["stego"], tags: ["roof","cover","shelter","conceal"] },
  { form: "cam", meaning: "chamber, vault", origin: "la", variants: ["camer"], tags: ["chamber","room","vault","cell","camera"] },
  { form: "thalam", meaning: "chamber, inner room", origin: "gk", variants: ["thalamo"], tags: ["chamber","room","inner","bedroom","cell"] },
  { form: "labyrinth", meaning: "maze", origin: "gk", variants: ["labyrintho"], tags: ["maze","labyrinth","winding","confusion","passage"] },
  { form: "templ", meaning: "temple, marked precinct", origin: "la", variants: ["templi"], tags: ["temple","sanctuary","precinct","sacred space"] },
  { form: "na", meaning: "temple, shrine", origin: "gk", variants: ["nao","naos"], tags: ["temple","shrine","sanctuary"] },
  { form: "sepulc", meaning: "tomb, burial", origin: "la", variants: ["sepulchr"], tags: ["tomb","grave","burial","sepulchre"] },
  { form: "taph", meaning: "tomb, burial", origin: "gk", variants: ["tapho"], tags: ["tomb","grave","burial","epitaph"] },
  { form: "hort", meaning: "garden", origin: "la", variants: ["horti"], tags: ["garden","cultivation","enclosure","orchard"] },
  { form: "cep", meaning: "garden", origin: "gk", variants: ["cepo","kepo"], tags: ["garden","orchard","cultivation"] },

  // ---------- number, measure, shape ----------
  { form: "numer", meaning: "number", origin: "la", variants: ["numeri"], tags: ["number","count","enumerate","numeral","quantity"] },
  { form: "arithm", meaning: "number", origin: "gk", variants: ["arithmo"], tags: ["number","count","arithmetic","quantity"] },
  { form: "calc", meaning: "pebble, reckon", origin: "la", variants: ["calcul"], tags: ["calculate","reckon","count","pebble","compute"] },
  { form: "line", meaning: "line, thread", origin: "la", variants: ["linea","lini"], tags: ["line","linear","stroke","thread","boundary"] },
  { form: "gramm", meaning: "line, letter, written", origin: "gk", variants: ["grammo"], tags: ["line","letter","writing","gram","record"] },
  { form: "circ", meaning: "ring, circle", origin: "la", variants: ["circul","circum"], tags: ["circle","ring","round","circuit","around"] },
  { form: "cycl", meaning: "circle, wheel", origin: "gk", variants: ["cyclo","kykl"], tags: ["circle","cycle","wheel","ring","recurrence"] },
  { form: "punct", meaning: "point, prick", origin: "la", variants: ["puncti","pung"], tags: ["point","dot","puncture","prick","precise"] },
  { form: "stigm", meaning: "point, mark, brand", origin: "gk", variants: ["stigmato"], tags: ["point","mark","brand","stigma","spot"] },
  { form: "quadr", meaning: "four, square", origin: "la", variants: ["quadri"], tags: ["four","square","quadrant","fourfold"] },
  { form: "tetra", meaning: "four", origin: "gk", variants: ["tetr"], tags: ["four","fourfold","quadruple"] },
  { form: "pent", meaning: "five", origin: "gk", variants: ["penta"], tags: ["five","fivefold","pentagon"] },
  { form: "quinqu", meaning: "five", origin: "la", variants: ["quint"], tags: ["five","fivefold","quintuple"] },
  { form: "hex", meaning: "six", origin: "gk", variants: ["hexa"], tags: ["six","sixfold","hexagon"] },
  { form: "sex", meaning: "six", origin: "la", variants: ["sext"], tags: ["six","sixfold","sextuple"] },
  { form: "hept", meaning: "seven", origin: "gk", variants: ["hepta"], tags: ["seven","sevenfold"] },
  { form: "sept", meaning: "seven", origin: "la", variants: ["septem"], tags: ["seven","sevenfold"] },
  { form: "oct", meaning: "eight", origin: "la", variants: ["octa","octo"], tags: ["eight","eightfold","octave"] },
  { form: "enne", meaning: "nine", origin: "gk", variants: ["ennea"], tags: ["nine","ninefold"] },
  { form: "nov", meaning: "nine", origin: "la", variants: ["novem"], tags: ["nine","ninefold"] },
  { form: "dec", meaning: "ten", origin: "la", variants: ["deci","decim"], tags: ["ten","tenfold","decimal"] },
  { form: "hect", meaning: "hundred", origin: "gk", variants: ["hecto"], tags: ["hundred","hundredfold"] },
  { form: "cent", meaning: "hundred", origin: "la", variants: ["centi"], tags: ["hundred","hundredfold","century","percent"] },
  { form: "mill", meaning: "thousand", origin: "la", variants: ["milli"], tags: ["thousand","thousandfold","millennium"] },
  { form: "kil", meaning: "thousand", origin: "gk", variants: ["kilo","chili"], tags: ["thousand","thousandfold"] },
  { form: "myri", meaning: "ten thousand, countless", origin: "gk", variants: ["myria"], tags: ["countless","myriad","many","ten thousand","multitude"] },
  { form: "pond", meaning: "weight", origin: "la", variants: ["ponder"], tags: ["weight","heavy","ponder","balance","gravity"] },
  { form: "bar", meaning: "weight, pressure", origin: "gk", variants: ["baro","bary"], tags: ["weight","pressure","heavy","barometer"] },
  { form: "lev", meaning: "light in weight, raise", origin: "la", variants: ["levi"], tags: ["light","raise","lift","levity","buoyant"] },
  { form: "long", meaning: "long", origin: "la", variants: ["longi"], tags: ["long","length","extended","distance"] },
  { form: "brev", meaning: "short, brief", origin: "la", variants: ["brevi"], tags: ["short","brief","abbreviated","concise"] },
  { form: "brachy", meaning: "short", origin: "gk", variants: ["brach"], tags: ["short","brief","abbreviated"] },
  { form: "lat", meaning: "wide, broad", origin: "la", variants: ["lati"], tags: ["wide","broad","latitude","extent"] },
  { form: "eury", meaning: "wide, broad", origin: "gk", variants: ["eur"], tags: ["wide","broad","extensive"] },
  { form: "steno", meaning: "narrow", origin: "gk", variants: ["sten"], tags: ["narrow","tight","constricted","shorthand"] },
  { form: "angust", meaning: "narrow", origin: "la", variants: ["angusti"], tags: ["narrow","tight","constricted","anguish"] },

  // ---------- sense, sign, expression ----------
  { form: "sil", meaning: "silence", origin: "la", variants: ["silen","tac","tacit"], tags: ["silence","quiet","hush","unspoken","still"] },
  { form: "sig", meaning: "sign, mark", origin: "la", variants: ["sign","signi"], tags: ["sign","mark","signal","token","designate"] },
  { form: "sem", meaning: "sign, meaning", origin: "gk", variants: ["semi","semio","semant"], tags: ["sign","meaning","signal","semantic","symbol"] },
  { form: "icon", meaning: "image, likeness", origin: "gk", variants: ["icono"], tags: ["image","likeness","icon","picture","representation"] },
  { form: "imag", meaning: "image, likeness", origin: "la", variants: ["imagin"], tags: ["image","picture","imagination","likeness","reflection"] },
  { form: "simul", meaning: "likeness, pretend", origin: "la", variants: ["simil"], tags: ["likeness","similar","simulation","resemblance","pretend"] },
  { form: "spectr", meaning: "appearance, apparition", origin: "la", variants: ["spectri"], tags: ["spectre","apparition","spectrum","appearance","ghost"] },
  { form: "phant", meaning: "appear, show", origin: "gk", variants: ["phanto","phas","phen"], tags: ["appearance","phantom","phenomenon","show","apparition"] },
  { form: "chrom", meaning: "colour", origin: "gk", variants: ["chromo","chromat"], tags: ["colour","hue","pigment","chroma","tint"] },
  { form: "color", meaning: "colour", origin: "la", variants: ["colori"], tags: ["colour","hue","pigment","tint","shade"] },
  { form: "leuc", meaning: "white, bright", origin: "gk", variants: ["leuco","leuk"], tags: ["white","bright","pale","clear"] },
  { form: "alb", meaning: "white", origin: "la", variants: ["albi"], tags: ["white","pale","bright","album"] },
  { form: "nigr", meaning: "black", origin: "la", variants: ["nigri"], tags: ["black","dark","ink","denigrate"] },
  { form: "erythr", meaning: "red", origin: "gk", variants: ["erythro"], tags: ["red","flushed","ruddy"] },
  { form: "rub", meaning: "red", origin: "la", variants: ["rubi","rubr"], tags: ["red","ruby","blush","ruddy"] },
  { form: "cyan", meaning: "blue", origin: "gk", variants: ["cyano"], tags: ["blue","cyan","azure"] },
  { form: "caerul", meaning: "sky blue", origin: "la", variants: ["cerul"], tags: ["blue","azure","sky","sea"] },
  { form: "chlor", meaning: "green, pale", origin: "gk", variants: ["chloro"], tags: ["green","pale","chlorine","verdure"] },
  { form: "vir", meaning: "green", origin: "la", variants: ["viri","virid"], tags: ["green","verdant","fresh","growth"] },
  { form: "xanth", meaning: "yellow", origin: "gk", variants: ["xantho"], tags: ["yellow","golden","blond"] },
  { form: "flav", meaning: "yellow, golden", origin: "la", variants: ["flavi"], tags: ["yellow","golden","blond"] },
  { form: "porphyr", meaning: "purple", origin: "gk", variants: ["porphyro"], tags: ["purple","royal","violet"] },
  { form: "purpur", meaning: "purple", origin: "la", variants: ["purpuri"], tags: ["purple","royal","violet"] },
  { form: "polio", meaning: "grey", origin: "gk", variants: ["poli"], tags: ["grey","ashen","hoary"] },
  { form: "cin", meaning: "ash, ashen", origin: "la", variants: ["ciner"], tags: ["ash","grey","cinder","burnt","remains"] },
  { form: "aesthe", meaning: "sense, perceive", origin: "gk", variants: ["aesthes","esthe"], tags: ["sense","perception","feeling","aesthetic","sensation"] },
  { form: "sent", meaning: "feel, perceive", origin: "la", variants: ["sensi","sens"], tags: ["feel","sense","perceive","sentiment","sensation"] },
  { form: "tang", meaning: "touch", origin: "la", variants: ["tact","ting"], tags: ["touch","contact","tangible","tactile","contiguous"] },
  { form: "hapt", meaning: "touch, fasten", origin: "gk", variants: ["hapto"], tags: ["touch","contact","haptic","grasp","fasten"] },
  { form: "gust", meaning: "taste", origin: "la", variants: ["gusti"], tags: ["taste","flavour","savour","relish"] },
  { form: "geus", meaning: "taste", origin: "gk", variants: ["geuso"], tags: ["taste","flavour","savour"] },
  { form: "olfact", meaning: "smell", origin: "la", variants: ["olfacti"], tags: ["smell","scent","odour","nose"] },
  { form: "osm", meaning: "smell, odour", origin: "gk", variants: ["osmo"], tags: ["smell","scent","odour","aroma"] },
  { form: "od", meaning: "smell, odour", origin: "la", variants: ["odor"], tags: ["smell","scent","odour","fragrance"] },
  { form: "melod", meaning: "song, tune", origin: "gk", variants: ["melo","melos"], tags: ["song","melody","tune","music","limb"] },
  { form: "cant", meaning: "sing", origin: "la", variants: ["canti","cent"], tags: ["sing","song","chant","incantation","voice"] },
  { form: "od", meaning: "song, ode", origin: "gk", variants: ["ode","odo"], tags: ["song","ode","chant","singing"] },
  { form: "harmon", meaning: "fitting together, harmony", origin: "gk", variants: ["harmono"], tags: ["harmony","concord","fitting","tuning","agreement"] },
  { form: "ton", meaning: "tone, stretch", origin: "gk", variants: ["tono"], tags: ["tone","pitch","tension","tune","sound"] },
  { form: "clam", meaning: "cry out, shout", origin: "la", variants: ["clama","clamat"], tags: ["shout","cry","proclaim","clamour","exclaim"] },
  { form: "boa", meaning: "shout, cry", origin: "gk", variants: ["boe"], tags: ["shout","cry","call","clamour"] },
  { form: "susurr", meaning: "whisper, murmur", origin: "la", variants: ["susurri"], tags: ["whisper","murmur","rustle","hum","soft sound"] },
  { form: "psithyr", meaning: "whisper", origin: "gk", variants: ["psithyro"], tags: ["whisper","murmur","rustle"] },
  { form: "ech", meaning: "sound, echo", origin: "gk", variants: ["echo"], tags: ["echo","sound","resonance","reverberation","reflection"] },
  { form: "son", meaning: "sound", origin: "la", variants: ["soni","sonor"], tags: ["sound","resonance","tone","noise","audible"] },
  { form: "strep", meaning: "noise, din", origin: "la", variants: ["strepi","strepit"], tags: ["noise","din","clamour","racket","uproar"] },
  { form: "psoph", meaning: "noise, sound", origin: "gk", variants: ["psopho"], tags: ["noise","sound","din","rattle"] },
  { form: "rhet", meaning: "speaker, orator", origin: "gk", variants: ["rheto","rhetor"], tags: ["speech","oratory","rhetoric","speaker","persuasion"] },
  { form: "loqu", meaning: "speak", origin: "la", variants: ["locut","loqui"], tags: ["speak","talk","eloquent","utterance","speech"] },
  { form: "narr", meaning: "tell, relate", origin: "la", variants: ["narrat"], tags: ["tell","narrate","story","account","recount"] },
  { form: "myth", meaning: "story, speech", origin: "gk", variants: ["mytho"], tags: ["myth","story","legend","tale","narrative"] },
  { form: "fabul", meaning: "story, fable", origin: "la", variants: ["fabuli"], tags: ["story","fable","tale","fiction","narrative"] },
  { form: "stich", meaning: "row, line of verse", origin: "gk", variants: ["sticho"], tags: ["verse","line","row","stanza","poetry"] },
  { form: "vers", meaning: "verse, turning", origin: "la", variants: ["versi"], tags: ["verse","line","poetry","turning","stanza"] },
  { form: "syllab", meaning: "syllable, taken together", origin: "gk", variants: ["syllabo"], tags: ["syllable","sound unit","utterance","speech","babble"] },
  { form: "lex", meaning: "word, speech", origin: "gk", variants: ["lexi","lexic"], tags: ["word","vocabulary","lexicon","diction","speech"] },
  { form: "verb", meaning: "word", origin: "la", variants: ["verbi"], tags: ["word","verbal","speech","term","utterance"] },
  { form: "onom", meaning: "name, word", origin: "gk", variants: ["onoma","onomat","onym"], tags: ["name","word","naming","term","designation"] },
  { form: "nomin", meaning: "name", origin: "la", variants: ["nomen","nomini"], tags: ["name","naming","noun","designation","nominate"] },

  // ---------- motion, change, process ----------
  { form: "curr", meaning: "run, flow", origin: "la", variants: ["curs","cours"], tags: ["run","flow","current","course","race"] },
  { form: "drom", meaning: "running, course", origin: "gk", variants: ["dromo"], tags: ["run","race","course","track","speed"] },
  { form: "grad", meaning: "step, walk", origin: "la", variants: ["gress","gradi"], tags: ["step","walk","progress","degree","grade"] },
  { form: "bat", meaning: "step, go", origin: "gk", variants: ["bas","bato"], tags: ["step","go","walk","base","tread"] },
  { form: "salt", meaning: "leap, dance", origin: "la", variants: ["salti"], tags: ["leap","jump","dance","spring"] },
  { form: "orches", meaning: "dance", origin: "gk", variants: ["orchestr"], tags: ["dance","orchestra","movement","chorus"] },
  { form: "vol", meaning: "fly", origin: "la", variants: ["voli","volat"], tags: ["fly","flight","wing","soar","volatile"] },
  { form: "pet", meaning: "fly, rush", origin: "gk", variants: ["peto"], tags: ["fly","flight","rush","swoop"] },
  { form: "na", meaning: "swim, float", origin: "la", variants: ["nat","nav"], tags: ["swim","float","sail","navigate","water"] },
  { form: "ne", meaning: "swim, sail", origin: "gk", variants: ["neo","nech"], tags: ["swim","float","sail"] },
  { form: "rep", meaning: "creep, crawl", origin: "la", variants: ["rept"], tags: ["creep","crawl","reptile","slither"] },
  { form: "herp", meaning: "creep, crawl", origin: "gk", variants: ["herpet","herpeto"], tags: ["creep","crawl","reptile","slither"] },
  { form: "tract", meaning: "path, region", origin: "la", variants: ["tracti"], tags: ["tract","region","stretch","extent","path"] },
  { form: "vagr", meaning: "wander", origin: "la", variants: ["vag","vaga"], tags: ["wander","stray","roam","vague","drift"] },
  { form: "plan", meaning: "wander, err", origin: "gk", variants: ["plano","planet"], tags: ["wander","stray","roam","planet","drift","error"] },
  { form: "err", meaning: "stray, wander", origin: "la", variants: ["erra","errat"], tags: ["wander","stray","error","mistake","roam","drift"] },
  { form: "labi", meaning: "slip, glide, fall", origin: "la", variants: ["laps"], tags: ["slip","glide","lapse","fall","drift"] },
  { form: "rheu", meaning: "flow, stream", origin: "gk", variants: ["rheo","rrhe"], tags: ["flow","stream","current","flux","drift"] },
  { form: "trop", meaning: "turn, change", origin: "gk", variants: ["tropo"], tags: ["turn","change","tropism","direction","conversion"] },
  { form: "camb", meaning: "exchange, change", origin: "la", variants: ["cambi"], tags: ["exchange","change","barter","swap"] },
  { form: "allag", meaning: "change, exchange", origin: "gk", variants: ["allasso","allo"], tags: ["change","exchange","alter","other"] },
  { form: "gign", meaning: "come into being", origin: "gk", variants: ["gigno","gon"], tags: ["become","birth","generate","origin","begin"] },
  { form: "or", meaning: "rise, begin", origin: "la", variants: ["ori","orig","ort"], tags: ["rise","begin","origin","source","east"] },
  { form: "fin", meaning: "end, boundary", origin: "la", variants: ["fini"], tags: ["end","finish","boundary","limit","final","definition"] },
  { form: "term", meaning: "boundary, limit", origin: "la", variants: ["termin"], tags: ["boundary","limit","end","term","terminus"] },
  { form: "esch", meaning: "last, furthest", origin: "gk", variants: ["escha","eschato"], tags: ["last","final","end","furthest","ultimate"] },
  { form: "phthor", meaning: "decay, destruction", origin: "gk", variants: ["phthoro"], tags: ["decay","destruction","corruption","ruin","spoil"] },
  { form: "put", meaning: "rot, decay", origin: "la", variants: ["putr","putri"], tags: ["rot","decay","putrid","spoil","decompose"] },
  { form: "sap", meaning: "rot, putrefy", origin: "gk", variants: ["sapro"], tags: ["rot","decay","putrid","decompose"] },
  { form: "ruin", meaning: "collapse, fall", origin: "la", variants: ["ruini","ru"], tags: ["ruin","collapse","fall","wreck","downfall"] },
  { form: "fract", meaning: "break", origin: "la", variants: ["frag","fring"], tags: ["break","fracture","fragment","shatter","split"] },
  { form: "clast", meaning: "break, shatter", origin: "gk", variants: ["clasto","clas"], tags: ["break","shatter","fragment","iconoclast","split"] },
  { form: "sart", meaning: "mend, patch", origin: "la", variants: ["sarci"], tags: ["mend","patch","repair","stitch"] },
  { form: "spir", meaning: "coil, spiral", origin: "la", variants: ["spiri","spiral"], tags: ["coil","spiral","winding","helix","twist"] },
  { form: "helic", meaning: "spiral, coil", origin: "gk", variants: ["helico","helix"], tags: ["spiral","coil","helix","winding","twist"] },
  { form: "vibr", meaning: "shake, quiver", origin: "la", variants: ["vibra"], tags: ["shake","vibrate","quiver","tremble","oscillate"] },
  { form: "seism", meaning: "shaking, earthquake", origin: "gk", variants: ["seismo"], tags: ["shake","quake","tremor","earthquake","vibration"] },
  { form: "trem", meaning: "tremble", origin: "la", variants: ["tremi","tremul"], tags: ["tremble","shake","quiver","tremor","fear"] },
  { form: "stas", meaning: "standing, stoppage", origin: "gk", variants: ["stat","stasi"], tags: ["stand","stasis","stop","stable","standing"] },
  { form: "quiet", meaning: "rest, stillness", origin: "la", variants: ["quiesc","quie"], tags: ["rest","quiet","stillness","calm","repose"] },
  { form: "sort", meaning: "lot, chance, fate", origin: "la", variants: ["sorti","sors"], tags: ["lot","chance","fate","sortition","draw","random","destiny"] },
  { form: "cler", meaning: "lot, allotment", origin: "gk", variants: ["clero","kler"], tags: ["lot","allotment","sortition","inheritance","chance"] },
  { form: "ale", meaning: "dice, chance", origin: "la", variants: ["alea"], tags: ["chance","dice","gamble","random","risk"] },
  { form: "tempest", meaning: "storm, season", origin: "la", variants: ["tempesti"], tags: ["storm","weather","tempest","season","turbulence"] },
  { form: "cheim", meaning: "storm, winter", origin: "gk", variants: ["cheimo","chimo"], tags: ["storm","weather","winter","tempest"] },
  { form: "pellicul", meaning: "thin skin, film", origin: "la", variants: ["pellic"], tags: ["film","membrane","thin skin","layer","coating"] },
  { form: "umen", meaning: "membrane, film", origin: "gk", variants: ["hymen","humen"], tags: ["film","membrane","thin layer","skin"] },
  { form: "vel", meaning: "veil, screen, sail", origin: "la", variants: ["veli","velam"], tags: ["veil","screen","cover","sail","conceal"] },
  { form: "phragm", meaning: "fence, partition", origin: "gk", variants: ["phragmo"], tags: ["fence","partition","screen","barrier","wall"] },
  { form: "cathod", meaning: "way down, descent", origin: "gk", variants: ["cathodo"], tags: ["descent","screen","cathode","down"] },
  // ---- v3.3 gap fill: art, media, civic, making, abstract ----
  { form: "fortun", meaning: "luck, fortune", origin: "la", variants: ["fortu"], tags: ["luck","fortune","chance","fate","hazard"] },
  { form: "tych", meaning: "chance, luck", origin: "gk", variants: ["tycho"], tags: ["luck","chance","fortune","accident","contingency"] },
  { form: "cad", meaning: "fall, befall", origin: "la", variants: ["cas","cid"], tags: ["fall","accident","chance","case","befall","occasion"] },
  { form: "chao", meaning: "chasm, formless void", origin: "gk", variants: ["cha","chaot"], tags: ["chaos","void","disorder","abyss","formless"] },
  { form: "scal", meaning: "ladder, steps", origin: "la", variants: ["scali"], tags: ["scale","ladder","steps","ascent","gradation"] },
  { form: "climax", meaning: "ladder, scale", origin: "gk", variants: ["climact"], tags: ["scale","ladder","climax","ascent","degree"] },
  { form: "rat", meaning: "reckoning, proportion", origin: "la", variants: ["ratio","ration"], tags: ["ratio","reckoning","proportion","reason","rate","calculation"] },
  { form: "iter", meaning: "again, repeat", origin: "la", variants: ["itera"], tags: ["repetition","again","iterate","repeat","refrain"] },
  { form: "palin", meaning: "again, back", origin: "gk", variants: ["palim"], tags: ["repetition","again","back","recurrence","palindrome","refrain"] },
  { form: "chord", meaning: "string, gut", origin: "gk", variants: ["chordo","cord"], tags: ["string","chord","cord","sinew","instrument"] },
  { form: "bomb", meaning: "booming, humming", origin: "gk", variants: ["bombo"], tags: ["drone","hum","boom","buzz","low sound"] },
  { form: "gest", meaning: "carry, bear, behave", origin: "la", variants: ["gesti","ger"], tags: ["gesture","carry","bearing","conduct","behaviour"] },
  { form: "nota", meaning: "mark, note", origin: "la", variants: ["notat"], tags: ["note","mark","score","notation","sign","record"] },
  { form: "sculp", meaning: "carve, cut", origin: "la", variants: ["sculpt"], tags: ["carve","sculpt","sculpture","cut","chisel","shape"] },
  { form: "glyph", meaning: "carving, incised mark", origin: "gk", variants: ["glypho","glypt"], tags: ["carve","glyph","incise","engrave","letterform","mark"] },
  { form: "typ", meaning: "impression, stamp", origin: "gk", variants: ["typo"], tags: ["stamp","type","impression","print","model","mark"] },
  { form: "sigill", meaning: "seal, signet", origin: "la", variants: ["sigilli"], tags: ["stamp","seal","signet","impress","emblem"] },
  { form: "person", meaning: "mask, character", origin: "la", variants: ["personi"], tags: ["mask","person","character","role","persona"] },
  { form: "prosop", meaning: "face, mask", origin: "gk", variants: ["prosopo"], tags: ["face","mask","countenance","person","character"] },
  { form: "neurospast", meaning: "puppet, string-pulled", origin: "gk", variants: ["neurospasto"], tags: ["puppet","marionette","string","manipulate"] },
  { form: "theatr", meaning: "place for viewing", origin: "gk", variants: ["theatro"], tags: ["theatre","stage","spectacle","viewing","audience"] },
  { form: "scen", meaning: "stage, tent", origin: "gk", variants: ["sceno","skene"], tags: ["stage","scene","backdrop","setting","theatre"] },
  { form: "improvis", meaning: "unforeseen, unprepared", origin: "la", variants: ["improvi"], tags: ["improvisation","unprepared","spontaneous","unforeseen"] },
  { form: "autoschedi", meaning: "on the spot, offhand", origin: "gk", variants: ["autoschedio"], tags: ["improvisation","offhand","spontaneous","impromptu"] },
  { form: "codic", meaning: "tablet, book, code", origin: "la", variants: ["codi","codex"], tags: ["code","codex","book","tablet","cipher","record"] },
  { form: "nod", meaning: "knot", origin: "la", variants: ["nodi","nodul"], tags: ["knot","node","tie","junction","tangle"] },
  { form: "thesaur", meaning: "treasury, store", origin: "gk", variants: ["thesauro"], tags: ["store","storage","treasury","hoard","archive","repository"] },
  { form: "cell", meaning: "small room, storeroom", origin: "la", variants: ["celli","cellul"], tags: ["cell","room","storage","compartment","chamber"] },
  { form: "indic", meaning: "point out, show", origin: "la", variants: ["indi","indict"], tags: ["index","indicate","point","show","sign"] },
  { form: "deict", meaning: "show, point out", origin: "gk", variants: ["deicto","deix"], tags: ["index","point","show","demonstrate","deixis"] },
  { form: "pict", meaning: "paint, depict", origin: "la", variants: ["picto","ping"], tags: ["paint","picture","depict","image","pigment","pixel"] },
  { form: "laqu", meaning: "noose, loop", origin: "la", variants: ["laque"], tags: ["loop","noose","snare","knot","entangle"] },
  { form: "antenn", meaning: "yardarm, feeler", origin: "la", variants: ["antenni"], tags: ["antenna","feeler","aerial","receiver"] },
  { form: "lent", meaning: "lentil, lens", origin: "la", variants: ["lenti","lens"], tags: ["lens","lentil","focus","magnify","optic"] },
  { form: "phac", meaning: "lentil, lens", origin: "gk", variants: ["phaco","phak"], tags: ["lens","lentil","focus","optic"] },
  { form: "ject", meaning: "throw, cast", origin: "la", variants: ["jact","jac"], tags: ["throw","cast","projection","hurl","eject","project"] },
  { form: "mod", meaning: "measure, manner", origin: "la", variants: ["modul","modi"], tags: ["model","measure","manner","mode","module","pattern","moderate"] },
  { form: "plate", meaning: "broad street, flat", origin: "gk", variants: ["platy","plat"], tags: ["plaza","broad","flat","street","square","wide"] },
  { form: "vot", meaning: "vow, vote", origin: "la", variants: ["voti","vov"], tags: ["vote","vow","pledge","ballot","devote"] },
  { form: "pseph", meaning: "pebble, ballot", origin: "gk", variants: ["psepho"], tags: ["vote","ballot","pebble","election","psephology","count"] },
  { form: "consil", meaning: "counsel, deliberation", origin: "la", variants: ["consili"], tags: ["council","counsel","deliberation","advice","assembly"] },
  { form: "boul", meaning: "council, will", origin: "gk", variants: ["boulo","boule"], tags: ["council","assembly","deliberation","will","resolve"] },
  { form: "zon", meaning: "belt, girdle, zone", origin: "gk", variants: ["zono"], tags: ["zone","belt","girdle","band","zoning","district"] },
  { form: "pomp", meaning: "procession", origin: "gk", variants: ["pompo"], tags: ["parade","procession","pageant","display","ceremony"] },
  { form: "fest", meaning: "feast, festival", origin: "la", variants: ["festi","feri"], tags: ["festival","feast","celebration","holiday","revel"] },
  { form: "heort", meaning: "feast, festival", origin: "gk", variants: ["heorto"], tags: ["festival","feast","celebration","holiday"] },
  { form: "scopul", meaning: "rock, reef", origin: "la", variants: ["scopuli"], tags: ["reef","rock","crag","shoal","hazard"] },
  { form: "fum", meaning: "smoke, fume", origin: "la", variants: ["fumi"], tags: ["smoke","fume","vapour","incense","haze"] },
  { form: "capn", meaning: "smoke", origin: "gk", variants: ["capno","kapno"], tags: ["smoke","fume","vapour","soot"] },
  { form: "carb", meaning: "coal, charcoal", origin: "la", variants: ["carbo","carbon"], tags: ["coal","charcoal","carbon","ember","burnt"] },
  { form: "scintill", meaning: "spark, glimmer", origin: "la", variants: ["scintil"], tags: ["spark","glimmer","flash","twinkle","scintillate"] },
  { form: "spinther", meaning: "spark", origin: "gk", variants: ["spinthero"], tags: ["spark","flash","glimmer","ignition"] },
  { form: "favill", meaning: "glowing ash, ember", origin: "la", variants: ["favilli"], tags: ["ember","ash","glowing","cinder","smoulder"] },
  { form: "spor", meaning: "seed, sowing, spore", origin: "gk", variants: ["sporo","spora"], tags: ["spore","seed","sowing","dispersal","scatter"] },
  { form: "fus", meaning: "pour, melt, cast", origin: "la", variants: ["fund","fusi"], tags: ["cast","pour","melt","fuse","foundry","diffuse"] },
  { form: "solid", meaning: "whole, firm, solder", origin: "la", variants: ["solidi"], tags: ["solid","firm","weld","solder","consolidate","whole"] },
  { form: "polit", meaning: "polish, smooth", origin: "la", variants: ["poli"], tags: ["polish","smooth","refine","burnish","gloss"] },
  { form: "lei", meaning: "smooth", origin: "gk", variants: ["leio"], tags: ["smooth","polish","even","sleek"] },
  { form: "tinct", meaning: "dye, tinge", origin: "la", variants: ["ting","tinctur"], tags: ["dye","tint","stain","tinge","colour"] },
  { form: "baph", meaning: "dip, dye", origin: "gk", variants: ["bapho","bapt"], tags: ["dye","dip","immerse","stain","baptize"] },
  { form: "specul", meaning: "mirror, watchtower", origin: "la", variants: ["speculi"], tags: ["mirror","reflection","speculate","watch","glass"] },
  { form: "catoptr", meaning: "mirror", origin: "gk", variants: ["catoptro","katoptr"], tags: ["mirror","reflection","reflecting","glass"] },
  { form: "cresc", meaning: "grow, increase", origin: "la", variants: ["cret","cre"], tags: ["grow","increase","accretion","accumulate","crescent","swell"] },
  { form: "aux", meaning: "increase, growth", origin: "gk", variants: ["auxo","auxe"], tags: ["increase","growth","accretion","augment","enlarge"] },
  { form: "sid", meaning: "settle, sit", origin: "la", variants: ["sess","sed"], tags: ["settle","residue","sediment","sit","reside","remain"] },
  { form: "faci", meaning: "face, form, surface", origin: "la", variants: ["faci","facia"], tags: ["face","surface","interface","facade","aspect","front"] },
  { form: "specim", meaning: "sample, token, specimen", origin: "la", variants: ["specimin"], tags: ["specimen","sample","token","example","slide"] },
  { form: "liturg", meaning: "public rite, service", origin: "gk", variants: ["liturgo","leitourg"], tags: ["liturgy","rite","service","ceremony","worship","public work"] },
  { form: "latr", meaning: "worship, service", origin: "gk", variants: ["latro","latri"], tags: ["worship","service","devotion","reverence"] },
  { form: "hesych", meaning: "stillness, quiet", origin: "gk", variants: ["hesycho"], tags: ["stillness","quiet","calm","silence","repose"] }
];

// merge, dropping anything already present by form or by surface variant
(function mergeExpansion() {
  const taken = new Set();
  for (const cls of ["prefixes", "roots", "suffixes"]) {
    for (const m of MORPHEMES[cls]) {
      taken.add(m.form.toLowerCase());
      for (const v of (m.variants || [])) taken.add(v.toLowerCase());
    }
  }
  let added = 0;
  for (const e of EXPANSION) {
    if (taken.has(e.form.toLowerCase())) continue;
    const variants = (e.variants || []).filter(v => !taken.has(v.toLowerCase()));
    MORPHEMES.roots.push({ ...e, variants });
    taken.add(e.form.toLowerCase());
    for (const v of variants) taken.add(v.toLowerCase());
    added++;
  }
  MORPHEMES.expansionAdded = added;
})();

// widen a few tags that only make sense once the expansion has merged
(function widenAfterExpansion() {
  const add = (form, tags) => {
    const e = MORPHEMES.roots.find(r => r.form === form);
    if (e) e.tags = [...new Set([...e.tags, ...tags])];
  };
  add("sort", ["lottery","ballot","draw"]);
  add("vall", ["interval","gap","space between","spacing"]);

  add("serv", ["buffer","hold","reserve","keep back"]);
  add("lud", ["playback","replay","performance"]);
  add("poie", ["poem","poetry","poet","composition"]);
  add("rhythm", ["rhyme","refrain","cadence"]);
  add("trop", ["entropy","tropism","turning"]);
  add("semin", ["broadcast","scatter","sow"]);
  add("calc", ["algorithm","computation","reckoning"]);
  add("meter", ["symmetry","proportion","metric"]);
  add("metr", ["symmetry","proportion","metric"]);
  add("nub", ["fog","mist","obscure"]);
  add("tex", ["canvas","textile","fabric"]);
  add("gliss", ["weld","bond","cement"]);
  add("mit", ["permit","permission","license","dispatch"]);
  add("don", ["data","datum","database","given"]);
  add("nota", ["record","register","log"]);
})();
// ============================================================
// v4 — EVERYDAY ENGLISH LAYER
// The classical expansions covered scholarly vocabulary well and
// ordinary speech badly: "the boat went quickly to the meeting"
// reached exactly one morpheme. Almost every plain English word has
// a perfectly good Greek or Latin equivalent — it just had no way in.
// Both strata wherever both exist, so neither language gets favoured.
// ============================================================

const EVERYDAY = [
  // ---- vessels, travel ----
  { form: "scaph", meaning: "boat, hull", origin: "gk", variants: ["scapho"], tags: ["boat","ship","vessel","hull","craft"] },
  { form: "carin", meaning: "keel, hull", origin: "la", variants: ["carini"], tags: ["boat","ship","keel","hull","vessel"] },
  { form: "vehic", meaning: "carry, conveyance", origin: "la", variants: ["vehi","vect"], tags: ["vehicle","carry","convey","transport","cart"] },

  // ---- time, frequency ----
  { form: "hebdomad", meaning: "seven, week", origin: "gk", variants: ["hebdom"], tags: ["week","seven","sevenfold","weekly"] },
  { form: "septiman", meaning: "week", origin: "la", variants: ["septim"], tags: ["week","weekly","seven days"] },
  { form: "semper", meaning: "always, ever", origin: "la", variants: ["sempi","sempit"], tags: ["always","ever","perpetual","constant","eternal"] },
  { form: "aei", meaning: "always, ever", origin: "gk", variants: ["ae"], tags: ["always","ever","perpetual","eternal"] },
  { form: "frequ", meaning: "crowded, frequent", origin: "la", variants: ["frequent"], tags: ["often","frequent","repeated","common","crowded"] },
  { form: "rar", meaning: "thin, sparse, rare", origin: "la", variants: ["rari"], tags: ["rare","rarely","scarce","sparse","uncommon"] },
  { form: "span", meaning: "scarce, rare", origin: "gk", variants: ["spano"], tags: ["rare","scarce","sparse","uncommon","seldom"] },
  { form: "prox", meaning: "nearest, next", origin: "la", variants: ["proxim"], tags: ["next","nearest","adjacent","approximate","proximity"] },
  { form: "incip", meaning: "begin, take up", origin: "la", variants: ["incept"], tags: ["begin","start","inception","commence","onset"] },
  { form: "mor", meaning: "delay, lingering", origin: "la", variants: ["mora","morat"], tags: ["delay","wait","linger","postpone","pause"] },
  { form: "dilat", meaning: "put off, widen", origin: "la", variants: ["dilato"], tags: ["delay","postpone","defer","widen","spread"] },
  { form: "procrastin", meaning: "put off till tomorrow", origin: "la", variants: ["procrast"], tags: ["postpone","delay","defer","procrastinate"] },
  { form: "proper", meaning: "hasten", origin: "la", variants: ["propera"], tags: ["hurry","haste","hasten","rush","speed"] },
  { form: "tard", meaning: "slow, late", origin: "la", variants: ["tardi"], tags: ["slow","late","tardy","sluggish","behind"] },
  { form: "brady", meaning: "slow", origin: "gk", variants: ["brad"], tags: ["slow","sluggish","delayed"] },
  { form: "celer", meaning: "swift", origin: "la", variants: ["celeri"], tags: ["quick","fast","swift","speed","accelerate","rapid"] },
  { form: "tach", meaning: "swift, speed", origin: "gk", variants: ["tacho","tachy"], tags: ["quick","fast","swift","speed","rapid"] },
  { form: "paen", meaning: "almost, nearly", origin: "la", variants: ["pen","paene"], tags: ["almost","nearly","peninsula","approaching"] },

  // ---- quantity, degree ----
  { form: "pauc", meaning: "few", origin: "la", variants: ["pauci"], tags: ["few","scarce","little","sparse","minority"] },
  { form: "plur", meaning: "more, several", origin: "la", variants: ["plu","plus"], tags: ["more","several","plural","many","additional"] },
  { form: "sat", meaning: "enough, sufficient", origin: "la", variants: ["satis","satur"], tags: ["enough","sufficient","satisfy","saturate","ample"] },
  { form: "arc", meaning: "suffice, ward off", origin: "gk", variants: ["arces"], tags: ["enough","suffice","sufficient","adequate"] },
  { form: "cert", meaning: "sure, settled", origin: "la", variants: ["certi"], tags: ["sure","certain","surely","definite","settled"] },
  { form: "fors", meaning: "chance, perhaps", origin: "la", variants: ["forsit"], tags: ["maybe","perhaps","chance","possibly","hazard"] },
  { form: "nem", meaning: "no one", origin: "la", variants: ["nemin"], tags: ["nobody","no one","none","absent"] },
  { form: "prag", meaning: "thing done, deed", origin: "gk", variants: ["pragmat"], tags: ["thing","matter","deed","affair","practical","stuff"] },

  // ---- exchange ----
  { form: "empt", meaning: "buy", origin: "la", variants: ["em","empti"], tags: ["buy","purchase","acquire","redeem"] },
  { form: "vend", meaning: "sell", origin: "la", variants: ["vendi","venal"], tags: ["sell","vend","trade","market","venal"] },
  { form: "vil", meaning: "cheap, base", origin: "la", variants: ["vili"], tags: ["cheap","low","base","vile","worthless"] },
  { form: "sumptu", meaning: "cost, expense", origin: "la", variants: ["sumpt"], tags: ["expensive","cost","expense","lavish","sumptuous"] },
  { form: "divit", meaning: "wealth, rich", origin: "la", variants: ["divi","dives"], tags: ["rich","wealth","affluent","prosperous"] },
  { form: "plut", meaning: "wealth", origin: "gk", variants: ["pluto"], tags: ["rich","wealth","affluence","plutocracy"] },

  // ---- states, qualities ----
  { form: "mund", meaning: "clean, neat", origin: "la", variants: ["mundi"], tags: ["clean","neat","pure","tidy"] },
  { form: "cathar", meaning: "pure, cleansing", origin: "gk", variants: ["catharo","kathar"], tags: ["clean","pure","cleanse","purge","catharsis"] },
  { form: "sord", meaning: "filth, dirt", origin: "la", variants: ["sordi"], tags: ["dirty","filth","squalid","sordid","grime"] },
  { form: "rhyp", meaning: "filth", origin: "gk", variants: ["rhypo"], tags: ["dirty","filth","grime","foul"] },
  { form: "sicc", meaning: "dry", origin: "la", variants: ["sicci"], tags: ["dry","arid","parched","desiccate"] },
  { form: "xer", meaning: "dry", origin: "gk", variants: ["xero"], tags: ["dry","arid","parched"] },
  { form: "ferv", meaning: "boil, glow", origin: "la", variants: ["fervi","ferve"], tags: ["hot","boiling","fervent","glow","ardent"] },
  { form: "asper", meaning: "rough, harsh", origin: "la", variants: ["asperi"], tags: ["rough","harsh","coarse","rugged","abrasive"] },
  { form: "trach", meaning: "rough", origin: "gk", variants: ["tracho","trachy"], tags: ["rough","harsh","coarse","rugged"] },
  { form: "acu", meaning: "sharp, needle", origin: "la", variants: ["acut","acr","acer"], tags: ["sharp","keen","acute","point","pungent","edge"] },
  { form: "debil", meaning: "weak, feeble", origin: "la", variants: ["debili"], tags: ["weak","feeble","frail","debility","infirm"] },
  { form: "asthen", meaning: "weak, without strength", origin: "gk", variants: ["astheno"], tags: ["weak","feeble","frail","strengthless"] },
  { form: "fort", meaning: "strong, brave", origin: "la", variants: ["forti"], tags: ["brave","strong","courage","fortitude","valour"] },
  { form: "andrei", meaning: "courage, manliness", origin: "gk", variants: ["andreio"], tags: ["brave","courage","valour","boldness"] },
  { form: "trepid", meaning: "trembling, alarmed", origin: "la", variants: ["trepi"], tags: ["afraid","fear","alarm","trembling","trepidation"] },
  { form: "felic", meaning: "happy, fortunate", origin: "la", variants: ["felici"], tags: ["happy","fortunate","blessed","felicity","joy"] },
  { form: "macar", meaning: "blessed, happy", origin: "gk", variants: ["macario"], tags: ["happy","blessed","fortunate","beatitude"] },
  { form: "trist", meaning: "sad, gloomy", origin: "la", variants: ["tristi"], tags: ["sad","sorrow","gloom","melancholy","mournful"] },
  { form: "lyp", meaning: "grief, sadness", origin: "gk", variants: ["lypo"], tags: ["sad","grief","sorrow","pain","distress"] },
  { form: "crudel", meaning: "cruel, harsh", origin: "la", variants: ["crudeli"], tags: ["cruel","harsh","brutal","savage","merciless"] },
  { form: "facil", meaning: "easy, doable", origin: "la", variants: ["facili"], tags: ["easy","simple","facile","effortless","ready"] },
  { form: "simpl", meaning: "single-fold, simple", origin: "la", variants: ["simpli"], tags: ["simple","plain","single","uncomplicated"] },
  { form: "hapl", meaning: "single, simple", origin: "gk", variants: ["haplo"], tags: ["simple","single","onefold","plain"] },
  { form: "dens", meaning: "thick, crowded", origin: "la", variants: ["densi"], tags: ["thick","dense","crowded","compact","concentrated"] },
  { form: "pachy", meaning: "thick", origin: "gk", variants: ["pach"], tags: ["thick","stout","dense","coarse"] },
  { form: "vad", meaning: "ford, shallow", origin: "la", variants: ["vadi"], tags: ["shallow","ford","wade","shoal"] },
  { form: "pigr", meaning: "slow, lazy", origin: "la", variants: ["pigri"], tags: ["lazy","idle","sluggish","slothful"] },
  { form: "arg", meaning: "idle, inactive", origin: "gk", variants: ["argo"], tags: ["lazy","idle","inactive","inert"] },
  { form: "negoti", meaning: "business, not-leisure", origin: "la", variants: ["negot"], tags: ["busy","business","occupation","dealings","negotiate"] },
  { form: "adip", meaning: "fat", origin: "la", variants: ["adipo"], tags: ["fat","grease","tallow","stout"] },
  { form: "brun", meaning: "brown, dark", origin: "la", variants: ["bruni"], tags: ["brown","dark","dusky","tawny"] },
  { form: "phae", meaning: "dusky, brown-grey", origin: "gk", variants: ["phaeo"], tags: ["brown","dusky","grey","dim","shadowed"] },

  // ---- creatures ----
  { form: "vulp", meaning: "fox", origin: "la", variants: ["vulpi"], tags: ["fox","cunning","wily","vixen"] },
  { form: "alopec", meaning: "fox", origin: "gk", variants: ["alopeco"], tags: ["fox","cunning","wily"] },
  { form: "porc", meaning: "pig, swine", origin: "la", variants: ["porci"], tags: ["pig","swine","boar","hog"] },
  { form: "choer", meaning: "pig, swine", origin: "gk", variants: ["choero"], tags: ["pig","swine","boar","hog"] },

  // ---- speech, meeting, likeness ----
  { form: "concili", meaning: "assembly, calling together", origin: "la", variants: ["concil"], tags: ["meeting","assembly","council","gathering","reconcile"] },
  { form: "convent", meaning: "coming together", origin: "la", variants: ["conven"], tags: ["meeting","assembly","convention","gathering","agreement"] },
  { form: "synod", meaning: "way taken together, meeting", origin: "gk", variants: ["synodo"], tags: ["meeting","assembly","synod","council","convergence"] },
  { form: "respons", meaning: "answer, reply", origin: "la", variants: ["respond"], tags: ["answer","reply","response","respond","accountable"] },
  { form: "apocris", meaning: "answer, reply", origin: "gk", variants: ["apocri"], tags: ["answer","reply","response"] },
  { form: "effig", meaning: "likeness, portrait", origin: "la", variants: ["effigi"], tags: ["portrait","likeness","effigy","image","figure"] },

  // ---- value ----
  { form: "favor", meaning: "goodwill, favour", origin: "la", variants: ["favori"], tags: ["favorite","favour","preference","goodwill","partiality"] },
  { form: "optim", meaning: "best", origin: "la", variants: ["optimi"], tags: ["best","optimum","finest","ideal","better"] },
  { form: "arist", meaning: "best, noblest", origin: "gk", variants: ["aristo"], tags: ["best","noblest","excellence","aristocracy","finest"] },
  { form: "pessim", meaning: "worst", origin: "la", variants: ["pessimi"], tags: ["worst","lowest","pessimism","poorest"] },
  { form: "meli", meaning: "better", origin: "la", variants: ["melior"], tags: ["better","improve","amelioration","superior"] },

  // ---- the ones that collided with an existing form and needed another way in ----
  // "ir" was already taken by the prefix ir-, so anger had no root at all
  { form: "irasc", meaning: "anger, wrath", origin: "la", variants: ["irat","iracund"], tags: ["angry","anger","wrath","rage","irate","fury"] },
  // "nem" was already thread (gk nemat-), so nobody had no root
  { form: "nihil", meaning: "nothing", origin: "la", variants: ["nihili","nil"], tags: ["nothing","nobody","none","void","annihilate"] },
  { form: "quisqu", meaning: "each, everyone", origin: "la", variants: ["quisque"], tags: ["everybody","everyone","each","all"] },
  { form: "aliqu", meaning: "some, someone", origin: "la", variants: ["aliqui"], tags: ["someone","somebody","some","certain one"] },
  { form: "nunquam", meaning: "never", origin: "la", variants: ["numquam"], tags: ["never","not ever","at no time"] }
];

// merge, dropping anything already present by form or variant
(function mergeEveryday() {
  const taken = new Set();
  for (const cls of ["prefixes", "roots", "suffixes"]) {
    for (const m of MORPHEMES[cls]) {
      taken.add(m.form.toLowerCase());
      for (const v of (m.variants || [])) taken.add(v.toLowerCase());
    }
  }
  let added = 0;
  for (const e of EVERYDAY) {
    if (taken.has(e.form.toLowerCase())) continue;
    const variants = (e.variants || []).filter(v => !taken.has(v.toLowerCase()));
    MORPHEMES.roots.push({ ...e, variants });
    taken.add(e.form.toLowerCase());
    for (const v of variants) taken.add(v.toLowerCase());
    added++;
  }
  MORPHEMES.everydayAdded = added;
})();

// ordinary senses of roots that were already here under scholarly tags
(function widenEveryday() {
  const add = (form, tags) => {
    const e = MORPHEMES.roots.find(r => r.form === form);
    if (e) e.tags = [...new Set([...e.tags, ...tags])];
  };
  add("na", ["boat","ship","sail","sailing","vessel"]);
  add("naut", ["boat","ship","sailor","voyage"]);
  add("cad", ["drop","fall","dropping","tumble"]);
  add("pend", ["pay","payment","cost","weigh out"]);
  add("therm", ["hot","warm","warmth"]);
  add("phob", ["afraid","scared","fearful"]);
  add("org", ["angry","anger","enraged","furious"]);
  add("olig", ["few","fewer","scanty"]);
  add("imag", ["portrait","photo","photograph","picture"]);
  add("icon", ["portrait","photo","photograph"]);
  add("phot", ["photo","photograph","snapshot"]);
  add("arch", ["start","beginning","onset","first"]);
  add("omni", ["everybody","everyone","everything","all"]);
  add("quiet", ["still","stillness","motionless"]);
  add("lev", ["light","lightweight","buoyant"]);
  add("grav", ["heavy","weighty","serious"]);
  add("magn", ["big","large","great"]);
  add("micr", ["small","little","tiny"]);
})();
