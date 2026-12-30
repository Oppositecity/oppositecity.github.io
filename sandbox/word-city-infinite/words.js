/* What everything in the city is made of. Edit freely.

   NAME: 'kind | part part part'      a thing, made of its parts
   NAME: 'kind | part*2 part | 0.22'  counts where the count is real (atoms in a molecule,
                                      protons in an atom), then a size in meters
   NAME: 'kind | up:upquark'          shows the word UP, made of what UPQUARK says
   NAME: 'idea | its definition'      a word, made of the words of its definition

   Kinds: place built living stuff atom particle idea
   Every word used on the right must also have its own line on the left,
   or the zoom would have a floor. scripts at the foot of this file check it:
   run  node words.js  */
const WORDS = {
CITY:'place | street tower house shop tree person car sky word',

TOWER:'built | floor window wall elevator roof door | 40',
FLOOR:'built | beam tile concrete pipe wire | 4',
WINDOW:'built | glass frame latch | 1.5',
DOOR:'built | wood hinge handle lock | 2.1',
WALL:'built | brick mortar nail paint | 3',
ROOF:'built | tar gravel antenna',
ELEVATOR:'built | cable motor button door',
BEAM:'built | steel bolt | 6', TILE:'built | clay glaze | 0.3', PIPE:'built | copper water | 0.03',
FRAME:'built | aluminum screw rubber', LATCH:'built | steel spring', HINGE:'built | steel pin',
HANDLE:'built | brass screw', LOCK:'built | brass pin spring', BRICK:'built | clay sand | 0.22',
NAIL:'built | steel | 0.06', ANTENNA:'built | copper steel', CABLE:'built | copper steel rubber',
MOTOR:'built | magnet wire copper', BUTTON:'built | plastic light', WIRE:'built | copper plastic',
BOLT:'built | steel | 0.05', SCREW:'built | steel zinc | 0.012', SPRING:'built | steel', PIN:'built | steel',
MAGNET:'built | iron', CAR:'built | door wheel engine seat mirror window | 4.5',
WHEEL:'built | tire bolt steel | 0.65', TIRE:'built | rubber air | 0.65', ENGINE:'built | piston oil bolt',
PISTON:'built | steel oil', SEAT:'built | foam spring cloth', MIRROR:'built | glass silver',
LAMP:'built | bulb wire steel | 5', BULB:'built | glass wire light | 0.12',
SHOP:'built | door window sign shelf | 12', HOUSE:'built | door window wall roof floor | 9', OFFICE:'built | floor window desk light | 20', DESK:'built | wood steel | 1.5',
SKY:'place | air light cloud bird sun star', COUNTRY:'place | city land river road | 1e6', LAND:'place | stone sand tree grass | 1e4', RIVER:'place | water stone sand | 1e3', ROAD:'built | tar stone paint | 10', GRASS:'living | cell water | 0.1',
EARTH:'place | ocean land country air | 1.27e7', OCEAN:'place | water salt | 4e6', MOON:'place | stone dust | 3.47e6', GALAXY:'place | star sun earth dust | 9.5e20', UNIVERSE:'place | galaxy light star dust | 8.8e26', SUN:'place | hydrogen*92 helium*8 light | 1.39e9', BIRD:'living | feather bone eye heart | 0.25', FEATHER:'living | protein | 0.1', BONE:'living | calcium protein | 0.3', WIND:'stuff | air', SIGN:'built | word paint light', SHELF:'built | wood nail',
STREET:'built | stone tar paint curb', CURB:'built | concrete', PAVEMENT:'built | concrete stone sand gum',
COAT:'built | cloth button thread', SHOE:'built | rubber leather thread',

STEEL:'stuff | iron*98 carbon*2 rust | 2e-5', GLASS:'stuff | silicon*23 oxygen*61 sodium*10 calcium*4 | 1e-9', CONCRETE:'stuff | sand*2 gravel*3 lime water | 0.02',
MORTAR:'stuff | sand*3 lime water | 1e-3', CLAY:'stuff | silicon*2 aluminum*2 oxygen*9 water*2 | 2e-6', SAND:'stuff | silicon oxygen*2 | 5e-4',
GRAVEL:'stuff | stone | 0.01', STONE:'stuff | silicon oxygen calcium iron | 0.1', LIME:'stuff | calcium oxygen | 1e-5',
GLAZE:'stuff | silicon oxygen sodium | 1e-6', BRASS:'stuff | copper zinc', RUBBER:'stuff | carbon hydrogen sulfur | 1e-8',
PLASTIC:'stuff | carbon hydrogen', OIL:'stuff | carbon hydrogen', TAR:'stuff | carbon hydrogen | 1e-9',
PAINT:'stuff | titanium oxygen oil', WOOD:'stuff | cell fiber water | 3e-5', FIBER:'stuff | carbon oxygen hydrogen',
CLOTH:'stuff | thread', THREAD:'stuff | fiber', LEATHER:'stuff | skin', FOAM:'stuff | plastic air',
WATER:'stuff | hydrogen*2 oxygen | 2.8e-10', AIR:'stuff | nitrogen*78 oxygen*21 water', GUM:'stuff | rubber sugar | 0.02',
SUGAR:'stuff | carbon*12 hydrogen*22 oxygen*11 | 1e-9', SALT:'stuff | sodium chlorine | 5.6e-10', DUST:'stuff | stone skin fiber',
CLOUD:'stuff | water air dust', PROTEIN:'stuff | carbon nitrogen oxygen', LIGHT:'stuff | photon',

PERSON:'living | head hand heart skin mind | 1.7', HEAD:'living | eye brain bone skin | 0.23',
HAND:'living | finger bone skin | 0.19', FINGER:'living | skin bone blood | 0.08', EYE:'living | lens nerve water | 0.024',
BRAIN:'living | nerve blood mind', NERVE:'living | cell salt', HEART:'living | muscle blood | 0.12',
MUSCLE:'living | fiber cell protein', BLOOD:'living | cell iron water salt', SKIN:'living | cell protein',
BONE:'living | calcium cell', LENS:'living | protein water', CELL:'living | water protein sugar gene | 1e-05',
GENE:'living | carbon nitrogen word | 3.4e-09', TREE:'living | trunk branch leaf root | 12', TRUNK:'living | wood bark',
BRANCH:'living | wood leaf', LEAF:'living | cell sugar light | 0.08', ROOT:'living | wood water', BARK:'living | cell fiber',

SILICON:'atom | proton*14 neutron*14 electron*14 | 222e-12', OXYGEN:'atom | proton*8 neutron*8 electron*8 | 132e-12', SODIUM:'atom | proton*11 neutron*12 electron*11 | 332e-12',
CALCIUM:'atom | proton*20 neutron*20 electron*20 | 352e-12', IRON:'atom | proton*26 neutron*30 electron*26 | 264e-12', CARBON:'atom | proton*6 neutron*6 electron*6 | 152e-12',
HYDROGEN:'atom | proton electron | 62e-12', NITROGEN:'atom | proton*7 neutron*7 electron*7 | 142e-12', SULFUR:'atom | proton*16 neutron*16 electron*16 | 210e-12',
TITANIUM:'atom | proton*22 neutron*26 electron*22 | 320e-12', COPPER:'atom | proton*29 neutron*34 electron*29 | 264e-12', ZINC:'atom | proton*30 neutron*35 electron*30 | 244e-12',
SILVER:'atom | proton*47 neutron*61 electron*47 | 290e-12', ALUMINUM:'atom | proton*13 neutron*14 electron*13 | 242e-12', CHLORINE:'atom | proton*17 neutron*18 electron*17 | 204e-12',

HELIUM:'atom | proton*2 neutron*2 electron*2 | 56e-12', RUST:'stuff | iron*2 oxygen*3', STAR:'stuff | hydrogen*92 helium*8 | 1.4e9', UPQUARK:'particle | up:upquark | 0', DOWNQUARK:'particle | down:downquark | 0', PROTON:'particle | up:upquark*2 down:downquark gluon*3 | 1.7e-15', NEUTRON:'particle | up:upquark down:downquark*2 gluon*3 | 1.7e-15',

/* the particles hold the city at night, in the space inside them; the words below are definitions, made of language */
QUARK:'particle | quark | 0', GLUON:'particle | gluon | 0',
ELECTRON:'particle | electron | 0', PHOTON:'particle | photon | 0',
MATTER:'idea | a thing you hold in a hand', CHARGE:'idea | the pull in a thing',
PULL:'idea | a way to make a thing go', POINT:'idea | a place with no size',
SIZE:'idea | how far from end to end', PLACE:'idea | where a street goes',
THING:'idea | a part of the world', WORLD:'idea | all there is',
PART:'idea | a thing in a whole', PARTS:'idea | a thing and a thing', WHOLE:'idea | all the parts',
WORD:'idea | a mark that holds a thing', MARK:'idea | a line a hand makes', LINE:'idea | a way from point to point',
WAY:'idea | a street in the mind', MIND:'idea | a city and a universe in a head', AND:'idea | this with that',
NUMBER:'idea | how many', MANY:'idea | one and one and more', MORE:'idea | one and then one',
ONE:'idea | a number with no other', LEAST:'idea | one and no more',
TIME:'idea | the street all things go down', THINGS:'idea | a thing and a thing',
THEN:'idea | the time past this', PAST:'idea | time that is not here',
HERE:'idea | the place you are', THERE:'idea | not here', WHERE:'idea | in which place',
YOU:'idea | the person who reads this', WHO:'idea | which person', READS:'idea | makes a mind from a mark',
MAKE:'idea | to put parts in a whole', MAKES:'idea | puts parts in a whole',
PUT:'idea | to give a place', PUTS:'idea | gives a place', GIVE:'idea | to let go', GIVES:'idea | lets go',
LET:'idea | to say yes', LETS:'idea | says yes', SAY:'idea | to make a word of air', SAYS:'idea | makes a word of air',
YES:'idea | not no', NO:'idea | the word for not', NOT:'idea | a door with no way in',
HOLD:'idea | to keep in a hand', HOLDS:'idea | keeps in a hand', KEEP:'idea | to not let go', KEEPS:'idea | holds for a long time',
GO:'idea | to change place', GOES:'idea | is on the way', CHANGE:'idea | to not be the same',
BE:'idea | to hold a place in time', IS:'idea | holds a place in time', ARE:'idea | is for more than one',
THAN:'idea | a line from this to that', SAME:'idea | one thing and no other', OTHER:'idea | not the same',
FAR:'idea | a long way', LONG:'idea | far from end to end', END:'idea | where a thing is not',
DOWN:'idea | where the street is', IN:'idea | with a wall on all sides', SIDES:'idea | where a thing can end',
CAN:'idea | is let', ON:'idea | with a floor down there', UP:'idea | where the roof is', OUT:'idea | past the door',
A:'idea | one of many', THE:'idea | this one', THIS:'idea | the one here', THAT:'idea | the one there',
ALL:'idea | the whole number', AND:'idea | with', WITH:'idea | in the same place', OF:'idea | from the whole',
FROM:'idea | out of', TO:'idea | on the way there', FOR:'idea | with this in mind',
HOW:'idea | in which way', WHICH:'idea | one from many'
};
if (typeof module !== 'undefined' && require.main === module) {
  const L = k => WORDS[k].split('|')[1].trim().toUpperCase().split(/\s+/).map(t => { const [a] = t.split('*'), [w, key] = a.split(':'); return key || w; });
  const miss = new Set(); let n = 0;
  for (const k in WORDS) for (const w of L(k)) { n++; if (!WORDS[w]) miss.add(w + ' (in ' + k + ')'); }
  const back = {}; for (const k in WORDS) for (const w of L(k)) (back[w] = back[w] || []).push(k);
  const d = {CITY:0}; for (const k of ['UPQUARK', 'DOWNQUARK', 'QUARK', 'GLUON', 'ELECTRON', 'PHOTON']) d[k] = 1;   // the particles hold the city at night
  const q = ['CITY', 'UPQUARK', 'DOWNQUARK', 'QUARK', 'GLUON', 'ELECTRON', 'PHOTON']; while (q.length) { const x = q.shift(); for (const y of back[x] || []) if (!(y in d)) { d[y] = d[x] + 1; q.push(y); } }
  console.log(Object.keys(WORDS).length + ' words, ' + n + ' uses');
  console.log('missing:', [...miss].join(', ') || 'none');
  console.log('cannot get back to CITY:', Object.keys(WORDS).filter(k => !(k in d)).join(', ') || 'none');
  console.log('longest way home:', Math.max(...Object.values(d)));
}
