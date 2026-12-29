import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCheck,
  Loader2,
  MessageCircle,
  Send,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProfileAvatar } from "@/components/profiles/ProfileAvatar";
import type { ChatMessage, WhatsappState } from "@/lib/types";

type ChatPanelProps = {
  partnerId: string;
  onBack?: () => void;
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function whatsappLink(number: string) {
  return `https://wa.me/${number.replace(/[^\d]/g, "")}`;
}

export function ChatPanel({ partnerId, onBack }: ChatPanelProps) {
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sharing, setSharing] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const profileQuery = useQuery({
    queryKey: ["profile", partnerId],
    queryFn: () => api.getProfile(partnerId),
  });

  const messagesQuery = useQuery({
    queryKey: ["messages", partnerId],
    queryFn: () => api.listMessages(partnerId),
  });

  const whatsappQuery = useQuery({
    queryKey: ["whatsapp", partnerId],
    queryFn: () => api.getWhatsapp(partnerId),
  });

  const profile = profileQuery.data?.profile;
  const messages = messagesQuery.data?.messages ?? [];
  const whatsapp = whatsappQuery.data;

  const partnerName = profile?.first_name ?? whatsapp?.partnerFirstName ?? "Membre";
  const partnerFullName = profile
    ? `${profile.first_name} ${profile.last_name.charAt(0)}.`
    : partnerName;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, partnerId]);

  const handleSend = async (event: React.FormEvent) => {
    event.preventDefault();
    const content = input.trim();
    if (!content || sending) return;

    setSending(true);
    try {
      const result = await api.sendMessage(partnerId, content);
      setInput("");
      queryClient.setQueryData<{ messages: ChatMessage[] }>(
        ["messages", partnerId],
        (old) => ({
          messages: [...(old?.messages ?? []), result.message],
        }),
      );
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Message non envoyé.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleShareWhatsapp = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const state = await api.shareWhatsapp(partnerId);
      queryClient.setQueryData<WhatsappState>(["whatsapp", partnerId], state);
      if (state.mutual) {
        toast.success("Accord mutuel ! Vous pouvez continuer sur WhatsApp.");
      } else {
        toast.success("Votre accord a été enregistré.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Partage impossible.",
      );
    } finally {
      setSharing(false);
    }
  };

  const alreadyMutual = Boolean(whatsapp?.mutual && whatsapp?.partnerWhatsapp);

  const headerAction = useMemo(() => {
    if (!whatsapp) return null;

    if (whatsapp.mutual) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200">
          <CheckCheck className="h-3.5 w-3.5" /> Accord mutuel
        </span>
      );
    }

    if (whatsapp.meShared) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-800 px-3 py-1.5 text-xs font-semibold text-gold-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          En attente de {whatsapp.partnerFirstName}
        </span>
      );
    }

    if (!whatsapp.myWhatsapp) {
      return (
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1.5 text-xs font-bold text-brand-950 hover:bg-gold-400"
        >
          <UserPlus className="h-3.5 w-3.5" /> Ajouter mon numéro
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={handleShareWhatsapp}
        disabled={sharing}
        data-testid="share-whatsapp-btn"
        className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-green-900/20 transition-colors hover:bg-[#1ebe5a] disabled:opacity-60"
      >
        {sharing ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <WhatsAppGlyph className="h-3.5 w-3.5" />
        )}
        {whatsapp.partnerShared
          ? "Accepter et partager le mien"
          : "Partager mon WhatsApp"}
      </button>
    );
  }, [whatsapp, sharing, handleShareWhatsapp]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-brand-900/10 bg-white shadow-soft lg:rounded-3xl">
      <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-brand-900 px-4 py-4 text-cream-50 sm:px-5">
        <div className="pointer-events-none absolute inset-0 pattern-soninke-dark opacity-60" />
        <div className="relative flex min-w-0 items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-50/10 text-cream-50 lg:hidden"
              aria-label="Retour aux conversations"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <ProfileAvatar
            firstName={partnerName}
            lastName={profile?.last_name}
            photoUrl={profile?.profile_photo_url}
            blurred={
              (profile?.photo_blurred || profile?.photo_visible_on_request) &&
              !profile?.photo_revealed
            }
            className="h-11 w-11 shrink-0 rounded-full border-2 border-gold-400/70"
          />
          <div className="min-w-0">
            <h2 className="truncate font-display text-lg font-bold leading-tight text-cream-50">
              {partnerFullName}
            </h2>
            <p className="truncate text-xs text-brand-100/80">
              {profile
                ? `${profile.city}, ${profile.country} · ${profile.profession}`
                : "Discussion sécurisée"}
            </p>
          </div>
        </div>
        <div className="relative flex shrink-0 items-center">{headerAction}</div>
      </div>

      {whatsapp?.partnerShared && !whatsapp?.meShared && (
        <div className="flex flex-col gap-2 border-b border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-bold">{whatsapp.partnerFirstName}</span> a
            partagé son numéro WhatsApp avec vous. Pour le recevoir, partagez le
            vôtre en retour.
          </p>
        </div>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto scrollbar-soft bg-cream-50/60 px-4 py-5 sm:px-5">
        {messagesQuery.isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-brand-700" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-gold-600 shadow-soft">
              <MessageCircle className="h-6 w-6" />
            </div>
            <p className="font-display text-lg font-bold text-brand-900">
              Commencez la discussion
            </p>
            <p className="mt-1 max-w-xs text-sm text-ink-light">
              Salam aleykoum — présentez-vous avec respect, dans le cadre de la
              Sunna et du Farata.
            </p>
            <button
              type="button"
              onClick={() =>
                setInput("Salam aleykoum, ravi(e) de faire votre connaissance.")
              }
              className="mt-4 rounded-full border border-gold-300 bg-white px-4 py-2 text-xs font-semibold text-brand-900 transition-colors hover:bg-gold-50"
            >
              Utiliser un message de salutation
            </button>
          </div>
        ) : (
          messages.map((message) => {
            const mine = message.sender_id !== partnerId;
            return (
              <div
                key={message.id}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-sm sm:max-w-[70%] ${
                    mine
                      ? "rounded-br-md bg-brand-900 text-cream-50"
                      : "rounded-bl-md border border-brand-900/10 bg-white text-ink"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words leading-relaxed">
                    {message.content}
                  </p>
                  <span
                    className={`mt-1 block text-[10px] ${
                      mine ? "text-brand-100/60" : "text-ink-light"
                    }`}
                  >
                    {formatTime(message.created_at)}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {alreadyMutual && whatsapp?.partnerWhatsapp && (
        <div
          data-testid="whatsapp-card"
          className="mx-4 mb-1 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:mx-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">
                <WhatsAppGlyph className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-emerald-900">
                  Accord mutuel conclu avec {whatsapp.partnerFirstName}
                </p>
                <p className="text-xs text-emerald-800/80">
                  Vous avez tous les deux accepté de partager vos numéros.
                </p>
              </div>
            </div>
            <a
              href={whatsappLink(whatsapp.partnerWhatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-continue-btn"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-green-200 transition-colors hover:bg-[#1ebe5a]"
            >
              <WhatsAppGlyph className="h-4 w-4" />
              Continuer la discussion sur WhatsApp
            </a>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-brand-900/10 bg-white px-4 py-3 sm:px-5"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Écrivez à ${partnerName}...`}
          aria-label="Écrire un message"
          maxLength={2000}
          className="h-12 flex-1 rounded-xl border-brand-900/10 bg-cream-50/70"
        />
        <Button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label="Envoyer le message"
          className="h-12 w-12 shrink-0 rounded-xl bg-brand-900 p-0 text-cream-50 hover:bg-brand-800"
        >
          {sending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  );
}

function WhatsAppGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}
