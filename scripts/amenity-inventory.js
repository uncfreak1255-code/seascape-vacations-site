"use strict";

// Structured listing flags only. Site facts take precedence over generic flags.
// Hub context/seascape-properties.md @ b24b1dc7 supplies the exact-home exceptions.
const snapshot = require("./hostaway-amenities.json");
const sections = {
  "Outdoor": [
    [6, "Pool", "pool"], [204, "Private pool", "pool"], [11, "Hot tub", "hot-tub"],
    [55, "Grill", "grill"], [67, "Open patio", "outdoor"], [72, "Backyard", "leaf"],
    [274, "Fenced yard", "fence"], [308, "Outdoor dining", "dining"],
    [310, "Outdoor furniture", "outdoor"], [311, "Sun loungers", "sunbed"],
    [363, "Outdoor kitchen", "kitchen"], [306, "Private dock", "dock"],
    ["beach-chairs", "Beach chairs", "sunbed"], ["beach-cooler", "Beach cooler", "cooler"], ["beach-towels", "Beach towels", "towel"],
    ["pool-towels", "Pool towels", "towel"], [334, "Basketball hoop", "sports"]
  ],
  "Kitchen and dining": [
    [7, "Kitchen", "kitchen"], [69, "Refrigerator", "fridge"], [357, "Freezer", "snowflake"],
    [358, "Mini fridge", "fridge"], [68, "Stove", "stove"], [59, "Oven", "oven"],
    [58, "Microwave", "microwave"], [57, "Dishwasher", "dishwasher"], [61, "Coffee maker", "coffee"],
    [60, "Electric kettle", "kettle"], [56, "Toaster", "toaster"], [355, "Blender", "blender"],
    [359, "Rice cooker", "pot"], [150, "Ice maker", "snowflake"], [74, "Kitchen utensils", "kitchen"],
    [106, "Cooking basics", "pot"], [352, "Baking sheet", "oven"], [353, "Grilling utensils", "grill"],
    [361, "Wine glasses", "wine"], [292, "Kitchen island", "kitchen"], [294, "Dining table", "dining"]
  ],
  "Bedroom and laundry": [
    [13, "Washer", "laundry"], [14, "Dryer", "laundry"], [54, "Bed linens", "bed"],
    [104, "Extra pillows and blankets", "pillow"], [109, "Room-darkening shades", "shade"],
    [31, "Hangers", "hanger"], [342, "Clothing storage", "wardrobe"], [32, "Iron", "iron"],
    [53, "Ironing board", "iron"]
  ],
  Bathroom: [
    [17, "Hair dryer", "hairdryer"], [101, "Hot water", "shower"], [62, "Shower", "shower"],
    [63, "Bathtub", "bath"], [70, "Bath towels", "towel"], [30, "Shampoo", "bottle"],
    [339, "Conditioner", "bottle"], [338, "Body soap", "bottle"]
  ],
  Entertainment: [
    [34, "TV", "tv"], [287, "Smart TV", "tv"], [110, "Game room", "game-room"],
    [142, "Foosball", "games"], [146, "Pool table", "billiards"], [147, "Video games", "console"],
    [143, "Games", "games"], [349, "Board games", "games"], [140, "Books", "book"]
  ],
  Family: [
    [138, "Travel crib", "crib"], [73, "High chair", "highchair"], [133, "Baby bath", "bath"],
    [276, "Children’s dinnerware", "dining"], [139, "Toys", "games"], [277, "Children’s books", "book"],
    [293, "Outdoor play area", "sports"], [207, "Outlet covers", "secure"]
  ],
  "Internet and office": [
    [3, "Wi-Fi", "wifi"], [33, "Laptop workspace", "desk"], [288, "Office", "desk"], [291, "Desk chair", "desk"]
  ],
  "Heating and cooling": [
    [4, "Air conditioning", "snowflake"], [18, "Heating", "heat"], [350, "Ceiling fan", "fan"],
    [351, "Portable fans", "fan"], [12, "Electric fireplace", "heat"]
  ],
  "Parking and access": [
    [39, "Free parking", "car"], [102, "Private entrance", "house"], [272, "Contactless check-in and checkout", "key"]
  ],
  "Home safety": [
    [25, "Smoke detector", "alarm"], [26, "Carbon monoxide detector", "alarm"],
    [27, "First aid kit", "firstaid"], [28, "Fire extinguisher", "extinguisher"],
    [211, "Deadbolt", "secure"], [216, "Outdoor lighting", "lightbulb"]
  ],
  "Home features": [
    [47, "Private living room", "house"], [75, "Single-level layout", "house"], [171, "Downtown access", "location"],
    [337, "Cleaning products", "bottle"]
  ],
  "Scenic views": [[191, "Waterfront", "waves"]]
};

