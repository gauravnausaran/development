'use client'

import { PencilIcon, PlusIcon } from 'lucide-react'
import { useState, useTransition } from 'react'

import { createLinkAction, updateLinkAction, type ActionResult } from '@/app/dashboard/actions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type Props = {
  link?: { id: number; shortCode: string; destinationUrl: string }
}

export function LinkFormDialog({ link }: Props) {
  const [open, setOpen] = useState(false)
  const [shortCode, setShortCode] = useState(link?.shortCode ?? '')
  const [destinationUrl, setDestinationUrl] = useState(link?.destinationUrl ?? '')
  const [result, setResult] = useState<ActionResult | null>(null)
  const [isPending, startTransition] = useTransition()
  const isEdit = link !== undefined

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setShortCode(link?.shortCode ?? '')
      setDestinationUrl(link?.destinationUrl ?? '')
      setResult(null)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startTransition(async () => {
      const response = link
        ? await updateLinkAction({ id: link.id, shortCode, destinationUrl })
        : await createLinkAction({ shortCode, destinationUrl })
      if (response.success) {
        setOpen(false)
      } else {
        setResult(response)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {isEdit ? (
        <DialogTrigger render={<Button variant="ghost" size="icon" aria-label="Edit link" />}>
          <PencilIcon />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <PlusIcon data-icon="inline-start" />
          New link
        </DialogTrigger>
      )}
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Edit link' : 'Create link'}</DialogTitle>
            <DialogDescription>
              {isEdit ? 'Update the short code or destination.' : 'Choose a short code and where it should redirect.'}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={!!result?.fieldErrors?.shortCode}>
              <FieldLabel htmlFor="shortCode">Short code</FieldLabel>
              <Input
                id="shortCode"
                value={shortCode}
                onChange={(event) => setShortCode(event.target.value)}
                aria-invalid={!!result?.fieldErrors?.shortCode}
                required
              />
              <FieldError errors={result?.fieldErrors?.shortCode?.map((message) => ({ message }))} />
            </Field>
            <Field data-invalid={!!result?.fieldErrors?.destinationUrl}>
              <FieldLabel htmlFor="destinationUrl">Destination URL</FieldLabel>
              <Input
                id="destinationUrl"
                type="url"
                placeholder="https://example.com"
                value={destinationUrl}
                onChange={(event) => setDestinationUrl(event.target.value)}
                aria-invalid={!!result?.fieldErrors?.destinationUrl}
                required
              />
              <FieldError errors={result?.fieldErrors?.destinationUrl?.map((message) => ({ message }))} />
            </Field>
            {result?.error ? <FieldError>{result.error}</FieldError> : null}
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
