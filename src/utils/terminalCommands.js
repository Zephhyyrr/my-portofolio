// Pure command handling for the Terminal app: text in, lines (and an optional action) out

const HELP = [
  'help              show this list',
  'about             who is Firman',
  'skills            tech stack',
  'projects          list projects',
  'project <number>  open a project',
  'certificates      list certificates',
  'contact           how to reach me',
  'cv                open the resume',
  'apps              list desktop apps',
  'open <app>        open a desktop app',
  'date              current date and time',
  'clear             clear the screen'
];

const line = (text, href) => ({ text, href });

export function runCommand(input, { profile, projects, certificates, techStack, apps }) {
  const [name = '', ...args] = input.trim().split(/\s+/);
  const command = name.toLowerCase();
  const arg = args.join(' ').toLowerCase();

  switch (command) {
    case '':
      return { lines: [] };
    case 'help':
      return { lines: HELP.map(text => line(text)) };
    case 'about':
    case 'whoami':
      return { lines: [line(profile.name), line(profile.headline), line(profile.school)] };
    case 'skills':
      return { lines: [line(techStack.items.map(t => t.name).join(', '))] };
    case 'projects':
      return {
        lines: [
          ...projects.map((p, i) => line(`${String(i + 1).padStart(2)}. ${p.title}`)),
          line('Type "project <number>" to open one.')
        ]
      };
    case 'project': {
      const project = /^\d+$/.test(arg) ? projects[Number(arg) - 1] : undefined;
      if (!project) return { lines: [line(`Usage: project <1-${projects.length}>`)] };
      return { lines: [line(`Opening ${project.title}...`)], action: { type: 'project', project } };
    }
    case 'certificates':
      return { lines: certificates.map(c => line(`- ${c.title} (${c.issuer})`, c.verifyUrl)) };
    case 'contact':
      return {
        lines: [
          line(`Email     ${profile.email}`, `mailto:${profile.email}`),
          line(`GitHub    ${profile.github}`, profile.github),
          line(`LinkedIn  ${profile.linkedin}`, profile.linkedin),
          line(`Instagram ${profile.instagram}`, profile.instagram)
        ]
      };
    case 'cv':
    case 'resume':
      return { lines: [line('Open my resume', profile.resumeUrl)] };
    case 'apps':
      return { lines: [line(apps.map(a => a.id).join(', '))] };
    case 'open': {
      const app = apps.find(a => a.id === arg || a.title.toLowerCase() === arg);
      if (!app) return { lines: [line(`Unknown app "${arg}". Type "apps" to see the list.`)] };
      return { lines: [line(`Opening ${app.title}...`)], action: { type: 'open', id: app.id } };
    }
    case 'date':
      return { lines: [line(new Date().toString())] };
    case 'clear':
      return { lines: [], action: { type: 'clear' } };
    case 'sudo':
      if (arg === 'hire-me') {
        return { lines: [line('Permission granted. Excellent choice!'), line(`Email me: ${profile.email}`, `mailto:${profile.email}`)] };
      }
      return { lines: [line('Nice try. Hint: sudo hire-me')] };
    default:
      return { lines: [line(`${name}: command not found. Type "help".`)] };
  }
}
