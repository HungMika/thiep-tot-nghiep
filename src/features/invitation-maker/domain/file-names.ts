export type InvitationFileExtension = "png" | "pdf" | "zip"

export function createInvitationFileName(
  name: string,
  index: number,
  extension: InvitationFileExtension
): string {
  const slug = createNameSlug(name) || "khach-moi"
  const sequence = String(index + 1).padStart(2, "0")
  return `${sequence}-${slug}.${extension}`
}

export function createInvitationArchiveFileName(graduateName: string): string {
  const slug = createNameSlug(graduateName) || "nguoi-tot-nghiep"
  return `thiep-moi-tot-nghiep-${slug}.zip`
}

function createNameSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/Đ/g, "D")
    .replace(/đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
