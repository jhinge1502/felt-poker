import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-[#0a1a0f] flex items-center justify-center">
      <SignIn />
    </div>
  )
}
