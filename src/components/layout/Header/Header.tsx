import logo from '../../../assets/images/logo-arroces-braun.png'

export function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-end px-6 py-6 md:px-24">
      <img src={logo} alt="Arroces Braun" width={48} height={48} className="h-12 w-12" />
    </header>
  )
}
