"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import Modal from "./modal";
import { createPlanAction, updatePlanAction } from "@/lib/actions";

type PlanLike = {
  id?: string;
  name?: string;
  billing?: string;
  price?: number;
  commissionPct?: number;
  commission_pct?: number;
  maxRequests?: number | null;
  max_requests?: number | null;
  priorityLevel?: number;
  priority_level?: number;
  status?: string;
  is_active?: boolean;
};

export function NewPlanButton() {
  return (
    <Modal
      title="Novo plano"
      trigger={
        <button className="flex items-center gap-2 bg-accent text-white text-sm font-medium rounded-lg px-3 py-2 hover:opacity-90">
          <Plus size={14} /> Novo plano
        </button>
      }
    >
      {(close) => <PlanForm onDone={close} />}
    </Modal>
  );
}

export function EditPlanButton({ plan }: { plan: PlanLike }) {
  return (
    <Modal
      title="Editar plano"
      trigger={
        <button type="button" title="Editar" className="text-ink-400 hover:text-accent transition-colors">
          <Pencil size={15} />
        </button>
      }
    >
      {(close) => <PlanForm plan={plan} onDone={close} />}
    </Modal>
  );
}

function PlanForm({ plan, onDone }: { plan?: PlanLike; onDone: () => void }) {
  const isEdit = Boolean(plan?.id);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const isActiveDefault = plan ? (plan.status ? plan.status === "ativo" : plan.is_active !== false) : true;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = isEdit && plan?.id ? await updatePlanAction(plan.id, fd) : await createPlanAction(fd);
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
        <label className="text-xs font-medium text-ink-500">Nome do plano</label>
        <input
          name="name"
          defaultValue={plan?.name}
          required
          className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-ink-500">Cobrança</label>
          <select
            name="billing"
            defaultValue={plan?.billing || "mensal"}
            className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="gratuito">Gratuito</option>
            <option value="mensal">Mensal</option>
            <option value="anual">Anual</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-ink-500">Preço (R$)</label>
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={plan?.price ?? 0}
            required
            className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-ink-500">Comissão da plataforma (%)</label>
          <input
            name="commission_pct"
            type="number"
            step="0.1"
            min="0"
            max="100"
            defaultValue={plan?.commissionPct ?? plan?.commission_pct ?? 0}
            required
            className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-ink-500">Limite de solicitações/mês</label>
          <input
            name="max_requests"
            type="number"
            min="0"
            defaultValue={plan?.maxRequests ?? plan?.max_requests ?? ""}
            placeholder="Ilimitado"
            className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-ink-500">Prioridade na busca (0 a 5)</label>
        <input
          name="priority_level"
          type="number"
          min="0"
          max="5"
          defaultValue={plan?.priorityLevel ?? plan?.priority_level ?? 0}
          className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input type="checkbox" name="is_active" defaultChecked={isActiveDefault} />
        Plano ativo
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
          {pending ? "Salvando..." : isEdit ? "Salvar alterações" : "Criar plano"}
        </button>
      </div>
    </form>
  );
}
