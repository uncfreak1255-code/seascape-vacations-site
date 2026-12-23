// The drawn island map that opens a guide (docs/design/island-day-map.md),
// keyed by guide slug. A guide opts in with `guideDayMap: <slug>`.
// Pin positions come from guidePlaces.json and the shoreline from islandOutline.json,
// so the map and the guide's small insets always agree. Copy, sources and checked
// dates: docs/briefs/2026-12-beach-day-map.md.
const outline = require('./islandOutline.json');
const guidePlaces = require('./guidePlaces.json');

// Chaikin corner cutting: the outline is a coarse polygon and would look faceted zoomed in.
function smooth(points, passes = 2) {
  let ring = points;
  for (let pass = 0; pass < passes; pass += 1) {
    ring = ring.flatMap((a, i) => {
      const b = ring[(i + 1) % ring.length];
      return [
        [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25],
        [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75],
      ];
    });
  }
  return ring;
}

const toPath = (points) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;

const shore = smooth(outline.path.match(/-?[\d.]+ -?[\d.]+/g).map((pair) => pair.split(' ').map(Number)));
// The outline starts at the north tip and runs down the Gulf side first: eight corners, four points each.
const gulfPoints = 31;

const drawing = {
  width: outline.width,
  height: outline.height,
  shore: `${toPath(shore)}Z`,
  sand: toPath(shore.slice(0, gulfPoints)),
  palms: [
    [62, 52], [120, 86], [165, 130], [196, 186], [250, 226], [300, 262], [322, 340], [318, 368], [366, 440],
    [392, 500], [398, 560], [430, 640], [440, 700], [468, 770], [476, 812], [500, 890], [528, 950],
  ],
};

const homes = {
  'the-oasis': { name: 'The Oasis', city: 'Bradenton', photo: '01' },
  'dockside-dreams': { name: 'Dockside Dreams', city: 'Bradenton', photo: '02' },
  'relaxing-oasis': { name: 'Relaxing Oasis', city: 'Bradenton', photo: '01' },
  'river-house': { name: 'River House', city: 'Bradenton', photo: '36' },
  'bradenton-pool-home': { name: 'Bradenton Pool Home', city: 'Bradenton', photo: '01' },
};
const home = (slug, why) => ({ slug, why, ...homes[slug] });

