// The beaches guide's photo day (docs/briefs/2026-12-beach-day-map.md): each beach once,
// in the order a day takes them. Sources and checked dates are in that brief.
const BY_SA_3 = { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0' };
const BY_SA_4 = { name: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0' };
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file}`;
const photo = (name, alt, by, file, license, width = 880, height = 587) => ({
  src: `/images/guides/beach-map/${name}.webp`, alt, by, href: commons(file), license, width, height,
});

module.exports = {
  'anna-maria-island-beaches': {
    title: ['Before 10, Manatee.', 'After 10, Coquina.'],
    copy: 'On Anna Maria Island, the Manatee Beach lot is full by 10am on peak-season weekends. Coquina Beach has a bigger lot that rarely fills. Parking is free at both, and both have lifeguards.',
    mainland: 'Seascape Vacations homes are on the mainland, not on the island. From our Bradenton homes, plan on 10 to 15 minutes by car, and longer when the bridges are busy.',
    hero: photo('coquina-wide', 'Lifeguard tower and wide sand at Coquina Beach late in the day', 'Fred Hsu', '2017_Sarasota_Coquina_Beach_Lifeguard_Station_FRD_9077.jpg', BY_SA_3, 1200, 800),
    heroCaption: 'Coquina Beach',
    duel: {
      title: 'Manatee Beach or Coquina Beach?',
      copy: 'Both work for a full day. Each has restrooms, showers, food, picnic tables and a playground, with lifeguards from 9am to 5pm.',
      beaches: [{ id: 'pg-1', when: 'Before 10am', name: 'Manatee Beach' }, { id: 'pg-2', when: 'After 10am', name: 'Coquina Beach' }],
      rows: [
        { label: 'Best for', cells: ['<a href="/guides/family-vacation-anna-maria-island/">Kids</a>. The playground, café and lifeguards are all beside the sand', 'Picnics, <a href="/guides/shelling-guide-florida/">shells</a> and <a href="/guides/fishing-guide-anna-maria-sarasota/">fishing</a>. Walk to the south end for shells, but do not swim there, by the pass. Swim near the lifeguard towers'] },
        { label: 'Parking', cells: ['About 200 spaces. Full by 10am on peak-season weekends, and it can flood after summer rain', 'The most on the island. It rarely fills'] },
        { label: 'Also there', cells: ['A café right on the beach', 'A shaded trail behind the beach'] },
        { label: 'Beach wheelchairs', cells: ['Free, with a 100 foot mat. Call <a href="tel:+19415874902">941-587-4902</a>', 'Available at the beach'] },
        { label: 'Skip it if', cells: ['You want quiet, or it is a busy weekend and you are running late', 'You want to walk to shops. Go to Bridge Street instead'] },
      ],
    },
    stops: [
      {
        id: 'pg-3', name: 'Bradenton Beach', when: 'For lunch',
        lead: 'Walk off the sand to lunch on Bridge Street.',
        copy: 'The restaurants, shops, ice cream and pier are a short walk from the water. To swim, go just south to Cortez Beach, where there are lifeguards.',
        photo: { ...photo('bridge-street-pier', 'Clock tower on the Bridge Street Pier in Bradenton Beach', 'Wolfgang Moroder', 'Florida_pier_Bradenton_Beach.jpg', BY_SA_3), credit: 'Bridge Street Pier' },
        facts: [['Parking', 'Free city lots by Bridge Street. They close at 9pm']],
        skip: 'you want quiet sand. This is the lively end.',
      },
      {
        id: 'pg-4', name: 'Holmes Beach', when: 'For a quiet walk',
        lead: 'Slip between the houses to quieter sand.',
        copy: 'Small public paths lead to the same white sand as Manatee Beach and can feel quieter.',
        photo: photo('holmes-beach', 'Sea oats and turquoise water at Holmes Beach', 'Ann Caron', 'Tranquil_Anna_Maria_Island.jpg', BY_SA_3),
        facts: [['Parking', 'Limited, and it varies by path. Check the signs'], ['Restrooms', 'None at the small paths. Manatee Beach has them']],
        skip: 'you want a lifeguard. The small paths have none.',
      },
      {
        id: 'pg-5', name: 'Bean Point', when: 'For sunset',
        lead: 'Do not plan to swim here. Come for the light and the shells.',
        copy: 'The bay and the Gulf meet here and the currents are dangerous. <a href="https://www.heraldtribune.com/story/news/local/2025/09/05/anna-maria-island-posts-no-swim-signs-at-bean-point-beach/85975171007/">Three people drowned near here in August 2025</a>. The <a href="https://amisun.com/anna-maria-the-year-in-review-4/">signs the city put up that September</a> read “Warning. Dangerous Currents. Swim at Your Own Risk. No Lifeguards.”',
        photo: photo('bean-point', 'White sand and sea oats at Bean Point', 'Gzzz', 'Anna_Maria_Bean_Point_Beach.jpg', BY_SA_4),
        facts: [['Parking', 'A little free street parking, about a 10 minute walk away'], ['Bring', 'Everything. There are no restrooms, no shade and no lifeguards']],
        skip: 'anyone in the group wants to get in the water.',
      },
    ],
    homes: [
      { slug: 'dockside-dreams', name: 'Dockside Dreams', photo: '02', why: '2.9 miles from Bradenton Beach, about 10 minutes by car' },
      { slug: 'the-oasis', name: 'The Oasis', photo: '01', why: '5.4 miles from Holmes Beach, about 12 to 15 minutes by car' },
    ],
    checked: 'December 2026',
    sources: [
      { before: 'from ', name: 'Manatee County', href: 'https://www.mymanatee.org' },
      { before: ' and the ', name: 'City of Bradenton Beach', href: 'https://www.cityofbradentonbeach.com/180/Parking' },
    ],
  },
};
