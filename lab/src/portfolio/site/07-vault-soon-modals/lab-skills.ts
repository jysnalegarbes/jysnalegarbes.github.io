// Claude skills shown in the Vault. Only list a `file` after checking who wrote
// the skill, its license and any private details (public/lab/skills/).
export interface Skill {
  id: string;
  command: string;
  title: string;
  text: string;
  tier: 'free' | 'signup' | 'premium';
  file?: string;
  /** Shown large when the skill is opened */
  demo: { video: string; poster?: string; label: string } | { template: string; label: string } | { text: string; label: string };
  /** What it does, or what was improved between versions */
  points: { head: string; items: string[] };
  /** Work by other people this skill builds on */
  basedOn?: { name: string; href: string; note: string };
}

export const skills: Skill[] = [
  { id: 'uixnmatch', command: '/uixnmatch', title: 'Design a whole site from a brief', tier: 'premium',
    text: 'Mixes and matches effects from a tested catalog into one site, with checks for performance and accessibility.',
    demo: { video: '/lab/skills/uixnmatch.mp4', poster: '/lab/skills/uixnmatch.jpg', label: 'A site skeleton it built from a one-page recipe. I only added the words and photos.' },
    points: { head: 'How I enhanced it', items: [
      'v1.1: 15 working effects, a starter site, a site builder and a color palette generator',
      'v1.2: turns a resume into portfolio sections',
      'v1.3: a Studio tier with WebGL effects, and a Simple mode visitors can switch to',
    ] } },
  { id: 'motion-story', command: '/motion-story', title: 'Turn a slideshow into a story', tier: 'premium',
    text: 'Plans what changes in every shot before any effect is picked, so a video has a beginning, a turn and an ending.',
    demo: { video: '/reels/tattoo-aesthetics.mp4', label: 'One of my project showreels, planned shot by shot this way.' },
    points: { head: 'What I added to the original guide', items: [
      'A story step that comes before the effects: what changes, what carries over, what causes it',
      'A list of free parts for each kind of shot, so nothing needs a paid tool',
      'The animation instructions rewritten for HyperFrames and GSAP',
    ] },
    basedOn: { name: 'garden-skills by ConardLi', href: 'https://github.com/ConardLi/garden-skills', note: 'MIT license' } },
  { id: 'layered-scroll-hero', command: '/layered-scroll-hero', title: 'Give a hero real depth', tier: 'signup',
    text: 'Splits one scene into layers that move at different speeds, with the headline behind the subject.',
    demo: { template: 'cabin', label: 'The same idea in my Highmist hero: the headline sits behind the ridge.' },
    points: { head: 'What it takes care of', items: [
      'Which layer moves at which speed, from the sky to the foreground',
      'Image sizes, so depth doesn’t make the page slow',
      'A still version for phones and for people who turn motion off',
    ] } },
  { id: 'repo-vet', command: '/repo-vet', title: 'Check a download before you install it', tier: 'signup',
    text: 'Reads a GitHub project before it touches your computer, then answers green, yellow or red.',
    demo: { label: 'A shortened result from my own log.', text: `> /repo-vet nutlope/hallmark

Verdict: GREEN
License: MIT
Pinned to: 04977e1

Installed: the design skill
Left out: an edit-time hook, and an image
  feature that needs a paid API key

Nothing from the project ran during the check.` },
    points: { head: 'What it looks for', items: [
      'Hidden instructions written to trick your AI',
      'Install scripts that steal logins or keep running in the background',
      'Copycat names, missing licenses and paid extras',
    ] } },
  { id: 'handoff', command: '/handoff', title: 'Pick up where you left off', tier: 'free', file: '/lab/skills/handoff.zip',
    text: 'Writes one file that lets a new Claude chat continue your work, so you never explain the whole project again.',
    demo: { label: 'Shortened from a real handoff about this page.', text: `# Handoff: The Vault is finished

Status: UI done, waiting on a push decision

## Decisions
- Cutting mat opens first
- All five looks stay
- No fake login

## Not tested
- The Full screen button
- A real phone

## Next step
Ask about the push, then start with
the option that gets picked.` },
    points: { head: 'What it writes down', items: [
      'What you decided and why, so nothing gets argued twice',
      'What was tested and what wasn’t',
      'The one next step, ready for the new chat',
    ] } },
];

// Skills by other people that Jayson has installed. Each got a GREEN /repo-vet
// verdict on install day (~/.claude/skills/repo-vet/vetted.md); repo and license
// checked on GitHub 2026-12-24.
export const curated: { name: string; by: string; repo: string; license: string; text: string; group: 'Design' | 'Motion' | 'Content' }[] = [
  { group: 'Design', name: 'Hallmark', by: 'Nutlope', repo: 'Nutlope/hallmark', license: 'MIT', text: 'Helps new pages look designed instead of generated' },
  { group: 'Design', name: 'Anti-slop', by: 'miqdadbadjuber', repo: 'miqdadbadjuber/anti-slop', license: 'MIT', text: 'Catches generic AI layouts, copy and code' },
  { group: 'Design', name: 'Color expert', by: 'meodai', repo: 'meodai/skill.color-expert', license: 'CC BY 4.0', text: 'Color theory, color spaces and contrast' },
  { group: 'Design', name: 'Diagram design', by: 'cathrynlavery', repo: 'cathrynlavery/diagram-design', license: 'MIT', text: 'Flowcharts and diagrams that match your brand' },
  { group: 'Motion', name: 'Motion design', by: 'iart-ai', repo: 'iart-ai/motion-design-skills', license: 'MIT', text: 'Timing, easing, logos and brand motion' },
  { group: 'Motion', name: 'Kinetic typography', by: 'iart-ai', repo: 'iart-ai/kinetic-typography-skills', license: 'MIT', text: 'Animated headlines and captions, timed to the beat' },
  { group: 'Motion', name: 'Lower thirds', by: 'iart-ai', repo: 'iart-ai/lower-thirds-skills', license: 'MIT', text: 'Name tags and overlays with a transparent background' },
  { group: 'Motion', name: 'Cinetic', by: 'Leonxlnx', repo: 'Leonxlnx/cinetic', license: 'MIT', text: 'Film direction and launch videos made from code' },
  { group: 'Motion', name: 'Motionmaxxing', by: 'Tejashmakwana', repo: 'Tejashmakwana/motionmaxxing', license: 'Apache 2.0', text: 'Motion films with checks for a polished finish' },
  { group: 'Content', name: 'Marketing skills', by: 'coreyhaines31', repo: 'coreyhaines31/marketingskills', license: 'MIT', text: 'Copywriting, SEO, content and social planning' },
  { group: 'Content', name: 'YouTube skills', by: 'Jakeschincariol', repo: 'Jakeschincariol/youtube-agent-skill', license: 'MIT', text: 'Scripts, titles, chapters and Shorts ideas' },
  { group: 'Content', name: 'Short-form video', by: 'iart-ai', repo: 'iart-ai/tiktok-video-skills', license: 'MIT', text: 'Reels, TikToks and Shorts, from hook to captions' },
  { group: 'Content', name: 'Explainer videos', by: 'iart-ai', repo: 'iart-ai/explainer-video-skills', license: 'MIT', text: 'Script, storyboard and render an explainer' },
  { group: 'Content', name: 'Freelance motion kit', by: 'iart-ai', repo: 'iart-ai/freelance-motion-skills', license: 'MIT', text: 'Briefs, quotes, revisions and delivery' },
];
