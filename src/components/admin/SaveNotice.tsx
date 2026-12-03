import type { useSave } from '@/hooks/useSave'
import { useLocale } from '@/hooks/useLocale'

interface SaveNoticeProps {
  save: ReturnType<typeof useSave>
  failed?: string
}

export function SaveNotice({ save, failed }: SaveNoticeProps) {
  const { admin } = useLocale().messages
  if (save.isError) {
    return (
      <p role="alert" className="font-medium text-incompatible">
        {failed ?? admin.failed}
      </p>
    )
  }
  return (
    <p role="status" className="font-medium text-compatible">
      {save.isSuccess && admin.saved}
    </p>
  )
}
