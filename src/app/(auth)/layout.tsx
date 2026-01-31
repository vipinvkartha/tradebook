export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">TradeBook</h1>
          <p className="text-muted-foreground">Your personal trading journal</p>
        </div>
        {children}
      </div>
    </div>
  )
}
