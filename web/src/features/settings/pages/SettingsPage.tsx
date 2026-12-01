import { useState } from 'react';
import { toast } from 'sonner';
import { SelectItem, Input, Chip } from '@heroui/react';
import { AppSelect } from '@/core/components/AppSelect';
import { PageHeader } from '@/core/components/PageHeader';
import { useAuthStore } from '@/core/store/authStore';
import { REGIONAL_GROUPS, ROLE_LABELS, canReloadBudget } from '@/core/config/access';
import { isDemoRoleEnabled } from '@/core/config/constants';

// BOARD (Junta General) is hidden from the demo switcher for now.
const DEMO_ROLES: { value: string; label: string }[] = [
  'ADMIN',
  'MANAGER',
  'RETAIL',
  'NEW_CHANNELS',
  'DISTRIBUTION',
  'SELLER',
].map((value) => ({ value, label: ROLE_LABELS[value] ?? value }));

function DemoRoleSwitcher() {
  const user = useAuthStore((s) => s.user);
  const setDemoRole = useAuthStore((s) => s.setDemoRole);
  const [role, setRole] = useState<string>(user?.dynaRole ?? 'MANAGER');
  const [scope, setScope] = useState<string>(user?.scope ?? '');

  const needsGroup = role === 'DISTRIBUTION';
  const needsSeller = role === 'SELLER';

  const apply = (nextRole: string, nextScope: string) => {
    const scoped = nextRole === 'DISTRIBUTION' || nextRole === 'SELLER';
    setDemoRole(nextRole, scoped ? nextScope.trim() || null : null);
    toast.success(`Rol de demo aplicado: ${DEMO_ROLES.find((r) => r.value === nextRole)?.label ?? nextRole}`);
  };

  return (
    <div className="border border-amber-300 bg-amber-50/50 rounded-lg p-4 sm:p-6 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-sm font-semibold text-zinc-700">Simulador de roles (demo)</h2>
        <Chip size="sm" color="warning" variant="flat">solo demo</Chip>
      </div>
      <p className="text-xs text-zinc-500 mb-4">
        Cambia tu rol temporalmente para ver cómo cambian el menú, la temporalidad, los años,
        la descarga de Excel y el recorte de datos. Se aplica solo en tu sesión.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
        <AppSelect
          label="Rol"
          className="max-w-xs"
          selectedKeys={[role]}
          onSelectionChange={(keys) => {
            const v = Array.from(keys)[0] as string;
            if (v) { setRole(v); setScope(''); apply(v, ''); }
          }}
        >
          {DEMO_ROLES.map((r) => (
            <SelectItem key={r.value}>{r.label}</SelectItem>
          ))}
        </AppSelect>

        {needsGroup && (
          <AppSelect
            label="Grupo regional"
            className="max-w-xs"
            selectedKeys={scope ? [scope] : []}
            onSelectionChange={(keys) => {
              const g = (Array.from(keys)[0] as string) ?? '';
              setScope(g);
              apply(role, g);
            }}
          >
            {Object.keys(REGIONAL_GROUPS).map((g) => (
              <SelectItem key={g}>{`Grupo ${g} (${REGIONAL_GROUPS[g]!.join(', ')})`}</SelectItem>
            ))}
          </AppSelect>
        )}

        {needsSeller && (
          <Input
            label="seller_id"
            variant="bordered"
            className="max-w-xs"
            placeholder="Código de vendedor"
            value={scope}
            onValueChange={setScope}
            onBlur={() => apply(role, scope)}
            onKeyDown={(e) => { if (e.key === 'Enter') apply(role, scope); }}
          />
        )}
      </div>

      <p className="text-xs text-zinc-400 mt-3">
        Rol activo: <span className="font-medium">{user?.dynaRole ?? '—'}</span>
        {user?.scope ? ` · scope: ${user.scope}` : ''}
      </p>
    </div>
  );
}

export function SettingsPage() {
  const canReload = useAuthStore((s) => canReloadBudget(s.user?.dynaRole, s.user?.role));

  return (
    <div>
      <PageHeader title="Configuración" showDateFilter={false} />

      {isDemoRoleEnabled() && <DemoRoleSwitcher />}

      {canReload && (
        <div className="border border-zinc-200 rounded-lg p-4 sm:p-6">
          <h2 className="text-sm font-semibold text-zinc-700 mb-1">Presupuesto</h2>
          <p className="text-xs text-zinc-500 mb-4">
            Recarga los datos de presupuesto desde la fuente de datos. Úsalo cuando se hayan
            actualizado los archivos de presupuesto y quieras reflejar los cambios en los informes.
          </p>
          <button
            className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
            onClick={() =>
              toast('Se ha iniciado la tarea, en unos minutos se recargará el presupuesto')
            }
          >
            Recargar presupuesto
          </button>
        </div>
      )}
    </div>
  );
}
