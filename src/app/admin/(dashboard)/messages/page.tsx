import type { Metadata } from "next";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { AdminHeader, AdminSkeleton, EmptyState, LoadError } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/forms";
import { buttonClasses, cx } from "@/components/ui";
import { requireAdmin } from "@/lib/data/admin";
import { formatDateTime } from "@/lib/format";
import type { ContactMessage } from "@/lib/types";
import { deleteMessage, setMessageRead } from "../../actions";

export const metadata: Metadata = { title: "Messages" };

async function Messages() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) return <LoadError message={`Could not load messages: ${error.message}`} />;
  const messages = (data ?? []) as ContactMessage[];
  if (messages.length === 0) return <EmptyState title="No messages yet">Messages sent through the contact form appear here.</EmptyState>;

  return (
    <ul className="space-y-4">
      {messages.map((m) => (
        <li key={m.id} className={cx("rounded-block border p-5", m.is_read ? "border-line" : "border-accent/50 bg-accent/5")}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold">
                {m.name}
                {!m.is_read ? <span className="ml-2 text-xs font-medium text-accent-ink">Unread</span> : null}
              </p>
              <a href={`mailto:${m.email}`} className="break-all text-sm text-accent-ink hover:text-fg">{m.email}</a>
            </div>
            <p className="text-xs text-faint">{formatDateTime(m.created_at)}</p>
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm text-muted">{m.message}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <form action={setMessageRead}>
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="is_read" value={m.is_read ? "false" : "true"} />
              <button type="submit" className={buttonClasses("secondary", "sm")}>
                {m.is_read ? "Mark as unread" : "Mark as read"}
              </button>
            </form>
            <form action={deleteMessage}>
              <input type="hidden" name="id" value={m.id} />
              <ConfirmButton message={`Delete the message from ${m.name}?`}>
                <Trash2 className="size-4" aria-hidden="true" /> Delete
              </ConfirmButton>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function MessagesPage() {
  return (
    <>
      <AdminHeader title="Messages" description="Messages from the contact form, newest first." />
      <Suspense fallback={<AdminSkeleton />}>
        <Messages />
      </Suspense>
    </>
  );
}
