import { notFound } from 'next/navigation'

// Any other URL in this language: a real 404 with the site's not-found page.
export default function Missing() {
  notFound()
}
