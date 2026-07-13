const STEP_LABELS = ['Entrega', 'Selección', 'Fecha y hora', 'Confirmación']

export function StepIndicator({ currentStep }: { currentStep: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="flex items-center gap-4 text-xs tracking-wide uppercase">
      {STEP_LABELS.map((label, index) => {
        const stepNumber = index + 1
        const isActive = stepNumber === currentStep
        const isDone = stepNumber < currentStep
        return (
          <li
            key={label}
            className={
              isActive
                ? 'text-accent'
                : isDone
                  ? 'text-foreground'
                  : 'text-muted'
            }
          >
            {stepNumber}. {label}
          </li>
        )
      })}
    </ol>
  )
}
