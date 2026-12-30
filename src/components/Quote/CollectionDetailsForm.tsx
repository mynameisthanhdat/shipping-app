import React, { useMemo, useRef, useState } from 'react';
import {
  AUTHORITY_TO_LEAVE_LOCATIONS,
  getCollectionDateOptions,
} from '../../mocks/collectionOptions';
import {
  CarrierQuote,
  CollectionDetails,
  MAX_PACKAGE_IMAGES,
  PackageImage,
  PartyFieldName,
  PartyRole,
  PartySide,
} from '../../types/quote';
import DangerousGoodsNotice from './DangerousGoodsNotice';
import PartyFieldset from './PartyFieldset';
import { PARTY_ROLES, getPartyFields } from './collectionFields';
import {
  Checkbox,
  FieldError,
  LABEL_CLASS,
  Radio,
  RequiredMark,
  SECTION_TITLE,
  Select,
  TEXTAREA_CLASS,
} from '../ui/fields';

type SideErrors = Partial<Record<PartyFieldName, string>>;

type FormErrors = {
  dangerousGoodsAccepted?: string;
  productDescription?: string;
  collectionDate?: string;
  pickupInstructions?: string;
  deliveryInstructions?: string;
  packageImages?: string;
  collectFrom: SideErrors;
  deliveryTo: SideErrors;
};

const emptyErrors = (): FormErrors => ({ collectFrom: {}, deliveryTo: {} });

const validate = (details: CollectionDetails): FormErrors => {
  const errors = emptyErrors();

  if (!details.dangerousGoodsAccepted) {
    errors.dangerousGoodsAccepted =
      'You must confirm your shipment contains no dangerous goods.';
  }
  if (!details.productDescription.trim()) {
    errors.productDescription = 'Describe what you are sending.';
  }
  if (!details.collectionDate) errors.collectionDate = 'Choose a collection date.';
  if (!details.pickupInstructions.trim()) {
    errors.pickupInstructions = 'Please enter a pickup note.';
  }
  if (!details.deliveryInstructions.trim()) {
    errors.deliveryInstructions = 'Please enter a delivery note.';
  }
  if (details.packageImages.length === 0) {
    errors.packageImages = 'Please upload at least 1 package image.';
  } else if (details.packageImages.length > MAX_PACKAGE_IMAGES) {
    errors.packageImages = `You can upload a maximum of ${MAX_PACKAGE_IMAGES} images.`;
  }

  (['collectFrom', 'deliveryTo'] as PartySide[]).forEach((side) => {
    getPartyFields(details.role, side).forEach((field) => {
      if (!field.required || field.kind === 'collection-point') return;
      if (!details[side][field.name]?.trim()) errors[side][field.name] = 'Required.';
    });
  });

  return errors;
};

const hasErrors = (errors: FormErrors) =>
  Boolean(errors.dangerousGoodsAccepted) ||
  Boolean(errors.productDescription) ||
  Boolean(errors.collectionDate) ||
  Boolean(errors.pickupInstructions) ||
  Boolean(errors.deliveryInstructions) ||
  Boolean(errors.packageImages) ||
  Object.keys(errors.collectFrom).length > 0 ||
  Object.keys(errors.deliveryTo).length > 0;

/** Formats the chosen carrier's window, e.g. "2pm - 6pm". */
const formatPickupWindow = (quote?: CarrierQuote) => {
  if (!quote) return '';

  const label = (hour: number) =>
    `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'am' : 'pm'}`;

  return `${label(quote.collectionWindow[0])} - ${label(quote.collectionWindow[1])}`;
};

let imageSequence = 0;

const UploadIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-6 w-6 text-brand-deep"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

export type CollectionDetailsFormProps = {
  initialValue: CollectionDetails;
  /** Selected courier — supplies the read-only pickup window. */
  quote?: CarrierQuote;
  onBack: () => void;
  onSubmit: (value: CollectionDetails) => void;
};