const BY_SA_3 = { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0' };
const BY_SA_4 = { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0' };
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file}`;

// North to south. `turn` is the order the day takes them.
const beaches = [
  {
    place: 'Bean Point Beach', id: 'map-bean-point', label: 'Bean Point', when: 'For sunset', turn: 5, sunset: true,
    title: 'Stay for the last light.',
    copy: 'It is quieter up here, and there is nothing but sand. Eat first, and use a restroom before you come.',
    photo: { src: '/images/guides/beach-map/bean-point.webp', alt: 'White sand and open water at Bean Point', by: 'Gzzz', href: commons('Anna_Maria_Bean_Point_Beach.jpg'), license: BY_SA_4 },
    facts: [
      ['Restrooms', 'None'],
      ['Lifeguards', 'None'],
      ['Parking', 'A little free street parking, about a 10 minute walk away'],
    ],
    homes: [home('river-house', 'Two king suites, each with its own bathroom'), home('bradenton-pool-home', 'Three bedrooms and screened outdoor dining')],
  },
  {
    place: 'Holmes Beach', id: 'map-holmes-beach', label: 'Holmes Beach', when: 'For a quiet walk', turn: 4,
    title: 'Slip away from the crowd.',
    copy: 'Small paths between the houses lead to sand that can feel quieter than Manatee Beach.',
    photo: { src: '/images/guides/beach-map/holmes-beach.webp', alt: 'Sea oats and turquoise water at Holmes Beach', by: 'Ann Caron', href: commons('Tranquil_Anna_Maria_Island.jpg'), license: BY_SA_3 },
    facts: [
      ['Restrooms', 'Use the ones at Manatee Beach, just south'],
      ['Lifeguards', 'At Manatee Beach, not at the small paths'],
      ['Parking', 'Limited, and it varies by path. Check the signs'],
    ],
    homes: [home('the-oasis', '5.4 miles from Holmes Beach. Sleeps 16'), home('bradenton-pool-home', 'Three bedrooms, for a smaller group')],
  },
  {
    place: 'Manatee Beach', id: 'map-manatee-beach', label: 'Manatee Beach', when: 'Before 10am', turn: 1,
    title: 'Get here before 10.',
    copy: 'On peak-season weekends the lot is full by then. Get in, and the playground, the food and the lifeguards are all in one place.',
    facts: [
      ['Restrooms', 'Yes, with showers and changing cabanas'],
      ['Lifeguards', 'Every day from 9am'],
      ['Parking', 'Free, about 200 spaces'],
      ['Wheelchairs', 'Free beach wheelchairs and a 100 foot mat. Call <a href="tel:+19415874902">941-587-4902</a>'],
    ],
    homes: [home('the-oasis', 'A bunk room and a crib. Sleeps 16'), home('dockside-dreams', 'A room with two bunk beds, three kings and a pool')],
  },
  {
    place: 'Bradenton Beach', id: 'map-bridge-street', label: 'Bridge Street', when: 'For lunch', turn: 3,
    title: 'Walk off the sand to lunch.',
    copy: 'Bridge Street has the food, the shops and the ice cream, a short walk from the water.',
    photo: { src: '/images/guides/beach-map/bridge-street-pier.webp', alt: 'Clock tower on the Bridge Street Pier in Bradenton Beach', credit: 'Bridge Street Pier', by: 'Wolfgang Moroder', href: commons('Florida_pier_Bradenton_Beach.jpg'), license: BY_SA_3 },
    facts: [
      ['Restrooms', 'Use the ones at Coquina Beach, 4 minutes away on the free trolley'],
      ['Lifeguards', 'At Cortez Beach, just south'],
      ['Parking', 'City lots by Bridge Street. They close at 9pm'],
    ],
    homes: [home('dockside-dreams', '2.9 miles from Bradenton Beach, about 10 minutes by car'), home('river-house', 'Two king suites and a bunk room')],
  },
  {
    place: 'Coquina Beach', id: 'map-coquina-beach', label: 'Coquina Beach', when: 'After 10am', turn: 2,
    title: 'Slept in? Come here.',
    copy: 'The biggest free lot on the island rarely fills. There are grills, picnic tables and shade behind the sand.',
    photo: { src: '/images/guides/beach-map/coquina.webp', alt: 'Lifeguard tower at Coquina Beach late in the day', by: 'Fred Hsu', href: commons('2017_Sarasota_Coquina_Beach_Lifeguard_Station_FRD_9077.jpg'), license: BY_SA_3 },
    facts: [
      ['Restrooms', 'Yes, with showers'],
      ['Lifeguards', 'Yes'],
      ['Parking', 'Free, and the most on the island'],
      ['Wheelchairs', 'Free beach wheelchairs at the concession stand'],
    ],
    homes: [home('dockside-dreams', 'About 10 minutes by car to Bradenton Beach, just north of Coquina'), home('relaxing-oasis', 'Five bedrooms and a putting green')],
  },
];

function place(slug, stops) {
  return stops.map((stop, i) => {
    const at = guidePlaces[slug].find((p) => p.name === stop.place);
    if (!at) throw new Error(`islandDayMaps: ${stop.place} is not in guidePlaces.json for ${slug}`);
    const next = stops.find((s) => s.turn === stop.turn + 1);
    const above = i ? guidePlaces[slug].find((p) => p.name === stops[i - 1].place).y : null;
    return { ...stop, x: at.x, y: at.y, above, next: next ? { id: next.id, label: next.label, when: next.when.replace(/^[A-Z]/, (c) => c.toLowerCase()) } : null };
  });
}

module.exports = {
  'anna-maria-island-beaches': {
    drawing,
    label: 'Anna Maria Island beach map',
    title: ['Before 10, Manatee.', 'After 10, Coquina.'],
    copy: 'On peak-season weekends the Manatee lot is full by 10am. Cutting it close? Go straight to Coquina. Its lot is bigger and rarely fills. Both have lifeguards and restrooms.',
    start: 'Go through the day',
    whole: 'Whole island',
    staysTitle: 'Where you would stay',
    staysCopy: 'Our homes are not on the island. They are on the mainland, in Bradenton and Sarasota, so you would drive over for the day.',
    staysAll: 'See all our homes',
    checked: 'December 23, 2026',
    sources: [
      { before: 'with ', name: 'Manatee County', href: 'https://www.mymanatee.org' },
      { before: ', its Route 5 trolley schedule and the ', name: 'City of Bradenton Beach', href: 'https://www.cityofbradentonbeach.com/180/Parking' },
    ],
    stops: place('anna-maria-island-beaches', beaches),
  },
};
