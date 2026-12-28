'use client';

import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { Template } from '@/lib/api/types';
import { templateLabels } from '@/lib/labels';
import { useTemplateActions, useTemplates } from './hooks';

export function Templates() {
  const templates = useTemplates();

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Textes des notifications</h1>
      <p className="text-muted">Variables : {'{name} {number} {resource} {date} {time} {reason}'}</p>
      {templates.isPending && <Loading />}
      {templates.error && <Failure error={templates.error} />}
      {templates.data?.map((template) => (
        <Form key={`${template.key}-${template.customized}`} template={template} />
      ))}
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
        <Field label="Objet" name="subject" defaultValue={template.subject} required />
        <label className="block space-y-1">
          <span className="block font-medium">Message</span>
          <textarea
            name="body"
            rows={5}
            className="w-full rounded-md border bg-background p-2"
            defaultValue={template.body}
            required
          />
        </label>
        {save.error && <Notice tone="error">{save.error.message}</Notice>}
        {save.isSuccess && <Notice tone="success">Enregistré.</Notice>}
        <div className="flex gap-2">
          <Button type="submit" disabled={save.isPending}>
            Enregistrer
          </Button>
          {template.customized && (
            <Button variant="secondary" onClick={() => reset.mutate(template.key)}>
              Texte d’origine
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
