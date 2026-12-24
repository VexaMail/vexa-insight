import type { InstallAction } from '@/types/install'

export type InstallAdminFieldsProps = {
  email: string
  password: string
  dispatch: React.Dispatch<InstallAction>
}
