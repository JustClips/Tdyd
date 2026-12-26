// Everything about the business lives here. Anything left as null shows up on
// the page as a dashed "fill me in" box, and keeps the site out of Google.
export const site = {
  name: 'Clear Day',
  fullName: 'Clear Day Cleaning',
  city: null as string | null, // 'Miami'
  areas: [] as string[], // ['Downtown', 'Brickell', 'Coral Gables']
  phone: null as string | null, // '+1 305 555 0100'
  email: null as string | null,
  // Where the quote form is sent (receives a JSON POST). Until this is set the
  // form checks the answers but tells the visitor that nothing was sent.
  formEndpoint: null as string | null,
};

export const isDraft = !site.city || !site.phone || !site.formEndpoint;
export const telHref = site.phone ? `tel:${site.phone.replace(/[^\d+]/g, '')}` : null;

export type JobId = 'deep' | 'moveout' | 'workplace' | 'windows' | 'carpets' | 'construction';

// The size question changes with the job, so people only answer what matters.
export const jobs: { id: JobId; label: string; ask: string; options: string[] }[] = [
  { id: 'deep', label: 'Deep clean', ask: 'How many bedrooms?', options: ['Studio', '1', '2', '3', '4 or more'] },
  { id: 'moveout', label: 'Move-out clean', ask: 'How many bedrooms?', options: ['Studio', '1', '2', '3', '4 or more'] },
  { id: 'workplace', label: 'Office or shop', ask: 'How big is the space?', options: ['One room', 'A few rooms', 'A whole floor', 'More than one floor'] },
  { id: 'windows', label: 'Windows', ask: 'How many windows?', options: ['Up to 10', '10 to 20', 'More than 20', 'Not sure'] },
  { id: 'carpets', label: 'Carpets or sofas', ask: 'How many carpets or sofas?', options: ['1', '2 or 3', '4 or more', 'Not sure'] },
  { id: 'construction', label: 'After construction', ask: 'Where was the work done?', options: ['One room', 'Several rooms', 'The whole home', 'An office or shop'] },
];

export type Service = {
  id: 'home' | 'workplace' | 'special';
  title: string;
  text: string;
  includes: string[];
  priceFrom: string | null; // '$180' shows "From $180"
  cta: string;
  job: JobId;
};

export const services: Service[] = [
  {
    id: 'home',
    title: 'Deep and move-out cleans',
    text: 'For a home that needs more than a quick tidy, or one you are about to hand back.',
    includes: ['Inside the oven, fridge and cabinets', 'Bathroom tile, grout and glass', 'Baseboards, doors and light switches'],
    priceFrom: null,
    cta: 'Quote for a home',
    job: 'moveout',
  },
  {
    id: 'workplace',
    title: 'Offices and shops',
    text: 'Cleaned before you open or after you close, once or on a schedule.',
    includes: ['Desks, floors and meeting rooms', 'Shop floors, counters and glass doors', 'Kitchens, restrooms and trash'],
    priceFrom: null,
    cta: 'Quote for a workplace',
    job: 'workplace',
  },
  {
    id: 'special',
    title: 'Windows, carpets and construction dust',
    text: 'The jobs that need the right tools and more patience than most people have.',
    includes: ['Windows, frames and sills', 'Carpets, rugs and sofas', 'Fine dust, paint spots and stickers'],
    priceFrom: null,
    cta: 'Quote for a special job',
    job: 'windows',
  },
];

export const cloths = [
  { color: 'pink', area: 'Toilets', items: ['Toilet, inside and out', 'Flush handle', 'Floor around the base'] },
  { color: 'yellow', area: 'Sinks and showers', items: ['Sinks and faucets', 'Tile and grout', 'Shower glass', 'Mirrors'] },
  { color: 'green', area: 'Kitchens', items: ['Counters and backsplash', 'Oven and stovetop', 'Fridge, inside', 'Cabinet doors', 'Microwave'] },
  { color: 'blue', area: 'Everywhere else', items: ['Desks and shelves', 'Doors and handles', 'Light switches', 'Baseboards', 'Window sills', 'Table and chair legs'] },
];

export const steps = [
  { title: 'Tell us about the place', text: 'Fill in the form or call. A rough idea is enough.' },
  { title: 'Get your price', text: 'We reply with a price, and ask about anything we need to know first.' },
  { title: 'Pick a day', text: 'Tell us when the place is free and how we get in.' },
  { title: 'Check it with us', text: 'Walk through the rooms and point out anything we missed.' },
];

export const priceFactors = [
  { name: 'Size', text: 'More rooms and more bathrooms take longer.' },
  { name: 'Condition', text: 'A year of oven grease is a bigger job than a month of it.' },
  { name: 'Extras', text: 'Windows, carpets and sofas are priced on top.' },
  { name: 'Access', text: 'Stairs, parking and high windows can add time.' },
];

export const questions = [
  { q: 'How is a deep clean different from a regular one?', a: 'A regular clean keeps a tidy place tidy: floors, surfaces, bathroom. A deep clean gets into the spots that are usually skipped, like inside the oven, behind the toilet and along the baseboards.' },
  { q: 'When should I book a move-out clean?', a: 'After the furniture is gone and before you hand back the keys. Empty rooms are faster to clean, and nobody makes them dirty again.' },
  { q: 'When is the right time to clean after construction?', a: 'Once all the drilling, sanding and painting is finished. Fine dust keeps settling for a while, so leaving a day in between gives a better result.' },
  { q: 'How soon can I walk on a cleaned carpet?', a: 'Usually after a few hours. It depends on the carpet and on how much air moves through the room, so open windows help.' },
  { q: 'What should I do before you arrive?', a: 'Put away valuables and anything fragile, and clear the counters if you can. Tell us about pets, alarms and parking when you book.' },
];
