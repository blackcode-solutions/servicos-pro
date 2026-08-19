"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import Modal from "./modal";
import { createCategoryAction, updateCategoryAction } from "@/lib/actions";

type CategoryLike = {
  id?: string;
  name?: string;
  description?: string;
  icon?: string;
  sort_order?: number;
  status?: string;
  is_active?: boolean;
};

export function NewCategoryButton() {
  return (
    <Modal
      title="Nova categoria"
      trigger={
        <button className="flex items-center gap-2 bg-accent text-white text-sm font-medium rounded-lg px-3 py-2 hover:opacity-90">
          <Plus size={14} /> Nova categoria
        </button>
      }
    >
      {(close) => <CategoryForm onDone={close} />}
    </Modal>
  );
}

export function EditCategoryButton({ category }: { category: CategoryLike }) {
  return (
    <Modal
      title="Editar categoria"
      trigger={
        <button type="button" title="Editar" className="text-ink-400 hover:text-accent transition-colors">
          <Pencil size={15} />
        </button>
      }
    >
      {(close) => <CategoryForm category={category} onDone={close} />}
    </Modal>
  );
}

function CategoryForm({ category, onDone }: { category?: CategoryLike; onDone: () => void }) {
  const isEdit = Boolean(category?.id);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const isActiveDefault = category
    ? category.status
      ? category.status === "ativo"
      : category.is_active !== false
    : true;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const res =
        isEdit && category?.id ? await updateCategoryAction(category.id, fd) : await createCategoryAction(fd);
      if (res?.error) {
        setError(res.error);
        return;
      }
      router.refresh();
      onDone();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-medium text-ink-500">Nome da categoria</label>
        <input
          name="name"
          defaultValue={category?.name}
          required
          placeholder="Ex: Casa, Automotivo, Tecnologia..."
          className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="text-xs font-medium text-ink-500">Descrição</label>
        <textarea
          name="description"
          defaultValue={category?.description}
          rows={3}
          placeholder="Breve descrição da categoria"
          className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-ink-500">Ícone (lucide-react)</label>
          <input
            name="icon"
            defaultValue={category?.icon}
            placeholder="Ex: home, car, cpu..."
            className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-ink-500">Ordem de exibição</label>
          <input
            name="sort_order"
            type="number"
            min="0"
            defaultValue={category?.sort_order ?? 0}
            className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input type="checkbox" name="is_active" defaultChecked={isActiveDefault} />
        Categoria ativa
      </label>

      {error ? <p className="text-sm text-bad">{error}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onDone} className="px-3 py-2 text-sm text-ink-500 rounded-lg hover:bg-surface">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 text-sm font-medium text-white bg-accent rounded-lg disabled:opacity-60 hover:opacity-90"
        >
          {pending ? "Salvando..." : isEdit ? "Salvar alterações" : "Criar categoria"}
        </button>
      </div>
    </form>
  );
}
