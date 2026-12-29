"use client";

import { useActionState, useState, useTransition } from "react";
import { toast } from "sonner";
import { Ban, UserPlus } from "lucide-react";
import type { AdminUser } from "@/app/admin/users/page";
import { ROLE_LABELS, ROLES, type Role } from "@/lib/auth";
import {
  createUserAction,
  revokeUserSessionsAction,
  setUserRoleAction,
  type UsersState,
} from "@/lib/actions/users";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function UsersPanel({ users }: { users: AdminUser[] }) {
  return (
    <div className="flex flex-col gap-6">
      <CreateUserDialog />
      <UsersTable users={users} />
    </div>
  );
}

function CreateUserDialog() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<UsersState, FormData>(
    createUserAction,
    {}
  );

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next && state.success) {
      toast.success(state.success);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="self-start">
          <UserPlus className="size-4" /> Adicionar pessoa
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={formAction} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Adicionar pessoa</DialogTitle>
            <DialogDescription>
              A pessoa poderá entrar com o e-mail e a senha definidos aqui.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="new-name">Nome</Label>
            <Input id="new-name" name="name" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-email">E-mail</Label>
            <Input id="new-email" name="email" type="email" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">Senha inicial (mín. 8)</Label>
            <Input
              id="new-password"
              name="password"
              type="text"
              minLength={8}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Permissão</Label>
            <Select name="role" defaultValue="readWrite">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="readWrite">{ROLE_LABELS.readWrite}</SelectItem>
                <SelectItem value="readOnly">{ROLE_LABELS.readOnly}</SelectItem>
                <SelectItem value="admin">{ROLE_LABELS.admin}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {state.error ? (
            <p className="text-sm text-destructive">{state.error}</p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Criando..." : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UsersTable({ users }: { users: AdminUser[] }) {
  const [roleState, roleAction] = useActionState<UsersState, FormData>(
    setUserRoleAction,
    {}
  );
  const [revokeState, revokeAction] = useActionState<UsersState, FormData>(
    revokeUserSessionsAction,
    {}
  );

  const lastMessage = roleState.error ?? revokeState.error;
  const lastSuccess = roleState.success ?? revokeState.success;

  return (
    <div className="flex flex-col gap-3">
      {lastMessage ? (
        <p className="text-sm text-destructive">{lastMessage}</p>
      ) : lastSuccess ? (
        <p className="text-sm text-emerald-600">{lastSuccess}</p>
      ) : null}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Permissão</TableHead>
              <TableHead className="text-right">Sessões</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <RoleSelect
                    userId={user.id}
                    role={user.role}
                    roleAction={roleAction}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <form action={revokeAction} className="inline">
                    <input type="hidden" name="userId" value={user.id} />
                    <Button type="submit" variant="outline" size="sm">
                      <Ban className="size-4" /> Revogar
                    </Button>
                  </form>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">
        Revogar sessões força a pessoa a fazer login novamente.
      </p>
    </div>
  );
}

function RoleSelect({
  userId,
  role,
  roleAction,
}: {
  userId: string;
  role: string;
  roleAction: (formData: FormData) => void;
}) {
  const current = (ROLES as readonly string[]).includes(role)
    ? (role as Role)
    : "readOnly";
  const [value, setValue] = useState<Role>(current);
  const [pending, startTransition] = useTransition();

  function change(next: string) {
    setValue(next as Role);
    const formData = new FormData();
    formData.set("userId", userId);
    formData.set("role", next);
    startTransition(() => {
      roleAction(formData);
    });
  }

  return (
    <Select value={value} onValueChange={change} disabled={pending}>
      <SelectTrigger className="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ROLES.map((r) => (
          <SelectItem key={r} value={r}>
            {ROLE_LABELS[r]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
