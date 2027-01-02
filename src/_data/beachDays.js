// The beaches guide's day (docs/briefs/2026-12-beach-day-map.md): each beach at the hour it suits.
// `hour` drives the drawn sky; `dial` names the stop on the slider. Sources and checked dates are in that brief.
const BY_SA_3 = { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0' };
const BY_SA_4 = { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0' };
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file}`;
const photo = (name, alt, by, file, license, width = 1200, height = 800) => ({
  src: `/images/guides/beach-map/${name}.webp`, alt, by, href: commons(file), license, width, height,
});

module.exports = {
  'anna-maria-island-beaches': {
    title: ['The Best Beaches', 'on Anna Maria Island'],
    lead: ['Before 10, Manatee.', 'After 10, Coquina.'],
    copy: 'Manatee Beach is best for kids, but its lot is full by 10am on peak-season weekends. Coquina Beach has the most parking, and it rarely fills. Both have lifeguards. Do not swim at Bean Point.',
    start: 8,
    mainland: 'Seascape Vacations homes are on the mainland, not on the island. From Dockside Dreams and The Oasis, plan on 10 to 15 minutes by car, and longer when the bridges are busy. River House is about five miles from the island’s beaches.',
    stops: [
      {
        id: 'pg-1', hour: 9.25, dial: 'Manatee', name: 'Manatee Beach', title: 'Be parked at Manatee Beach before 10',
        copy: 'Restrooms, showers, food, picnic tables and a playground. Lifeguards from 9am to 5pm. Check the flag on the tower, and keep young children within arm’s reach.',
        facts: [
          ['Best for', '<a href="/guides/family-vacation-anna-maria-island/">Kids</a>. The playground, café and lifeguards are all beside the sand'],
          ['Parking', 'Free. About 200 spaces, full by 10am on peak-season weekends. It can flood after summer rain'],
          ['Wheelchairs', 'Beach wheelchairs are free, with a 100 foot mat. Call <a href="tel:+19415874902">941-587-4902</a>', 'beach-wheelchairs'],
          ['Skip it if', 'You want quiet, or it is a busy weekend and you are running late'],
        ],
      },
      {
        id: 'pg-2', hour: 10.75, dial: 'Coquina', name: 'Coquina Beach', title: 'Running late? Coquina Beach',
        copy: 'Restrooms, showers, food, picnic tables and a playground, with a shaded trail behind the beach. Lifeguards from 9am to 5pm.',
        photo: photo('coquina-wide', 'Lifeguard tower and wide sand at Coquina Beach late in the day', 'Fred Hsu', '2017_Sarasota_Coquina_Beach_Lifeguard_Station_FRD_9077.jpg', BY_SA_3),
        facts: [
          ['Best for', 'Picnics, <a href="/guides/shelling-guide-florida/">shells</a> and <a href="/guides/fishing-guide-anna-maria-sarasota/">fishing</a>. Walk to the south end for shells, but do not swim there, by the pass. Swim near the lifeguard towers'],
          ['Parking', 'Free, and the most on the island. It rarely fills'],
          ['Wheelchairs', 'Beach wheelchairs are available at the beach'],
          ['Skip it if', 'You want to walk to shops. Go to Bridge Street instead'],
        ],
        // The choice, in full, once both main beaches have been met.
        compare: {
          id: 'compare', title: 'Manatee Beach or Coquina Beach?',
          copy: 'With kids, go to Manatee Beach and park before 10am. After 10am, or for a picnic, go to Coquina Beach. Here is how the rest of the island compares.',
          heads: ['Beach', 'Swimming', 'Parking'],
          rows: [
            { href: '#pg-1', name: 'Manatee Beach', best: 'Best for kids', cells: ['Yes, by the lifeguards', 'Free. Go before 10am'] },
            { href: '#pg-2', name: 'Coquina Beach', best: 'Best for picnics and shells', cells: ['Yes, near the lifeguard towers', 'Free. Rarely fills'] },
            { href: '#pg-3', name: 'Bradenton Beach', best: 'Best for lunch', cells: ['Go just south to Cortez Beach, where there are lifeguards', 'Free city lots until 9pm'] },
            { href: '#pg-4', name: 'Holmes Beach', best: 'Best for a quiet walk', cells: ['No lifeguards at the small paths', 'Limited'] },
            { href: '#pg-5', name: 'Bean Point', best: 'Best for sunset', cells: ['Do not swim here. The currents are dangerous', 'A little, about a 10 minute walk away'] },
          ],
          stay: { slug: 'dockside-dreams', name: 'Dockside Dreams', copy: 'Staying nearby? Dockside Dreams is on the mainland, about 10 minutes by car from Bradenton Beach.' },
        },
      },
      {
        id: 'pg-3', hour: 12.5, dial: 'Lunch', name: 'Bradenton Beach', title: 'Bradenton Beach for lunch',
        copy: 'Walk off the sand to lunch on Bridge Street. The restaurants, shops, ice cream and pier are a short walk from the water. To swim, go just south to Cortez Beach, where there are lifeguards.',
        photo: { ...photo('bridge-street-pier', 'Clock tower on the Bridge Street Pier in Bradenton Beach', 'Wolfgang Moroder', 'Florida_pier_Bradenton_Beach.jpg', BY_SA_3, 960, 640), credit: 'Bridge Street Pier' },
        facts: [['Parking', 'Free city lots by Bridge Street. They close at 9pm'], ['Skip it if', 'You want quiet sand. This is the lively end']],
      },
      {
        id: 'pg-4', hour: 15.75, dial: 'Walk', name: 'Holmes Beach', title: 'Holmes Beach for a quiet walk',
        copy: 'Small public paths between the houses lead to the same white sand as Manatee Beach, and it can feel quieter.',
        photo: photo('holmes-beach', 'Sea oats and turquoise water at Holmes Beach', 'Ann Caron', 'Tranquil_Anna_Maria_Island.jpg', BY_SA_3),
        facts: [['Parking', 'Limited, and it varies by path. Check the signs'], ['Restrooms', 'None at the small paths. Manatee Beach has them'], ['Skip it if', 'You want a lifeguard. The small paths have none']],
      },
      {
        id: 'pg-5', hour: 18.5, dial: 'Sunset', name: 'Bean Point', say: ['Bean Point for sunset.', 'Not for swimming.'], title: 'Do not plan to swim here',
        lead: 'Come for the light and the shells.',
        copy: 'The bay and the Gulf meet at this point and the currents are dangerous. <a href="https://www.heraldtribune.com/story/news/local/2025/09/05/anna-maria-island-posts-no-swim-signs-at-bean-point-beach/85975171007/">Three people drowned near here in August 2025</a>. The <a href="https://amisun.com/anna-maria-the-year-in-review-4/">signs the city put up that September</a> read “Warning. Dangerous Currents. Swim at Your Own Risk. No Lifeguards.” Take children to swim at Manatee Beach or Coquina Beach, where there are lifeguards.',
        photo: photo('bean-point', 'White sand and sea oats at Bean Point', 'Gzzz', 'Anna_Maria_Bean_Point_Beach.jpg', BY_SA_4),
        facts: [['Parking', 'A little free street parking, about a 10 minute walk away'], ['Bring', 'Everything. There are no restrooms, no shade and no lifeguards'], ['Skip it if', 'Anyone in the group wants to get in the water']],
      },
    ],
    home: { id: 'homes', hour: 21, dial: 'Home', say: ['Then a short', 'drive home.'], copy: 'These homes are on the mainland in Bradenton. The drive takes longer when the bridges are busy.' },
    homes: [
      { slug: 'dockside-dreams', name: 'Dockside Dreams', photo: '02', why: '2.9 miles from Bradenton Beach, about 10 minutes by car' },
      { slug: 'the-oasis', name: 'The Oasis', photo: '01', why: '5.4 miles from Holmes Beach, about 12 to 15 minutes by car' },
      // No drive time here: src/_data/propertyLocations.js holds none for this home.
      { slug: 'river-house', name: 'River House', photo: '36', why: 'About five miles from Anna Maria Island beaches' },
    ],
    checked: 'December 2026',
    sources: [
      { before: 'from ', name: 'Manatee County', href: 'https://www.mymanatee.org' },
      { before: ' and the ', name: 'City of Bradenton Beach', href: 'https://www.cityofbradentonbeach.com/180/Parking' },
    ],
  },
};
