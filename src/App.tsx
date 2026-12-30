import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import QRCode from 'qrcode'

const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6', back: 'M20 12H5m6-6-6 6 6 6', pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M12 10m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  bag: 'M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4', shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-10 2 2 4-4',
  heart: 'M20.8 5.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z',
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15', spark: 'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z',
  menu: 'M3 6h18M3 12h18M3 18h18', close: 'm6 6 12 12M18 6 6 18', search: 'm21 21-4.4-4.4M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z',
  plus: 'M12 5v14M5 12h14', grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z', chat: 'M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z M9 11h6',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', chart: 'M3 3v18h18M7 15l4-4 4 2 5-6',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-2-5h4l1 3 3 1 3 2v4l-3 2-1 3-3 3h-4l-3-3-1-3-3-2V9l3-2 3-1 1-3Z',
  check: 'm5 12 5 5L20 7', upload: 'M12 16V3m-5 5 5-5 5 5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5', image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15 8h.01',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7', chevron: 'm9 6 6 6-6 6', phone: 'M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4c0 7-21-4-18-14Z',
}
type IconName = keyof typeof paths
function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}><path d={paths[name]} /></svg>
}
function Flower({ className = '' }: { className?: string }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 40 40" fill="none"><g stroke="currentColor" strokeWidth="1.15">{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="20" cy="11.7" rx="4.2" ry="7.3" transform={`rotate(${45 * i} 20 20)`} />)}<circle cx="20" cy="20" r="2.3" fill="currentColor" /></g></svg>
}

const wrap = 'mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12'
const field = 'min-h-11 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-forest'
const panel = 'rounded-2xl border border-line bg-white shadow-[0_4px_22px_#37241507]'
const baseButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition-colors'
const buttonStyles = {
  green: 'bg-forest text-white hover:bg-pine', orange: 'bg-orange text-ink hover:bg-[#f39764]',
  outline: 'border border-forest/30 bg-white text-forest hover:bg-sage',
  glass: 'border border-white/60 bg-black/20 text-white hover:bg-black/50',
  text: 'text-forest hover:bg-sage',
}
function Button({ children, to, kind = 'green', onClick, type = 'button', className = '' }: { children: ReactNode; to?: string; kind?: keyof typeof buttonStyles; onClick?: () => void; type?: 'submit' | 'button'; className?: string }) {
  const classes = `${baseButton} ${buttonStyles[kind]} ${className}`
  return to ? <a href={`#${to}`} className={classes}>{children}</a> : <button type={type} onClick={onClick} className={classes}>{children}</button>
}
const photo = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`
function Photo({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState('')
  return src && failed !== src ? <img src={src} alt={alt} className={`h-full w-full object-cover ${className}`} onError={() => setFailed(src)} /> : <div role="img" aria-label={`${alt} — image unavailable`} className={`grid h-full w-full place-items-center bg-sage text-forest ${className}`}><Icon name="image" size={32} /></div>
}
function Logo({ light = false }: { light?: boolean }) {
  return <a href="#/" className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 ${light ? 'text-white' : 'text-forest'}`} aria-label="UP ODOP Saathi home">
    <span className={`grid size-10 place-items-center rounded-full ${light ? 'bg-white/10 text-[#f4b086]' : 'bg-forest text-[#f4b086]'}`}><Flower className="size-[30px]" /></span>
    <span className="font-display text-[21px] leading-none font-bold">UP ODOP <span className={light ? 'text-[#f4b086]' : 'text-rust'}>Saathi</span><span className="mt-1 block font-sans text-[12px] font-bold tracking-[.13em] uppercase">Uttar Pradesh</span></span>
  </a>
}
const districts = [
  { name: 'Lucknow', craft: 'Chikankari embroidery', image: 'lucknow' },
  { name: 'Moradabad', craft: 'Handcrafted brassware', image: 'moradabad' },
  { name: 'Varanasi', craft: 'Banarasi silk weaving', image: 'varanasi' },
  { name: 'Kannauj', craft: 'Traditional attar', image: 'kannauj' },
]
const categories = ['Handicrafts', 'Textiles', 'Food Products', 'Art & Culture']
const listingDistricts = [...districts.map(d => d.name), 'Siddharthnagar']
type Product = { id: string; name: string; district: string; category: string; price: number; image?: string; detailImage?: string; maker: string; description: string; badge?: string; popularity: number; newListing?: boolean }
const initialProducts: Product[] = [
  { id: 'chikankari', name: 'Hand-Embroidered Chikankari Kurta', district: 'Lucknow', category: 'Textiles', price: 1899, image: photo('chikankari'), maker: 'Saba Naqvi', description: 'Delicate floral stitches in ivory thread give this breathable cotton kurta its quiet elegance. Each piece is embroidered by hand in Lucknow, carrying forward a tradition passed from one generation to the next.', badge: 'Bestseller', popularity: 98 },
  { id: 'brass', name: 'Handcrafted Brass Vase', district: 'Moradabad', category: 'Handicrafts', price: 2450, image: photo('brass'), detailImage: photo('moradabad'), maker: 'Mohammad Salim', description: 'Etched by hand in Moradabad, this brass vase pairs intricate floral motifs with a warm, softly aged finish. A distinctive centrepiece made using techniques honed over generations.', badge: 'Artisan Pick', popularity: 92 },
  { id: 'saree', name: 'Pure Banarasi Silk Saree', district: 'Varanasi', category: 'Textiles', price: 6499, image: photo('saree'), detailImage: photo('varanasi'), maker: 'Meera Devi', description: 'Rich emerald silk and intricate gold zari meet in this handwoven Banarasi saree. The gleaming floral motifs make it an heirloom piece for celebrations and special occasions.', badge: 'Premium', popularity: 96 },
  { id: 'attar', name: 'Traditional Kannauj Rose Attar', district: 'Kannauj', category: 'Art & Culture', price: 899, image: photo('attar'), detailImage: photo('kannauj'), maker: 'Aamir Ali', description: 'The scent of freshly picked roses is slowly distilled in copper vessels using Kannauj’s traditional deg-bhapka method. This alcohol-free perfume has a soft floral finish.', popularity: 84 },
  { id: 'rice', name: 'Kalanamak Aromatic Rice · 1 kg', district: 'Siddharthnagar', category: 'Food Products', price: 349, image: photo('rice'), maker: 'Anita Chaudhary', description: 'An aromatic heritage rice grown in the plains of eastern Uttar Pradesh. Its soft texture and distinctive fragrance pair well with dal, seasonal vegetables and celebratory meals.', popularity: 81 },
]
const money = (value: number) => `₹${value.toLocaleString('en-IN')}`
const districtLink = (district: string) => `/marketplace?district=${encodeURIComponent(district)}`
const trust: { icon: IconName; title: string; text: string }[] = [
  { icon: 'shield', title: 'Authentic ODOP Crafts', text: 'Rooted in local traditions' },
  { icon: 'heart', title: 'Direct from Artisans', text: 'Support the hands that make' },
  { icon: 'map', title: '75 Districts, One Heritage', text: 'Discover the diversity of UP' },
  { icon: 'bag', title: 'Made with Care', text: 'Crafted in small batches' },
]
const nav = [['Home', '/'], ['Marketplace', '/marketplace'], ['Explore Districts', '/districts'], ['About ODOP', '/about']]
type Account = { name: string; email: string; role: 'Artisan' | 'Customer' }
type EnquiryRecord = { productId: string; name: string; email: string; phone?: string; message: string; date: number }
type ViewRecord = { productId: string; date: number; count: number }
function daysAgo(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}

