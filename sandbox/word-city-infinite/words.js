/* What everything in the city is made of. Edit freely.

   NAME: 'kind | part part part'      a thing, made of its parts
   NAME: 'idea | its definition'      a word, made of the words of its definition

   Kinds: place built living stuff atom particle idea
   Every word used on the right must also have its own line on the left,
   or the zoom would have a floor. scripts at the foot of this file check it:
   run  node words.js  */
const WORDS = {
CITY:'place | street tower shop tree person car word',

TOWER:'built | floor window wall elevator roof door',
FLOOR:'built | beam tile concrete pipe wire',
WINDOW:'built | glass frame latch',
DOOR:'built | wood hinge handle lock',
WALL:'built | brick mortar nail paint',
ROOF:'built | tar gravel antenna',
ELEVATOR:'built | cable motor button door',
BEAM:'built | steel bolt', TILE:'built | clay glaze', PIPE:'built | copper water',
FRAME:'built | aluminum screw rubber', LATCH:'built | steel spring', HINGE:'built | steel pin',
HANDLE:'built | brass screw', LOCK:'built | brass pin spring', BRICK:'built | clay sand',
NAIL:'built | steel', ANTENNA:'built | copper steel', CABLE:'built | copper steel rubber',
MOTOR:'built | magnet wire copper', BUTTON:'built | plastic light', WIRE:'built | copper plastic',
BOLT:'built | steel', SCREW:'built | steel zinc', SPRING:'built | steel', PIN:'built | steel',
MAGNET:'built | iron', CAR:'built | door wheel engine seat mirror window',
WHEEL:'built | tire bolt steel', TIRE:'built | rubber air', ENGINE:'built | piston oil bolt',
PISTON:'built | steel oil', SEAT:'built | foam spring cloth', MIRROR:'built | glass silver',
LAMP:'built | bulb wire steel', BULB:'built | glass wire light',
SHOP:'built | door window sign shelf', SIGN:'built | word paint light', SHELF:'built | wood nail',
STREET:'built | stone tar paint curb', CURB:'built | concrete', PAVEMENT:'built | concrete stone sand gum',
COAT:'built | cloth button thread', SHOE:'built | rubber leather thread',

STEEL:'stuff | iron carbon', GLASS:'stuff | silicon oxygen sodium', CONCRETE:'stuff | sand lime gravel water',
MORTAR:'stuff | sand lime water', CLAY:'stuff | silicon aluminum oxygen water', SAND:'stuff | silicon oxygen',
GRAVEL:'stuff | stone', STONE:'stuff | silicon oxygen calcium iron', LIME:'stuff | calcium oxygen',
GLAZE:'stuff | silicon oxygen sodium', BRASS:'stuff | copper zinc', RUBBER:'stuff | carbon hydrogen sulfur',
PLASTIC:'stuff | carbon hydrogen', OIL:'stuff | carbon hydrogen', TAR:'stuff | carbon hydrogen',
PAINT:'stuff | titanium oxygen oil', WOOD:'stuff | cell fiber water', FIBER:'stuff | carbon oxygen hydrogen',
CLOTH:'stuff | thread', THREAD:'stuff | fiber', LEATHER:'stuff | skin', FOAM:'stuff | plastic air',
WATER:'stuff | hydrogen oxygen', AIR:'stuff | nitrogen oxygen water', GUM:'stuff | rubber sugar',
SUGAR:'stuff | carbon hydrogen oxygen', SALT:'stuff | sodium chlorine', DUST:'stuff | stone skin fiber',
CLOUD:'stuff | water air dust', PROTEIN:'stuff | carbon nitrogen oxygen', LIGHT:'stuff | photon',

PERSON:'living | head hand heart skin mind', HEAD:'living | eye brain bone skin',
HAND:'living | finger bone skin', FINGER:'living | skin bone blood', EYE:'living | lens nerve water',
BRAIN:'living | nerve blood mind', NERVE:'living | cell salt', HEART:'living | muscle blood',
MUSCLE:'living | fiber cell protein', BLOOD:'living | cell iron water salt', SKIN:'living | cell protein',
BONE:'living | calcium cell', LENS:'living | protein water', CELL:'living | water protein sugar gene',
GENE:'living | carbon nitrogen word', TREE:'living | trunk branch leaf root', TRUNK:'living | wood bark',
BRANCH:'living | wood leaf', LEAF:'living | cell sugar light', ROOT:'living | wood water', BARK:'living | cell fiber',

SILICON:'atom | proton neutron electron', OXYGEN:'atom | proton neutron electron', SODIUM:'atom | proton neutron electron',
CALCIUM:'atom | proton neutron electron', IRON:'atom | proton neutron electron', CARBON:'atom | proton neutron electron',
HYDROGEN:'atom | proton electron', NITROGEN:'atom | proton neutron electron', SULFUR:'atom | proton neutron electron',
TITANIUM:'atom | proton neutron electron', COPPER:'atom | proton neutron electron', ZINC:'atom | proton neutron electron',
SILVER:'atom | proton neutron electron', ALUMINUM:'atom | proton neutron electron', CHLORINE:'atom | proton neutron electron',

PROTON:'particle | quark gluon', NEUTRON:'particle | quark gluon',

/* no parts left: from here down, language is made of language */
QUARK:'idea | a point of matter with a charge', GLUON:'idea | the pull that holds matter',
ELECTRON:'idea | a charge with no size', PHOTON:'idea | the least light there is',
MATTER:'idea | a thing you hold in a hand', CHARGE:'idea | the pull in a thing',
PULL:'idea | a way to make a thing go', POINT:'idea | a place with no size',
SIZE:'idea | how far from end to end', PLACE:'idea | where a street goes',
THING:'idea | a part of the world', WORLD:'idea | all there is',
PART:'idea | a thing in a whole', PARTS:'idea | a thing and a thing', WHOLE:'idea | all the parts',
WORD:'idea | a mark that holds a thing', MARK:'idea | a line a hand makes', LINE:'idea | a way from point to point',
WAY:'idea | a street in the mind', MIND:'idea | a city in a head',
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
  const L = k => WORDS[k].split('|')[1].trim().toUpperCase().split(/\s+/);
  const miss = new Set(); let n = 0;
  for (const k in WORDS) for (const w of L(k)) { n++; if (!WORDS[w]) miss.add(w + ' (in ' + k + ')'); }
  const back = {}; for (const k in WORDS) for (const w of L(k)) (back[w] = back[w] || []).push(k);
  const d = {CITY:0}, q = ['CITY']; while (q.length) { const x = q.shift(); for (const y of back[x] || []) if (!(y in d)) { d[y] = d[x] + 1; q.push(y); } }
  console.log(Object.keys(WORDS).length + ' words, ' + n + ' uses');
  console.log('missing:', [...miss].join(', ') || 'none');
  console.log('cannot get back to CITY:', Object.keys(WORDS).filter(k => !(k in d)).join(', ') || 'none');
  console.log('longest way home:', Math.max(...Object.values(d)));
}
