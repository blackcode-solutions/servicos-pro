"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import Modal from "./modal";
import { createUserAction, updateUserAction } from "@/lib/actions";

type Category = { id: string; name: string };

type UserLike = {
  id?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  status?: string;
  headline?: string;
  category_id?: string;
};

const ROLE_OPTIONS: [string, string][] = [
  ["cliente", "Cliente"],
  ["prestador", "Prestador"],
  ["admin", "Administrador"],
];

export function NewUserButton({
  categories,
  defaultRole = "cliente",
  label = "Novo cadastro",
}: {
  categories: Category[];
  defaultRole?: string;
  label?: string;
}) {
  return (
    <Modal
      title="Novo cadastro"
      trigger={
        <button className="flex items-center gap-2 bg-accent text-white text-sm font-medium rounded-lg px-3 py-2 hover:opacity-90">
          <Plus size={14} /> {label}
        </button>
      }
    >
      {(close) => <UserForm categories={categories} defaultRole={defaultRole} onDone={close} />}
    </Modal>
  );
}

export function EditUserButton({
  user,
  categories,
  defaultRole,
}: {
  user: UserLike;
  categories: Category[];
  defaultRole?: string;
}) {
  return (
    <Modal
      title="Editar cadastro"
      trigger={
        <button type="button" title="Editar" className="text-ink-400 hover:text-accent transition-colors">
          <Pencil size={15} />
        </button>
      }
    >
      {(close) => <UserForm categories={categories} user={user} defaultRole={defaultRole} onDone={close} />}
    </Modal>
  );
}

function UserForm({
  categories,
  user,
  defaultRole = "cliente",
  onDone,
}: {
  categories: Category[];
  user?: UserLike;
  defaultRole?: string;
  onDone: () => void;
}) {
  const isEdit = Boolean(user?.id);
  const [role, setRole] = useState(defaultRole);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("role", role);

    startTransition(async () => {
      const res = isEdit && user?.id ? await updateUserAction(user.id, fd) : await createUserAction(fd);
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
      {!isEdit && (
        <div>
          <label className="text-xs font-medium text-ink-500">Tipo de cadastro</label>
          <div className="flex gap-2 mt-1">
            {ROLE_OPTIONS.map(([value, label]) => (
              <button
                type="button"
                key={value}
                onClick={() => setRole(value)}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                  role === value ? "bg-accent text-white border-accent" : "border-surface-border text-ink-700 hover:bg-surface"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <Field label="Nome completo" name="full_name" defaultValue={user?.full_name} required />
      <Field label="E-mail" name="email" type="email" defaultValue={user?.email} required disabled={isEdit} />
      {!isEdit && (
        <Field
          label="Senha inicial"
          name="password"
          type="password"
          placeholder="Deixe em branco para gerar automaticamente"
        />
      )}
      <Field label="Telefone" name="phone" defaultValue={user?.phone} placeholder="(11) 99999-0000" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Cidade" name="city" defaultValue={user?.city} />
        <Field label="Estado" name="state" defaultValue={user?.state} placeholder="SP" />
      </div>
      <div>
        <label className="text-xs font-medium text-ink-500">Status</label>
        <select
          name="status"
          defaultValue={user?.status || "ativo"}
          className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="ativo">Ativo</option>
          <option value="pendente">Pendente</option>
          <option value="bloqueado">Bloqueado</option>
          <option value="inativo">Inativo</option>
        </select>
      </div>

      {role === "prestador" && (
        <div className="space-y-4 border-t border-surface-border pt-4">
          <p className="text-xs font-semibold text-ink-500 uppercase tracking-wide">Dados profissionais</p>
          <Field
            label="Título profissional"
            name="headline"
            defaultValue={user?.headline}
            placeholder="Ex: Eletricista Predial"
          />
          <div>
            <label className="text-xs font-medium text-ink-500">Categoria</label>
            <select
              name="category_id"
              defaultValue={user?.category_id || ""}
              className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="">Selecione...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {error ? <p className="text-sm text-bad">{error}</p> : null}

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onDone}
          className="px-3 py-2 text-sm text-ink-500 rounded-lg hover:bg-surface"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 text-sm font-medium text-white bg-accent rounded-lg disabled:opacity-60 hover:opacity-90"
        >
          {pending ? "Salvando..." : isEdit ? "Salvar alterações" : "Cadastrar"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  placeholder,
  disabled,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}): ReactNode {
  return (
    <div>
      <label className="text-xs font-medium text-ink-500">{label}</label>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        disabled={disabled}
        className="mt-1 w-full border border-surface-border rounded-lg px-3 py-2 text-sm disabled:bg-surface disabled:text-ink-400"
      />
    </div>
  );
}
