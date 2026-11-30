export const INSTAGRAM = 'https://www.instagram.com/hyperdrivexmedia/'
export const EMAIL = 'hyperdrivexmedia@gmail.com'
export const PHONE = '+91 77025 31118'
export const PHONE_LINK = 'tel:+917702531118'
export const WHATSAPP = 'https://api.whatsapp.com/send/?phone=917702531118&text=Hi+Hyperdrive+X+Media%2C+I%E2%80%99d+like+to+discuss+a+project.&type=phone_number&app_absent=0'
export const ORIGINAL = 'https://hyperdrivexmedia.com/'

const mediaBase = (import.meta.env.VITE_MEDIA_BASE || 'https://hyperdrivexmedia.com/img').replace(/\/$/, '')
export function media(path: string) {
  return import.meta.env.VITE_REFERENCE_MEDIA === 'off' && !import.meta.env.VITE_MEDIA_BASE
    ? undefined
    : mediaBase + '/' + path
}

export const services = [
  ['Brand Strategy', 'Positioning, identity and the story your brand should own.'],
  ['Creative Production', 'Photography, campaign films and scroll-stopping reels.'],
  ['Brand Storytelling', 'Narratives that earn attention and build trust.'],
  ['Personal Branding', 'Founders and leaders, positioned and seen.'],
  ['Social Media Strategy', 'Platform plans, content calendars and community.'],
  ['Digital Growth', 'Organic and paid campaigns built to convert.'],
]

export const stats = [
  ['07', 'Automotive marques shot, from Mercedes-Benz to Porsche'],
  ['10+', 'Brands photographed for campaigns and launches'],
  ['290K+', 'Combined creator audience across the founders’ channels'],
  ['01', 'Team from strategy to shoot to share'],
]

export const brands = ['Mercedes-Benz', 'Porsche', 'Audi', 'Škoda', 'Mahindra', 'Isuzu', 'Benelli', 'Wells Fargo', 'NewDay India', 'iGym', 'Schools & institutions']

export const founders = [
  {
    name: 'Akhil Shaik',
    role: 'Co-founder · Photography & Visual Direction',
    bio: 'The eye behind campaigns for Mercedes-Benz, Porsche, Audi, Škoda, Mahindra, Isuzu and Benelli, and corporate shoots for Wells Fargo, NewDay India and iGym.',
    image: 'akhil-shaik.jpg',
    height: 1500,
  },
  {
    name: 'Eshwar Bolegar',
    role: 'Co-founder · Content & Marketing',
    bio: 'Creator with 170K YouTube subscribers and 120K Instagram followers. He turns content into reach, and reach into business.',
    image: 'eshwar-bolegar.jpg',
    height: 1497,
  },
]

export const processSteps = [
  ['Discover', 'We dig into your brand, audience and goals, and agree what winning looks like.'],
  ['Concept', 'A sharp creative direction and content plan, signed off before we shoot.'],
  ['Create', 'Photo, film and reels with premium production and post.'],
  ['Launch & grow', 'We publish, distribute and keep improving based on results.'],
]

export const posts = [
  { code: 'DfrPzpxyyzU', date: '2026-11-13', title: 'SUV showcase', type: 'reel', width: 360, height: 640 },
  { code: 'DfM3ZUvyz5M', date: '2026-11-01', title: 'Behind the wheel', type: 'reel', width: 360, height: 640 },
  { code: 'De4YcWWy-nL', date: '2026-10-24', title: 'Red-carpet car event', type: 'reel', width: 360, height: 640 },
  { code: 'Deq4kJ4SIYj', date: '2026-10-19', title: 'Off-road shoot', type: 'reel', width: 360, height: 640 },
  { code: 'Deo2n_HEooo', date: '2026-10-18', title: 'The crew on location', type: 'post', width: 640, height: 427 },
  { code: 'DeoQf9RyFfk', date: '2026-10-18', title: 'Mud & machine', type: 'reel', width: 360, height: 640 },
  { code: 'DeEFyBRE3WU', date: '2026-10-04', title: 'The unveil', type: 'post', width: 481, height: 640 },
  { code: 'DdDiY-CSq3-', date: '2026-09-08', title: 'Wait for the reveal', type: 'reel', width: 361, height: 640 },
  { code: 'Dc8zJBGTnY3', date: '2026-09-06', title: 'Showroom film · collab with Akhil Shaik', type: 'reel', width: 360, height: 640 },
] as const
