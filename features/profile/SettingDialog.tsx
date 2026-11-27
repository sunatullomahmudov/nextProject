"use client";

import { useState } from "react";
import { UserRound, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import Profile from "./Profile";
import ChangePassword from "./ChangePassword";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [tab, setTab] = useState("profile");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-0 sm:max-w-4xl">
        <div className="flex flex-col md:flex-row">
          <aside className="shrink-0 border-b border-current/10 p-5 md:w-52 md:border-r md:border-b-0">
            <DialogTitle className="text-xl font-semibold">Settings</DialogTitle>
            <DialogDescription className="mt-1 text-xs">Manage your account</DialogDescription>

            <p className="mb-3 mt-8 text-xs font-medium text-stone-500">ACCOUNT</p>

            <nav className="flex gap-2 md:flex-col">
              <button type="button" onClick={() => setTab("profile")} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${tab === "profile" ? "bg-orange-500/10 text-orange-600" : "text-stone-500"}`}>
                <UserRound size={18} />
                My profile
              </button>

              <button type="button" onClick={() => setTab("security")} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${tab === "security" ? "bg-orange-500/10 text-orange-600" : "text-stone-500"}`}>
                <ShieldCheck size={18} />
                Security
              </button>
            </nav>
          </aside>

          <div className="flex-1 p-6">
            {tab === "profile" && <Profile />}
            {tab === "security" && <ChangePassword />}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}