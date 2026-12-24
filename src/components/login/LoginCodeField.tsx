import {
  LOGIN_INPUT_CLASS_NAME,
  LOGIN_LABEL_CLASS_NAME,
} from '@/constants/login'
import type { LoginCodeFieldProps } from './LoginCodeFieldProps'

/** The second factor, asked for once the password was right. */
export function LoginCodeField({ inputRef }: LoginCodeFieldProps) {
  return (
    <div>
      <label htmlFor="code" className={`mb-1 ${LOGIN_LABEL_CLASS_NAME}`}>
        Authentication code
      </label>
      <input
        ref={inputRef}
        id="code"
        name="code"
        type="text"
        autoComplete="one-time-code"
        autoCapitalize="none"
        spellCheck={false}
        required
        aria-describedby="code-help"
        className={LOGIN_INPUT_CLASS_NAME}
      />
      <p id="code-help" className="text-muted-foreground mt-1 text-xs">
        The six digits in your authenticator app, or a recovery code.
      </p>
    </div>
  )
}
