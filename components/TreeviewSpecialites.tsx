"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronDown, Plus, Pencil, Trash2, Lock } from "lucide-react";
import Modal from "./modal";
import { createSpecialtyAction, updateSpecialtyAction, deleteSpecialtyAction } from "@/lib/actions";

type Specialty = {
  id: string;
  category_id: string;
  name: string;
  is_active: boolean;
  usageCount: number;
  providerUsage: number;
};

type CategoryNode = {
  id: string;
  name: string;
  specialties: Specialty[];
};

export default function SpecialtyTree({ categories }: { categories: CategoryNode[] }) {
  // todas as categorias começam expandidas — é uma tela de gestão, não de
  // navegação, então faz mais sentido já mostrar tudo de cara.
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(categories.map((c) => c.id)));

  function toggle(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (categories.length === 0) {
    return <p className="px-5 py-6 text-sm text-ink-400">Nenhuma categoria cadastrada ainda.</p>;
  }

  return (
    <div className="divide-y divide-surface-border">
      {categories.map((cat) => {
        const isOpen = openIds.has(cat.id);
        return (
          <div key={cat.id}>
            <button
              type="button"
              onClick={() => toggle(cat.id)}
              className="w-full flex items-center gap-2 px-5 py-3 text-left hover:bg-surface transition-colors"
            >
              {isOpen ? (
                <ChevronDown size={15} className="text-ink-400 shrink-0" />
              ) : (
                <ChevronRight size={15} className="text-ink-400 shrink-0" />
              )}
              <span className="font-medium text-ink-900">{cat.name}</span>
              <span className="text-xs text-ink-300">
                ({cat.specialties.length} especialidade{cat.specialties.length !== 1 ? "s" : ""})
              </span>
            </button>

            {isOpen && (
              <div className="pb-3 pl-9 pr-5">
                {cat.specialties.length === 0 ? (
                  <p className="text-sm text-ink-400 py-2">Nenhuma especialidade cadastrada nessa categoria.</p>
                ) : (
                  <ul className="divide-y divide-surface-border/60">
                    {cat.specialties.map((s) => (
                      <SpecialtyRow key={s.id} specialty={s} />
                    ))}
                  </ul>
                )}
                <NewSpecialtyButton categoryId={cat.id} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function SpecialtyRow({ specialty }: { specialty: Specialty }) {
  const canDelete = specialty.usageCount === 0;

  return (
    <li className="flex items-center gap-3 py-2">
      <span className={`flex-1 text-sm ${specialty.is_active ? "text-ink-700" : "text-ink-300 line-through"}`}>
        {specialty.name}
      </span>

      {specialty.usageCount > 0 && (
        <span className="text-xs text-ink-500 bg-surface rounded-full px-2 py-0.5 whitespace-nowrap">
          {specialty.usageCount} vínculo{specialty.usageCount > 1 ? "s" : ""}
        </span>
      )}

      <EditSpecialtyButton specialty={specialty} />

      {canDelete ? (
        <DeleteSpecialtyButton id={specialty.id} name={specialty.name} />
      ) : (
        <span
          title="Não é possível excluir: existem registros vinculados a essa especialidade (prestadores, preços ou solicitações)"
          className="text-ink-200 cursor-not-allowed"
        >
          <Lock size={14} />
        </span>
      )}
    </li>
  );
}

function NewSpecialtyButton({ categoryId }: { categoryId: string }) {
  return (
    <Modal
      title="Nova especialidade"
      trigger={
        <button className="mt-2 flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
          <Plus size={13} /> Nova especialidade
        </button>
      }
    >
      {(close) => <SpecialtyForm categoryId={categoryId} onDone={close} />}
    </Modal>
  );
}

function EditSpecialtyButton({ specialty }: { specialty: Specialty }) {
  return (
    <Modal
      title="Editar especialidade"
      trigger={
        <button type="button" title="Editar" className="text-ink-400 hover:text-accent transition-colors">
          <Pencil size={14} />
        </button>
      }
    >
      {(close) => <SpecialtyForm specialty={specialty} categoryId={specialty.category_id} onDone={close} />}
    </Modal>
  );
}

function SpecialtyForm({
  specialty,
  categoryId,
  onDone,
}: {
  specialty?: Specialty;
  categoryId: string;
  onDone: () => void;
}) {
  const isEdit = Boolean(specialty?.id);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("category_id", categoryId);

    startTransition(async () => {
      const res =
        isEdit && specialty?.id ? await updateSpecialtyAction(specialty.id, fd) : await createSpecialtyAction(fd);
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
        <label className="text-xs font-medium text-ink-500">Nome da especialidade</label>
        <input
          name="name"
          defaultValue={specialty?.name}
          required
          autoFocus
          placeholder="Ex: Instalação elétrica"
          className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input type="checkbox" name="is_active" defaultChecked={specialty?.is_active !== false} />
        Especialidade ativa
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
          {pending ? "Salvando..." : isEdit ? "Salvar alterações" : "Criar especialidade"}
        </button>
      </div>
    </form>
  );
}

function DeleteSpecialtyButton({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    if (!window.confirm(`Excluir a especialidade "${name}"? Essa ação não pode ser desfeita.`)) return;
    startTransition(async () => {
      const res = await deleteSpecialtyAction(id);
      if (res?.error) {
        window.alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      title="Excluir"
      className="text-ink-400 hover:text-bad disabled:opacity-50 transition-colors"
    >
      <Trash2 size={14} />
    </button>
  );
}