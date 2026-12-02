import type { SVGProps } from "react";

/** Logo Zalo đơn giản (lucide không có). */
export function ZaloIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M24 4C12.4 4 3 12.2 3 22.3c0 5.8 3.1 11 8 14.3l-1.3 6.2c-.2.9.8 1.6 1.6 1.1l6.4-3.9c2 .5 4.1.8 6.3.8 11.6 0 21-8.2 21-18.4S35.6 4 24 4Z"
      />
      <path
        fill="#fff"
        d="M13.5 17.5h7.6c.5 0 .8.6.5 1l-5.6 7.6h5.3c.4 0 .7.3.7.7v.6c0 .4-.3.7-.7.7h-7.7c-.5 0-.8-.6-.5-1l5.6-7.6h-5.2c-.4 0-.7-.3-.7-.7v-.6c0-.4.3-.7.7-.7Zm11.7 3.3c1 0 1.9.4 2.5 1v-.4c0-.4.3-.7.7-.7h.6c.4 0 .7.3.7.7v6.9c0 .4-.3.7-.7.7h-.6c-.4 0-.7-.3-.7-.7v-.4c-.6.6-1.5 1-2.5 1-2.1 0-3.7-1.8-3.7-4s1.6-4.1 3.7-4.1Zm.3 2c-1.1 0-1.9.9-1.9 2s.8 2 1.9 2 1.9-.9 1.9-2-.8-2-1.9-2Zm6.1-5.3h.6c.4 0 .7.3.7.7v9.8c0 .4-.3.7-.7.7h-.6c-.4 0-.7-.3-.7-.7v-9.8c0-.4.3-.7.7-.7Zm6.2 3.3c2.2 0 4 1.8 4 4.1s-1.8 4-4 4-4-1.8-4-4 1.8-4.1 4-4.1Zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2Z"
      />
    </svg>
  );
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5H16.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
    </svg>
  );
}

export function MessengerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2C6.4 2 2 6.1 2 11.6c0 2.9 1.2 5.4 3.1 7.1V22l2.9-1.6c1.2.3 2.5.5 4 .5 5.6 0 10-4.1 10-9.6S17.6 2 12 2Zm1 12.8-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 4.9-2.7-5.4 5.8Z" />
    </svg>
  );
}
