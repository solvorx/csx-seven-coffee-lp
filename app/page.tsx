import type { Client } from '@tuempresa/landing-base/schema/theme'
import Landing from '@tuempresa/landing-base/components/Landing'
import rawClient from '../client.json'

const client = rawClient as unknown as Client

export default function Page() {
  return <Landing client={client} />
}
