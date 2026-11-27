import { Avatar, Button } from "@mui/material";
import { memberRoles, type MemberRole, type WorkspaceMember } from "./api";

interface MemberRowProps {
  member: WorkspaceMember;
  canManage: boolean;
  disabled: boolean;
  onChangeRole: (role: MemberRole) => void;
  onRemove: () => void;
}

export default function MemberRow({ member, canManage, disabled, onChangeRole, onRemove }: MemberRowProps) {
  const { user, role } = member;

  return (
    <li className="member-row flex flex-wrap items-center gap-3 px-4 py-3">
      <Avatar src={user.avatar_url ?? undefined} className="size-9 bg-orange-50 text-sm text-orange-800">
        {user.display_name.slice(0, 2).toUpperCase()}
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium">{user.display_name}</p>
        <p className="break-all text-xs text-muted-foreground">{user.email}</p>
      </div>
      {canManage ? (
        <div className="flex items-center gap-2 max-sm:w-full">
          <select
            aria-label={`Role for ${user.display_name}`}
            value={role}
            disabled={disabled}
            onChange={(event) => {
              const nextRole = memberRoles.find((option) => option === event.target.value);
              if (nextRole && nextRole !== role) onChangeRole(nextRole);
            }}
            className="rounded-md border border-border bg-background px-2 py-1 text-sm"
          >
            {memberRoles.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <Button color="error" size="small" className="normal-case" disabled={disabled} onClick={onRemove}>
            Remove
          </Button>
        </div>
      ) : (
        <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{role}</span>
      )}
    </li>
  );
}
