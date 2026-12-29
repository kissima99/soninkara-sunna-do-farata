import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Inbox, MessageCircle, ShieldCheck } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { ProfileAvatar } from "@/components/profiles/ProfileAvatar";
import { api } from "@/lib/api";
import { useMe } from "@/hooks/use-me";

function formatRelative(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

function MessagesContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useMe();
  const myId = me.data?.profile?.id;

  const partnerId = searchParams.get("with");

  const conversationsQuery = useQuery({
    queryKey: ["conversations"],
    queryFn: api.listConversations,
  });

  const conversations = conversationsQuery.data?.conversations ?? [];

  useEffect(() => {
    const source = new EventSource("/api/messages/stream");

    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      queryClient.invalidateQueries({ queryKey: ["whatsapp"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    };

    source.addEventListener("message", refresh);
    source.addEventListener("whatsapp", refresh);

    return () => {
      source.close();
    };
  }, [queryClient]);

  const selectPartner = (id: string) => {
    setSearchParams({ with: id });
  };

  const clearPartner = () => {
    setSearchParams({});
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-gold-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Messagerie sécurisée
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-brand-900">
              Mes conversations
            </h1>
            <p className="mt-1 text-sm text-ink-light">
              Faites connaissance en toute sérénité avant de partager vos
              contacts. Le partage WhatsApp se fait d&apos;un commun accord.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="hidden items-center gap-2 self-start rounded-xl border border-brand-900/15 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 transition-colors hover:border-gold-400 lg:inline-flex"
          >
            <MessageCircle className="h-4 w-4 text-gold-600" /> Découvrir des
            profils
          </button>
        </div>

        <div className="grid gap-4 lg:h-[calc(100vh-14.5rem)] lg:min-h-[560px] lg:grid-cols-[330px_1fr]">
          <aside
            className={`flex min-h-0 flex-col overflow-hidden rounded-3xl border border-brand-900/10 bg-white shadow-soft ${
              partnerId ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="border-b border-brand-900/10 bg-cream-50/70 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                Conversations ({conversations.length})
              </p>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-soft">
              {conversationsQuery.isLoading ? (
                <div className="space-y-3 p-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="h-12 w-12 animate-pulse rounded-full bg-cream-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-2/3 animate-pulse rounded-full bg-cream-200" />
                        <div className="h-3 w-1/2 animate-pulse rounded-full bg-cream-200" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-100 text-gold-600">
                    <Inbox className="h-6 w-6" />
                  </div>
                  <p className="font-display text-lg font-bold text-brand-900">
                    Aucune conversation
                  </p>
                  <p className="mt-1 text-sm text-ink-light">
                    Parcourez les profils et envoyez un premier message
                    respectueux.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="mt-4 rounded-xl bg-brand-900 px-4 py-2.5 text-sm font-semibold text-cream-50 hover:bg-brand-800"
                  >
                    Découvrir les profils
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-brand-900/5">
                  {conversations.map((conversation) => {
                    const active = conversation.partner_id === partnerId;
                    const mine = conversation.last_sender_id === myId;
                    return (
                      <li key={conversation.partner_id}>
                        <button
                          type="button"
                          onClick={() => selectPartner(conversation.partner_id)}
                          className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                            active
                              ? "bg-brand-900 text-cream-50"
                              : "hover:bg-cream-50"
                          }`}
                        >
                          <ProfileAvatar
                            firstName={conversation.first_name}
                            lastName={conversation.last_name}
                            photoUrl={conversation.profile_photo_url}
                            blurred={conversation.photo_blurred}
                            className={`h-12 w-12 shrink-0 rounded-full border-2 ${
                              active ? "border-gold-400" : "border-cream-200"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={`truncate text-sm font-bold ${
                                  active ? "text-cream-50" : "text-brand-900"
                                }`}
                              >
                                {conversation.first_name}{" "}
                                {conversation.last_name.charAt(0)}.
                              </p>
                              <span
                                className={`shrink-0 text-[10px] ${
                                  active ? "text-brand-100/70" : "text-ink-light"
                                }`}
                              >
                                {formatRelative(conversation.last_message_at)}
                              </span>
                            </div>
                            <p
                              className={`mt-0.5 truncate text-xs ${
                                active ? "text-brand-100/80" : "text-ink-light"
                              }`}
                            >
                              {mine ? "Vous : " : ""}
                              {conversation.last_message}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>

          <section
            className={`min-h-0 ${partnerId ? "block" : "hidden lg:block"}`}
          >
            {partnerId ? (
              <div className="h-[calc(100dvh-11rem)] min-h-[520px] lg:h-full">
                <ChatPanel partnerId={partnerId} onBack={clearPartner} />
              </div>
            ) : (
              <div className="relative flex h-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-brand-900/10 bg-white p-10 text-center shadow-soft">
                <div className="pointer-events-none absolute inset-0 pattern-soninke opacity-60" />
                <div className="relative">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-900 text-gold-400 shadow-card">
                    <MessageCircle className="h-7 w-7" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-brand-900">
                    Sélectionnez une conversation
                  </h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-ink-light">
                    Vos échanges restent privés sur SONINKARA SUNNA DO FARATA.
                    Le numéro WhatsApp n&apos;est jamais affiché publiquement.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function Messages() {
  return (
    <RequireAuth>
      <MessagesContent />
    </RequireAuth>
  );
}
