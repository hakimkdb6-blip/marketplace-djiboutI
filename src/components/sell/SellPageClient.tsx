"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Check, ChevronRight, Info } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { categories } from "@/data/mock";
import { useI18n } from "@/lib/i18n";
import {
  createImageId,
  emptySellDraft,
  MAX_SELL_IMAGES,
  type SelectedImage,
  type SellDraft,
} from "@/lib/sell/draft";
import {
  isSellSizeOption,
  PRODUCT_CONDITIONS,
  SIZE_OPTIONS,
} from "@/lib/sell/options";
import {
  firstInvalidField,
  SELL_FIELD_ORDER,
  validateSellDraft,
  type SellErrors,
  type SellField as SellValidationField,
} from "@/lib/sell/validation";
import type { ListingType, ProductCondition } from "@/types";
import { ImageUploader } from "./ImageUploader";
import { ListingPreviewCard } from "./ListingPreviewCard";
import { ListingTypeCards } from "./ListingTypeCards";
import { PublishSuccessDialog } from "./PublishSuccessDialog";
import { SellField } from "./SellField";

const controlClass =
  "mt-2 h-11 w-full min-w-0 rounded-xl border border-border bg-surface px-3 text-sm text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring";
const textareaClass =
  "mt-2 w-full min-w-0 resize-y rounded-xl border border-border bg-surface px-3 py-3 text-sm leading-6 text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring";
const sectionClass = "card-base min-w-0 p-5 sm:p-6";

const focusIds: Record<SellValidationField, string> = {
  images: "sell-images",
  title: "sell-title",
  categoryId: "sell-category",
  description: "sell-description",
  condition: "sell-condition",
  listingType: "sell-listing-sale",
  priceDJF: "sell-price",
  exchangeValueDJF: "sell-exchange-value",
};

type TextField =
  | "title"
  | "categoryId"
  | "brand"
  | "description"
  | "color"
  | "size"
  | "location"
  | "priceDJF"
  | "exchangeValueDJF"
  | "exchangePreferences";

const textErrorFields: Partial<Record<TextField, keyof SellErrors>> = {
  title: "title",
  categoryId: "categoryId",
  description: "description",
  priceDJF: "priceDJF",
  exchangeValueDJF: "exchangeValueDJF",
};

