import { PageHeader } from "@/components/ui/PageHeader";
import { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { EfeitosNatalToggle } from "@/natal/EfeitosNatalToggle";
import { EfeitosSummerToggle } from "@/summer/EfeitosSummerToggle";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import AvatarUpload from "@/components/AvatarUpload";
import { Loader2, Save, Lock, User, Mail, Phone, Volume2, PartyPopper, Upload, CreditCard, BadgeCheck, Wrench, Bell, Plug, Settings, type LucideIcon } from "lucide-react";
import NotificationPreferences from "@/components/notifications/NotificationPreferences";
import MetaAdsSettings from "@/components/marketing/MetaAdsSettings";
import MetaAudiencesCard from "@/components/marketing/MetaAudiencesCard";
import RoletaCampanhasPanel from "@/components/settings/RoletaCampanhasPanel";
import IntegracoesSection from "@/components/settings/IntegracoesSection";
import { useUserRole } from "@/hooks/useUserRole";
import { getSoundEnabled, setSoundEnabled, getCelebrationEnabled, setCelebrationEnabled } from "@/lib/celebrations";
import { emitProfileUpdated } from "@/lib/profileEvents";


/** Seções das Configurações — estado sempre na URL (`?secao=`). */
type ConfigSectionId = "perfil" | "notificacoes" | "integracoes" | "sistema";

const CONFIG_SECTIONS: { id: ConfigSectionId; label: string; icon: LucideIcon; adminOnly?: boolean }[] = [
  { id: "perfil", label: "Perfil", icon: User },
  { id: "notificacoes", label: "Notificações", icon: Bell },
  { id: "integracoes", label: "Integrações", icon: Plug },
  { id: "sistema", label: "Sistema", icon: Wrench, adminOnly: true },
];

function isConfigSection(v: string | null): v is ConfigSectionId {
  return !!v && CONFIG_SECTIONS.some((s) => s.id === v);
}

export default function Configuracoes() {
  const { user } = useAuth();
  const { isAdmin, isDiretor } = useUserRole();
  const [params, setParams] = useSearchParams();
  const rawSecao = params.get("secao");
  const secao: ConfigSectionId = isConfigSection(rawSecao) ? rawSecao : "perfil";
  const selecionar = useCallback(
    (id: ConfigSectionId) => {
      const next = new URLSearchParams(params);
      next.set("secao", id);
      setParams(next, { replace: true });
    },
    [params, setParams]
  );
  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [uploadingGlb, setUploadingGlb] = useState(false);

  const pngInputRef = useRef<HTMLInputElement>(null);

  // Profile fields
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cargo, setCargo] = useState("");
  const [cpf, setCpf] = useState("");
  const [creci, setCreci] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Experience preferences (local state to force re-render)
  const [soundOn, setSoundOn] = useState(() => getSoundEnabled());
  const [celebrationOn, setCelebrationOn] = useState(() => getCelebrationEnabled());

  useEffect(() => {
    if (!user) return;
    loadProfile();
  }, [user]);

  async function loadProfile() {
    if (!user) return;
    setLoading(true);
    const { data: rows, error } = await supabase.rpc("get_my_profile_full");
    const data = Array.isArray(rows) ? rows[0] : rows;

    if (error) {
      console.error("Erro ao carregar perfil:", error);
    }

    if (data) {
      setNome(data.nome || "");
      setEmail(data.email || user.email || "");
      setTelefone(data.telefone || "");
      setCargo(data.cargo || "");
      setCpf(data.cpf || "");
      setCreci(data.creci || "");
      setAvatarUrl(data.avatar_url);
      setAvatarPreviewUrl(data.avatar_preview_url);
    }
    setLoading(false);
  }

  async function handlePngUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem válida");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 5MB");
      return;
    }

    setUploadingGlb(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const filePath = `${user.id}/avatar.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const urlWithBust = `${publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          avatar_url: urlWithBust,
          avatar_preview_url: urlWithBust,
          avatar_updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      setAvatarUrl(urlWithBust);
      setAvatarPreviewUrl(urlWithBust);
      emitProfileUpdated();
      toast.success("Avatar atualizado! 🎨");
    } catch (err: any) {
      console.error("PNG upload error:", err);
      toast.error("Erro ao enviar avatar: " + (err.message || "tente novamente"));
    } finally {
      setUploadingGlb(false);
      if (pngInputRef.current) pngInputRef.current.value = "";
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        nome: nome.trim(),
        telefone: telefone.trim(),
        cpf: cpf.trim() || null,
        creci: creci.trim() || null,
      })
      .eq("user_id", user.id);

    if (error) {
      toast.error("Erro ao salvar perfil: " + error.message);
    } else {
      toast.success("Perfil atualizado com sucesso!");
    }
    setSaving(false);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      toast.error("Preencha todos os campos de senha.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("A nova senha deve ter no mínimo 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("As senhas não coincidem.");
      return;
    }

    setChangingPassword(true);

    const { error } = await (supabase.auth as any).updateUser({ password: newPassword });

    if (error) {
      toast.error("Erro ao trocar senha: " + error.message);
    } else {
      toast.success("Senha alterada com sucesso!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
    setChangingPassword(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader title="Configurações" subtitle="Perfil, notificações, integrações e ferramentas de sistema" icon={<Settings size={18} strokeWidth={1.5} />} />

      <nav
        aria-label="Seções das Configurações"
        className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl border border-border bg-muted/70 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {CONFIG_SECTIONS.filter((s) => !s.adminOnly || isAdmin).map((s) => {
          const Icon = s.icon;
          const active = s.id === secao;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => selecionar(s.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-all",
                active
                  ? "bg-card font-semibold text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
              {s.label}
            </button>
          );
        })}
      </nav>

      {secao === "perfil" && (
        <>
      <EfeitosNatalToggle />
      <EfeitosSummerToggle />
      {/* Profile Card */}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5 text-primary" />
            Dados do Perfil
          </CardTitle>
          <CardDescription>Atualize suas informações pessoais</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-5">
            {/* Avatar Section */}
            <div className="flex items-start gap-4">
              <AvatarUpload
                avatarUrl={avatarPreviewUrl || avatarUrl}
                nome={nome}
                size="lg"
                onUploaded={(url) => {
                  setAvatarUrl(url);
                  setAvatarPreviewUrl(url);
                }}
              />

              <div className="space-y-3 flex-1">
                <p className="text-sm font-medium text-foreground">{nome || "Seu nome"}</p>
                <p className="text-xs text-muted-foreground">Clique na foto para alterar ou use as opções abaixo</p>

                <div className="flex flex-wrap gap-2">
                  {/* Manual upload button */}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => pngInputRef.current?.click()}
                    disabled={uploadingGlb}
                    className="gap-2"
                  >
                    {uploadingGlb ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    📁 Enviar manualmente (.png)
                  </Button>
                </div>

                <input
                  ref={pngInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handlePngUpload}
                  disabled={uploadingGlb}
                />
              </div>
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nome" className="flex items-center gap-1.5 text-xs">
                  <User className="h-3.5 w-3.5" /> Nome
                </Label>
                <Input
                  id="nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome completo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email-display" className="flex items-center gap-1.5 text-xs">
                  <Mail className="h-3.5 w-3.5" /> Email
                </Label>
                <Input
                  id="email-display"
                  value={email}
                  disabled
                  className="opacity-60"
                />
                <p className="text-[10px] text-muted-foreground">O email não pode ser alterado</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="telefone" className="flex items-center gap-1.5 text-xs">
                  <Phone className="h-3.5 w-3.5" /> Telefone
                </Label>
                <Input
                  id="telefone"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cargo" className="flex items-center gap-1.5 text-xs">
                  Cargo
                </Label>
                <div className="flex items-center h-10">
                  <span className={cn(
                    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
                    cargo === "gerente" && "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
                    cargo === "corretor" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
                    cargo === "admin" && "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
                    cargo === "backoffice" && "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
                    !["gerente","corretor","admin","backoffice"].includes(cargo) && "bg-muted text-muted-foreground"
                  )}>
                    {cargo || "—"}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpf" className="flex items-center gap-1.5 text-xs">
                  <CreditCard className="h-3.5 w-3.5" /> CPF
                </Label>
                <Input
                  id="cpf"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="000.000.000-00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="creci" className="flex items-center gap-1.5 text-xs">
                  <BadgeCheck className="h-3.5 w-3.5" /> CRECI
                </Label>
                <Input
                  id="creci"
                  value={creci}
                  onChange={(e) => setCreci(e.target.value)}
                  placeholder="CRECI/RS 00000"
                />
              </div>
            </div>

            <Button type="submit" disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Salvar alterações
            </Button>
          </form>
        </CardContent>
      </Card>


      {/* Sound & Celebration Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <PartyPopper className="h-5 w-5 text-primary" />
            Experiência
          </CardTitle>
          <CardDescription>Sons e celebrações do sistema</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-1.5 text-sm">
                <Volume2 className="h-3.5 w-3.5" /> Sons de notificação
              </Label>
              <p className="text-xs text-muted-foreground">Toques sonoros ao registrar ações</p>
            </div>
            <Switch
              checked={soundOn}
              onCheckedChange={(v) => { setSoundEnabled(v); setSoundOn(v); toast.success(v ? "🔔 Sons ativados!" : "🔇 Sons desativados."); }}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-1.5 text-sm">
                <PartyPopper className="h-3.5 w-3.5" /> Celebrações visuais
              </Label>
              <p className="text-xs text-muted-foreground">Confete e animações ao bater metas</p>
            </div>
            <Switch
              checked={celebrationOn}
              onCheckedChange={(v) => { setCelebrationEnabled(v); setCelebrationOn(v); toast.success(v ? "🎉 Celebrações ativadas!" : "Celebrações desativadas."); }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Password Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lock className="h-5 w-5 text-primary" />
            Alterar Senha
          </CardTitle>
          <CardDescription>Defina uma nova senha para sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-xs">Nova senha</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                minLength={6}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-xs">Confirmar nova senha</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a nova senha"
                minLength={6}
                required
              />
            </div>

            <Button type="submit" variant="outline" disabled={changingPassword} className="gap-2">
              {changingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Alterar senha
            </Button>
          </form>
        </CardContent>
      </Card>

        </>
      )}

      {secao === "integracoes" && (
        <>
          <IntegracoesSection />
          {isAdmin && <MetaAdsSettings />}
          {(isAdmin || isDiretor) && <MetaAudiencesCard />}
        </>
      )}

      {secao === "notificacoes" && <NotificationPreferences />}

      {secao === "sistema" && (
        <>
          {isAdmin && <RoletaCampanhasPanel />}
          {isAdmin ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Wrench className="h-5 w-5 text-primary" />
                  Ferramentas de Sistema
                </CardTitle>
                <CardDescription>
                  Configurações avançadas do CRM — integrações, chaves e reindex. Agora centralizadas no Painel Admin.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild>
                  <Link to="/admin">Abrir Painel Admin</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <p className="text-sm text-muted-foreground">Seção disponível apenas para CEO/Admin.</p>
          )}

        </>
      )}

    </div>
  );
}
