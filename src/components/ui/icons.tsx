import type { SVGProps } from "react";

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.003 3C8.83 3 3 8.83 3 16.003c0 2.29.6 4.52 1.74 6.49L3 29l6.68-1.72a12.96 12.96 0 0 0 6.32 1.62h.005C23.17 28.9 29 23.07 29 15.9 29 12.45 27.66 9.2 25.2 6.76A12.9 12.9 0 0 0 16.003 3Zm0 23.7h-.004a10.77 10.77 0 0 1-5.49-1.5l-.39-.234-3.97 1.02 1.06-3.87-.255-.4a10.74 10.74 0 0 1-1.65-5.72c0-5.94 4.84-10.78 10.8-10.78 2.88 0 5.58 1.12 7.62 3.16a10.7 10.7 0 0 1 3.15 7.62c0 5.95-4.84 10.78-10.8 10.78Zm5.92-8.07c-.325-.163-1.92-.947-2.217-1.055-.297-.108-.513-.163-.73.163-.216.325-.838 1.055-1.027 1.27-.19.217-.378.244-.703.082-.325-.163-1.37-.505-2.61-1.61-.965-.86-1.616-1.92-1.805-2.245-.19-.325-.02-.5.142-.662.146-.145.325-.38.487-.57.163-.19.217-.325.325-.54.108-.217.054-.406-.027-.57-.082-.162-.73-1.76-1-2.41-.264-.633-.532-.547-.73-.557l-.62-.011a1.19 1.19 0 0 0-.866.406c-.298.325-1.136 1.11-1.136 2.71s1.163 3.145 1.325 3.36c.163.217 2.29 3.5 5.55 4.907.776.335 1.38.535 1.852.685.778.247 1.486.212 2.045.129.624-.093 1.92-.785 2.19-1.543.27-.758.27-1.407.19-1.543-.08-.135-.297-.216-.622-.38Z" />
    </svg>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Brand slash divider used between ticker items and section details. */
export function Slash(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M14 2 6 22h4l8-20z" fill="currentColor" />
    </svg>
  );
}
