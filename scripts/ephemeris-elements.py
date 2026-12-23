"""Fetch current orbital elements for the bodies EPHEMERIS reads, from the
public CelesTrak catalogue, and write ephemeris/elements.json. Also write
ephemeris/clouds.json: every catalogued fragment of four break-ups (CelesTrak),
and the six bodies that left the Earth for good (JPL Horizons).

  python3 scripts/ephemeris-elements.py

For each catalogue number in the page it records one of:
  elements   the latest published set (inclination, node, eccentricity,
             perigee, mean anomaly, mean motion and its drift, epoch)
  gone       the date the object reentered
  withheld   the object is up there and no elements are published
Each also carries its launch date where the catalogue gives one.
A body the catalogue cannot answer for is left out, and the page keeps the
figures it carries. If nothing at all can be fetched the file is not touched.
"""
import json, re, os, sys, time, datetime, subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page=''.join(open(R+d+'/index.html').read() for d in ('/ephemeris','/ephemeris-next') if os.path.exists(R+d+'/index.html'))
ids=sorted(set(int(x) for x in re.findall(r'norad:(\d+)',page)))
def get(url):
    # curl, because a stock Python on a Mac often has no certificates to check with
    t=subprocess.run(['curl','-sS','-m','30','-A','static-site-build/1.0',url],capture_output=True,text=True,check=True).stdout
    try: return json.loads(t)
    except ValueError: return []
J2000=datetime.datetime(2000,1,1,12,tzinfo=datetime.timezone.utc)
out={}
for n in ids:
    try:
        g=get(f'https://celestrak.org/NORAD/elements/gp.php?CATNR={n}&FORMAT=json')
        if g:
            o=g[0]; ep=datetime.datetime.fromisoformat(o['EPOCH']).replace(tzinfo=datetime.timezone.utc)
            out[n]={'name':o['OBJECT_NAME'],'i':o['INCLINATION'],'raan':o['RA_OF_ASC_NODE'],'e':o['ECCENTRICITY'],
                    'argP':o['ARG_OF_PERICENTER'],'M0':o['MEAN_ANOMALY'],'n':o['MEAN_MOTION'],
                    'ndot':o.get('MEAN_MOTION_DOT',0),'epoch':round((ep-J2000).total_seconds()/86400,6)}
        else:
            s=get(f'https://celestrak.org/satcat/records.php?CATNR={n}&FORMAT=json')
            if s and s[0].get('DECAY_DATE'): out[n]={'name':s[0]['OBJECT_NAME'],'gone':s[0]['DECAY_DATE']}
            elif s: out[n]={'name':s[0]['OBJECT_NAME'],'withheld':True}
    except Exception as e: print(n,'failed:',e,file=sys.stderr)
    if n in out:
        try:
            s=get(f'https://celestrak.org/satcat/records.php?CATNR={n}&FORMAT=json')
            if s and s[0].get('LAUNCH_DATE'): out[n]['launch']=s[0]['LAUNCH_DATE']
        except Exception as e: print(n,'launch date failed:',e,file=sys.stderr)
    time.sleep(0.4)
if not any('epoch' in v for v in out.values()): sys.exit('nothing fetched; elements.json left as it was')
json.dump({'fetched':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d'),'source':'CelesTrak','bodies':out},
          open(R+'/ephemeris/elements.json','w'),indent=0,separators=(',',':'))
for n,v in out.items(): print(n,v['name'],'gone '+v['gone'] if 'gone' in v else 'withheld' if 'withheld' in v else 'epoch %.2f'%v['epoch'])

# The clouds: one row per fragment, in the order the page reads them.
#   inclination, node, eccentricity, perigee, mean anomaly, mean motion, its drift, epoch
C=R+'/ephemeris/clouds.json'
old=json.load(open(C)) if os.path.exists(C) else {}
clouds=dict(old.get('clouds',{})); far=dict(old.get('far',{}))
for g in ('fengyun-1c-debris','cosmos-2251-debris','iridium-33-debris','cosmos-1408-debris'):
    try:
        rows=[]
        for o in get(f'https://celestrak.org/NORAD/elements/gp.php?GROUP={g}&FORMAT=json'):
            ep=datetime.datetime.fromisoformat(o['EPOCH']).replace(tzinfo=datetime.timezone.utc)
            rows.append([round(o['INCLINATION'],2),round(o['RA_OF_ASC_NODE'],2),round(o['ECCENTRICITY'],4),round(o['ARG_OF_PERICENTER'],1),
                         round(o['MEAN_ANOMALY'],1),round(o['MEAN_MOTION'],6),round(o.get('MEAN_MOTION_DOT') or 0,6),round((ep-J2000).total_seconds()/86400,3)])
        if rows: clouds[g]=rows
        print(g,len(rows))
    except Exception as e: print(g,'failed:',e,file=sys.stderr)
    time.sleep(0.4)
# The departed: where each is, measured from the Sun on the ecliptic of J2000.
# x y z in au, vx vy vz in au a day, at a Julian date.
now=datetime.datetime.now(datetime.timezone.utc)
d0,d1=now.strftime('%Y-%m-%d'),(now+datetime.timedelta(days=1)).strftime('%Y-%m-%d')
for k,c in (('voyager1','-31'),('voyager2','-32'),('newhorizons','-98'),('pioneer10','-23'),('pioneer11','-24'),('roadster','-143205')):
    try:
        t=subprocess.run(['curl','-sS','-m','60','-G','https://ssd.jpl.nasa.gov/api/horizons.api']+[x for q in
            ('format=text',f"COMMAND='{c}'","OBJ_DATA='NO'","MAKE_EPHEM='YES'","EPHEM_TYPE='VECTORS'","CENTER='500@10'","REF_PLANE='ECLIPTIC'",
             f"START_TIME='{d0}'",f"STOP_TIME='{d1}'","STEP_SIZE='1d'","OUT_UNITS='AU-D'","VEC_TABLE='2'","CSV_FORMAT='YES'") for x in ('--data-urlencode',q)],
            capture_output=True,text=True,check=True).stdout
        r=t.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines()[0].split(',')
        far[k]={'jd':float(r[0]),'r':[round(float(x),6) for x in r[2:5]],'v':[round(float(x),9) for x in r[5:8]]}
        print(k,far[k])
    except Exception as e: print(k,'failed:',repr(e),file=sys.stderr); print(t[-600:] if 't' in dir() else '',file=sys.stderr)
    time.sleep(0.4)
if clouds or far:
    json.dump({'fetched':d0,'source':'CelesTrak, JPL Horizons','clouds':clouds,'far':far},open(C,'w'),separators=(',',':'))
