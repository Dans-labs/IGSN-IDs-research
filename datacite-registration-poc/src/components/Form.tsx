import { createFormHook } from '@tanstack/react-form'
import type { AnyFieldApi } from '@tanstack/react-form'
import { FormButton } from '#/components/Buttons'
import { m } from '#/paraglide/messages'
import { payloadSchema, schema, toGeoLocations } from '#/helpers/igsnSchema'
import { useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { registerIgsn } from '#/api/igsn.functions'
import { fieldContext, formContext } from '#/components/form-context'
import { FormTextField, TypeAheadField } from '#/components/Input'
import { useRor } from '#/hooks/typeahead'
import GeoField from '#/components/GeoField'
import type { GeoFeature } from '#/components/GeoField'
import { Toast } from '@base-ui/react/toast'

const { useAppForm } = createFormHook({
  fieldComponents: {
    TextField: FormTextField,
    TypeAhead: TypeAheadField,
    GeoField,
  },
  formComponents: { FormButton },
  fieldContext,
  formContext,
})

export default function Form() {
  const register = useServerFn(registerIgsn)
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof register>
  > | null>(null)
  const [error, setError] = useState<string | null>(null)
  const toastManager = Toast.useToastManager()

  const form = useAppForm({
    defaultValues: {
      url: '',
      creators: [{ name: '', affiliation: '' }],
      titles: [{ title: '' }],
      publisher: { name: '', identifier: '' },
      publicationYear: new Date().getFullYear(),
      geoLocations: [] as Array<GeoFeature>,
    },
    validators: {
      onChange: schema,
    },
    onSubmitInvalid: ({ value, formApi }) => {
      console.log('submit blocked', {
        value,
        formErrors: formApi.state.errors,
        fieldErrors: formApi.state.fieldMeta,
      })
      toastManager.add({
        title: m.errorSubmitting(),
        description: m.errorSubmittingReason({
          formErrors: formApi.state.errors,
          fieldErrors: formApi.state.fieldMeta,
        }),
        type: 'error',
      })
    },
    onSubmit: async ({ value }) => {
      setError(null)
      setResult(null)
      try {
        const { geoLocations, ...rest } = schema.parse(value)
        const payload = payloadSchema.parse({
          ...rest,
          geoLocations: toGeoLocations(geoLocations),
        })
        const response = await register({ data: payload })
        setResult(response)
        console.log(response)
        toastManager.add({
          title: m.success({ id: response?.data.id ?? '' }),
          type: 'success',
        })
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong')
      }
    },
  })

  const sections = [
    { value: 'essential', label: 'Essential data', component: EssentialData },
    {
      value: 'additional',
      label: 'Additional data',
      component: AdditionalData,
    },
  ]

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        form.handleSubmit()
      }}
      className="flex flex-col gap-2 max-w-xl"
    >
      <h1>{m.registerAnIGSN()}</h1>

      <div className="max-w-xl w-lg">
        {sections.map((s) => (
          <div
            className="mb-4 pt-2 border-t border-gray-200 flex flex-col gap-2"
            key={s.value}
          >
            <h2>{s.label}</h2>
            <s.component form={form} />
          </div>
        ))}
      </div>

      <form.AppForm>
        <form.FormButton type="submit" text={m.submit()} />
      </form.AppForm>

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      {result && (
        <p className="text-green-500">
          {m.success({ id: result.data.id })}
          <a
            href={`https://doi.test.datacite.org/dois/${encodeURIComponent(result.data.id)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-blue-500 underline"
          >
            View
          </a>
        </p>
      )}
    </form>
  )
}

type FieldConfig = {
  name: SimpleMessageKey
  type: 'TextField' // key of fieldComponents in createFormHook
}

type SimpleMessageKey = {
  [K in keyof typeof m]: {} extends Parameters<(typeof m)[K]>[0] ? K : never
}[keyof typeof m]

type AppFormLike = {
  AppField: ComponentType<{
    name: any
    children: (field: any) => ReactNode
  }>
  setFieldValue: (name: any, value: any) => void
}

function FieldArray({
  form,
  title,
  field,
  fieldConfig,
}: {
  form: AppFormLike
  title: string
  field: AnyFieldApi
  fieldConfig: Array<FieldConfig>
}) {
  const items = field.state.value as Array<Record<string, string>>

  return (
    <div className="mb-2">
      <h3>{title}</h3>
      {items.map((_, i) => (
        <div key={i} className="border border-gray-200 rounded-sm p-2 mb-2">
          {fieldConfig.map((config) => (
            <form.AppField
              key={config.name}
              name={`${field.name}[${i}].${config.name}`}
            >
              {(subField) => {
                const Component = subField[config.type]
                return <Component label={`${m[config.name]()} ${i + 1}`} />
              }}
            </form.AppField>
          ))}
          {i > 0 && (
            <FormButton
              onClick={() => field.removeValue(i)}
              type="button"
              text={m.remove()}
              className="mt-2"
            />
          )}
        </div>
      ))}
      <FormButton
        onClick={() =>
          field.pushValue(
            Object.fromEntries(fieldConfig.map((c) => [c.name, ''])),
          )
        }
        type="button"
        text={m.addMore()}
      />
    </div>
  )
}

function EssentialData({ form }: { form: AppFormLike }) {
  return (
    <>
      <form.AppField name="url">
        {(field) => <field.TextField label={m.url()} type="url" />}
      </form.AppField>

      <form.AppField name="creators">
        {(field) => (
          <FieldArray
            form={form}
            title={m.creators()}
            field={field}
            fieldConfig={[
              { name: 'name', type: 'TextField' },
              { name: 'affiliation', type: 'TextField' },
            ]}
          />
        )}
      </form.AppField>

      <form.AppField name="titles">
        {(field) => (
          <FieldArray
            form={form}
            title={m.titles()}
            field={field}
            fieldConfig={[{ name: 'title', type: 'TextField' }]}
          />
        )}
      </form.AppField>

      <form.AppField name="publisher.name">
        {(field) => (
          <field.TypeAhead
            label={`${m.publisher()} ${m.name()}`}
            useTypeAhead={useRor}
            onItemSelect={(item: { value: string } | null) =>
              form.setFieldValue('publisher.identifier', item?.value ?? '')
            }
            valueSelector="label"
          />
        )}
      </form.AppField>

      <form.AppField name="publisher.identifier">
        {(field) => (
          <field.TextField
            label={`${m.publisher()} ${m.identifier()}`}
            placeholder="ROR identifier"
            disabled
          />
        )}
      </form.AppField>

      <form.AppField name="publicationYear">
        {(field) => (
          <field.TextField label={m.publicationYear()} type="number" />
        )}
      </form.AppField>
    </>
  )
}

function AdditionalData({ form }: { form: AppFormLike }) {
  return (
    <>
      <form.AppField name="geoLocations">
        {(field) => <field.GeoField label="Locations" />}
      </form.AppField>
    </>
  )
}