// Keep non-listing evidence outside the numeric Hostaway namespace.
const extras = new Set(["beach-chairs","beach-cooler","beach-towels","pool-towels"]);
const beachHomes = new Set(["206016","189511","135881","135880","487798","589288","599394"]);
const definitions = {};
for (const [category, rows] of Object.entries(sections)) {
  for (const [id, label, icon] of rows) definitions[id] = [label, icon, category];
}
const accounted = {
  duplicate: [2,51,71,128,137,149,190,225,280,284,285,314,316],
  vicinity: [115,117,120,121,122,155,156,157,160,161,162,163,165,167,168,183,188,214,260],
  needsConfirmation: [45,66,79,81,84,86,89,97,111,335],
  suppliesOrPolicies: [29,48,49,129,153,202,213,215,217,264,267,304,356]
};

function inventory(property, existing) {
  const source = snapshot.homes[property.slug];
  if (!source) return existing;
  if (String(property.listingId) !== source.listingId) throw Error("Amenity listing mismatch for " + property.slug);
  const ids = new Set(source.ids);
  if (source.listingId === "607228") ids.add("pool-towels");
  if (beachHomes.has(source.listingId)) ["beach-chairs","beach-cooler","beach-towels"].forEach(id => ids.add(id));
  const skip = new Set();
  if (ids.has(204)) skip.add(6);
  if (ids.has(287)) skip.add(34);
  if (ids.has(349)) skip.add(143);
  if (ids.has(274)) skip.add(72);
  if (ids.has(288)) skip.add(33);
  const known = new Set(existing.map(item => item.slug));
  if (known.has("private-heated-pool")) [6,204].forEach(id => skip.add(id));
  if (known.has("hot-tub-spa")) skip.add(11);
  if (known.has("fast-wifi")) skip.add(3);
  const labels = new Set(existing.map(item => item.label));
  const rows = existing.slice();
  for (const [idText,[label,icon,category]] of Object.entries(definitions)) {
    const id = extras.has(idText) ? idText : Number(idText);
    if (!ids.has(id) || skip.has(id) || labels.has(label)) continue;
    rows.push({slug: (extras.has(id) ? "hub-" : "ha-") + id, label, icon, category});
    labels.add(label);
  }
  const preview = ["Waterfront","Private pool","Pool","Hot tub / spa","Private dock","Pickleball court","Putting green","Game room","Kitchen","Fast WiFi","Wi-Fi","Free parking","Washer","Air conditioning"];
  const rank = label => preview.includes(label) ? preview.indexOf(label) : preview.length;
  return rows.map(row => ({...row, detail: qualification(property, row.label)}))
    .sort((a,b) => rank(a.label) - rank(b.label));
}

function qualification(home, label) {
  const slug = home.slug;
  if (label === "Hot tub / spa") return slug === "the-oasis" ? "Two hot tubs. Heat included." : "Heat included.";
  if (label === "Private dock") return "No fishing from the dock.";
  if (label === "Private pool" || label === "Pool") {
    if (slug === "relaxing-oasis") return "Private above-ground pool. Heat included.";
    if (slug === "coastal-stay") return "Pool heat included.";
    return "Optional pool heat costs extra.";
  }
  if (label === "Grill" && slug !== "sarasota-luxe") return slug === "river-house" ? "Charcoal grill. Bring your own charcoal." : "Fuel refills aren’t included.";
  if (label === "Travel crib") return "Pack ’n Play";
  if (label === "Single-level layout" && slug === "river-house") return "One step in the living room.";
  if (label === "Single-level layout" && slug === "bradenton-pool-home") return "Exterior and interior steps.";
  if (label === "Coffee maker") return ({
    "the-oasis": "Drip coffee with grounds", "river-house": "Drip coffee with grounds",
    "sarasota-luxe": "Drip coffee or pods", "dockside-dreams": "Drip coffee or pods",
    "bradenton-pool-home": "Drip coffee or pods"
  })[slug];
}

module.exports = {inventory, definitions, accounted, extras};
