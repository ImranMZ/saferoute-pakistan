import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: incidents } = await supabase.from('incidents').select('*').limit(5)

  return (
    <ul>
      {incidents?.map((incident) => (
        <li key={incident.incident_id}>{incident.title || incident.category}</li>
      ))}
    </ul>
  )
}
