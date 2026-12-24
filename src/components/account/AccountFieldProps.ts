export type AccountFieldProps = Readonly<{
  id: string
  name: string
  label: string
  type?: 'text' | 'password'
  autoComplete: string
}>
