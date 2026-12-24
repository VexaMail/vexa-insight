export type UserCredentialFieldsProps = {
  username: string
  password: string
  isEdit: boolean
  onUsernameChange: (value: string) => void
  onPasswordChange: (value: string) => void
}