const CollectionDetailsForm: React.FC<CollectionDetailsFormProps> = ({
  initialValue,
  quote,
  onBack,
  onSubmit,
}) => {
  const [details, setDetails] = useState<CollectionDetails>(initialValue);
  const [errors, setErrors] = useState<FormErrors>(emptyErrors);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dateOptions = useMemo(() => getCollectionDateOptions(), []);
  const pickupWindow = formatPickupWindow(quote);

  const patch = (changes: Partial<CollectionDetails>) =>
    setDetails((current) => ({ ...current, ...changes }));

  const patchSide = (side: PartySide, name: PartyFieldName, value: string) =>
    setDetails((current) => ({ ...current, [side]: { ...current[side], [name]: value } }));

  // Switching role swaps the field sets, so stale errors would point at fields
  // that no longer exist.
  const changeRole = (role: PartyRole) => {
    patch({ role });
    setErrors(emptyErrors());
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = '';

    if (selectedFiles.length === 0) return;

    const imageFiles = selectedFiles.filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length !== selectedFiles.length) {
      setErrors((current) => ({
        ...current,
        packageImages: 'Only image files (PNG, JPG, WEBP, etc.) are allowed.',
      }));
      if (imageFiles.length === 0) return;
    }

    const remainingSlots = MAX_PACKAGE_IMAGES - details.packageImages.length;
    if (remainingSlots <= 0) {
      setErrors((current) => ({
        ...current,
        packageImages: `You can upload a maximum of ${MAX_PACKAGE_IMAGES} images.`,
      }));
      return;
    }

    const acceptedFiles = imageFiles.slice(0, remainingSlots);
    const nextImages: PackageImage[] = acceptedFiles.map((file) => {
      imageSequence += 1;
      return {
        id: `pkg-img-${Date.now()}-${imageSequence}`,
        name: file.name,
        size: file.size,
        previewUrl: URL.createObjectURL(file),
        file,
      };
    });

    patch({ packageImages: [...details.packageImages, ...nextImages] });

    if (imageFiles.length > remainingSlots) {
      setErrors((current) => ({
        ...current,
        packageImages: `You can upload a maximum of ${MAX_PACKAGE_IMAGES} images.`,
      }));
    } else if (imageFiles.length === selectedFiles.length) {
      setErrors((current) => ({ ...current, packageImages: undefined }));
    }
  };

  const removeImage = (id: string) => {
    const target = details.packageImages.find((image) => image.id === id);
    if (target) URL.revokeObjectURL(target.previewUrl);

    patch({
      packageImages: details.packageImages.filter((image) => image.id !== id),
    });
    setErrors((current) => ({ ...current, packageImages: undefined }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(details);
    setErrors(found);

    if (!hasErrors(found)) onSubmit(details);
  };

  const isMaxImagesReached = details.packageImages.length >= MAX_PACKAGE_IMAGES;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="border-t border-black/10"></div>
      <DangerousGoodsNotice
        accepted={details.dangerousGoodsAccepted}
        onAcceptedChange={(dangerousGoodsAccepted) => patch({ dangerousGoodsAccepted })}
        error={errors.dangerousGoodsAccepted}
      />

      <div className="border-t border-black/10 pt-8">
        <label htmlFor="product-description" className="text-sm font-bold text-ink">
          Product description
          <RequiredMark />
        </label>
        <textarea
          id="product-description"
          value={details.productDescription}
          placeholder="Description of the product..."
          onChange={(event) => patch({ productDescription: event.target.value })}
          className={`${TEXTAREA_CLASS} mt-2`}
        />
        <FieldError message={errors.productDescription} />
      </div>

      <fieldset className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <legend className="float-left mr-8 text-sm font-bold text-ink">Are you?</legend>
        {PARTY_ROLES.map((role) => (
          <Radio
            key={role.id}
            label={role.label}
            name="party-role"
            value={role.id}
            checked={details.role === role.id}
            onChange={() => changeRole(role.id)}
          />
        ))}
      </fieldset>

      <div className="grid gap-10 md:grid-cols-2">
        <PartyFieldset
          title="Collect from"
          idPrefix="collect-from"
          fields={getPartyFields(details.role, 'collectFrom')}
          values={details.collectFrom}
          errors={errors.collectFrom}
          onChange={(name, value) => patchSide('collectFrom', name, value)}
        />
        <div className="md:border-l md:border-black/10 md:pl-10">
          <PartyFieldset
            title="Delivery to"
            idPrefix="delivery-to"
            fields={getPartyFields(details.role, 'deliveryTo')}
            values={details.deliveryTo}
            errors={errors.deliveryTo}
            onChange={(name, value) => patchSide('deliveryTo', name, value)}
          />
        </div>
      </div>

      <section className="border-t border-black/10 pt-8">
        <h2 className={SECTION_TITLE}>Collection date &amp; time</h2>

        <div className="mt-5 space-y-3 md:max-w-md">
          <div className="md:grid md:grid-cols-[190px_1fr] md:gap-4">
            <label
              htmlFor="collection-date"
              className="mb-1.5 block text-sm font-bold text-ink md:mb-0 md:self-center"
            >
              Date
              <RequiredMark />
            </label>
            <div>
              <Select
                id="collection-date"
                value={details.collectionDate}
                placeholderShown={!details.collectionDate}
                onChange={(event) => patch({ collectionDate: event.target.value })}
              >
                <option value="">Select a date</option>
                {dateOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
              <FieldError message={errors.collectionDate} />
            </div>
          </div>

          <div className="md:grid md:grid-cols-[190px_1fr] md:gap-4">
            <label
              htmlFor="pickup-window"
              className="mb-1.5 block text-sm font-bold text-ink md:mb-0 md:self-center"
            >
              Pickup time window
            </label>
            {/* Set by the carrier chosen in step 2, so it is display-only. */}
            <input
              id="pickup-window"
              type="text"
              value={pickupWindow}
              readOnly
              className="w-full cursor-default rounded-lg border border-black/10 bg-white px-4 py-3 text-sm text-ink"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-black/10 pt-8">
        <h2 className={SECTION_TITLE}>Special instructions</h2>

        <div className="mt-5 grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-bold text-ink">Pickup</h3>

            <Checkbox
              className="mt-3"
              label="Pickup from front door if unattended"
              checked={details.pickupFrontDoorIfUnattended}
              onChange={(event) =>
                patch({ pickupFrontDoorIfUnattended: event.target.checked })
              }
            />

            <label
              htmlFor="pickup-instructions"
              className={`${LABEL_CLASS} mt-4 font-bold normal-case text-ink`}
            >
              Note
              <RequiredMark />
            </label>
            <textarea
              id="pickup-instructions"
              value={details.pickupInstructions}
              placeholder="Please note..."
              onChange={(event) => patch({ pickupInstructions: event.target.value })}
              className={TEXTAREA_CLASS}
            />
            <FieldError message={errors.pickupInstructions} />
          </div>

          <div className="md:border-l md:border-black/10 md:pl-10">
            <h3 className="text-sm font-bold text-ink">Delivery</h3>

            <Checkbox
              className="mt-3"
              label="Authority to leave at"
              checked={details.authorityToLeave}
              onChange={(event) => patch({ authorityToLeave: event.target.checked })}
            />

            <div className="mt-3">
              <Select
                aria-label="Authority to leave location"
                value={details.authorityToLeaveLocation}
                placeholderShown={!details.authorityToLeaveLocation}
                disabled={!details.authorityToLeave}
                onChange={(event) => patch({ authorityToLeaveLocation: event.target.value })}
              >
                <option value="">Select a location</option>
                {AUTHORITY_TO_LEAVE_LOCATIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </div>

            <label
              htmlFor="delivery-instructions"
              className={`${LABEL_CLASS} mt-4 font-bold normal-case text-ink`}
            >
              Note
              <RequiredMark />
            </label>
            <textarea
              id="delivery-instructions"
              value={details.deliveryInstructions}
              placeholder="Please note..."
              onChange={(event) => patch({ deliveryInstructions: event.target.value })}
              className={TEXTAREA_CLASS}
            />
            <FieldError message={errors.deliveryInstructions} />
          </div>
        </div>

        <div className="mt-8 border-t border-black/10 pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="package-images" className="text-sm font-bold text-ink">
              Package images
              <RequiredMark />
            </label>
            <span className="text-xs font-medium text-muted">
              {`${details.packageImages.length}/${MAX_PACKAGE_IMAGES} images`}
            </span>
          </div>

          <p className="mt-1 text-xs text-muted">
            Upload clear photos of your packaged item(s). Maximum {MAX_PACKAGE_IMAGES} images.
          </p>

          <input
            ref={fileInputRef}
            id="package-images"
            type="file"
            accept="image/*"
            multiple
            disabled={isMaxImagesReached}
            onChange={handleImageSelect}
            className="sr-only"
          />

          <button
            type="button"
            disabled={isMaxImagesReached}
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-black/15 bg-brand-soft/30 px-4 py-6 text-center transition-colors hover:border-brand-dark hover:bg-brand-soft/60 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UploadIcon />
            <span className="text-sm font-semibold text-ink">
              {isMaxImagesReached
                ? `Maximum ${MAX_PACKAGE_IMAGES} images reached`
                : 'Click to upload package images'}
            </span>
            <span className="text-xs text-muted">PNG, JPG, WEBP up to 5 images</span>
          </button>

          <FieldError message={errors.packageImages} />

          {details.packageImages.length > 0 && (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {details.packageImages.map((image) => (
                <li
                  key={image.id}
                  className="group relative overflow-hidden rounded-lg border border-black/10 bg-white"
                >
                  <img
                    src={image.previewUrl}
                    alt={image.name}
                    className="h-28 w-full object-cover"
                  />
                  <p
                    title={image.name}
                    className="truncate px-2 py-1.5 text-xs text-muted"
                  >
                    {image.name}
                  </p>
                  <button
                    type="button"
                    aria-label={`Remove ${image.name}`}
                    onClick={() => removeImage(image.id)}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-xs font-bold text-white transition-colors hover:bg-danger"
                  >
                    &times;
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="flex items-center justify-between border-t border-black/10 pt-8">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md bg-muted-surface/40 px-6 py-2.5 text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:bg-muted-surface/70"
        >
          Back
        </button>
        <button
          type="submit"
          className="rounded-md bg-brand px-8 py-2.5 text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:bg-brand-hover"
        >
          Next
        </button>
      </div>
    </form>
  );
};

export default CollectionDetailsForm;
