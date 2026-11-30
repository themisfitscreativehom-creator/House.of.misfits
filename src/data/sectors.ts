import malhaarLogo from '../assets/logos/malhaar.webp';
import prahaarLogo from '../assets/logos/prahaar.webp';
import fdlLogo from '../assets/logos/fdl.webp';

export interface SubTeam {
  name: string;
  description?: string;
}

export interface Sector {
  /** Short name used on the carousel and in the ghost text. */
  name: string;
  slug: string;
  /** Full heading used on the About page and sector page, e.g. "Malhaar (Dancing)". */
  fullName: string;
  /** One-line summary shown on cards. */
  tagline: string;
  /** Paragraphs shown on the About page and the sector page. */
  description: string[];
  subTeams: SubTeam[];
  /** Logo image. Swap for the real imported logo later. */
  src: string;
  bg: string;
  panel: string;
}

// Team logos. MnD borrows the Malhaar logo until its own logo is ready:
// when it is, add src/assets/logos/mnd.webp and swap `mndLogo` in below.
const mndLogo = malhaarLogo;
export const SECTORS: Sector[] = [
  {
    name: 'Malhaar',
    slug: 'malhaar',
    fullName: 'Malhaar (Dancing)',
    tagline: 'Where emotion meets rhythm.',
    description: [
      'For movers and dancers who want to express stories and emotion through rhythm and choreography. Malhaar is where emotion meets rhythm. From contemporary to semi-classical, hip-hop to experimental forms, we explore how dance can express emotions, stories, struggles and the unsaid!',
    ],
    subTeams: [],
    src: malhaarLogo,
    bg: '#4E2A7A',
    panel: '#6E3FA8',
  },
  {
    name: 'Prahaar',
    slug: 'prahaar',
    fullName: 'Prahaar (Acting)',
    tagline: 'Character-driven storytelling.',
    description: [
      'For those who love acting, performing or exploring character-driven storytelling. Prahaar is where we explore all emotions and narratives, crafting performances that spark conversation and reflection. Here, one dives deep into the world of theatre, street plays, short films, proscenium, movement pieces, and everything in between.',
    ],
    subTeams: [
      {
        name: 'Instrumentalists',
        description:
          'Instrumentalists bring these stories to life through rhythm and music, creating beats and tunes that add depth and energy to every performance. We are open to a wide range of instruments, including percussion and many more!',
      },
    ],
    src: prahaarLogo,
    bg: '#B8232B',
    panel: '#DE3138',
  },
  {
    name: 'MnD',
    slug: 'mnd',
    fullName: 'Media and Documentation',
    tagline: 'Capturing every moment of madness.',
    description: [
      'Popularly known as MnD, this wing captures the essence of HOM, documenting every rehearsal, performance and moment of madness and turning it into inspiring content. MnD is for the creatives who love photography, videography, content creation or designing posters and reels.',
    ],
    subTeams: [
      { name: 'Photography' },
      { name: 'Videography' },
      { name: 'Documentation' },
      { name: 'Content Writing' },
      { name: 'Editing' },
      { name: 'Cinematography' },
      { name: 'Content Ideation' },
      { name: 'Social Media' },
      { name: 'Graphic Design and Tech' },
    ],
    src: mndLogo,
    bg: '#1B6E58',
    panel: '#249177',
  },
  {
    name: 'FDL',
    slug: 'fdl',
    fullName: 'Finance, Design and Logistics',
    tagline: 'The backbone of HOM.',
    description: [
      'The backbone of HOM. This team handles budgets, resources, props, sets, inventory and audio, making sure everything runs smoothly on and off stage. Without them, nothing would run. If you’re organised and a real executer, this is your power zone!',
    ],
    subTeams: [],
    src: fdlLogo,
    bg: '#C97F03',
    panel: '#EFA412',
  },
];
