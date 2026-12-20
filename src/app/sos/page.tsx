"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import AccountStatus from "@/components/account-status";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import WorkspaceNavigation from "@/components/workspace-navigation";

type TrustedContact = {
  id: string;
  name: string;
  phone: string;
  relationship: string | null;
};

export default function SosPage() {
  const { enabled: syntheticEnabled } = useSyntheticData();
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("");
  const [consent, setConsent] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);
  const [sharePayload, setSharePayload] = useState("");
  const [selectedContactId, setSelectedContactId] = useState("");

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (syntheticEnabled) {
        const stored = JSON.parse(window.localStorage.getItem("safepath.synthetic-contacts.v1") || "[]") as TrustedContact[];
        setContacts(stored); setError(""); return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) {
        setContacts([]);
        setError("Sign in to manage your trusted contacts.");
        return;
      }
      const { data, error: queryError } = await supabase
        .from("trusted_contacts")
        .select("id,name,phone,relationship")
        .order("created_at", { ascending: true });
      if (queryError) throw queryError;
      setContacts(data ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load trusted contacts.");
    } finally {
      setLoading(false);
    }
  }, [syntheticEnabled]);

  useEffect(() => { void loadContacts(); }, [loadContacts]);

  async function addContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    if (!consent) {
      setError("Please confirm that this person agreed to be listed as a trusted contact.");
      return;
    }
    setSaving(true);
    try {
      if (syntheticEnabled) {
        const current = JSON.parse(window.localStorage.getItem("safepath.synthetic-contacts.v1") || "[]") as TrustedContact[];
        const item: TrustedContact = { id: editingId || crypto.randomUUID(), name: name.trim(), phone: phone.trim(), relationship: relationship.trim() || null };
        const next = editingId ? current.map(contact => contact.id === editingId ? item : contact) : [...current, item];
        window.localStorage.setItem("safepath.synthetic-contacts.v1", JSON.stringify(next));
        setContacts(next); setName(""); setPhone(""); setRelationship(""); setConsent(false); setEditingId(null);
        setMessage(editingId ? "Illustrative contact updated locally." : "Illustrative contact saved in this browser only.");
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Sign in before adding a trusted contact.");
      const contactValues = {
        user_id: user.id,
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship.trim() || null,
        consent_confirmed: true as const,
      };
      if (editingId) {
        const { data, error: updateError } = await supabase.from("trusted_contacts")
          .update(contactValues).eq("id", editingId).select("id").single();
        if (updateError) throw updateError;
        if (!data) throw new Error("The contact could not be updated.");
        setMessage("Trusted contact updated.");
      } else {
        const { error: insertError } = await supabase.from("trusted_contacts").insert(contactValues);
        if (insertError) throw insertError;
        setMessage("Trusted contact saved privately to your account.");
      }
      setName(""); setPhone(""); setRelationship(""); setConsent(false); setEditingId(null);
      await loadContacts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this contact.");
    } finally {
      setSaving(false);
    }
  }

  function editContact(contact: TrustedContact) {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelationship(contact.relationship ?? "");
    setConsent(true);
    setError("");
    setMessage("Edit the contact details below. Consent confirmation remains required.");
    document.getElementById("contact-name")?.focus();
  }

  function cancelEdit() {
    setEditingId(null); setName(""); setPhone(""); setRelationship(""); setConsent(false);
    setMessage("Contact editing cancelled.");
  }

  async function removeContact(id: string) {
    setError("");
    setMessage("");
    setRemovingId(id);
    try {
      if (syntheticEnabled) {
        const next = contacts.filter(contact => contact.id !== id);
        window.localStorage.setItem("safepath.synthetic-contacts.v1", JSON.stringify(next));
        setContacts(next); if (editingId === id) cancelEdit(); setMessage("Illustrative contact removed from this browser."); return;
      }
      const { error: deleteError } = await createSupabaseBrowserClient()
        .from("trusted_contacts")
        .delete()
        .eq("id", id);
      if (deleteError) throw deleteError;
      setContacts((current) => current.filter((contact) => contact.id !== id));
      if (editingId === id) cancelEdit();
      setMessage("Contact removed.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not remove this contact. Try again.");
    } finally {
      setRemovingId(null);
    }
  }

  function shareLocation() {
    setError("");
    setMessage("");
    setSharePayload("");
    if (syntheticEnabled) {
      setSharePayload("Sample message preview only. No real location or contact is being shared.");
      setMessage("Sample mode is on. Your device location was not accessed and no message will be sent.");
      return;
    }
    setSharing(true);
    if (!navigator.geolocation) {
      setError("Location sharing is not supported by this browser.");
      setSharing(false);
      return;
    }
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      const url = "https://www.google.com/maps?q=" + latitude + "," + longitude;
      setSharePayload("I may need help. My current location is: " + url + ". Please contact me.");
      setMessage("Review and edit your message, choose a trusted contact, then select how you want to share it. Nothing has been sent.");
      setSharing(false);
    }, () => {
      setError("Location access was denied or unavailable. You can still call a trusted contact below.");
      setSharing(false);
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
  }

  function getSelectedContact() { return contacts.find((contact) => contact.id === selectedContactId) ?? null; }

  function contactWhatsAppNumber(phoneNumber: string) {
    let digits = phoneNumber.replace(/\D/g, "");
    if (digits.startsWith("0")) digits = "92" + digits.slice(1);
    else if (!digits.startsWith("92")) digits = "92" + digits;
    return digits;
  }

  function shareViaWhatsApp() {
    if (syntheticEnabled) { setMessage("Sample mode is on. WhatsApp was not opened and no message was sent."); return; }
    const contact = getSelectedContact();
    if (!contact || !sharePayload.trim()) { setError("Choose a trusted contact and review the message first."); return; }
    window.open("https://wa.me/" + contactWhatsAppNumber(contact.phone) + "?text=" + encodeURIComponent(sharePayload.trim()), "_blank", "noopener,noreferrer");
    setMessage("WhatsApp opened with your reviewed message. Check the recipient and press Send in WhatsApp.");
  }

  function shareViaSms() {
    if (syntheticEnabled) { setMessage("Sample mode is on. Your messaging app was not opened and no message was sent."); return; }
    const contact = getSelectedContact();
    if (!contact || !sharePayload.trim()) { setError("Choose a trusted contact and review the message first."); return; }
    const phoneNumber = contact.phone.replace(/[^+0-9]/g, "");
    window.location.href = "sms:" + phoneNumber + "?body=" + encodeURIComponent(sharePayload.trim());
    setMessage("Your messaging app should open with the reviewed message. Check the recipient and press Send there.");
  }

  async function sharePreparedLocation() {
    if (!sharePayload) return;
    if (syntheticEnabled) { setMessage("Sample mode is on. The device share sheet was not opened."); return; }
    setError("");
    try {
      if (navigator.share) await navigator.share({ title: "SafePath location", text: sharePayload });
      else {
        await navigator.clipboard.writeText(sharePayload);
        setMessage("Location link copied. Open your messaging app and send it to someone you trust.");
      }
    } catch (cause) {
      if (cause instanceof Error && cause.name !== "AbortError") setError("Could not share your location. Try again.");
    }
  }

  return (
    <main id="main-content" className="sos-page sos-workspace" data-theme="cream-teal">
      <WorkspaceNavigation />
      <div className="sos-workspace-main">
      <header className="sos-header"><AccountStatus /></header>
      <div className="sos-content">
        <section className="sos-intro">
          <span className="sos-eyebrow">PERSONAL EMERGENCY TOOLS</span>
          <h1>Get help, stay connected.</h1>
          <p>Prepare a message for someone you trust. You choose the recipient and send it yourself.</p>
        </section>

        <section className="sos-alert-card" aria-labelledby="sos-share-title">
          <div className="sos-alert-mark" aria-hidden="true">!</div>
          <div>
            <h2 id="sos-share-title">Prepare an SOS message</h2>
            <p>Get your current location, review or edit the message, choose a trusted contact and select a sharing method. SafePath never sends it automatically.</p>
            <button className="sos-primary" type="button" onClick={shareLocation} disabled={sharing}>
              {sharing ? "Getting your location…" : syntheticEnabled ? "Preview sample message" : sharePayload ? "Refresh my location" : "Get current location"}
            </button>
            {sharePayload && <div className="sos-share-review">
              <label htmlFor="sos-message-preview">Review your message</label>
              <textarea id="sos-message-preview" value={sharePayload} onChange={(event) => setSharePayload(event.target.value)} rows={4} maxLength={1000} />
              <label htmlFor="sos-share-contact">Choose a trusted contact</label>
              <select id="sos-share-contact" value={selectedContactId} onChange={(event) => setSelectedContactId(event.target.value)}>
                <option value="">Choose contact…</option>
                {contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.name} · {contact.phone}</option>)}
              </select>
              <div className="sos-share-actions">
                <button className="sos-secondary" type="button" onClick={shareViaWhatsApp} disabled={syntheticEnabled || !selectedContactId}>WhatsApp</button>
                <button className="sos-secondary" type="button" onClick={shareViaSms} disabled={syntheticEnabled || !selectedContactId}>SMS</button>
                <button className="sos-secondary" type="button" onClick={sharePreparedLocation} disabled={syntheticEnabled}>Device share sheet</button>
              </div>
              <p className="sos-share-disclaimer">{syntheticEnabled ? "Sample preview only. No device location is collected and no external messaging app is opened." : "No message is sent by SafePath. WhatsApp, SMS or your device share sheet opens with the draft; you must confirm and send it there."}</p>
            </div>}
          </div>
        </section>

        <section className="sos-contacts-section">
          <div className="sos-section-heading">
            <div><span className="sos-eyebrow">YOUR PRIVATE LIST</span><h2>Trusted contacts</h2></div>
            <span aria-live="polite">{contacts.length} saved</span>
          </div>
          {loading ? <p className="sos-muted" role="status">Loading your contacts…</p> : contacts.length === 0 ? (
            <div className="sos-empty"><strong>No trusted contacts yet</strong><p>Add someone you trust. {syntheticEnabled ? "This illustrative contact list is stored only in this browser." : "Only your signed-in account can view or manage this list."}</p></div>
          ) : (
            <div className="sos-contact-list">
              {contacts.map((contact) => (
                <article className="sos-contact" key={contact.id}>
                  <div><strong>{contact.name}</strong><span>{contact.relationship || "Trusted contact"} · {contact.phone}</span></div>
                  <div className="sos-contact-actions">
                    {syntheticEnabled ? <span>Sample contact</span> : <a href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}>Call</a>}
                    <button type="button" onClick={() => editContact(contact)} disabled={saving || removingId === contact.id}>Edit</button>
                    <button type="button" onClick={() => void removeContact(contact.id)} disabled={removingId === contact.id} aria-label={`Remove ${contact.name}`}>{removingId === contact.id ? "Removing…" : "Remove"}</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <form className="sos-add-form" onSubmit={addContact}>
          <h2>{editingId ? "Edit trusted contact" : "Add a trusted contact"}</h2>
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required placeholder="Full name" />
          <label htmlFor="contact-phone">Phone number</label>
          <input id="contact-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={24} required placeholder="+92…" />
          <label htmlFor="contact-relationship">Relationship (optional)</label>
          <input id="contact-relationship" value={relationship} onChange={(event) => setRelationship(event.target.value)} maxLength={40} placeholder="Family, friend…" />
          <label className="sos-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /> I have permission to save this person’s contact details.</label>
          <button className="sos-secondary" type="submit" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Save contact"}</button>
          {editingId && <button className="sos-secondary" type="button" onClick={cancelEdit} disabled={saving}>Cancel edit</button>}
        </form>

        {error && <p className="sos-feedback error" role="alert">{error}</p>}
        {message && <p className="sos-feedback" role="status">{message}</p>}

        <aside className="sos-limits">
          <strong>Important safety limitation</strong>
          <p>This first release does not automatically call emergency services, send SMS, or notify trusted contacts. Location is shared only after you press the button and choose a recipient. Do not rely on SafePath as an emergency dispatch service.</p>
        </aside>
      </div>
      </div>
    </main>
  );
}
