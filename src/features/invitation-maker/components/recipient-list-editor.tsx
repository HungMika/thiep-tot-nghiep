import { useEffect, useRef } from "react"
import { Eye, Plus, Trash2, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FIELD_LIMITS, MAX_RECIPIENTS } from "../config/limits"
import type { FormErrors, Recipient } from "../domain/types"

type RecipientListEditorProps = {
  recipients: Recipient[]
  selectedRecipientId: string
  errors: Pick<FormErrors, "recipientList" | "recipients">
  disabled: boolean
  stepNumber: number
  onAdd: () => void
  onChange: (id: string, name: string) => void
  onRemove: (id: string) => void
  onPreview: (id: string) => void
}

export function RecipientListEditor({
  recipients,
  selectedRecipientId,
  errors,
  disabled,
  stepNumber,
  onAdd,
  onChange,
  onRemove,
  onPreview,
}: RecipientListEditorProps) {
  const previousCount = useRef(recipients.length)

  useEffect(() => {
    const previous = previousCount.current
    previousCount.current = recipients.length
    if (recipients.length <= previous) return

    const newest = recipients[recipients.length - 1]
    if (!newest) return
    const input = document.getElementById(`recipient-${newest.id}`)
    if (input instanceof HTMLElement) input.focus()
  }, [recipients])

  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon"><UsersRound size={18} /></span>
        <div>
          <p className="maker-eyebrow">BƯỚC {stepNumber} · CÁ NHÂN HÓA</p>
          <h2>Người nhận thiệp</h2>
        </div>
        <span className="ml-auto rounded-full bg-[var(--maker-surface-cream)] px-2.5 py-1 text-xs font-medium text-[var(--maker-text-accent)]">
          {recipients.length}/{MAX_RECIPIENTS}
        </span>
      </div>

      <p className="-mt-2 mb-1 text-sm leading-6 text-[var(--maker-text-muted)]">
        Mỗi người nhận sẽ có một tấm thiệp riêng. Tên trùng nhau vẫn được tải thành các tệp khác nhau.
      </p>

      <div className="space-y-3">
        {recipients.map((recipient, index) => {
          const selected = selectedRecipientId === recipient.id
          const error = errors.recipients[recipient.id]

          return (
            <div key={recipient.id} className={`rounded-2xl border p-3 ${selected ? "border-[var(--maker-accent-pale)] bg-[var(--maker-surface-soft)]" : "border-[var(--maker-border-soft)] bg-[var(--maker-white)]"}`}>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--maker-surface-cream)] text-xs font-semibold text-[var(--maker-text-accent)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Input
                  id={`recipient-${recipient.id}`}
                  value={recipient.name}
                  onChange={(event) => onChange(recipient.id, event.target.value)}
                  placeholder="Nhập tên người nhận"
                  autoComplete="off"
                  maxLength={FIELD_LIMITS.recipientName}
                  disabled={disabled}
                  aria-label={`Tên người nhận ${index + 1}`}
                  aria-invalid={Boolean(error)}
                  className="maker-input min-w-0 flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="maker-icon-button cursor-pointer"
                  aria-label={selected ? "Đang xem trước người nhận này" : `Xem trước thiệp của ${recipient.name || `người nhận ${index + 1}`}`}
                  aria-pressed={selected}
                  title="Xem trước"
                  onClick={() => onPreview(recipient.id)}
                  disabled={disabled}
                >
                  <Eye size={16} />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="maker-icon-button maker-danger-button cursor-pointer"
                  aria-label={`Xóa người nhận ${index + 1}`}
                  title="Xóa người nhận"
                  onClick={() => onRemove(recipient.id)}
                  disabled={disabled || recipients.length === 1}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
              {error && <p className="maker-error ml-9 mt-2" role="alert">{error}</p>}
            </div>
          )
        })}
      </div>

      {errors.recipientList && <p className="maker-error" role="alert">{errors.recipientList}</p>}

      <Button
        type="button"
        variant="outline"
        className="maker-add-button mt-3 w-full cursor-pointer"
        onClick={onAdd}
        disabled={disabled || recipients.length >= MAX_RECIPIENTS}
      >
        <Plus size={16} />
        Thêm người nhận
      </Button>
    </section>
  )
}
