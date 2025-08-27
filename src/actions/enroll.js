import { supabase } from '../supabaseClient'

export async function enrollInCourse(courseId) {
  const { data: userData } = await supabase.auth.getUser()
  const user = userData?.user
  if (!user) throw new Error('You must be signed in.')

  const { error } = await supabase
    .from('enrollments')
    .insert({ student_id: user.id, course_id: courseId, status: 'enrolled' })

  if (error) throw error
}
