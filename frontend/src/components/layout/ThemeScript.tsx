import Script from 'next/script';

const code = `document.documentElement.classList.toggle("dark",localStorage.theme?localStorage.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches)`;

export function ThemeScript() {
  return <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: code }} />;
}
