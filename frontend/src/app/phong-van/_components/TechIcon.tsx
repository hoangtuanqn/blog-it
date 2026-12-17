import type { IconType } from 'react-icons';
import {
  SiAngular,
  SiAnsible,
  SiApachekafka,
  SiCss,
  SiDjango,
  SiDocker,
  SiDotnet,
  SiElasticsearch,
  SiExpress,
  SiFastapi,
  SiFlask,
  SiGit,
  SiGnubash,
  SiGo,
  SiGooglecloud,
  SiGraphql,
  SiHelm,
  SiHtml5,
  SiJavascript,
  SiKubernetes,
  SiLaravel,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNestjs,
  SiNextdotjs,
  SiNginx,
  SiNodedotjs,
  SiNuxt,
  SiOpenjdk,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiRabbitmq,
  SiReact,
  SiRedis,
  SiSharp,
  SiSpringboot,
  SiTerraform,
  SiTypescript,
  SiVite,
  SiVuedotjs,
} from 'react-icons/si';

// khóa là slug của đề (tên file markdown): [icon, màu nền, chữ đậm trên nền sáng]
const ICONS: Partial<Record<string, [IconType, string, boolean?]>> = {
  angular: [SiAngular, '#c3002f'],
  ansible: [SiAnsible, '#1a1918'],
  'bash-scripting': [SiGnubash, '#293138'],
  'build-tools': [SiVite, '#646cff'],
  csharp: [SiSharp, '#512bd4'],
  css: [SiCss, '#663399'],
  django: [SiDjango, '#092e20'],
  docker: [SiDocker, '#1d63ed'],
  'docker-swarm': [SiDocker, '#1d63ed'],
  dotnet: [SiDotnet, '#512bd4'],
  elasticsearch: [SiElasticsearch, '#005571'],
  expressjs: [SiExpress, '#222222'],
  fastapi: [SiFastapi, '#009688'],
  flask: [SiFlask, '#222222'],
  git: [SiGit, '#f05032'],
  'cloud-gcp': [SiGooglecloud, '#4285f4'],
  golang: [SiGo, '#00add8'],
  graphql: [SiGraphql, '#e10098'],
  helm: [SiHelm, '#0f1689'],
  html: [SiHtml5, '#e34f26'],
  java: [SiOpenjdk, '#e76f00'],
  javascript: [SiJavascript, '#f7df1e', true],
  kafka: [SiApachekafka, '#231f20'],
  kubernetes: [SiKubernetes, '#326ce5'],
  laravel: [SiLaravel, '#ff2d20'],
  linux: [SiLinux, '#fcc624', true],
  mongodb: [SiMongodb, '#13aa52'],
  mysql: [SiMysql, '#4479a1'],
  nestjs: [SiNestjs, '#e0234e'],
  nextjs: [SiNextdotjs, '#000000'],
  nginx: [SiNginx, '#009639'],
  nodejs: [SiNodedotjs, '#3c873a'],
  nuxtjs: [SiNuxt, '#00dc82', true],
  php: [SiPhp, '#777bb4'],
  postgresql: [SiPostgresql, '#4169e1'],
  python: [SiPython, '#3776ab'],
  rabbitmq: [SiRabbitmq, '#ff6600'],
  react: [SiReact, '#61dafb', true],
  redis: [SiRedis, '#d82c20'],
  'spring-boot': [SiSpringboot, '#6db33f'],
  terraform: [SiTerraform, '#7b42bc'],
  typescript: [SiTypescript, '#3178c6'],
  'vue-js': [SiVuedotjs, '#41b883'],
};

/** Ô icon của một đề; đề chưa có icon thì dùng hai chữ cái đầu. */
export function TechIcon({ slug, name, small }: { slug: string; name: string; small?: boolean }) {
  const entry = ICONS[slug];
  const Icon = entry?.[0];
  const color = entry?.[1];
  const darkInk = entry?.[2];
  return (
    <span
      className={`grid shrink-0 place-items-center font-display ${small ? 'h-8 w-8 rounded-lg text-xs' : 'h-12 w-12 rounded-xl text-lg'} font-extrabold ${darkInk ? 'text-black' : 'text-white'} ${Icon ? '' : 'bg-accent !text-onacc'}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {Icon ? <Icon className={small ? 'h-4 w-4' : 'h-6 w-6'} /> : name.slice(0, 2)}
    </span>
  );
}
