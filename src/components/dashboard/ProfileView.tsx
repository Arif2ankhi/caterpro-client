"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { RoleBadge, UserStatusBadge } from "@/components/dashboard/StatusBadges";
import {
  ErrorPanel,
  LoadingPanel,
  PageHeader,
  SectionCard,
} from "@/components/dashboard/ui";
import { ProfilePhotoPicker } from "@/components/shared/ProfilePhotoPicker";
import { useToast } from "@/components/shared/ToastProvider";
import { authClient } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import { fetchProfile, updateProfile, type UserProfile } from "@/lib/profile";

const labelClass = "text-xs font-bold uppercase tracking-[0.14em] text-ink-soft";
const inputBase =
  "mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15";

export function ProfileView({ mode }: { mode: "CUSTOMER" | "MANAGER" }) {
  const { toast } = useToast();
  const { refetch: refetchSession } = authClient.useSession();
  const isManager = mode === "MANAGER";

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessLogo, setBusinessLogo] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function hydrate(data: UserProfile) {
    setProfile(data);
    setName(data.name || "");
    setPhone(data.phone || "");
    setImage(data.image || null);
    setBusinessName(data.businessInfo?.businessName || "");
    setBusinessDescription(data.businessInfo?.description || "");
    setBusinessAddress(data.businessInfo?.address || "");
    setBusinessLogo(data.businessInfo?.logo || null);
  }

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchProfile(controller.signal)
      .then((data) => hydrate(data))
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load your profile right now."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (!name.trim()) {
      setNameError("Name is required");
      return;
    }
    setNameError(null);
    setSaveError(null);
    setIsSaving(true);

    try {
      const updated = await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        image: image ?? "",
        ...(isManager
          ? {
              businessInfo: {
                businessName: businessName.trim(),
                description: businessDescription.trim(),
                address: businessAddress.trim(),
                logo: businessLogo ?? "",
              },
            }
          : {}),
      });
      hydrate(updated);
      toast({
        variant: "success",
        title: "Profile updated",
        description: isManager
          ? "Your personal and business profile changes are saved."
          : "Your profile changes are saved.",
      });
      try {
        await refetchSession();
      } catch {
        // Session refresh is best-effort; the profile is already saved.
      }
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not save your profile. Please try again.";
      setSaveError(message);
      toast({ variant: "error", title: "Profile update failed", description: message });
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <LoadingPanel label="Loading your profile…" />;
  }

  if (error || !profile) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Profile Management"
          title="Your profile"
          subtitle="Manage your personal details and account information."
        />
        <ErrorPanel
          message={error || "Profile unavailable."}
          onRetry={() => setRetryKey((key) => key + 1)}
        />
      </div>
    );
  }

  const imageUrlValue = image && !image.startsWith("data:") ? image : "";
  const logoUrlValue =
    businessLogo && !businessLogo.startsWith("data:") ? businessLogo : "";

  return (
    <>
      <PageHeader
        eyebrow="Profile Management"
        title={
          <>
            Your profile, <span className="italic text-saffron">your way.</span>
          </>
        }
        subtitle={
          isManager
            ? "Update your personal details and the business profile customers see on your packages."
            : "Update your personal details, photo and contact information."
        }
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {saveError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{saveError}</p>
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <SectionCard
              title="Personal Profile"
              description="Your name, contact number and profile photo."
            >
              <div className="space-y-5">
                <div>
                  <p className={labelClass}>Profile Photo</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Upload a photo from your device or paste an image URL below.
                  </p>
                  <div className="mt-4">
                    <ProfilePhotoPicker
                      key={image ?? "no-image"}
                      name={name || profile.name}
                      value={image}
                      onChange={(next) => setImage(next)}
                      inputId={`${mode.toLowerCase()}-profile-photo`}
                      helperText="JPG, PNG, WEBP or GIF up to 5 MB. Your new photo is saved with the form."
                      onError={(message) =>
                        toast({
                          variant: "error",
                          title: "Photo error",
                          description: message,
                        })
                      }
                    />
                  </div>
                  <div className="mt-4">
                    <label
                      htmlFor={`${mode.toLowerCase()}-image-url`}
                      className={labelClass}
                    >
                      Or Image URL
                    </label>
                    <input
                      id={`${mode.toLowerCase()}-image-url`}
                      type="url"
                      inputMode="url"
                      placeholder="https://example.com/your-photo.jpg"
                      value={imageUrlValue}
                      onChange={(event) =>
                        setImage(event.target.value.trim() ? event.target.value : null)
                      }
                      className={inputBase}
                    />
                    {image?.startsWith("data:") ? (
                      <p className="mt-1.5 text-xs text-ink-muted">
                        An uploaded photo is selected. Paste a URL to replace it.
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${mode.toLowerCase()}-name`} className={labelClass}>
                      Full Name
                    </label>
                    <div className="relative">
                      <UserRound
                        className="pointer-events-none absolute left-4 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted"
                        aria-hidden="true"
                      />
                      <input
                        id={`${mode.toLowerCase()}-name`}
                        type="text"
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          if (nameError) setNameError(null);
                        }}
                        aria-invalid={Boolean(nameError)}
                        className={`${inputBase} pl-11 ${
                          nameError ? "border-red-300" : ""
                        }`}
                      />
                    </div>
                    {nameError ? (
                      <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                        <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                        {nameError}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor={`${mode.toLowerCase()}-phone`} className={labelClass}>
                      Phone / Contact
                    </label>
                    <div className="relative">
                      <Phone
                        className="pointer-events-none absolute left-4 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted"
                        aria-hidden="true"
                      />
                      <input
                        id={`${mode.toLowerCase()}-phone`}
                        type="tel"
                        placeholder="+880 1XXX XXXXXX"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        className={`${inputBase} pl-11`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>

            {isManager ? (
              <SectionCard
                title="Business Profile"
                description="Shown to customers on your packages and booking pages."
              >
                <div className="space-y-5">
                  <div>
                    <p className={labelClass}>Business Image</p>
                    <div className="mt-4">
                      <ProfilePhotoPicker
                        key={businessLogo ?? "no-logo"}
                        name={businessName || profile.name || "Catering business"}
                        value={businessLogo}
                        onChange={(next) => setBusinessLogo(next)}
                        inputId="manager-business-logo"
                        helperText="Upload a logo or business photo (JPG, PNG, WEBP or GIF up to 5 MB)."
                        onError={(message) =>
                          toast({
                            variant: "error",
                            title: "Business image error",
                            description: message,
                          })
                        }
                      />
                    </div>
                    <div className="mt-4">
                      <label htmlFor="manager-logo-url" className={labelClass}>
                        Or Business Image URL
                      </label>
                      <input
                        id="manager-logo-url"
                        type="url"
                        inputMode="url"
                        placeholder="https://example.com/business-logo.jpg"
                        value={logoUrlValue}
                        onChange={(event) =>
                          setBusinessLogo(
                            event.target.value.trim() ? event.target.value : null
                          )
                        }
                        className={inputBase}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="manager-business-name" className={labelClass}>
                      Business Name
                    </label>
                    <div className="relative">
                      <Building2
                        className="pointer-events-none absolute left-4 top-1/2 mt-1 size-4 -translate-y-1/2 text-ink-muted"
                        aria-hidden="true"
                      />
                      <input
                        id="manager-business-name"
                        type="text"
                        placeholder="e.g. Dhaka Feast Caterers"
                        value={businessName}
                        onChange={(event) => setBusinessName(event.target.value)}
                        className={`${inputBase} pl-11`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="manager-business-description" className={labelClass}>
                      Business Description
                    </label>
                    <textarea
                      id="manager-business-description"
                      rows={4}
                      placeholder="Tell customers about your kitchen, specialties and service style…"
                      value={businessDescription}
                      onChange={(event) => setBusinessDescription(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-ink outline-none transition placeholder:text-ink-muted focus:border-saffron focus:ring-4 focus:ring-saffron/15"
                    />
                  </div>

                  <div>
                    <label htmlFor="manager-business-address" className={labelClass}>
                      Business Address / Service Area
                    </label>
                    <input
                      id="manager-business-address"
                      type="text"
                      placeholder="e.g. Banani, Dhaka — serving across the city"
                      value={businessAddress}
                      onChange={(event) => setBusinessAddress(event.target.value)}
                      className={inputBase}
                    />
                  </div>
                </div>
              </SectionCard>
            ) : null}
          </div>

          <div className="space-y-6">
            <SectionCard
              title="Account Details"
              description="Managed by CaterPro — contact support if something needs changing."
            >
              <dl className="space-y-4">
                <div className="rounded-2xl border border-line bg-cream/50 p-4">
                  <dt className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                    <Mail className="size-3.5 text-saffron-accent" aria-hidden="true" />
                    Email Address
                  </dt>
                  <dd className="mt-1.5 break-all text-sm font-semibold text-ink">
                    {profile.email || "No email on file"}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-cream/50 p-4">
                  <div className="mr-auto">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                      Account Role
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      Roles are assigned by an Admin.
                    </p>
                  </div>
                  <RoleBadge role={profile.role} />
                </div>
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-cream/50 p-4">
                  <div className="mr-auto">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                      Account Status
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      Only active accounts can access the dashboard.
                    </p>
                  </div>
                  <UserStatusBadge status={profile.status} />
                </div>
                {profile.createdAt ? (
                  <div className="rounded-2xl border border-line bg-cream/50 p-4">
                    <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                      Member Since
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-ink">
                      {formatDate(profile.createdAt)}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </SectionCard>

            <div className="flex items-start gap-3 rounded-2xl border border-saffron/25 bg-saffron-tint p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-saffron-accent" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink">Why these details matter</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  {isManager
                    ? "Customers see your business name, description and service area on every package you publish, and your phone number is shared once a booking is confirmed."
                    : "Your name and photo appear across your dashboard, and your phone number helps the catering team coordinate your confirmed event."}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-saffron px-7 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(217,119,6,0.95)] transition hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Saving changes…
                  </>
                ) : (
                  <>
                    <Save className="size-4" aria-hidden="true" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
            <p className="flex items-center justify-end gap-1.5 text-xs text-ink-muted">
              <CheckCircle2 className="size-3.5 text-saffron-accent" aria-hidden="true" />
              Changes apply immediately across your dashboard.
            </p>
          </div>
        </div>
      </form>
    </>
  );
}