export function SellPageClient() {
  const { locale, t } = useI18n();
  const [draft, setDraft] = useState<SellDraft>(emptySellDraft);
  const [errors, setErrors] = useState<SellErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const imagesRef = useRef<SelectedImage[]>([]);

  useEffect(() => {
    imagesRef.current = draft.images;
  }, [draft.images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
    };
  }, []);

  const closeSuccess = useCallback(() => setShowSuccess(false), []);

  const categoryName = useMemo(
    () =>
      categories.find((category) => category.id === draft.categoryId)?.name[
        locale
      ] ?? t.sell.preview.categoryFallback,
    [draft.categoryId, locale, t.sell.preview.categoryFallback],
  );

  const errorFields = SELL_FIELD_ORDER.filter((field) => Boolean(errors[field]));

  function clearError(field: keyof SellErrors) {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      return { ...previous, [field]: undefined };
    });
  }

  function updateText(field: TextField, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    const errorField = textErrorFields[field];
    if (errorField) clearError(errorField);
  }

  function updateCondition(value: ProductCondition | "") {
    setDraft((previous) => ({ ...previous, condition: value }));
    clearError("condition");
  }

  function updateListingType(value: ListingType) {
    setDraft((previous) => ({ ...previous, listingType: value }));
    clearError("listingType");
    clearError("priceDJF");
    clearError("exchangeValueDJF");
  }

  function addImages(files: File[]) {
    const remaining = Math.max(MAX_SELL_IMAGES - draft.images.length, 0);
    const accepted = files.slice(0, remaining);
    if (accepted.length === 0) return;

    const newImages = accepted.map((file) => ({
      id: createImageId(),
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setDraft((previous) => ({
      ...previous,
      images: [...previous.images, ...newImages],
    }));
    clearError("images");
  }

  function removeImage(id: string) {
    const image = draft.images.find((item) => item.id === id);
    if (image) URL.revokeObjectURL(image.url);

    setDraft((previous) => ({
      ...previous,
      images: previous.images.filter((item) => item.id !== id),
    }));
  }

  function setPrimaryImage(id: string) {
    setDraft((previous) => {
      const primary = previous.images.find((image) => image.id === id);
      if (!primary) return previous;

      return {
        ...previous,
        images: [primary, ...previous.images.filter((image) => image.id !== id)],
      };
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateSellDraft(draft, t.sell.errors);
    setErrors(nextErrors);
    setHasSubmitted(true);

    const invalidField = firstInvalidField(nextErrors);
    if (invalidField) {
      window.requestAnimationFrame(() => {
        document.getElementById(focusIds[invalidField])?.focus();
      });
      return;
    }

    setShowSuccess(true);
  }

  const needsPrice = draft.listingType !== "exchange";
  const needsExchange = draft.listingType !== "sale";

  return (
    <main className="section-space">
      <div className="container-page min-w-0">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-text-muted"
        >
          <Link href="/" className="transition hover:text-primary">
            {t.nav.home}
          </Link>
          <ChevronRight size={14} className="rtl:rotate-180" aria-hidden="true" />
          <Link href="/marketplace" className="transition hover:text-primary">
            {t.nav.marketplace}
          </Link>
          <ChevronRight size={14} className="rtl:rotate-180" aria-hidden="true" />
          <span className="font-medium text-text">{t.sell.breadcrumb}</span>
        </nav>

        <div className="mt-6">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-sm font-medium text-text-muted transition hover:text-primary"
          >
            <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
            {t.sell.backToMarketplace}
          </Link>
        </div>

        <header className="mt-5 max-w-3xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {t.sell.title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted sm:text-base">
            {t.sell.subtitle}
          </p>
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-text-soft">
            <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{t.sell.prototypeNote}</span>
          </p>
        </header>

        <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start xl:grid-cols-[minmax(0,1fr)_380px]">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="min-w-0 space-y-6"
          >
            <section className={sectionClass}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-text">
                    {t.sell.photos.title}
                    <span className="ms-1 text-danger" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only"> ({t.sell.required})</span>
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-text-muted">
                    {t.sell.photos.subtitle}
                  </p>
                </div>
                <Badge tone="muted">{MAX_SELL_IMAGES} max</Badge>
              </div>

              <div className="mt-5">
                <ImageUploader
                  images={draft.images}
                  error={errors.images}
                  onFilesSelected={addImages}
                  onRemove={removeImage}
                  onSetPrimary={setPrimaryImage}
                />
              </div>
            </section>

            <section className={sectionClass}>
              <h2 className="font-display text-lg font-semibold text-text">
                {t.sell.details.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.sell.details.subtitle}
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <SellField
                    id="sell-title"
                    label={t.sell.details.name}
                    requiredLabel={t.sell.required}
                    optionalLabel={t.sell.optional}
                    required
                    error={errors.title}
                  >
                    {({ id, describedBy, invalid }) => (
                      <input
                        id={id}
                        type="text"
                        value={draft.title}
                        maxLength={100}
                        required
                        placeholder={t.sell.details.namePlaceholder}
                        aria-describedby={describedBy}
                        aria-invalid={invalid}
                        onChange={(event) => updateText("title", event.target.value)}
                        className={`${controlClass} ${invalid ? "border-danger" : ""}`}
                      />
                    )}
                  </SellField>
                </div>

                <SellField
                  id="sell-category"
                  label={t.sell.details.category}
                  requiredLabel={t.sell.required}
                  optionalLabel={t.sell.optional}
                  required
                  error={errors.categoryId}
                >
                  {({ id, describedBy, invalid }) => (
                    <select
                      id={id}
                      value={draft.categoryId}
                      required
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      onChange={(event) => updateText("categoryId", event.target.value)}
                      className={`${controlClass} ${invalid ? "border-danger" : ""}`}
                    >
                      <option value="">{t.sell.details.categoryPlaceholder}</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name[locale]}
                        </option>
                      ))}
                    </select>
                  )}
                </SellField>

                <SellField
                  id="sell-condition"
                  label={t.sell.details.condition}
                  requiredLabel={t.sell.required}
                  optionalLabel={t.sell.optional}
                  required
                  error={errors.condition}
                >
                  {({ id, describedBy, invalid }) => (
                    <select
                      id={id}
                      value={draft.condition}
                      required
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      onChange={(event) =>
                        updateCondition(event.target.value as ProductCondition | "")
                      }
                      className={`${controlClass} ${invalid ? "border-danger" : ""}`}
                    >
                      <option value="">{t.sell.details.conditionPlaceholder}</option>
                      {PRODUCT_CONDITIONS.map((condition) => (
                        <option key={condition} value={condition}>
                          {t.product[condition]}
                        </option>
                      ))}
                    </select>
                  )}
                </SellField>

                <SellField
                  id="sell-brand"
                  label={t.sell.details.brand}
                  requiredLabel={t.sell.required}
                  optionalLabel={t.sell.optional}
                  optional
                >
                  {({ id, describedBy, invalid }) => (
                    <input
                      id={id}
                      type="text"
                      value={draft.brand}
                      maxLength={60}
                      placeholder={t.sell.details.brandPlaceholder}
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      onChange={(event) => updateText("brand", event.target.value)}
                      className={controlClass}
                    />
                  )}
                </SellField>

                <SellField
                  id="sell-size"
                  label={t.sell.details.size}
                  requiredLabel={t.sell.required}
                  optionalLabel={t.sell.optional}
                  optional
                  hint={t.sell.details.sizeHelp}
                >
                  {({ id, describedBy, invalid }) => (
                    <select
                      id={id}
                      value={draft.size}
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      onChange={(event) => updateText("size", event.target.value)}
                      className={controlClass}
                    >
                      <option value="">{t.sell.details.sizePlaceholder}</option>
                      {SIZE_OPTIONS.map((size) => (
                        <option key={size} value={size}>
                          {isSellSizeOption(size) && size === "one_size"
                            ? t.sell.details.sizeOneSize
                            : isSellSizeOption(size) && size === "not_applicable"
                              ? t.sell.details.sizeNotApplicable
                              : size}
                        </option>
                      ))}
                    </select>
                  )}
                </SellField>

                <SellField
                  id="sell-color"
                  label={t.sell.details.color}
                  requiredLabel={t.sell.required}
                  optionalLabel={t.sell.optional}
                  optional
                >
                  {({ id, describedBy, invalid }) => (
                    <input
                      id={id}
                      type="text"
                      value={draft.color}
                      maxLength={60}
                      placeholder={t.sell.details.colorPlaceholder}
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      onChange={(event) => updateText("color", event.target.value)}
                      className={controlClass}
                    />
                  )}
                </SellField>

                <SellField
                  id="sell-location"
                  label={t.sell.details.location}
                  requiredLabel={t.sell.required}
                  optionalLabel={t.sell.optional}
                  optional
                >
                  {({ id, describedBy, invalid }) => (
                    <input
                      id={id}
                      type="text"
                      value={draft.location}
                      maxLength={80}
                      placeholder={t.sell.details.locationPlaceholder}
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      onChange={(event) => updateText("location", event.target.value)}
                      className={controlClass}
                    />
                  )}
                </SellField>

                <div className="sm:col-span-2">
                  <SellField
                    id="sell-description"
                    label={t.sell.details.description}
                    requiredLabel={t.sell.required}
                    optionalLabel={t.sell.optional}
                    required
                    error={errors.description}
                  >
                    {({ id, describedBy, invalid }) => (
                      <textarea
                        id={id}
                        value={draft.description}
                        rows={6}
                        maxLength={1100}
                        required
                        placeholder={t.sell.details.descriptionPlaceholder}
                        aria-describedby={describedBy}
                        aria-invalid={invalid}
                        onChange={(event) => updateText("description", event.target.value)}
                        className={`${textareaClass} ${invalid ? "border-danger" : ""}`}
                      />
                    )}
                  </SellField>
                </div>
              </div>
            </section>

            <section className={sectionClass}>
              <h2 className="font-display text-lg font-semibold text-text">
                {t.sell.offer.title}
                <span className="ms-1 text-danger" aria-hidden="true">
                  *
                </span>
                <span className="sr-only"> ({t.sell.required})</span>
              </h2>

              <div className="mt-2">
                <ListingTypeCards
                  value={draft.listingType}
                  error={errors.listingType}
                  onChange={updateListingType}
                />
              </div>
            </section>

            <section className={sectionClass}>
              <h2 className="font-display text-lg font-semibold text-text">
                {t.sell.pricing.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.sell.pricing.subtitle}
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {needsPrice && (
                  <SellField
                    id="sell-price"
                    label={t.sell.pricing.price}
                    requiredLabel={t.sell.required}
                    optionalLabel={t.sell.optional}
                    required
                    hint={t.sell.pricing.djfHint}
                    error={errors.priceDJF}
                  >
                    {({ id, describedBy, invalid }) => (
                      <input
                        id={id}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={draft.priceDJF}
                        required
                        placeholder={t.sell.pricing.pricePlaceholder}
                        aria-describedby={describedBy}
                        aria-invalid={invalid}
                        onChange={(event) => updateText("priceDJF", event.target.value)}
                        className={`${controlClass} ${invalid ? "border-danger" : ""}`}
                      />
                    )}
                  </SellField>
                )}

                {needsExchange && (
                  <SellField
                    id="sell-exchange-value"
                    label={t.sell.pricing.exchangeValue}
                    requiredLabel={t.sell.required}
                    optionalLabel={t.sell.optional}
                    required
                    hint={t.sell.pricing.djfHint}
                    error={errors.exchangeValueDJF}
                  >
                    {({ id, describedBy, invalid }) => (
                      <input
                        id={id}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={draft.exchangeValueDJF}
                        required
                        placeholder={t.sell.pricing.exchangeValuePlaceholder}
                        aria-describedby={describedBy}
                        aria-invalid={invalid}
                        onChange={(event) =>
                          updateText("exchangeValueDJF", event.target.value)
                        }
                        className={`${controlClass} ${invalid ? "border-danger" : ""}`}
                      />
                    )}
                  </SellField>
                )}

                {needsExchange && (
                  <div className="sm:col-span-2">
                    <SellField
                      id="sell-exchange-preferences"
                      label={t.sell.pricing.exchangePreferences}
                      requiredLabel={t.sell.required}
                      optionalLabel={t.sell.optional}
                      optional
                    >
                      {({ id, describedBy, invalid }) => (
                        <textarea
                          id={id}
                          value={draft.exchangePreferences}
                          rows={3}
                          maxLength={300}
                          placeholder={t.sell.pricing.exchangePreferencesPlaceholder}
                          aria-describedby={describedBy}
                          aria-invalid={invalid}
                          onChange={(event) =>
                            updateText("exchangePreferences", event.target.value)
                          }
                          className={textareaClass}
                        />
                      )}
                    </SellField>
                  </div>
                )}
              </div>
            </section>

            <section className={sectionClass}>
              {hasSubmitted && errorFields.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl border border-danger/30 bg-danger/5 p-4 text-danger"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <AlertCircle size={17} aria-hidden="true" />
                    {t.sell.validation.summaryTitle}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 ps-5 text-xs">
                    {errorFields.map((field) => (
                      <li key={field}>{errors[field]}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-text-muted">
                  {t.sell.actions.note}
                </p>
                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  <Check size={17} aria-hidden="true" />
                  {t.sell.actions.submit}
                </Button>
              </div>
            </section>
          </form>

          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="card-base min-w-0 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base font-semibold text-text">
                  {t.sell.preview.title}
                </h2>
                <Badge tone="accent">{t.sell.preview.badge}</Badge>
              </div>
              <div className="mt-4 min-w-0">
                <ListingPreviewCard
                  draft={draft}
                  images={draft.images}
                  categoryName={categoryName}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showSuccess && <PublishSuccessDialog onClose={closeSuccess} />}
    </main>
  );
}
