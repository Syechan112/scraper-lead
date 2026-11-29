import { useLeadsData } from './useLeadsData'
import { useTemplate } from './useTemplate'

export function useOutreach() {
  const leadsData = useLeadsData()
  const templateData = useTemplate()

  return {
    ...leadsData,
    ...templateData
  }
}
