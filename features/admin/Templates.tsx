'use client';

import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { Template } from '@/lib/api/types';
import { templateLabels } from '@/lib/labels';
import { useTemplateActions, useTemplates } from './hooks';
import { fill, t } from '@/lib/i18n';

export function Templates() {
  const templates = useTemplates();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.templates.title}</h1>
      <p className="text-muted">
        {fill(t.templates.variables, { list: '{name} {number} {resource} {date} {time} {reason}' })}
      </p>
      {templates.isPending && <Loading />}
      {templates.error && <Failure error={templates.error} />}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {templates.data?.map((template) => (
          <Form key={`${template.key}-${template.customized}`} template={template} />
        ))}
      </div>
    </div>
  );
}

function Form({ template }: { template: Template }) {
  const { save, reset } = useTemplateActions();

  return (
    <Card>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          save.mutate({ key: template.key, subject: String(data.get('subject')), body: String(data.get('body')) });
        }}
      >
        <h2 className="font-bold">{templateLabels[template.key] ?? template.key}</h2>
        <Field label={t.templates.subject} name="subject" defaultValue={template.subject} required />
        <label className="block space-y-1">
          <span className="block font-medium">{t.templates.body}</span>
          <textarea
            name="body"
            placeholder={t.placeholders.message}
            rows={5}
            className="w-full rounded-md border bg-background p-2"
            defaultValue={template.body}
            required
          />
        </label>
        {save.error && <Notice tone="error">{save.error.message}</Notice>}
        {save.isSuccess && <Notice tone="success">{t.common.saved}</Notice>}
        <div className="flex gap-2">
          <Button type="submit" disabled={save.isPending}>
            {t.common.save}
          </Button>
          {template.customized && (
            <Button variant="secondary" onClick={() => reset.mutate(template.key)}>
              {t.templates.original}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
