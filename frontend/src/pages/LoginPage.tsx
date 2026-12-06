import loginBg from '@/assets/login-bg.png'
import logo from '@/assets/logo.png'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { errorValidasi, pesanError } from '@/lib/api'
import { cn } from '@/utils/cn'
import { CircleAlert, Eye, EyeOff } from 'lucide-react'
import { useEffect, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'

interface LoginFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  /** Menandai field merah tanpa pesan sendiri (mis. saat email/kata sandi salah). */
  invalid?: boolean
  trailing?: ReactNode
}

/** Field login polos tanpa ikon; label tetap tersedia untuk pembaca layar. */
function LoginField({ id, label, error, invalid, trailing, ...props }: LoginFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          'flex overflow-hidden rounded-lg border bg-white transition-colors focus-within:border-navy focus-within:ring-2 focus-within:ring-navy/15',
          error || invalid ? 'border-danger' : 'border-line',
        )}
      >
        <input
          id={id}
          aria-invalid={Boolean(error) || invalid}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-ink placeholder:text-muted/70 focus-visible:outline-none"
          {...props}
        />
        {trailing}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[11px] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function LoginPage() {
  const { user, siap, login } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [ingatSaya, setIngatSaya] = useState(false)
  const [lihatSandi, setLihatSandi] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pesan, setPesan] = useState<string | null>(params.get('expired') ? 'Sesi kamu telah berakhir. Silakan login kembali.' : null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [gagalLogin, setGagalLogin] = useState(false)
  const [toastShown, setToastShown] = useState(false)

  useEffect(() => {
    if (siap && user && !toastShown) {
      toast.sukses(`Selamat Datang, ${user.name}! Login berhasil. Selamat bekerja.`)
      setToastShown(true)
    }
  }, [siap, user, toastShown, toast])

  if (siap && user) {
    return <Navigate to="/dashboard" replace />
  }

  const bersihkanPesan = () => {
    setPesan(null)
    setGagalLogin(false)
  }

  const kirim = async (event: FormEvent) => {
    event.preventDefault()
    setErrors({})
    setPesan(null)
    setGagalLogin(false)

    const validasi: Record<string, string> = {}
    if (!email.trim()) validasi.email = 'Email wajib diisi.'
    if (!password) validasi.password = 'Kata sandi wajib diisi.'

    if (Object.keys(validasi).length > 0) {
      setErrors(validasi)

      return
    }

    setLoading(true)

    try {
      await login(email.trim(), password, ingatSaya)
    } catch (error) {
      // Email/kata sandi salah: kedua field ditandai merah dan pesan tampil di bawah password.
      const [pesanServer] = Object.values(errorValidasi(error))
      setGagalLogin(Boolean(pesanServer))
      setPesan(pesanServer ?? pesanError(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface">
      {/* ---------- Dekorasi latar ---------- */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* Foto proyek konstruksi sebagai latar */}
        <img src={loginBg} alt="" className="absolute inset-0 size-full object-cover object-center" />

        {/* Lapisan gradasi agar judul dan form tetap terbaca di atas foto */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, color-mix(in srgb, white 70%, transparent) 0%, color-mix(in srgb, white 35%, transparent) 40%, transparent 70%)',
          }}
        />

        {/* Aksen diagonal navy-merah di pojok kiri bawah */}
        <svg viewBox="0 0 800 300" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-20 w-[85%] sm:h-28 lg:h-52 lg:w-[56%]">
          <path d="M0 18 C 260 104 540 212 800 292 L800 300 L0 300 Z" fill="var(--color-primary)" />
          <path d="M0 92 C 250 160 520 246 800 300 L0 300 Z" fill="white" />
          <path d="M0 104 C 250 170 520 252 772 300 L0 300 Z" fill="var(--color-navy)" />
        </svg>

        {/* Pola titik di kanan bawah */}
        <div
          className="absolute right-8 bottom-10 hidden size-28 opacity-40 lg:block"
          style={{ backgroundImage: 'radial-gradient(var(--color-muted) 1.3px, transparent 1.3px)', backgroundSize: '18px 18px' }}
        />
      </div>

      {/* ---------- Konten ---------- */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-14 lg:py-12">
        <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:self-stretch">
          <img src={logo} alt="Logo CV Diva Anugrah Utama" className="-ml-2 h-24 w-auto self-start xl:h-28" />
          <div className="mt-10 max-w-sm pl-10 xl:mt-16">
            <span aria-hidden className="block h-1 w-12 rounded-full bg-primary" />
            <h1 className="mt-5 text-3xl leading-tight font-semibold text-navy">
              Kelola Proyek
              <br />
              Lebih Efisien
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              Sistem manajemen proyek untuk mendukung pengawasan, koordinasi, dan pelaporan yang lebih terstruktur.
            </p>
          </div>
        </div>

        <section className="my-auto w-full max-w-md self-center rounded-2xl border border-white/70 bg-white p-6 shadow-[0_20px_50px_-20px_rgb(7_26_82/0.35)] sm:p-10 lg:mr-6 lg:self-auto">
          <div className="text-center">
            <img src={logo} alt="Logo CV Diva Anugrah Utama" className="mx-auto h-20 w-auto sm:h-24" />
            <p className="-mt-1 text-sm text-ink/80">Manajemen &amp; Monitoring Proyek</p>
          </div>

          <hr className="my-6 border-line" />

          <div className="text-center">
            <h2 className="text-2xl font-semibold text-navy">Selamat Datang</h2>
            <p className="mt-1 text-sm text-muted">Silakan masuk untuk melanjutkan</p>
          </div>

          <form className="mt-7 flex flex-col gap-4" onSubmit={kirim} noValidate>
            <LoginField
              id="login-email"
              label="Email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                bersihkanPesan()
              }}
              error={errors.email}
              invalid={gagalLogin}
              autoComplete="email"
              required
            />

            <LoginField
              id="login-password"
              label="Kata Sandi"
              type={lihatSandi ? 'text' : 'password'}
              placeholder="Kata Sandi"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                bersihkanPesan()
              }}
              error={errors.password}
              invalid={gagalLogin}
              autoComplete="current-password"
              required
              trailing={
                <button
                  type="button"
                  onClick={() => setLihatSandi((nilai) => !nilai)}
                  className="grid w-11 shrink-0 place-items-center text-muted hover:text-ink"
                  aria-label={lihatSandi ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {lihatSandi ? <EyeOff className="size-[18px]" aria-hidden /> : <Eye className="size-[18px]" aria-hidden />}
                </button>
              }
            />

            {pesan && (
              <p role="alert" className="-mt-1.5 flex items-start gap-1.5 text-[13px] leading-snug font-medium text-danger">
                <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />
                {pesan}
              </p>
            )}

            <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-ink/80">
              <input
                type="checkbox"
                checked={ingatSaya}
                onChange={(event) => setIngatSaya(event.target.checked)}
                className="size-4 min-h-0 cursor-pointer rounded border-line accent-navy"
              />
              Ingat saya
            </label>

            <Button type="submit" variant="secondary" block size="lg" loading={loading} className="mt-2">
              Masuk
            </Button>
          </form>
        </section>
      </div>
    </div>
  )
}
