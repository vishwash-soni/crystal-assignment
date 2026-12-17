import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)

export const DIMS = [['output_quality', 'Output quality'], ['attendance', 'Attendance'], ['teamwork', 'Teamwork']]

const names = ['Aarav Sharma','Priya Singh','Rohan Gupta','Ananya Verma','Vikram Yadav','Neha Mishra','Arjun Patel','Kavya Nair','Rahul Tiwari','Sneha Joshi','Aditya Rao','Pooja Pandey','Karan Mehta','Isha Kapoor','Manish Kumar','Divya Iyer','Saurabh Jain','Ritika Das','Imran Khan','Meera Pillai']
export const EMPLOYEES = names.map((name, i) => ({ id: `emp${i + 1}`, name, password: 'emp123', role: 'employee' }))
export const USERS = [{ id: 'manager', name: 'Manager', password: 'manager123', role: 'manager' }, ...EMPLOYEES]

export async function getReviews(id) {
  const { data, error } = await supabase.from('reviews').select('*').eq('employee_id', id).order('month', { ascending: false })
  if (error) throw error
  return data
}

export async function askAI(task, data) {
  const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ task, data }) })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error)
  return json
}
