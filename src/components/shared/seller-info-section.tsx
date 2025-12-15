import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, Search, X } from "lucide-react"

/**
 * Generic contact type used by this component.
 * Extend this interface in your project with any additional fields you need.
 */
export interface SellerContact {
  id: string | number
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
}

/**
 * Configuration for which fields on the entity represent the inline contact info.
 * This lets you adapt the component to your own entity types (listing, property, etc.).
 */
export interface SellerProfileFieldConfig<TEntity> {
  nameKey: keyof TEntity & string
  emailKey: keyof TEntity & string
  phoneKey: keyof TEntity & string
}

export interface SellerInfoSectionProps<TEntity, TContact extends SellerContact> {
  /** Entity that owns the contact fields (e.g. listing, property) */
  entity: TEntity
  /** Mapping telling the component which keys on the entity contain the inline contact fields */
  profileFields: SellerProfileFieldConfig<TEntity>
  /** Currently linked contact (if any) */
  linkedContact: TContact | null
  /** All available contacts to search from */
  allContacts: TContact[]
  /** Called when an inline field changes (name/email/phone) */
  onFieldChange: (field: keyof TEntity & string, value: string | null) => void
  /** Called when a contact is linked or unlinked */
  onContactChange?: (action: "link" | "unlink", contact: TContact) => void
  /** Called when user wants to create a new contact from scratch */
  onContactCreateOpen?: () => void
}

interface ClientSearchPopoverProps<TContact extends SellerContact> {
  open: boolean
  onOpenChange: (open: boolean) => void
  search: string
  onSearchChange: (search: string) => void
  filteredClients: TContact[]
  onClientSelect: (client: TContact) => void
}

function ClientSearchPopover<TContact extends SellerContact>({
  open,
  onOpenChange,
  search,
  onSearchChange,
  filteredClients,
  onClientSelect
}: ClientSearchPopoverProps<TContact>) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="flex-1" data-cy="link-client-button">
          <Search className="h-4 w-4 mr-1.5" />
          <span className="text-xs sm:text-sm">Lier client</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-2">
          <Input
            placeholder="Rechercher un client..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-8"
            data-cy="client-search-input"
          />
        </div>
        <ScrollArea className="h-64" onWheel={(e) => e.stopPropagation()}>
          <div className="p-2 space-y-1">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-accent cursor-pointer"
                onClick={() => {
                  onClientSelect(client)
                  onOpenChange(false)
                }}
                data-cy={`client-search-result-${client.id}`}
              >
                <div className="flex flex-col">
                  <span className="font-medium text-sm">
                    {`${client.firstName} ${client.lastName}`}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {client.email}
                  </span>
                </div>
              </div>
            ))}
            {filteredClients.length === 0 && (
              <div className="p-2 text-center text-sm text-muted-foreground">
                Aucun client trouvé
              </div>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}

/**
 * SellerInfoSection - Reusable section for linking an existing contact (seller, owner, client)
 * to an entity (listing, property, order, etc.) with optional inline fallback fields.
 *
 * Features:
 * - Shows linked contact card with unlink action
 * - Inline name/email/phone fields when no contact is linked
 * - Searchable contact picker with keyboard-friendly input
 * - Optional "create new contact" button
 *
 * @example
 * ```tsx
 * // In your project, adapt your types to SellerContact
 * const linkedContact = owner
 *   ? { id: owner.id, firstName: owner.first_name, lastName: owner.last_name, email: owner.email, phone: owner.phone }
 *   : null;
 *
 * <SellerInfoSection
 *   entity={listing}
 *   profileFields={{ nameKey: 'profile_name', emailKey: 'profile_email', phoneKey: 'profile_phone' }}
 *   linkedContact={linkedContact}
 *   allContacts={customers.map(c => ({
 *     id: c.id,
 *     firstName: c.first_name,
 *     lastName: c.last_name,
 *     email: c.email,
 *     phone: c.phone,
 *   }))}
 *   onFieldChange={(field, value) => updateListingField(field, value)}
 *   onContactChange={(action, contact) => handleOwnerChange(action, contact)}
 *   onContactCreateOpen={() => openCreateCustomerModal()}
 * />
 * ```
 */
export function SellerInfoSection<TEntity, TContact extends SellerContact>({
  entity,
  profileFields,
  linkedContact,
  allContacts,
  onFieldChange,
  onContactChange,
  onContactCreateOpen
}: SellerInfoSectionProps<TEntity, TContact>) {
  const [clientSearchOpen, setClientSearchOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")

  // Filtrer les clients pour la recherche
  const filteredClients = allContacts.filter(client => {
    if (!search.trim()) return true
    const fullName = `${client.firstName} ${client.lastName}`.toLowerCase()
    const email = (client.email || '').toLowerCase()
    const searchTerm = search.toLowerCase()
    return fullName.includes(searchTerm) || email.includes(searchTerm)
  })

  const handleClientSelect = (client: TContact) => {
    onContactChange?.('link', client)
    setClientSearchOpen(false)
  }

  const nameValue = (entity as Record<string, unknown>)[profileFields.nameKey]
  const emailValue = (entity as Record<string, unknown>)[profileFields.emailKey]
  const phoneValue = (entity as Record<string, unknown>)[profileFields.phoneKey]

  return (
    <>
      {linkedContact ? (
        <Card className="py-2" data-cy="linked-client-card">
          <CardContent className="px-3">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="text-sm">{linkedContact.firstName} {linkedContact.lastName}</div>
                <div className="text-xs text-muted-foreground mt-4 space-y-1">
                  <div>{linkedContact.email}</div>
                  <div>{linkedContact.phone}</div>
                </div>
              </div>
              <Button
                variant="ghost"
                className="h-6 w-6 hover:bg-destructive"
                onClick={() => onContactChange?.('unlink', linkedContact)}
                title="Dissocier le client"
                data-cy="unlink-client-button"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="@container">
            <div className="grid grid-cols-1 @[400px]:grid-cols-2 @[400px]:gap-4">
              <div>
                <Label className="text-xs text-muted-foreground mt-4 mb-1">Nom</Label>
                <Input
                  value={(nameValue as string) || ''}
                  onChange={(e) => onFieldChange(profileFields.nameKey, e.target.value)}
                  placeholder="Nom du vendeur"
                  data-cy="profile-name-input"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mt-4 mb-1">Email</Label>
                <Input
                  type="email"
                  value={(emailValue as string) || ''}
                  onChange={(e) => onFieldChange(profileFields.emailKey, e.target.value)}
                  placeholder="email@exemple.com"
                  data-cy="profile-email-input"
                />
              </div>
              <div className="@[400px]:col-span-2">
                <Label className="text-xs text-muted-foreground mt-4 mb-1">Téléphone</Label>
                <Input
                  type="tel"
                  value={(phoneValue as string) || ''}
                  onChange={(e) => onFieldChange(profileFields.phoneKey, e.target.value)}
                  placeholder="+33 6 XX XX XX XX"
                  data-cy="profile-phone-input"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <ClientSearchPopover
              open={clientSearchOpen}
              onOpenChange={setClientSearchOpen}
              search={search}
              onSearchChange={setSearch}
              filteredClients={filteredClients}
              onClientSelect={handleClientSelect}
            />
            <Button variant="outline" size="sm" onClick={onContactCreateOpen} className="flex-1" data-cy="create-client-button">
              <Plus className="h-4 w-4" />
              <span className="text-xs sm:text-sm ml-1">Créer client</span>
            </Button>
          </div>
        </>
      )}
    </>
  )
}
