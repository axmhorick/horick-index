# Builds a three-page vintage game program (cover, tale of the tape, lineups) for every bowl and playoff game,
# from the site's data (rankings, stats, depth charts, injuries, picks). Output: a Design canvas folder.
import json, re, html, sys, math, os
sys.path.insert(0, os.path.dirname(__file__))
from motifs import M

D = json.load(open('/tmp/site_data.json'))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/programs/canvas'
RK = {r['team']: r for r in D['rankings']}
ST = {r['team']: r for r in D['stats']}
COL = {r['team']: r['color'] for r in D['colors']}
INJ = {}
for r in D['injuries']: INJ.setdefault(r['team'], []).append(r)
DEP = {}
for r in D['depth']: DEP.setdefault(r['team'], []).append(r)
STAD = {r['team']: r['stadium'] for r in D.get('stadiums', [])}

NAMES = {'Air Force': ('Air Force', 'Falcons'), 'Alabama': ('Alabama', 'Crimson Tide'), 'App. St.': ('Appalachian State', 'Mountaineers'), 'Arizona': ('Arizona', 'Wildcats'), 'Arizona St.': ('Arizona State', 'Sun Devils'), 'Army': ('Army', 'Black Knights'), 'Auburn': ('Auburn', 'Tigers'), 'BYU': ('BYU', 'Cougars'), 'Baylor': ('Baylor', 'Bears'), 'Boise St.': ('Boise State', 'Broncos'), 'Buffalo': ('Buffalo', 'Bulls'), 'CMU': ('Central Michigan', 'Chippewas'), 'Cincinnati': ('Cincinnati', 'Bearcats'), 'Clemson': ('Clemson', 'Tigers'), 'Delaware': ('Delaware', 'Blue Hens'), 'Duke': ('Duke', 'Blue Devils'), 'ECU': ('East Carolina', 'Pirates'), 'FAU': ('Florida Atlantic', 'Owls'), 'Florida': ('Florida', 'Gators'), 'Fresno St.': ('Fresno State', 'Bulldogs'), 'Ga. Southern': ('Georgia Southern', 'Eagles'), 'Houston': ('Houston', 'Cougars'), 'Illinois': ('Illinois', 'Fighting Illini'), 'Indiana': ('Indiana', 'Hoosiers'), 'Iowa': ('Iowa', 'Hawkeyes'), 'Iowa St.': ('Iowa State', 'Cyclones'), 'JMU': ('James Madison', 'Dukes'), 'Jax St.': ('Jacksonville State', 'Gamecocks'), 'Kennesaw': ('Kennesaw State', 'Owls'), 'Kentucky': ('Kentucky', 'Wildcats'), 'LSU': ('LSU', 'Tigers'), 'La. Tech': ('Louisiana Tech', 'Bulldogs'), 'Liberty': ('Liberty', 'Flames'), 'Louisiana': ("Louisiana", "Ragin' Cajuns"), 'Louisville': ('Louisville', 'Cardinals'), 'MTSU': ('Middle Tennessee', 'Blue Raiders'), 'Marshall': ('Marshall', 'Thundering Herd'), 'Memphis': ('Memphis', 'Tigers'), 'Miami': ('Miami', 'Hurricanes'), 'Miami-OH': ('Miami (Ohio)', 'RedHawks'), 'Minnesota': ('Minnesota', 'Golden Gophers'), 'Missouri': ('Missouri', 'Tigers'), 'N. Carolina': ('North Carolina', 'Tar Heels'), 'N. Dakota St': ('North Dakota State', 'Bison'), 'Navy': ('Navy', 'Midshipmen'), 'Nebraska': ('Nebraska', 'Cornhuskers'), 'New Mexico': ('New Mexico', 'Lobos'), 'North Texas': ('North Texas', 'Mean Green'), 'Northwestern': ('Northwestern', 'Wildcats'), 'Ohio': ('Ohio', 'Bobcats'), 'Oklahoma': ('Oklahoma', 'Sooners'), 'Oklahoma St.': ('Oklahoma State', 'Cowboys'), 'Ole Miss': ('Ole Miss', 'Rebels'), 'Oregon': ('Oregon', 'Ducks'), 'Oregon St.': ('Oregon State', 'Beavers'), 'Penn St.': ('Penn State', 'Nittany Lions'), 'Pittsburgh': ('Pittsburgh', 'Panthers'), 'S. Alabama': ('South Alabama', 'Jaguars'), 'S. Carolina': ('South Carolina', 'Gamecocks'), 'SMU': ('SMU', 'Mustangs'), 'San Diego St.': ('San Diego State', 'Aztecs'), 'Stanford': ('Stanford', 'Cardinal'), 'Tennessee': ('Tennessee', 'Volunteers'), 'Texas': ('Texas', 'Longhorns'), 'Texas St.': ('Texas State', 'Bobcats'), 'Texas Tech': ('Texas Tech', 'Red Raiders'), 'Toledo': ('Toledo', 'Rockets'), 'Tulane': ('Tulane', 'Green Wave'), 'Tulsa': ('Tulsa', 'Golden Hurricane'), 'UCF': ('UCF', 'Knights'), 'UCLA': ('UCLA', 'Bruins'), 'UConn': ('UConn', 'Huskies'), 'UNLV': ('UNLV', 'Rebels'), 'USC': ('USC', 'Trojans'), 'UTSA': ('UTSA', 'Roadrunners'), 'Va. Tech': ('Virginia Tech', 'Hokies'), 'Virginia': ('Virginia', 'Cavaliers'), 'WMU': ('Western Michigan', 'Broncos'), 'Washington': ('Washington', 'Huskies'), 'Wisconsin': ('Wisconsin', 'Badgers'), 'Wyoming': ('Wyoming', 'Cowboys')}
ABBR = {'App. St.': 'APP', 'Arizona St.': 'ASU', 'Boise St.': 'BSU', 'Ga. Southern': 'GASO', 'Iowa St.': 'ISU', 'Jax St.': 'JSU', 'Kennesaw': 'KSU', 'La. Tech': 'LT', 'Louisiana': 'UL', 'Miami-OH': 'M-OH', 'N. Carolina': 'UNC', 'N. Dakota St': 'NDSU', 'New Mexico': 'UNM', 'North Texas': 'UNT', 'Oklahoma St.': 'OKST', 'Oregon St.': 'ORST', 'Penn St.': 'PSU', 'S. Alabama': 'USA', 'S. Carolina': 'SC', 'San Diego St.': 'SDSU', 'Texas St.': 'TXST', 'Texas Tech': 'TTU', 'Va. Tech': 'VT', 'Fresno St.': 'FRES', 'Pittsburgh': 'PITT', 'Northwestern': 'NU', 'Ole Miss': 'MISS', 'Louisville': 'LOU', 'Nebraska': 'NEB', 'Minnesota': 'MINN', 'Wisconsin': 'WIS', 'Oklahoma': 'OU', 'Kentucky': 'UK', 'Missouri': 'MIZZ', 'Cincinnati': 'CIN', 'Alabama': 'BAMA', 'Tennessee': 'TENN', 'Washington': 'UW', 'Virginia': 'UVA', 'Stanford': 'STAN', 'Memphis': 'MEM', 'Marshall': 'MRSH', 'Liberty': 'LIB', 'Wyoming': 'WYO', 'Tulane': 'TULN', 'Toledo': 'TOL', 'Buffalo': 'BUFF', 'Clemson': 'CLEM', 'Houston': 'HOU', 'Oregon': 'ORE', 'Auburn': 'AUB', 'Florida': 'FLA', 'Arizona': 'ARIZ', 'Illinois': 'ILL', 'Indiana': 'IND', 'Delaware': 'DEL', 'Baylor': 'BAY', 'Texas': 'TEX', 'Tulsa': 'TLSA', 'Ohio': 'OHIO', 'Navy': 'NAVY', 'Army': 'ARMY', 'Air Force': 'AFA', 'Iowa': 'IOWA', 'Miami': 'MIA', 'Duke': 'DUKE'}