function Header({ route, account }: { route: string; account?: Account }) {
  const [menu, setMenu] = useState(false)
  const accountLink = account?.role === 'Artisan' ? '/dashboard' : '/login'
  return <>
    <div className="bg-pine px-4 py-1.5 text-center text-sm font-medium text-white"><span className="inline-flex items-center gap-2"><Icon name="spark" size={13} className="text-[#f4b086]" /> Celebrating Uttar Pradesh’s One District One Product initiative</span></div>
    <header className="relative z-10 border-b border-line bg-paper">
      <div className={`${wrap} flex min-h-[70px] items-center justify-between gap-4`}>
        <Logo />
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex lg:gap-9">{nav.map(([label, href]) => {
          const active = href === route || (href === '/marketplace' && route.startsWith('/product/'))
          return <a key={href} href={`#${href}`} aria-current={active ? 'page' : undefined} className={`relative grid min-h-[69px] place-items-center text-sm font-bold hover:text-forest ${active ? 'text-forest after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-orange' : 'text-muted'}`}>{label}</a>
        })}</nav>
        <div className="flex items-center gap-2">
          <Button to={accountLink} kind="outline" className="px-3 sm:px-4"><Icon name="user" size={17} />{account ? (account.role === 'Artisan' ? 'Dashboard' : 'Account') : 'Login'}</Button>
          <button type="button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-lg text-forest hover:bg-sage md:hidden"><Icon name={menu ? 'close' : 'menu'} /></button>
        </div>
      </div>
      {menu && <nav aria-label="Mobile navigation" className={`${wrap} absolute top-full grid border-b border-line bg-paper py-2 shadow-lg md:hidden`}>{nav.map(([label, href]) => <a key={href} href={`#${href}`} onClick={() => setMenu(false)} className="flex min-h-11 items-center px-3 text-sm font-bold text-forest hover:bg-sage">{label}</a>)}</nav>}
    </header>
  </>
}
function Footer() {
  return <footer className="bg-pine text-[#f7f1e7]">
    <div className={`${wrap} grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]`}>
      <div><Logo light /><p className="mt-4 max-w-xs text-sm leading-relaxed text-[#e7e4d9]">Empowering Local Artisans Through Digital Innovation.</p></div>
      <div><h2 className="font-bold text-white">Explore Saathi</h2><div className="mt-2 grid justify-items-start">{nav.slice(1).map(([label, href]) => <a key={href} className="flex min-h-11 items-center text-sm hover:underline" href={`#${href}`}>{label}</a>)}</div></div>
      <div><h2 className="font-bold text-white">For Artisans</h2><div className="mt-2 grid justify-items-start"><a className="flex min-h-11 items-center text-sm hover:underline" href="#/login?mode=signup">Become a seller</a><a className="flex min-h-11 items-center text-sm hover:underline" href="#/dashboard">Artisan dashboard</a></div></div>
    </div>
    <div className={`${wrap} flex flex-wrap justify-between gap-2 border-t border-white/20 py-5 text-sm`}><span>© {new Date().getFullYear()} UP ODOP Saathi</span><span>Designed for Hack Uttar Pradesh 2026</span></div>
  </footer>
}
function SectionTitle({ label, title, text }: { label: string; title: string; text?: string }) {
  return <div className="mx-auto mb-8 max-w-2xl text-center">
    <div className="mb-2 inline-flex items-center gap-2 text-sm font-bold tracking-[.14em] text-rust uppercase"><span className="h-px w-5 bg-orange" /><Flower className="size-[18px]" />{label}<span className="h-px w-5 bg-orange" /></div>
    <h2 className="font-display text-3xl leading-tight font-semibold text-forest sm:text-[42px]">{title}</h2>
    {text && <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{text}</p>}
  </div>
}
function ProductCard({ product }: { product: Product }) {
  return <a href={`#/product/${product.id}`} className={`${panel} group block overflow-hidden transition-shadow hover:shadow-[0_10px_30px_#40301c17]`}>
    <div className="relative aspect-[1.34] overflow-hidden bg-sage"><Photo src={product.image} alt={product.name} className="transition-transform duration-500 group-hover:scale-105" />
      {(product.badge || product.newListing) && <span className="absolute top-3 left-3 rounded-full bg-paper px-3 py-1 text-xs font-bold text-forest">{product.newListing ? 'New' : product.badge}</span>}
    </div>
    <div className="p-4">
      <div className="flex items-center gap-1 text-sm font-bold text-rust"><Icon name="pin" size={15} />{product.district}</div>
      <h3 className="mt-1.5 font-display text-lg leading-snug font-semibold text-ink">{product.name}</h3>
      <div className="mt-3 flex items-center justify-between gap-2"><strong className="text-forest">{money(product.price)}</strong><span className="grid size-8 place-items-center rounded-full bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-white"><Icon name="arrow" size={17} /></span></div>
    </div>
  </a>
}
function Home({ products }: { products: Product[] }) {
  return <>
    <section className="relative isolate overflow-hidden bg-[#302419] text-white">
      <div className="absolute inset-0 -z-20"><Photo src={photo('hero')} alt="A brass artisan at work in his Moradabad workshop" className="object-[65%_47%] sm:object-[center_48%]" /></div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(22,16,10,.89),rgba(22,16,10,.63)_40%,rgba(22,16,10,.14)_78%)] max-sm:bg-[linear-gradient(90deg,rgba(22,16,10,.89),rgba(22,16,10,.44))]" />
      <div className={`${wrap} flex min-h-[468px] flex-col items-start justify-center py-14 sm:min-h-[490px]`}>
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f1bd90]/55 bg-[#2e2116]/70 px-3.5 py-1.5 text-xs font-bold tracking-[.16em] text-[#ffd6b0] uppercase"><Flower className="size-[17px]" /> Made in Uttar Pradesh</span>
        <h1 className="font-display text-[clamp(2.55rem,6vw,4.65rem)] leading-[1.06] font-semibold tracking-[-.04em]">Discover the Art of <br className="hidden sm:block" /><em className="font-medium text-[#ffba8c]">Uttar Pradesh</em></h1>
        <p className="mt-5 text-lg font-bold sm:text-xl">Connecting Local Artisans with the World</p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#fff3e6] sm:text-base">From handwoven silks to intricately carved brass, discover the people and stories behind Uttar Pradesh’s finest crafts.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button to="/marketplace" kind="orange" className="min-h-12">Explore Marketplace <Icon name="arrow" size={18} /></Button><Button to="/districts" kind="glass" className="min-h-12"><Icon name="pin" size={17} /> Explore Districts</Button></div>
      </div>
      <span className="absolute right-8 bottom-5 hidden items-center gap-1.5 rounded-full bg-[#241911]/85 px-3 py-1.5 text-sm text-white md:inline-flex"><Icon name="pin" size={15} /> Moradabad, Uttar Pradesh</span>
    </section>
    <section aria-label="Marketplace values" className="border-b border-line bg-[#f4ede0]">
      <div className={`${wrap} grid grid-cols-1 gap-0 min-[460px]:grid-cols-2 lg:grid-cols-4`}>{trust.map((item, i) => <div key={item.title} className={`flex items-center gap-3 py-3 min-[460px]:py-5 ${i ? 'lg:border-l lg:border-[#ded0b9] lg:pl-6' : ''}`}><span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e7eee2] text-forest"><Icon name={item.icon} size={21} /></span><div><h2 className="text-sm font-bold text-forest">{item.title}</h2><p className="text-sm text-muted">{item.text}</p></div></div>)}</div>
    </section>
    <section className="bg-cream py-12 sm:py-[54px]"><div className={wrap}>
      <SectionTitle label="The Artisan Edit" title="Featured ODOP Products" text="Handpicked treasures from the skilled hands of Uttar Pradesh." />
      <div className="grid gap-5 min-[510px]:grid-cols-2 lg:grid-cols-4">{products.slice(0, 4).map(product => <ProductCard key={product.id} product={product} />)}</div>
      <div className="mt-8 text-center"><Button to="/marketplace" kind="outline">View All Products <Icon name="arrow" size={17} /></Button></div>
    </div></section>
    <Districts />
    <section className="border-y border-line bg-sage py-14"><div className={wrap}><SectionTitle label="The Saathi Difference" title="Why Choose Us?" text="Find something meaningful and support the people who made it." /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{trust.map(item => <div className={`${panel} p-5`} key={item.title}><Icon name={item.icon} className="mb-3 text-forest" size={25} /><h3 className="font-bold text-forest">{item.title}</h3><p className="mt-1 text-sm text-muted">{item.text}</p></div>)}</div></div></section>
    <section className="py-14"><div className={wrap}><SectionTitle label="Community Voices" title="Stories from Our Community" /><div className="grid gap-5 md:grid-cols-2">{[
      ['I bought a Chikankari kurta as a gift, and the embroidery was even more beautiful in person.', 'Ritika S.', 'Customer · Delhi'],
      ['I learned brasswork from my father. Now I can show people outside Moradabad how our pieces are made.', 'Mohammad S.', 'Brass artisan · Moradabad'],
    ].map(([quote, name, location]) => <figure className={`${panel} p-6 sm:p-8`} key={name}><span className="block font-display text-5xl leading-none text-rust" aria-hidden="true">“</span><blockquote className="font-display text-xl leading-relaxed text-forest">{quote}</blockquote><figcaption className="mt-4 text-sm"><strong>{name}</strong><span className="ml-2 text-muted">{location}</span></figcaption></figure>)}</div><p className="mt-4 text-center text-sm text-muted">Illustrative community stories for the prototype.</p></div></section>
  </>
}
function Districts() {
  return <section className="bg-paper py-14"><div className={wrap}><SectionTitle label="A Journey Across UP" title="Explore Popular Districts" text="Every district has a signature craft. Find the place and people behind it." />
    <div className="grid gap-5 min-[510px]:grid-cols-2 lg:grid-cols-4">{districts.map(d => <a key={d.name} href={`#${districtLink(d.name)}`} className="group relative isolate flex min-h-52 flex-col justify-end overflow-hidden rounded-2xl bg-pine p-5 text-white">
      <div className="absolute inset-0 -z-20"><Photo src={photo(d.image)} alt={d.name} className="transition-transform duration-500 group-hover:scale-105" /></div><div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <h3 className="font-display text-2xl font-semibold">{d.name}</h3><div className="mt-1 flex items-center justify-between gap-2 text-sm">{d.craft}<Icon name="arrow" size={18} /></div>
    </a>)}</div>
  </div></section>
}
function About() {
  return <><section className="bg-cream py-14"><div className={wrap}><SectionTitle label="One District One Product" title="Uttar Pradesh’s Craft Heritage" text="The One District One Product initiative celebrates the distinct skills and products of Uttar Pradesh’s 75 districts. Saathi brings those traditions online so shoppers can discover regional crafts and connect directly with their makers." /><div className="text-center"><Button to="/marketplace">Explore the Marketplace <Icon name="arrow" size={17} /></Button></div></div></section><Districts /></>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-sm font-bold text-forest">{label}{children}</label>
}
function Select({ options, first, value, onChange, required = false }: { options: string[]; first?: string; value: string; onChange: (value: string) => void; required?: boolean }) {
  return <select className={field} value={value} onChange={e => onChange(e.target.value)} required={required}>{first && <option value="">{first}</option>}{options.map(option => <option key={option}>{option}</option>)}</select>
}
function PageIntro({ label, title, text }: { label: string; title: string; text: string }) {
  return <section className="relative isolate overflow-hidden border-b border-line bg-cream py-10 sm:py-12"><Flower className="pointer-events-none absolute -top-40 right-[1%] -z-10 size-[460px] text-forest/[.075]" /><div className={wrap}><p className="mb-2 text-sm font-bold tracking-[.15em] text-rust uppercase">{label}</p><h1 className="font-display text-4xl font-semibold text-forest sm:text-5xl">{title}</h1><p className="mt-3 max-w-2xl text-muted">{text}</p></div></section>
}
function Marketplace({ products, initialDistrict }: { products: Product[]; initialDistrict: string }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [district, setDistrict] = useState(initialDistrict)
  const [price, setPrice] = useState('')
  const [sort, setSort] = useState('Latest')
  const results = products.filter(p => [p.name, p.district, p.category].some(v => v.toLowerCase().includes(query.trim().toLowerCase())) && (!category || p.category === category) && (!district || p.district === district) && (!price || (price === 'Under ₹1,000' ? p.price < 1000 : price === '₹1,000–₹3,000' ? p.price >= 1000 && p.price <= 3000 : p.price > 3000)))
  if (sort === 'Popularity') results.sort((a, b) => b.popularity - a.popularity)
  if (sort === 'Price: low to high') results.sort((a, b) => a.price - b.price)
  const clear = () => { setQuery(''); setCategory(''); setDistrict(''); setPrice(''); setSort('Latest') }
  return <>
    <PageIntro label="Shop Local · Support Artisans" title="The ODOP Marketplace" text="Discover authentic craft, textiles and regional specialties from across Uttar Pradesh." />
    <div className={`${wrap} py-8 sm:py-10`}>
      <div className={`${panel} mb-7 p-4 sm:p-5`}>
        <label className="relative block"><Icon name="search" className="absolute top-3 left-3.5 text-forest" /><input value={query} onChange={e => setQuery(e.target.value)} type="search" aria-label="Search products and districts" placeholder="Search products or districts…" className={`${field} pl-11`} /></label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Category"><Select first="All categories" options={categories} value={category} onChange={setCategory} /></Field>
          <Field label="District"><Select first="All districts" options={listingDistricts} value={district} onChange={setDistrict} /></Field>
          <Field label="Price range"><Select first="Any price" options={['Under ₹1,000', '₹1,000–₹3,000', 'Above ₹3,000']} value={price} onChange={setPrice} /></Field>
          <Field label="Sort by"><Select options={['Latest', 'Popularity', 'Price: low to high']} value={sort} onChange={setSort} /></Field>
        </div>
      </div>
      <div className="mb-3 flex min-h-11 items-center justify-between gap-2"><p role="status" className="text-sm font-bold text-muted">{results.length} {results.length === 1 ? 'product' : 'products'} found</p>{(query || category || district || price || sort !== 'Latest') && <Button onClick={clear} kind="text">Clear filters</Button>}</div>
      {results.length ? <div className="grid gap-5 min-[510px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">{results.map(product => <ProductCard key={product.id} product={product} />)}</div> : <div className={`${panel} py-14 text-center`}><Icon name="search" size={28} className="mx-auto mb-3 text-forest" /><h2 className="font-display text-2xl text-forest">No products found</h2><p className="mt-2 text-sm text-muted">Try a different search or clear your filters.</p><Button onClick={clear} kind="outline" className="mt-5">Clear filters</Button></div>}
    </div>
  </>
}
function Auth({ initialMode, account, onAuth, onSignOut }: { initialMode: string; account?: Account; onAuth: (a: Account) => void; onSignOut: () => void }) {
  const [mode, setMode] = useState(initialMode === 'signup' ? 'signup' : 'login')
  const [role, setRole] = useState<Account['role']>('Artisan')
  const [visible, setVisible] = useState(false)
  const [notice, setNotice] = useState('')
  const changeMode = (next: string) => { setMode(next); setNotice(''); setVisible(false) }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email'))
    if (mode === 'recovery') { setNotice('Password recovery is not connected in this prototype. You can return to login and use any demo password of at least 6 characters.'); return }
    onAuth({ name: String(form.get('name') || email.split('@')[0].replace(/[._-]/g, ' ')), email, role })
    location.hash = role === 'Artisan' ? '/dashboard' : '/marketplace'
  }
  return <div className={`${wrap} py-8 sm:py-12`}><div className={`${panel} mx-auto grid max-w-5xl overflow-hidden md:grid-cols-2`}>
    <aside className="relative isolate flex min-h-56 flex-col justify-end overflow-hidden bg-pine p-6 text-white sm:p-10">
      <div className="absolute inset-0 -z-20"><Photo src={photo('hero')} alt="Artisan hand-finishing a brass vessel" className="object-[72%_center]" /></div><div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b2419] via-[#10251b]/65 to-transparent" />
      <Flower className="mb-3 size-10 text-[#ffba8c]" /><h2 className="font-display text-3xl font-semibold sm:text-4xl">Meet the makers of Uttar Pradesh</h2><p className="mt-3 max-w-sm text-sm leading-relaxed text-[#fff3e6]">Empowering Local Artisans Through Digital Innovation.</p>
    </aside>
    <section className="p-5 sm:p-10">
      {account ? <><h1 className="font-display text-3xl text-forest">Your account</h1><p className="my-4 text-muted">Signed in for this preview as {account.name} ({account.role}).</p><div className="flex flex-wrap gap-2"><Button to={account.role === 'Artisan' ? '/dashboard' : '/marketplace'}>Continue <Icon name="arrow" size={17} /></Button><Button kind="outline" onClick={onSignOut}>Sign out</Button></div></> : <>
        <h1 className="font-display text-3xl font-semibold text-forest">{mode === 'recovery' ? 'Reset your password' : mode === 'signup' ? 'Create your account' : 'Welcome to Saathi'}</h1>
        <p className="mt-2 text-sm text-muted">{mode === 'recovery' ? 'Enter the email address for your account.' : 'Explore the marketplace or open your artisan workspace.'}</p>
        {mode !== 'recovery' && <div aria-label="Account action" className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-sage p-1">{[['login', 'Login'], ['signup', 'Sign Up']].map(([value, label]) => <button key={value} aria-pressed={mode === value} onClick={() => changeMode(value)} className={`min-h-11 rounded-md text-sm font-bold text-forest ${mode === value ? 'bg-white shadow-sm' : 'hover:bg-white/60'}`}>{label}</button>)}</div>}
        <form onSubmit={submit} className="mt-5 grid gap-4">
          {mode !== 'recovery' && <fieldset><legend className="mb-2 text-sm font-bold text-forest">Account type</legend><div className="grid grid-cols-2 gap-2">{(['Artisan', 'Customer'] as const).map(value => <label key={value} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-bold text-forest ${role === value ? 'border-forest bg-sage' : 'border-line'}`}><input type="radio" name="role" className="accent-forest" checked={role === value} onChange={() => setRole(value)} /> {value}</label>)}</div></fieldset>}
          {mode === 'signup' && <Field label="Full name"><input name="name" autoComplete="name" className={field} placeholder="e.g. Meera Devi" required /></Field>}
          <Field label="Email address"><input type="email" name="email" autoComplete="email" className={field} placeholder="you@example.com" required /></Field>
          {mode !== 'recovery' && <div><Field label="Password"><input type={visible ? 'text' : 'password'} name="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} className={field} placeholder="At least 6 characters" minLength={6} required /></Field><div className="flex flex-wrap justify-between"><button type="button" className="min-h-11 text-sm font-bold text-forest hover:underline" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'Hide password' : 'Show password'}</button>{mode === 'login' && <button type="button" className="min-h-11 text-sm font-bold text-forest hover:underline" onClick={() => changeMode('recovery')}>Forgot password?</button>}</div></div>}
          <Button type="submit">{mode === 'recovery' ? 'Continue' : mode === 'signup' ? 'Create Account' : 'Log In'} <Icon name="arrow" size={17} /></Button>
          {mode === 'recovery' && <Button kind="text" onClick={() => changeMode('login')}>Back to Login</Button>}
          {notice && <p role="status" className="rounded-lg bg-sage p-3 text-sm text-forest">{notice}</p>}
          <p className="text-sm text-muted">Prototype only. Use demo details; passwords are not stored.</p>
        </form>
      </>}
    </section>
  </div></div>
}
function ProductDetails({ product }: { product: Product }) {
  const [selected, setSelected] = useState(0)
  const [qr, setQr] = useState('')
  const [contact, setContact] = useState(false)
  const images = product.image ? [product.image, product.detailImage || product.image] : [undefined]
  const secondLabel = product.detailImage ? 'District craft photo' : 'Product close-up'
  useEffect(() => {
    const link = new URL(location.href)
    link.hash = `/product/${product.id}`
    QRCode.toDataURL(link.href, { width: 164, margin: 2, color: { dark: '#174b37', light: '#ffffff' } }).then(setQr).catch(() => setQr(''))
  }, [product.id])
  return <div className={`${wrap} pt-5 pb-12`}>
    <a href="#/marketplace" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-forest hover:underline"><Icon name="back" size={17} /> Back to Marketplace</a>
    <div className="mt-3 grid gap-7 lg:grid-cols-2 lg:gap-12">
      <section aria-label="Product gallery"><div className="aspect-[1.18] overflow-hidden rounded-2xl border border-line bg-sage"><Photo src={images[selected]} alt={selected ? secondLabel : product.name} className={selected && !product.detailImage ? 'scale-150' : ''} /></div>
        {images.length > 1 && <div className="mt-3 flex flex-wrap gap-3">{images.map((image, i) => <button key={i} aria-label={i ? secondLabel : 'Product photo'} aria-pressed={selected === i} onClick={() => setSelected(i)} className={`h-[66px] w-[84px] overflow-hidden rounded-lg border-2 ${selected === i ? 'border-forest' : 'border-transparent'}`}><Photo src={image} alt="" className={i && !product.detailImage ? 'scale-150' : ''} /></button>)}</div>}
      </section>
      <section>
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-rust"><Icon name="pin" size={17} /><a href={`#${districtLink(product.district)}`} className="inline-flex min-h-11 items-center hover:underline">{product.district}</a><span aria-hidden="true">·</span>{product.category}</div>
        <h1 className="font-display text-4xl leading-tight font-semibold text-forest sm:text-5xl">{product.name}</h1>
        <p className="mt-4 text-2xl font-bold text-forest">{money(product.price)}</p>
        <p className="mt-4 leading-relaxed text-muted">{product.description}</p>
        <div className={`${panel} mt-5 flex items-center gap-3 p-4`}><span className="grid size-11 shrink-0 place-items-center rounded-full bg-sage text-forest"><Icon name="user" /></span><div><p className="font-bold text-forest">{product.maker}</p><p className="text-sm text-muted">Artisan · {product.district}, Uttar Pradesh</p></div></div>
        <div className="mt-4 flex flex-wrap gap-2.5"><Button kind="outline" onClick={() => setContact(!contact)}><Icon name="chat" size={18} />{contact ? 'Hide Contact Info' : 'Contact Artisan'}</Button><Button to={`/enquiry/${product.id}`}><Icon name="mail" size={18} /> Send Enquiry</Button></div>
        {contact && <p role="status" className="mt-3 rounded-lg bg-sage p-3 text-sm text-forest">To contact {product.maker}, use Send Enquiry. Messages stay in this prototype session.</p>}
      </section>
    </div>
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <section className={`${panel} flex items-start gap-4 p-5`}><Icon name="shield" className="mt-0.5 text-forest" size={26} /><div><h2 className="font-display text-xl font-semibold text-forest">Product Provenance</h2><p className="mt-2 text-sm leading-relaxed text-muted">Listed by {product.maker} in {product.district}. This prototype shows artisan-supplied details and does not verify official certification.</p></div></section>
      <section className={`${panel} flex flex-wrap items-center gap-4 p-5`}><div className="size-24 shrink-0 overflow-hidden rounded-lg border border-line"><Photo src={qr} alt="QR code linking to this product" /></div><div><h2 className="font-display text-xl font-semibold text-forest">Digital Product Details</h2><p className="mt-2 text-sm text-muted">Scan to open or share this product page.</p></div></section>
    </div>
  </div>
}
function Dashboard({ products, views, account, enquiries, onProfile, onSignOut }: { products: Product[]; views: ViewRecord[]; account?: Account; enquiries: EnquiryRecord[]; onProfile: (a: Account) => void; onSignOut: () => void }) {
  const [tab, setTab] = useState('Overview')
  const [saved, setSaved] = useState(false)
  const [showSales, setShowSales] = useState(false)
  const myProducts = products.filter(p => p.newListing || p.id === 'brass')
  const myEnquiries = enquiries.filter(e => myProducts.some(p => p.id === e.productId))
  const myViews = views.filter(v => myProducts.some(p => p.id === v.productId))
  const viewCount = myViews.reduce((total, v) => total + v.count, 0)
  const menu: [string, IconName][] = [['Overview','grid'], ['My Products','bag'], ['Enquiries','chat'], ['Analytics','chart'], ['Settings','settings']]
  const metrics: [string, number, IconName][] = [['Total Products', myProducts.length, 'bag'], ['Customer Enquiries', myEnquiries.length, 'chat'], ['Product Views', viewCount, 'eye']]
  const period = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i))
  const chart = period.map(date => myEnquiries.filter(e => new Date(e.date).toDateString() === date.toDateString()).length)
  const chartViews = period.map(date => myViews.filter(v => new Date(v.date).toDateString() === date.toDateString()).reduce((total, v) => total + v.count, 0))
  const sampleSales = [0, 2, 1, 3, 0, 2, 4]
  const bars = showSales ? sampleSales : chartViews
  const chartMax = Math.max(4, ...bars, ...(showSales ? [] : chart))
  function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    onProfile({ name: String(form.get('name')), email: String(form.get('email')), role: 'Artisan' })
    setSaved(true)
  }
  const table = <section className={`${panel} p-4 sm:p-6`}><h2 className="font-display text-xl font-semibold text-forest">{tab === 'My Products' ? 'My Products' : 'Recent Product Listings'}</h2><ul className="mt-3 divide-y divide-line">{myProducts.map(p => <li key={p.id}><a href={`#/product/${p.id}`} className="flex min-h-16 items-center gap-3 rounded-lg p-2 hover:bg-sage"><span className="size-12 shrink-0 overflow-hidden rounded-lg"><Photo src={p.image} alt="" /></span><span className="min-w-0 flex-1"><strong className="block break-words text-sm text-forest">{p.name}</strong><span className="text-sm text-muted">{p.district} · {p.category}</span></span><strong className="text-sm text-forest">{money(p.price)}</strong><Icon name="chevron" size={16} className="hidden text-forest sm:block" /></a></li>)}</ul></section>
  const analytics = <section className={`${panel} p-4 sm:p-6`}><div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-display text-xl font-semibold text-forest">Sales & Engagement</h2><p className="mt-1 text-sm text-muted">Last 7 days · {showSales ? 'Sample order history' : 'Sample history plus activity from this session'}</p></div><div className="flex flex-wrap gap-1 rounded-lg bg-sage p-1">{['Engagement', 'Sales'].map((label, i) => <button key={label} className={`min-h-11 rounded-md px-3 text-sm font-bold text-forest ${showSales === Boolean(i) ? 'bg-white shadow-sm' : 'hover:bg-white/60'}`} aria-pressed={showSales === Boolean(i)} onClick={() => setShowSales(Boolean(i))}>{label}</button>)}</div></div>
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted"><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-forest" /> {showSales ? 'Sample orders' : 'Product views'}</span>{!showSales && <span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-orange" /> Enquiries</span>}</div>
    <div className="mt-4 grid grid-cols-7 gap-2 border-b border-line">{period.map((date, i) => <div key={date.toDateString()} className="grid justify-items-center gap-1" role="img" aria-label={`${date.toLocaleDateString()}: ${showSales ? `${bars[i]} sample orders` : `${bars[i]} product views, ${chart[i]} enquiries`}`}><div className="flex h-28 w-full items-end justify-center gap-0.5 border-b border-line sm:gap-1"><span className="w-2.5 rounded-t bg-forest sm:w-5" style={{ height: `${bars[i] / chartMax * 100}%` }} />{!showSales && <span className="w-2.5 rounded-t bg-orange sm:w-5" style={{ height: `${chart[i] / chartMax * 100}%` }} />}</div><span className="py-1 text-xs text-muted">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</span></div>)}</div>
  </section>
  return <div className="bg-cream"><div className={`${wrap} grid gap-5 py-6 sm:py-9 lg:grid-cols-[218px_minmax(0,1fr)]`}>
    <aside className={`${panel} self-start p-3`}><div className="mb-2 border-b border-line px-3 py-3"><p className="font-display text-lg font-semibold text-forest">Artisan Studio</p><p className="text-sm text-muted">Your Saathi workspace</p></div><nav aria-label="Artisan dashboard" className="flex flex-wrap gap-1 lg:grid">{menu.map(([label, icon]) => <button key={label} onClick={() => { setTab(label); setSaved(false) }} aria-pressed={label === tab} className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-left text-sm font-bold text-forest ${label === tab ? 'bg-sage' : 'hover:bg-cream'}`}><Icon name={icon} size={17} />{label}</button>)}</nav></aside>
    <section className="min-w-0"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="mb-1 text-sm font-bold tracking-widest text-rust uppercase">Artisan Studio</p><h1 className="font-display text-3xl font-semibold text-forest sm:text-4xl">{tab === 'Overview' ? `Welcome, ${account?.name || 'Mohammad'}` : tab}</h1><p className="mt-2 text-sm text-muted">{tab === 'Overview' ? 'Manage your listings and see how customers engage with your craft.' : 'Changes and activity are limited to this preview session.'}</p></div><Button to="/add-product"><Icon name="plus" size={17} /> Add New Product</Button></div>
      <div className="grid gap-4">
        {tab === 'Overview' && <><div className="grid gap-3 sm:grid-cols-3">{metrics.map(([label, value, icon]) => <div className={`${panel} p-4`} key={label}><span className="mb-3 grid size-10 place-items-center rounded-full bg-sage text-forest"><Icon name={icon} /></span><p className="text-sm font-bold text-muted">{label}</p><strong className="font-display text-3xl text-forest">{value}</strong></div>)}</div>{analytics}{table}</>}
        {tab === 'My Products' && table}{tab === 'Analytics' && analytics}
        {tab === 'Enquiries' && <section className={`${panel} p-5`}><h2 className="font-display text-xl font-semibold text-forest">Customer Messages</h2>{myEnquiries.length ? <ul className="mt-3 divide-y divide-line">{myEnquiries.map((e, i) => <li key={i} className="py-3"><strong className="text-forest">{e.name}</strong><p className="text-sm text-muted">{myProducts.find(p => p.id === e.productId)?.name} · {new Date(e.date).toLocaleDateString('en-IN')}</p><p className="mt-1 break-words text-sm">{e.message}</p><p className="mt-1 break-all text-sm text-muted">{e.email}{e.phone && ` · ${e.phone}`}</p></li>)}</ul> : <p className="mt-3 text-sm text-muted">No enquiries for your listings yet.</p>}</section>}
        {tab === 'Settings' && <form className={`${panel} grid max-w-xl gap-4 p-5`} onSubmit={saveProfile}><h2 className="font-display text-xl font-semibold text-forest">Profile Settings</h2><Field label="Full name"><input className={field} name="name" defaultValue={account?.name || 'Mohammad Salim'} required /></Field><Field label="Email address"><input className={field} type="email" name="email" defaultValue={account?.email || ''} placeholder="you@example.com" required /></Field><div className="flex flex-wrap gap-2"><Button type="submit">Save Changes</Button>{account && <Button kind="outline" onClick={() => { onSignOut(); location.hash = '/login' }}>Sign Out</Button>}</div>{saved && <p role="status" className="text-sm text-forest">Profile updated in this preview.</p>}</form>}
      </div>
    </section>
  </div></div>
}
function AddProduct({ account, onPublish }: { account?: Account; onPublish: (p: Product) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [district, setDistrict] = useState('')
  const [image, setImage] = useState('')
  const [error, setError] = useState('')
  const upload = useRef<HTMLInputElement>(null)
  const preview: Product = { id: 'preview', name: name || 'Your product name', description, price: Number(price), category, district: district || 'Your district', image, popularity: 0, maker: account?.name || 'Mohammad Salim', newListing: true }
  function readImage(file?: File) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setError('Choose a JPG, PNG or WebP image under 5 MB.'); return }
    setError('')
    const reader = new FileReader()
    reader.onload = () => setImage(String(reader.result))
    reader.onerror = () => setError('The image could not be read. Try another file.')
    reader.readAsDataURL(file)
  }
  function publish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim() || !description.trim()) { setError('Enter a product name and description.'); return }
    if (!image) { setError('Add a product photograph before publishing.'); upload.current?.focus(); return }
    onPublish({ ...preview, id: `listing-${Date.now()}`, name: name.trim(), description: description.trim() })
    location.hash = '/dashboard'
  }
  return <><PageIntro label="Artisan Studio" title="Add a Product" text="Tell customers what you make and share a photograph that shows the details." />
    <div className={`${wrap} pt-4 pb-12`}><a className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-forest hover:underline" href="#/dashboard"><Icon name="back" size={17} /> Back to Dashboard</a>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <form className={`${panel} grid gap-4 p-5 sm:p-7`} onSubmit={publish}>
          <h2 className="font-display text-2xl font-semibold text-forest">Product Information</h2>
          <Field label="Product name"><input className={field} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Handcrafted Brass Vase" maxLength={85} required /></Field>
          <Field label="Description"><textarea className={`${field} min-h-28 resize-y`} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the materials, technique and story behind your product." maxLength={700} required /></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Price (₹)"><input type="number" min="1" step="1" max="1000000" className={field} value={price} onChange={e => setPrice(e.target.value)} placeholder="₹ 0" required /></Field><Field label="Category"><Select options={categories} value={category} onChange={setCategory} first="Select a category" required /></Field></div>
          <Field label="District"><Select options={listingDistricts} value={district} onChange={setDistrict} first="Select a district" required /></Field>
          <div><h3 className="mb-2 text-sm font-bold text-forest">Product photograph</h3><label className="relative grid cursor-pointer justify-items-center gap-2 rounded-lg border border-dashed border-forest/60 bg-sage p-5 text-center text-sm text-forest focus-within:outline-2 focus-within:outline-offset-2"><Icon name={image ? 'check' : 'upload'} size={25} /><strong>{image ? 'Photo added · Replace image' : 'Choose a product image'}</strong><span>JPG, PNG or WebP · up to 5 MB</span><input ref={upload} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a product photograph" className="absolute inset-0 w-full cursor-pointer opacity-0" onChange={e => readImage(e.target.files?.[0])} /></label></div>
          {error && <p role="alert" className="text-sm font-bold text-rust">{error}</p>}
          <div className="flex flex-wrap items-center gap-3"><Button type="submit"><Icon name="check" size={17} /> Publish Product</Button><Button kind="outline" to="/dashboard">Cancel</Button></div>
          <p className="text-sm text-muted">Listings appear in the Marketplace for this preview session only.</p>
        </form>
        <section className={`${panel} p-5 sm:p-6`}><h2 className="font-display text-2xl font-semibold text-forest">Live Product Preview</h2><p className="mt-1 text-sm text-muted">See how your listing will appear to customers.</p><div className="mt-4 overflow-hidden rounded-xl border border-line"><div className="aspect-[1.4] bg-sage"><Photo src={image} alt="Product preview" /></div><div className="p-4"><p className="flex items-center gap-1 text-sm font-bold text-rust"><Icon name="pin" size={16} />{preview.district}</p><h3 className="mt-1 break-words font-display text-xl font-semibold text-forest">{preview.name}</h3>{category && <p className="mt-1 text-sm text-muted">{category}</p>}<p className="mt-2 font-bold text-forest">{money(preview.price || 0)}</p>{description && <p className="mt-2 break-words text-sm text-muted">{description}</p>}</div></div></section>
      </div>
    </div>
  </>
}
function Enquiry({ product, account, onEnquiry }: { product: Product; account?: Account; onEnquiry: (e: EnquiryRecord) => void }) {
  const [success, setSuccess] = useState(false)
  const done = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (success) done.current?.focus() }, [success])
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    onEnquiry({ productId: product.id, name: String(form.get('name')), email: String(form.get('email')), phone: String(form.get('phone') || ''), message: String(form.get('message')), date: Date.now() })
    setSuccess(true)
  }
  if (success) return <div className={`${wrap} grid min-h-[490px] place-items-center py-12`}><section className={`${panel} w-full max-w-lg p-7 text-center sm:p-10`}><span className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-sage text-forest"><Icon name="check" size={32} /></span><h1 ref={done} tabIndex={-1} className="font-display text-3xl font-semibold text-forest">Enquiry Submitted</h1><p className="mt-3 text-muted">Your enquiry about {product.name} was added to this preview. No message was sent outside the app.</p><div className="mt-6 flex flex-wrap justify-center gap-2"><Button to="/marketplace">Continue Exploring <Icon name="arrow" size={17} /></Button><Button to={`/product/${product.id}`} kind="outline">Back to Product</Button></div></section></div>
  return <><PageIntro label="Connect with a Maker" title="Send a Product Enquiry" text="Ask the artisan about availability, custom orders or delivery before you buy." />
    <div className={`${wrap} pt-4 pb-12`}><a href={`#/product/${product.id}`} className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-forest hover:underline"><Icon name="back" size={17} /> Back to Product</a><div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">
      <aside className={`${panel} overflow-hidden`}><div className="aspect-[1.9]"><Photo src={product.image} alt={product.name} /></div><div className="p-5"><p className="flex items-center gap-1 text-sm font-bold text-rust"><Icon name="pin" size={16} />{product.district}</p><h2 className="mt-1 font-display text-2xl font-semibold text-forest">{product.name}</h2><p className="mt-1 text-sm text-muted">By {product.maker}</p><p className="mt-3 font-bold text-forest">{money(product.price)}</p></div></aside>
      <form className={`${panel} grid gap-4 p-5 sm:p-7`} onSubmit={submit}>
        <h2 className="font-display text-2xl font-semibold text-forest">Your Contact Details</h2>
        <Field label="Full name"><input className={field} name="name" autoComplete="name" defaultValue={account?.name} placeholder="Enter your name" required /></Field>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Email address"><input className={field} type="email" name="email" autoComplete="email" defaultValue={account?.email} placeholder="you@example.com" required /></Field><Field label="Phone number (optional)"><input className={field} type="tel" name="phone" autoComplete="tel" placeholder="+91" /></Field></div>
        <Field label="Your message"><textarea className={`${field} min-h-32 resize-y`} name="message" placeholder="I’d like to know more about…" required minLength={5} maxLength={1000} /></Field>
        <Button type="submit" className="justify-self-start"><Icon name="mail" size={17} /> Send Enquiry</Button><p className="text-sm text-muted">For this prototype, use demo contact details. No email or SMS is sent.</p>
      </form>
    </div></div>
  </>
}
export default function App() {
  const [hash, setHash] = useState(() => location.hash.slice(1) || '/')
  const [products, setProducts] = useState(initialProducts)
  const [account, setAccount] = useState<Account>()
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>(() => [
    { productId: 'brass', name: 'Ananya Sharma', email: 'ananya@example.com', message: 'Is the brass vase available in a taller size?', date: daysAgo(2).getTime() },
    { productId: 'brass', name: 'Karan Gupta', email: 'karan@example.com', message: 'Could you share care instructions for the brass finish?', date: daysAgo(4).getTime() },
  ])
  const [views, setViews] = useState<ViewRecord[]>(() => [12, 18, 15, 27, 18, 31, 22].map((count, i) => ({ productId: 'brass', date: daysAgo(6 - i).getTime(), count })))
  const main = useRef<HTMLElement>(null)
  const [route, query = ''] = hash.split('?')
  const params = new URLSearchParams(query)
  const product = products.find(p => p.id === route.split('/')[2])
  useEffect(() => {
    const onHash = () => { setHash(location.hash.slice(1) || '/'); window.scrollTo(0, 0); requestAnimationFrame(() => main.current?.focus({ preventScroll: true })) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    if (route.startsWith('/product/') && product) setViews(prev => [...prev, { productId: product.id, date: Date.now(), count: 1 }])
  }, [route, product])
  let screen: ReactNode
  if (route === '/') screen = <Home products={products} />
  else if (route === '/marketplace') screen = <Marketplace key={query} products={products} initialDistrict={params.get('district') || ''} />
  else if (route === '/districts') screen = <Districts />
  else if (route === '/about') screen = <About />
  else if (route === '/login') screen = <Auth key={query} initialMode={params.get('mode') || ''} account={account} onAuth={setAccount} onSignOut={() => setAccount(undefined)} />
  else if (route === '/dashboard') screen = <Dashboard products={products} views={views} account={account} enquiries={enquiries} onProfile={setAccount} onSignOut={() => setAccount(undefined)} />
  else if (route === '/add-product') screen = <AddProduct account={account} onPublish={p => setProducts(prev => [p, ...prev])} />
  else if (route.startsWith('/product/') && product) screen = <ProductDetails key={product.id} product={product} />
  else if (route.startsWith('/enquiry/') && product) screen = <Enquiry key={product.id} product={product} account={account} onEnquiry={e => setEnquiries(prev => [e, ...prev])} />
  else screen = <div className={`${wrap} py-20 text-center`}><h1 className="font-display text-4xl text-forest">Page not found</h1><Button to="/marketplace" className="mt-5">Browse Marketplace</Button></div>
  return <div className="flex min-h-screen flex-col"><a href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-white focus:p-3 focus:text-forest">Skip to main content</a><Header key={route} route={route} account={account} /><main ref={main} id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{screen}</main><Footer /></div>
}
