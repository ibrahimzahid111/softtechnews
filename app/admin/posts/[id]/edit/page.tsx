'use client'
import { useParams } from 'next/navigation'
import PostEditorPage from '@/components/admin/PostEditorPage'
export default function EditPostPage() {
  const params = useParams()
  return <PostEditorPage editId={params.id as string} />
}