# key, away, home, title lines, eyebrow, motif, (paper, panel, ink, accent, second accent), font, city, venue, tagline
G = [
 ('armynavy', 'Army', 'Navy', ['ARMY–NAVY', 'GAME'], 'The 127th', 'armynavy', ('#F1EBDD', '#1C2A4A', '#141414', '#B22234', '#C9A54A'), 'Holtwood One SC', 'East Rutherford, N.J.', 'MetLife Stadium', "America's Game, played since 1890"),
 ('veterans', 'Kennesaw', 'Tulsa', ['SALUTE TO', 'VETERANS BOWL'], 'The 2026', 'veterans', ('#EEE6D2', '#3A4632', '#161616', '#A52A2A', '#D8B45C'), 'Bowlby One SC', 'Montgomery, Ala.', '', 'Honoring those who served'),
 ('friscoclassic', 'North Texas', 'Buffalo', ['FRISCO', 'FOOTBALL CLASSIC'], 'The 2026', 'friscoclassic', ('#F3E9D2', '#8C3B1F', '#1A1410', '#1F3A5F', '#E3B04B'), 'Bungee', 'Frisco, Texas', '', 'Lone Star football on a Tuesday night'),
 ('bocaraton', 'UConn', 'FAU', ['BOCA RATON', 'BOWL'], 'The 2026', 'bocaraton', ('#F6EEDC', '#2B8C8C', '#14302F', '#E8694A', '#F4C95D'), 'Righteous', 'Boca Raton, Fla.', '', 'Bowl season starts at the beach'),
 ('gasparilla', 'Cincinnati', 'Alabama', ['GASPARILLA', 'BOWL'], 'The 2026', 'gasparilla', ('#EFE4CC', '#7A1F1F', '#1A1212', '#E0B04A', '#F0E2C0'), 'Pirata One', 'Tampa, Fla.', '', 'Pirates take Tampa Bay'),
 ('cfp_byu', 'Indiana', 'BYU', ['PLAYOFF', 'IN PROVO'], 'College Football Playoff · First Round', 'provo', ('#F2ECE0', '#23395B', '#10141C', '#1E4E8C', '#2E5E4E'), 'Alfa Slab One', 'Provo, Utah', 'LaVell Edwards Stadium', 'December football in the Wasatch'),
 ('cfp_tenn', 'Iowa', 'Tennessee', ['PLAYOFF', 'ON ROCKY TOP'], 'College Football Playoff · First Round', 'knoxville', ('#F4EBDA', '#2C3A33', '#141414', '#E87722', '#F2E6CF'), 'Ultra', 'Knoxville, Tenn.', 'Neyland Stadium', 'Checkerboards and the Tennessee River'),
 ('cfp_texas', 'Boise St.', 'Texas', ['PLAYOFF', 'IN AUSTIN'], 'College Football Playoff · First Round', 'austin', ('#F3E8D6', '#3A2C4A', '#16121C', '#BF5700', '#F2C14E'), 'Abril Fatface', 'Austin, Texas', 'DKR–Texas Memorial Stadium', 'Bats over the river at dusk'),
 ('cfp_miami', 'Texas Tech', 'Miami', ['PLAYOFF', 'IN MIAMI'], 'College Football Playoff · First Round', 'miami', ('#F6EBDD', '#1E5B72', '#0F2A33', '#EF6C8C', '#F7A440'), 'Shrikhand', 'Miami Gardens, Fla.', 'Hard Rock Stadium', 'A playoff night in South Florida'),
 ('myrtle', 'App. St.', 'MTSU', ['MYRTLE BEACH', 'BOWL'], 'The 2026', 'myrtle', ('#F7EEDB', '#3A7CA5', '#13293D', '#E94F37', '#F6D58E'), 'Righteous', 'Conway, S.C.', '', 'Boardwalk lights and bowl football'),
 ('potato', 'WMU', 'Texas St.', ['FAMOUS IDAHO', 'POTATO BOWL'], 'The 2026', 'potato', ('#F1EADA', '#1D4E9E', '#10203F', '#C0392B', '#C49A6C'), 'Bowlby One SC', 'Boise, Idaho', 'Albertsons Stadium', 'Played on the famous blue turf'),
 ('puertorico', 'Delaware', 'Miami-OH', ['PUERTO RICO', 'BOWL'], 'The 2026', 'garita', ('#F5ECDA', '#2A7F9E', '#132A33', '#F2A541', '#D9C3A0'), 'Abril Fatface', 'Puerto Rico', '', 'The old fort walls keep watch'),
 ('cure', 'Toledo', 'Ga. Southern', ['CURE', 'BOWL'], 'The 2026', 'ribbon', ('#F4ECE4', '#3D2A4F', '#1A1220', '#E86A9A', '#F2C14E'), 'Alfa Slab One', 'Orlando, Fla.', '', 'Football for a cause'),
 ('independence', 'Arizona St.', 'Washington', ['INDEPENDENCE', 'BOWL'], 'The 2026', 'fireworks', ('#F2EADA', '#14213D', '#0E1424', '#E63946', '#F1C453'), 'Holtwood One SC', 'Shreveport, La.', '', 'Fireworks over the Red River'),
 ('neworleans', 'Louisiana', 'Jax St.', ['NEW ORLEANS', 'BOWL'], 'The 2026', 'nola', ('#F2E8D3', '#2F4F3F', '#141A16', '#D4A017', '#7B2D8E'), 'Abril Fatface', 'New Orleans, La.', '', 'Iron lace and a brass band'),
 ('armedforces', 'UTSA', 'Air Force', ['ARMED FORCES', 'BOWL'], 'The 2026', 'jets', ('#EEF0EA', '#2F5D8A', '#101826', '#C8102E', '#E8E8E8'), 'Bowlby One SC', 'Fort Worth, Texas', '', 'Flyovers and a salute to service'),
 ('poinsettia', 'Stanford', 'Oregon St.', ['POINSETTIA', 'BOWL'], 'The 2026', 'poinsettia', ('#F5EDE0', '#1F5130', '#122016', '#C41E3A', '#F2C14E'), 'Shrikhand', 'San Diego, Calif.', '', 'Holiday football by the Pacific'),
 ('friscobowl', 'Liberty', 'New Mexico', ['FRISCO', 'BOWL'], 'The 2026', 'boots', ('#F2E6D0', '#5A3A22', '#1C130C', '#B5542D', '#3E6A9E'), 'Rye', 'Frisco, Texas', '', 'Boots, spurs and a Wednesday night kick'),
 ('newmexico', 'Wyoming', 'Tulane', ['NEW MEXICO', 'BOWL'], 'The 2026', 'balloons', ('#F6EDDB', '#4FA3C7', '#1E2A30', '#D7263D', '#F4B942'), 'Rye', 'Albuquerque, N.M.', '', 'Balloons over the high desert'),
 ('hawaii', 'San Diego St.', 'UNLV', ['HAWAII', 'BOWL'], 'The 2026', 'hawaii', ('#F4EEDE', '#0F6E7A', '#0E2A2E', '#F25F5C', '#FFB400'), 'Righteous', 'Honolulu, Hawaii', '', 'Christmas Eve on the island'),
 ('pinstripe', 'Virginia', 'Northwestern', ['PINSTRIPE', 'BOWL'], 'The 2026', 'pinstripe', ('#F1ECE2', '#0C2340', '#0A1220', '#C4CED4', '#C4CED4'), 'Ultra', 'Bronx, N.Y.', 'Yankee Stadium', 'Football in the Bronx'),
 ('fenway', 'JMU', 'Pittsburgh', ['FENWAY', 'BOWL'], 'The 2026', 'fenway', ('#F2E8D5', '#1F4D3A', '#1B1B1B', '#B3261E', '#F2C94C'), 'Alfa Slab One', 'Boston, Mass.', 'Fenway Park', ''),
 ('dukesmayo', 'Illinois', 'N. Carolina', ["DUKE'S MAYO", 'BOWL'], 'The 2026', 'mayo', ('#F6EFDF', '#1F3B57', '#111B26', '#C8102E', '#E9C46A'), 'Shrikhand', 'Charlotte, N.C.', '', 'The winning coach gets the mayo bath'),
 ('ventures68', 'Marshall', 'CMU', ['68 VENTURES', 'BOWL'], 'The 2026', 'mardigras', ('#F3EADA', '#3B1F5C', '#170D24', '#E5B620', '#2E8B57'), 'Abril Fatface', 'Mobile, Ala.', '', 'Mobile threw the first Mardi Gras'),
 ('cactus', 'Minnesota', 'UCF', ['CACTUS', 'BOWL'], 'The 2026', 'cactus', ('#F5EBD8', '#E8955A', '#2F4F3A', '#B5452B', '#F6D365'), 'Ultra', 'Tempe, Ariz.', '', 'Saguaros at sundown'),
 ('military', 'Army', 'Va. Tech', ['MILITARY', 'BOWL'], 'The 2026', 'annapolis', ('#F0EBE0', '#6B8EAD', '#18212B', '#C8102E', '#F2C14E'), 'Holtwood One SC', 'Annapolis, Md.', '', 'Sails on the Severn'),
 ('holiday', 'Duke', 'Arizona', ['HOLIDAY', 'BOWL'], 'The 2026', 'holiday', ('#F4EDE0', '#0E3B43', '#0A1C20', '#D62828', '#F7B32B'), 'Shrikhand', 'San Diego, Calif.', '', 'Lights on the palms'),
 ('birmingham', 'ECU', 'S. Carolina', ['BIRMINGHAM', 'BOWL'], 'The 2026', 'iron', ('#EFE6D6', '#4A3B35', '#1A1412', '#B7472A', '#F4A259'), 'Alfa Slab One', 'Birmingham, Ala.', '', 'A city built on iron and steel'),
 ('poptarts', 'Oklahoma St.', 'Clemson', ['POP-TARTS', 'BOWL'], 'The 2026', 'toaster', ('#FBF2E6', '#5BC0EB', '#1A2A33', '#F15BB5', '#E9C46A'), 'Bungee', 'Orlando, Fla.', '', 'Fresh out of the toaster'),
 ('alamo', 'Houston', 'Oregon', ['ALAMO', 'BOWL'], 'The 2026', 'alamo', ('#F3E7D3', '#C46A3B', '#2A1A12', '#7A2E1D', '#F2C14E'), 'Rye', 'San Antonio, Texas', 'Alamodome', 'Remember the Alamo'),
 ('gator', 'Louisville', 'Auburn', ['GATOR', 'BOWL'], 'The 2026', 'gator', ('#F1EBD9', '#2F5233', '#122014', '#9DBF4E', '#5E8C61'), 'Bowlby One SC', 'Jacksonville, Fla.', '', 'One of the oldest bowls in the South'),
 ('musiccity', 'Penn St.', 'Kentucky', ['MUSIC CITY', 'BOWL'], 'The 2026', 'guitar', ('#F4EBDC', '#2C2A4A', '#121120', '#D98E04', '#E8D5B7'), 'Abril Fatface', 'Nashville, Tenn.', '', 'Football on Broadway'),
 ('reliaquest', 'Florida', 'Nebraska', ['RELIAQUEST', 'BOWL'], 'The 2026', 'skyway', ('#F3EEE2', '#2B7A9E', '#0F2633', '#F2C14E', '#F4E3B2'), 'Bowlby One SC', 'Tampa, Fla.', '', 'New Year’s Eve on the bay'),
 ('sun', 'SMU', 'UCLA', ['SUN', 'BOWL'], 'The 2026', 'sun', ('#F6ECD9', '#E76F51', '#3A1F1A', '#F4D35E', '#F6A04D'), 'Ultra', 'El Paso, Texas', 'Sun Bowl Stadium', 'Under the Franklin Mountains'),
 ('lasvegas', 'USC', 'Ole Miss', ['LAS VEGAS', 'BOWL'], 'The 2026', 'vegas', ('#F2ECE4', '#1A1423', '#0E0A14', '#FF4F79', '#F9DC5C'), 'Monoton', 'Las Vegas, Nev.', 'Allegiant Stadium', 'Under the bright lights'),
 ('texasbowl', 'Baylor', 'Missouri', ['TEXAS', 'BOWL'], 'The 2026', 'rocket', ('#F2ECE0', '#1B2845', '#0E1424', '#D62828', '#F77F00'), 'Bungee', 'Houston, Texas', '', 'Space City sends off 2026'),
 ('citrus', 'Oklahoma', 'Wisconsin', ['CITRUS', 'BOWL'], 'The 2027', 'oranges', ('#F7EEDC', '#2D6A4F', '#13241B', '#F77F00', '#95D5B2'), 'Shrikhand', 'Orlando, Fla.', '', 'Fresh-squeezed football'),
 ('firstresponder', 'Memphis', 'La. Tech', ['FIRST RESPONDER', 'BOWL'], 'The 2027', 'firehouse', ('#F1EBE1', '#3A3A3A', '#151515', '#C1121F', '#F4D35E'), 'Holtwood One SC', 'Dallas, Texas', '', 'For the ones who run toward trouble'),
 ('arizonabowl', 'Ohio', 'N. Dakota St', ['ARIZONA', 'BOWL'], 'The 2027', 'tucson', ('#F4EAD8', '#3D2C5E', '#1A1226', '#E76F51', '#F4A261'), 'Rye', 'Tucson, Ariz.', '', 'Sonoran sunset'),
 ('liberty', 'Iowa St.', 'LSU', ['LIBERTY', 'BOWL'], 'The 2027', 'liberty', ('#F2EBDD', '#2E4057', '#121A24', '#B08D57', '#D62828'), 'Alfa Slab One', 'Memphis, Tenn.', '', 'Let freedom ring on the Mississippi'),
 ('sanjuan', 'S. Alabama', 'Fresno St.', ['SAN JUAN', 'BOWL'], 'The 2026', 'coqui', ('#F4EEDC', '#1B4332', '#0E1F17', '#C9A227', '#40916C'), 'Righteous', 'San Juan, P.R.', 'Hiram Bithorn Stadium', 'The coquí sings all night'),
]
WIDTH = {'Alfa Slab One': 0.72, 'Abril Fatface': 0.56, 'Rye': 0.8, 'Bowlby One SC': 0.82, 'Righteous': 0.6, 'Monoton': 1.02, 'Bungee': 0.74, 'Ultra': 0.84, 'Holtwood One SC': 1.0, 'Shrikhand': 0.68, 'Pirata One': 0.5}
LH = {'Holtwood One SC': 1.1, 'Monoton': 1.05, 'Rye': 1.0, 'Shrikhand': 1.05}

def lum(h):
    h = h.lstrip('#'); r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def mix(h, t, w):
    h, t = h.lstrip('#'), t.lstrip('#')
    return '#' + ''.join(f'{round(int(h[i:i + 2], 16) * (1 - w) + int(t[i:i + 2], 16) * w):02X}' for i in (0, 2, 4))
def ink_on_paper(c):  # team color dark enough to read on cream
    while lum(c) > 0.12: c = mix(c, '#000000', 0.15)
    return c
def text_on(c): return '#141414' if lum(c) > 0.35 else '#F4EEE2'
def ordn(n):
    n = int(float(n)); return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
def esc(s): return html.escape(str(s), quote=True)
def fmt_kick(k):
    m = re.search(r'(\d+:\d+)\s*(AM|PM)', k); return f"{m.group(1)} {'A.M.' if m.group(2) == 'AM' else 'P.M.'} ET" if m else k
def fmt_date(ds):
    import datetime; dt = datetime.date.fromisoformat(ds); return dt.strftime('%A, %B ') + str(dt.day), dt.strftime('%a, %b ') + str(dt.day)

FONT_LINK = '<link href="https://fonts.googleapis.com/css2?family={f}&amp;family=Oswald:wght@500;700&amp;family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&amp;display=swap" rel="stylesheet">'
def head(title, font):
    fams = 'Alfa+Slab+One' if font == 'Alfa Slab One' else font.replace(' ', '+') + '&amp;family=Alfa+Slab+One'
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
{FONT_LINK.format(f=fams)}
<style>
body{{margin:0}}
a{{color:#1F4D3A}}a:hover{{color:#B3261E}}
</style>
</helmet>
'''
def tail(pal, ca, ch):
    paper, panel = pal[0], pal[1]
    props = {"paper": {"editor": "color", "default": paper}, "panel": {"editor": "color", "default": panel}, "awayColor": {"editor": "color", "default": ca}, "homeColor": {"editor": "color", "default": ch}, "$preview": {"width": 680, "height": 880}}
    return f'''</x-dc>
<script type="text/x-dc" data-dc-script data-props='{json.dumps(props)}'>
class Component extends DCLogic {{
  renderVals() {{
    return {{ paper: this.props.paper ?? '{paper}', panel: this.props.panel ?? '{panel}', awayColor: this.props.awayColor ?? '{ca}', homeColor: this.props.homeColor ?? '{ch}' }};
  }}
}}
</script>
</body>
</html>
'''

def fenway_hero(H, pal):
    return f'''<div style="position: relative; height: {H}px; background: {{{{panel}}}}; border: 3px solid {pal[2]}; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 0 22px 22px; overflow: hidden">
<svg aria-hidden="true" width="560" height="110" viewBox="0 0 560 110" style="position: absolute; top: 14px; left: 50%; transform: translateX(-50%)"><g fill="none" stroke="#F2E8D5" stroke-width="2.5" stroke-linecap="round"><path d="M60 108 V40 M44 40 h32 v-26 h-32 z M48 22 h24 M48 30 h24"></path><path d="M500 108 V40 M484 40 h32 v-26 h-32 z M488 22 h24 M488 30 h24"></path></g><g fill="#F2E8D5"><path d="M190 70 l70 -16 v32 z"></path><path d="M300 54 l70 16 l-70 16 z"></path></g><path d="M260 54 V108 M300 54 V108" stroke="#F2E8D5" stroke-width="2.5"></path></svg>
<div style="width: 100%; background: #12241B; border: 3px solid #F2E8D5; padding: 12px 14px; box-sizing: border-box; display: grid; grid-template-columns: 2.4fr repeat(5, minmax(0, 1fr)); gap: 6px; font-family: Oswald, sans-serif; font-weight: 700; color: #F2E8D5; text-align: center">
<div style="text-align: left; font-size: 12px; letter-spacing: 0.2em">TEAM</div><div style="font-size: 12px">1</div><div style="font-size: 12px">2</div><div style="font-size: 12px">3</div><div style="font-size: 12px">4</div><div style="font-size: 12px; color: #F2C94C">FINAL</div>
<div style="text-align: left; font-size: 30px; line-height: 1; background: {{{{awayColor}}}}; padding: 6px 10px">JMU</div><div style="background: #F2E8D5; height: 42px"></div><div style="background: #F2E8D5"></div><div style="background: #F2E8D5"></div><div style="background: #F2E8D5"></div><div style="background: #F2E8D5"></div>
<div style="text-align: left; font-size: 30px; line-height: 1; background: {{{{homeColor}}}}; padding: 6px 10px">PITT</div><div style="background: #F2E8D5; height: 42px"></div><div style="background: #F2E8D5"></div><div style="background: #F2E8D5"></div><div style="background: #F2E8D5"></div><div style="background: #F2E8D5"></div>
</div>
</div>'''

def cover(g, pk, n):
    key, A, Hm, lines, eyebrow, motif, pal, font, city, venue, tag = g
    paper, panel, ink, acc, c2 = pal
    ca, ch = COL[A], COL[Hm]
    da, dh = ink_on_paper(ca), ink_on_paper(ch)
    longest = max(len(l) for l in lines)
    size = min(84, int(560 / (longest * WIDTH[font])))
    lh = LH.get(font, 0.95)
    title_h = len(lines) * size * lh
    nm = lambda t: NAMES[t][0].upper()
    name_lines = max(2 if len(nm(t)) * 26 * 0.72 > 250 else 1 for t in (A, Hm))
    fixed = 50 + 18 + title_h + (name_lines * 27 + 18) + 36 + 16 + 6 * 14
    H = int(max(170, min(290, 794 * 0.96 - fixed)))
    datel, _ = fmt_date(pk['date'])
    where = f"{venue} · {city}" if venue and len(venue + city) < 30 else city
    title_col = panel if lum(panel) < 0.12 else (acc if lum(acc) < 0.2 else ink)
    if motif == 'fenway':
        hero = fenway_hero(H, pal)
    else:
        art = M[motif](panel, paper, ink, acc, c2)
        hero = f'''<div style="position: relative; height: {H}px; background: {{{{panel}}}}; border: 3px solid {ink}; overflow: hidden">
<svg aria-hidden="true" viewBox="0 0 560 250" preserveAspectRatio="xMidYMax slice" style="position: absolute; inset: 0; width: 100%; height: 100%">{art}</svg>
<div style="position: absolute; left: 14px; bottom: 12px; background: {paper}; color: {ink}; padding: 4px 10px; font-family: 'Libre Caslon Text', serif; font-style: italic; font-size: 13px; border: 2px solid {ink}">{esc(tag)}</div>
</div>'''
    br = '<br>'.join(esc(l) for l in lines)
    side = lambda t, dc: f'''<div style="display: flex; flex-direction: column; gap: 2px">
<div style="font-family: 'Alfa Slab One', serif; font-size: 26px; line-height: 1.04; color: {dc}">{esc(nm(t))}</div>
<div style="font-family: Oswald, sans-serif; font-weight: 500; font-size: 13px; letter-spacing: 0.25em">{esc(NAMES[t][1].upper())} · {esc(RK[t]['record'].replace('-', '–'))}</div>
</div>'''
    body = f'''<div style="width: 680px; height: 880px; box-sizing: border-box; background: {{{{paper}}}}; padding: 22px; font-family: 'Libre Caslon Text', Georgia, serif; color: {ink}">
<div style="height: 100%; box-sizing: border-box; border: 3px solid {ink}; outline: 1px solid {ink}; outline-offset: -8px; padding: 18px 22px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: center; justify-content: space-between; font-family: Oswald, sans-serif; font-weight: 700; font-size: 13px; letter-spacing: 0.18em; text-transform: uppercase">
<span>Vol. I · No. {n}</span>
<span style="color: {acc if lum(acc) < 0.3 else ink}">★ Souvenir Program ★</span>
<span style="width: 50px; height: 50px; border-radius: 50%; border: 2px solid {ink}; display: flex; align-items: center; justify-content: center; font-family: 'Alfa Slab One', serif; font-size: 17px; letter-spacing: 0">$5</span>
</div>
<div style="text-align: center; display: flex; flex-direction: column; gap: 2px">
<div style="font-family: Oswald, sans-serif; font-weight: 500; font-size: 14px; letter-spacing: {'0.4em' if len(eyebrow) < 12 else '0.14em'}; text-transform: uppercase">{esc(eyebrow)}</div>
<h1 style="margin: 0; font-family: '{font}', serif; font-weight: 400; font-size: {size}px; line-height: {lh}; color: {title_col}">{br}</h1>
</div>
{hero}
<div style="display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 14px; text-align: center">
{side(A, da)}
<div style="font-family: 'Libre Caslon Text', serif; font-style: italic; font-size: 26px; color: {acc if lum(acc) < 0.3 else ink}">vs.</div>
{side(Hm, dh)}
</div>
<div style="border-top: 2px solid {ink}; border-bottom: 2px solid {ink}; padding: 8px 0; display: flex; justify-content: space-between; gap: 10px; font-family: Oswald, sans-serif; font-weight: 700; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase">
<span>{esc(datel)}</span>
<span style="color: {acc if lum(acc) < 0.3 else ink}">Kickoff {esc(fmt_kick(pk['kickoff']))}</span>
<span>{esc(where)}</span>
</div>
<div style="margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; font-size: 11px; font-style: italic">
<span>Published by The No Name Index</span>
<span>An unofficial fan publication</span>
</div>
</div>
</div>
'''
    return head(f"{' '.join(lines).title()} program cover", font) + body + tail(pal, ca, ch)

def stat(t, k): return ST[t].get(k, '')
def form(t):
    items = [x.strip() for x in RK[t].get('form_note', '').split(';') if x.strip()]
    return sum(1 for x in items if x.startswith('W')), len(items)

def matchup(A, B):
    cands = []
    for o, d in ((A, B), (B, A)):
        try:
            cands.append(('run', o, d, int(stat(o, 'rush_ypc_rk')), int(stat(d, 'rush_ypc_allowed_rk')), stat(o, 'rush_ypc'), stat(d, 'rush_ypc_allowed')))
            cands.append(('pass', o, d, int(stat(o, 'pass_ypg_rk')), int(stat(d, 'pass_ypg_allowed_rk')), stat(o, 'pass_ypg'), stat(d, 'pass_ypg_allowed')))
        except ValueError: pass
    if not cands: return 'Two programs closing the book on 2026.'
    best = min(cands, key=lambda x: max(x[3], x[4]))
    kind, o, d, ro, rd, vo, vd = best
    on, dn = NAMES[o][0], NAMES[d][0]
    if max(ro, rd) <= 45:
        if kind == 'run': return f"Strength on strength: {on}'s ground game ({ordn(ro)} at {vo} yards a carry) against a {dn} run defense that allows {vd} ({ordn(rd)})."
        return f"Strength on strength: {on}'s passing game ({ordn(ro)}, {vo} yards a game) against a {dn} pass defense ranked {ordn(rd)}."
    mis = max(cands, key=lambda x: x[4] - x[3])
    kind, o, d, ro, rd, vo, vd = mis
    on, dn = NAMES[o][0], NAMES[d][0]
    if kind == 'run': return f"Edge on the ground: {on} runs for {vo} yards a carry ({ordn(ro)}), and {dn} gives up {vd} ({ordn(rd)})."
    return f"Edge through the air: {on} throws for {vo} yards a game ({ordn(ro)}), and {dn}'s pass defense ranks {ordn(rd)}."

def notes(A, B):
    s = []
    for t in (A, B):
        w, n = form(t)
        if n >= 3:
            if w == n: s.append(f"{NAMES[t][0]} won each of its last {n}.")
            elif w == 0: s.append(f"{NAMES[t][0]} lost each of its last {n}.")
            elif w >= n - 1: s.append(f"{NAMES[t][0]} won {w} of its last {n}.")
            elif w <= 1: s.append(f"{NAMES[t][0]} dropped {n - w} of its last {n}.")
    for t in (A, B):
        st = [r for r in INJ.get(t, []) if r.get('starter') == '1' and r['status'] in ('Questionable', 'Out', 'Doubtful')]
        if st:
            r = st[0]; s.append(f"{NAMES[t][0]} {'lists' if r['status'] != 'Out' else 'is without'} starting {r['pos']} {r['player']}{' as ' + r['status'].lower() if r['status'] != 'Out' else ''}.")
    if not s: s.append(f"{NAMES[A][0]} comes in at No. {RK[A]['rank']} in the Index and {NAMES[B][0]} at No. {RK[B]['rank']}.")
    return ' '.join(s[:3])

def tape(g, pk, page_no):
    key, A, Hm, lines, eyebrow, motif, pal, font, city, venue, tag = g
    paper, panel, ink, acc, c2 = pal
    ca, ch = COL[A], COL[Hm]
    hdr = panel if lum(panel) < 0.2 else ink
    def row(label, va, vh, bold=False, small=False):
        fs = ' font-size: 12px;' if small else ''
        b = ' font-weight: 700;' if bold else ''
        return f'<div style="padding: 6px 0; border-bottom: 1px solid {ink}">{esc(label)}</div><div style="padding: 6px 0; border-bottom: 1px solid {ink}; text-align: center;{b}{fs}">{va}</div><div style="padding: 6px 0; border-bottom: 1px solid {ink}; text-align: center;{b}{fs}">{vh}</div>'
    def rk(v, r): return f'{esc(v)} <i style="font-size: 11px">({ordn(r)})</i>' if r else esc(v)
    rating = lambda t: (('+' if float(RK[t]['rating']) > 0 else '−') + f"{abs(float(RK[t]['rating'])):.1f}")
    rows = [row('Record', RK[A]['record'].replace('-', '–'), RK[Hm]['record'].replace('-', '–'), True),
            row('No Name Index rank', f"No. {RK[A]['rank']}", f"No. {RK[Hm]['rank']}", True),
            row('Index rating', rating(A), rating(Hm)),
            row('Rushing, yards per carry', rk(stat(A, 'rush_ypc'), stat(A, 'rush_ypc_rk')), rk(stat(Hm, 'rush_ypc'), stat(Hm, 'rush_ypc_rk'))),
            row('Passing, yards per game', rk(stat(A, 'pass_ypg'), stat(A, 'pass_ypg_rk')), rk(stat(Hm, 'pass_ypg'), stat(Hm, 'pass_ypg_rk'))),
            row('Run defense, yards per carry', rk(stat(A, 'rush_ypc_allowed'), stat(A, 'rush_ypc_allowed_rk')), rk(stat(Hm, 'rush_ypc_allowed'), stat(Hm, 'rush_ypc_allowed_rk'))),
            row('Pass defense, yards per game', rk(stat(A, 'pass_ypg_allowed'), stat(A, 'pass_ypg_allowed_rk')), rk(stat(Hm, 'pass_ypg_allowed'), stat(Hm, 'pass_ypg_allowed_rk'))),
            row('Touchdown passes / interceptions', f"{stat(A, 'pass_td')} / {stat(A, 'pass_int')}", f"{stat(Hm, 'pass_td')} / {stat(Hm, 'pass_int')}"),
            row('Last time out', esc(pretty_last(RK[A]['last_result'])), esc(pretty_last(RK[Hm]['last_result'])), small=True)]
    sp = float(pk['home_spread'] or 0)
    fav = f"{NAMES[Hm][0] if sp < 0 else NAMES[A][0]} −{abs(sp):g}" if sp else 'Pick’em'
    tot = f" · Over/under {pk['total']}" if pk.get('total') else ''
    ap, hp = pk.get('model_away_pts', ''), pk.get('model_home_pts', '')
    ab = lambda t: NAMES[t][0] if len(NAMES[t][0]) <= 12 else ABBR.get(t, NAMES[t][0])
    proj = f"{esc(ab(A))} {ap}<br>{esc(ab(Hm))} {hp}" if ap else 'Projection to come'
    accent_txt = acc if lum(acc) < 0.3 else ink
    title_bar = ' '.join(l.title() if l.isupper() else l for l in lines).replace("'S", "'s")
    title_bar = {'Army–Navy Game': 'The Army–Navy Game'}.get(title_bar, title_bar)
    body = f'''<div style="width: 680px; height: 880px; box-sizing: border-box; background: {{{{paper}}}}; padding: 22px; font-family: 'Libre Caslon Text', Georgia, serif; color: {ink}">
<div style="height: 100%; box-sizing: border-box; border: 3px solid {ink}; padding: 20px 24px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 3px double {ink}; padding-bottom: 8px">
<h1 style="margin: 0; font-family: 'Alfa Slab One', serif; font-weight: 400; font-size: 44px; line-height: 1; color: {hdr}">Tale of the Tape</h1>
<span style="font-family: Oswald, sans-serif; font-weight: 700; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase">Page {page_no}</span>
</div>
<div style="display: grid; grid-template-columns: 2fr repeat(2, minmax(0, 1fr)); font-size: 14px">
<div style="padding: 6px 0; border-bottom: 2px solid {ink}"></div>
<div style="padding: 6px 0; border-bottom: 2px solid {ink}; text-align: center; font-family: 'Alfa Slab One', serif; font-size: 22px; color: {{{{awayColor}}}}">{esc(ABBR.get(A, A.upper()))}</div>
<div style="padding: 6px 0; border-bottom: 2px solid {ink}; text-align: center; font-family: 'Alfa Slab One', serif; font-size: 22px; color: {{{{homeColor}}}}">{esc(ABBR.get(Hm, Hm.upper()))}</div>
{''.join(rows)}
</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">
<div style="background: {{{{panel}}}}; color: {text_on(panel)}; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px">
<div style="font-family: Oswald, sans-serif; font-weight: 700; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase">The Index Says</div>
<div style="font-family: 'Alfa Slab One', serif; font-size: 28px; line-height: 1.08">{proj}</div>
<div style="font-size: 12px; line-height: 1.4">Market line: {esc(fav)}{esc(tot)}</div>
</div>
<div style="border: 2px solid {ink}; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px">
<div style="font-family: Oswald, sans-serif; font-weight: 700; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; color: {accent_txt}">Matchup to Watch</div>
<p style="margin: 0; font-size: 13px; line-height: 1.45">{esc(matchup(A, Hm))}</p>
</div>
</div>
<div style="border-top: 2px solid {ink}; padding-top: 10px; display: flex; flex-direction: column; gap: 6px">
<div style="font-family: Oswald, sans-serif; font-weight: 700; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase">Notes from the Press Box</div>
<p style="margin: 0; font-size: 13px; line-height: 1.5">{esc(notes(A, Hm))}</p>
</div>
<div style="margin-top: auto; display: flex; justify-content: space-between; font-size: 11px; font-style: italic">
<span>{esc(title_bar)} · {esc(fmt_date(pk['date'])[0])}</span>
<span>Figures through the regular season</span>
</div>
</div>
</div>
'''
    return head('Tale of the Tape', 'Alfa Slab One') + body + tail(pal, ca, ch)

CITY = {'Coastal Caro.': 'Coastal Carolina', 'Ga. Tech': 'Georgia Tech', 'Florida St.': 'Florida State', 'Kansas St.': 'Kansas State', 'Michigan St.': 'Michigan State', 'Miss. St.': 'Mississippi State', 'Wash. St.': 'Washington State', 'Utah St.': 'Utah State', 'Colorado St.': 'Colorado State', 'San Jose St.': 'San Jose State', 'Georgia St.': 'Georgia State', 'Arkansas St.': 'Arkansas State', 'Kent St.': 'Kent State', 'Ball St.': 'Ball State', 'NC St.': 'NC State', 'W. Virginia': 'West Virginia', 'Boston Coll.': 'Boston College', 'So. Miss': 'Southern Miss', 'N. Illinois': 'Northern Illinois', 'N. Mex. St.': 'New Mexico State', 'Missouri St.': 'Missouri State', 'Sam Houston': 'Sam Houston'}
def pretty_last(s):
    m = re.match(r'([WL]) (\d+)-(\d+) (vs|at) (.+)', s or '')
    if not m: return s or ''
    t = m.group(5); full = NAMES.get(t, (CITY.get(t, t),))[0]
    return f"{m.group(1)} {m.group(2)}–{m.group(3)} {m.group(4)}. {full}" if m.group(4) == 'vs' else f"{m.group(1)} {m.group(2)}–{m.group(3)} at {full}"

PMAP = {'WR-X': 'WR', 'WR-Z': 'WR', 'WR-SL': 'WR', 'WR-Y': 'WR', 'WR-H': 'WR', 'WR-A': 'WR', 'WR-F': 'WR', 'LDE': 'DE', 'RDE': 'DE', 'LDT': 'DT', 'RDT': 'DT', 'TE-H': 'TE', 'SB-A': 'SB', 'SB-Z': 'SB', 'LCB': 'CB', 'RCB': 'CB', 'FCB': 'CB', 'BCB': 'CB', 'LILB': 'ILB', 'RILB': 'ILB', 'LOLB': 'OLB', 'ROLB': 'OLB'}
def lineups(g, pk, page_no):
    key, A, Hm, lines, eyebrow, motif, pal, font, city, venue, tag = g
    paper, panel, ink, acc, c2 = pal
    ca, ch = COL[A], COL[Hm]
    hdr = panel if lum(panel) < 0.2 else ink
    inj = {r['player']: r['status'] for t in (A, Hm) for r in INJ.get(t, [])}
    tot = max(sum(min(len([r for r in DEP.get(t, []) if r['side'] == s]), cap) for s, cap in (('O', 12), ('D', 12), ('ST', 3))) for t in (A, Hm))
    fs, gap = (12.5, 3) if tot <= 24 else (12, 1)
    def col(t, var):
        rows = DEP.get(t, [])
        out = [f'<div style="display: flex; flex-direction: column; gap: 8px">\n<div style="background: {{{{{var}}}}}; color: {text_on(COL[t])}; padding: 8px 12px; font-family: \'Alfa Slab One\', serif; font-size: 21px; line-height: 1">{esc(NAMES[t][0])}</div>']
        for side, lab, cap in (('O', 'Offense', 12), ('D', 'Defense', 12), ('ST', 'Specialists', 3)):
            rs = sorted([r for r in rows if r['side'] == side], key=lambda r: int(r['order']))[:cap]
            if not rs: continue
            out.append(f'<div style="font-family: Oswald, sans-serif; font-weight: 700; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: {acc if lum(acc) < 0.3 else ink}; border-bottom: 1px solid {ink}; padding-bottom: 2px">{lab}</div>\n<div style="display: grid; grid-template-columns: 30px 52px minmax(0, 1fr); row-gap: {gap}px; font-size: {fs}px; line-height: 1.3">')
            for r in rs:
                st = inj.get(r['starter'])
                q = f' <i style="font-size: 10px; color: #B3261E">({ {"Questionable": "Q", "Doubtful": "D", "Out": "Out"}[st] })</i>' if st in ('Questionable', 'Doubtful', 'Out') else ''
                out.append(f'<div style="font-family: Oswald, sans-serif; font-weight: 700; text-align: right; padding-right: 8px">{esc(r["s_num"])}</div><div style="font-family: Oswald, sans-serif; font-weight: 500; letter-spacing: 0.06em">{esc(PMAP.get(r["pos"], r["pos"]))}</div><div>{esc(r["starter"])}{q}</div>')
            out.append('</div>')
        out.append('</div>')
        return '\n'.join(out)
    body = f'''<div style="width: 680px; height: 880px; box-sizing: border-box; background: {{{{paper}}}}; padding: 22px; font-family: 'Libre Caslon Text', Georgia, serif; color: {ink}">
<div style="height: 100%; box-sizing: border-box; border: 3px solid {ink}; padding: 20px 24px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 3px double {ink}; padding-bottom: 8px">
<h1 style="margin: 0; font-family: 'Alfa Slab One', serif; font-weight: 400; font-size: 44px; line-height: 1; color: {hdr}">Starting Lineups</h1>
<span style="font-family: Oswald, sans-serif; font-weight: 700; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase">Page {page_no}</span>
</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px">
{col(A, 'awayColor')}
{col(Hm, 'homeColor')}
</div>
<div style="margin-top: auto; display: flex; justify-content: space-between; font-size: 11px; font-style: italic">
<span>(Q) Questionable · Lineups from the latest team depth charts</span>
<span>Subject to change</span>
</div>
</div>
</div>
'''
    return head('Starting Lineups', 'Alfa Slab One') + body + tail(pal, ca, ch)

def main():
    picks = {(r['away'], r['home']): r for r in D['picks'] if r.get('date', '') >= '2026-12-12'}
    games = sorted(G, key=lambda g: (picks[(g[1], g[2])]['date'], re.sub(r'.*?(\d+):(\d+)\s*(AM|PM).*', lambda m: f"{(int(m.group(1)) % 12 + (12 if m.group(3) == 'PM' else 0)):02d}{m.group(2)}", picks[(g[1], g[2])]['kickoff'])))
    os.makedirs(f'{OUT}/project', exist_ok=True)
    pages, boards, order, notes_ = [], {}, [], {}
    rows_on_page = {}
    for n, g in enumerate(games, 1):
        pk = picks[(g[1], g[2])]
        a, b, c = f'{g[0]}-Cover.dc.html', f'{g[0]}-Tape.dc.html', f'{g[0]}-Lineups.dc.html'
        open(f'{OUT}/project/{a}', 'w').write(cover(g, pk, n))
        open(f'{OUT}/project/{b}', 'w').write(tape(g, pk, 3))
        open(f'{OUT}/project/{c}', 'w').write(lineups(g, pk, 4))
        _, short = fmt_date(pk['date'])
        pid = 'd' + pk['date'].replace('-', '')
        if pid not in rows_on_page: pages.append({'id': pid, 'name': short}); rows_on_page[pid] = 0
        r = rows_on_page[pid]; rows_on_page[pid] += 1
        y = 300 + r * 1300
        title = ' '.join(l.title() if l.isupper() else l for l in g[3]).replace("'S", "'s")
        for i, (f, t) in enumerate(((a, 'Cover'), (b, 'Page 3: Tale of the Tape'), (c, 'Page 4: Starting Lineups'))):
            boards[f] = {'x': i * 760, 'y': y, 'w': 680, 'h': 880, 'title': t, 'page': pid}; order.append(f)
        notes_[f'n_{g[0]}'] = {'x': 0, 'y': y - 260, 'text': f"{title} · {NAMES[g[1]][0]} vs. {NAMES[g[2]][0]}", 'kind': 'title1', 'maxW': 2200, 'page': pid}
    import datetime
    idx = {'v': 3, 'createdOnFiles': {'v': 1, 'at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}, 'title': '2026 Bowl Season Programs', 'launch': {'view': 'canvas', 'page': pages[0]['id']}, 'pages': pages, 'boards': boards, 'order': order, 'notes': notes_, 'designSystems': []}
    json.dump(idx, open(f'{OUT}/project/canvas.json', 'w'))
    print(len(games), 'games', len(pages), 'pages')

if __name__ == '__main__': main()
