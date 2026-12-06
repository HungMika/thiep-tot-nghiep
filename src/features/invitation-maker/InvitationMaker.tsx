"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  ArrowDownToLine,
  Check,
  Download,
  FileDown,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackgroundControls } from "./components/background-controls";
import { DesignControls } from "./components/design-controls";
import { EventDetailsForm } from "./components/event-details-form";
import { InvitationTemplate } from "./components/invitation-template";
import { RecipientListEditor } from "./components/recipient-list-editor";
import { TemplateOptionsPanel } from "./components/template-options-panel";
import { TemplatePicker } from "./components/template-picker";
import { DEFAULT_BACKGROUND_SETTINGS } from "./config/background-settings";
import { createDefaultCardStyle } from "./config/card-style";
import { INITIAL_RECIPIENT_ID, MAX_RECIPIENTS } from "./config/limits";
import { formatEventDate } from "./domain/format";
import { toViewModel } from "./domain/view-model";
import type {
  BackgroundSettings,
  CardStyle,
  EventDetails,
  InvitationProject,
  TemplateDefinition,
  TemplateOptionValue,
} from "./domain/types";
import {
  createAllTemplateOptionDefaults,
  createTemplateOptionDefaults,
  TEMPLATE_DEFINITIONS,
} from "./templates/definitions";
import { TEMPLATE_PLACEHOLDERS } from "./templates/copy";
import { useBackgroundAsset } from "./hooks/useBackgroundAsset";
import { useDownloads } from "./hooks/useDownloads";
import { useInvitationExport } from "./hooks/useInvitationExport";
import { useRecipients } from "./hooks/useRecipients";

const WORKFLOW_STEPS = [
  "event",
  "template",
  "photo",
  "recipients",
  "theme",
  "download",
] as const;
type WorkflowStep = (typeof WORKFLOW_STEPS)[number];

function getStepNumber(step: WorkflowStep): number {
  return WORKFLOW_STEPS.indexOf(step) + 1;
}

function createInitialProject(): InvitationProject {
  return {
    templateId: "warm-graduation",
    templateOptions: createAllTemplateOptionDefaults(),
    event: {
      graduateName: "",
      schoolName: "",
      venue: "",
      contact: "",
      eventDate: "",
    },
    backgroundSettings: { ...DEFAULT_BACKGROUND_SETTINGS },
    cardStyle: createDefaultCardStyle(),
    recipients: [{ id: INITIAL_RECIPIENT_ID, name: "" }],
  };
}

export default function InvitationMaker() {
  const [project, setProject] = useState(createInitialProject);
  const invitationExport = useInvitationExport();
  const {
    generated,
    failures,
    progress,
    isGenerating,
    validation,
    exportTarget,
    exportElementRef,
    clearGenerated,
    cancelGeneration,
    generate,
  } = invitationExport;
  const activeTemplate = TEMPLATE_DEFINITIONS[project.templateId];
  const activeTemplateOptions =
    project.templateOptions[activeTemplate.id] ??
    createTemplateOptionDefaults(activeTemplate);

  const updateProject = useCallback(
    (updater: (current: InvitationProject) => InvitationProject) => {
      clearGenerated();
      setProject(updater);
    },
    [clearGenerated],
  );

  const resetBackgroundSettings = useCallback(() => {
    updateProject((current) => ({
      ...current,
      backgroundSettings: { ...DEFAULT_BACKGROUND_SETTINGS },
    }));
  }, [updateProject]);
  const {
    asset: backgroundAsset,
    error: backgroundError,
    isProcessing: isProcessingImage,
    selectFile: selectBackground,
    remove: removeBackground,
  } = useBackgroundAsset({ onAssetChange: resetBackgroundSettings });

  const {
    selectedRecipient,
    selectedRecipientId,
    selectRecipient,
    addRecipient,
    updateRecipient,
    removeRecipient,
  } = useRecipients({ project, updateProject });
  const { isCreatingZip, zipProgress, downloadZip, downloadOne, downloadPdf } =
    useDownloads({
      generated,
      graduateName: project.event.graduateName,
      template: activeTemplate,
    });

  const selectedViewModel = toViewModel(project.event, selectedRecipient);

  useEffect(() => {
    if (!validation) return;

    const ids: string[] = [];
    if (validation.graduateName) ids.push("graduate-name");
    if (validation.eventDate) ids.push("event-date");
    if (validation.schoolName) ids.push("school-name");
    if (validation.venue) ids.push("event-venue");
    if (validation.contact) ids.push("event-contact");
    if (Object.values(validation.recipients).some(Boolean)) {
      const firstInvalidRecipient = project.recipients.find(
        (recipient) => validation.recipients[recipient.id],
      );
      if (firstInvalidRecipient)
        ids.push(`recipient-${firstInvalidRecipient.id}`);
    }

    const firstInvalidId = ids[0];
    if (!firstInvalidId) return;
    const element = document.getElementById(firstInvalidId);
    if (!(element instanceof HTMLElement)) return;
    element.scrollIntoView({ block: "center" });
    element.focus({ preventScroll: true });
  }, [validation, project.recipients]);

  function updateEvent<K extends keyof EventDetails>(
    field: K,
    value: EventDetails[K],
  ) {
    updateProject((current) => ({
      ...current,
      event: { ...current.event, [field]: value },
    }));
  }

  function updateBackgroundSettings(backgroundSettings: BackgroundSettings) {
    updateProject((current) => ({ ...current, backgroundSettings }));
  }

  function updateCardStyle(cardStyle: CardStyle) {
    updateProject((current) => ({ ...current, cardStyle }));
  }

  function selectTemplate(template: TemplateDefinition) {
    updateProject((current) => ({
      ...current,
      templateId: template.id,
      templateOptions: {
        ...current.templateOptions,
        [template.id]:
          current.templateOptions[template.id] ??
          createTemplateOptionDefaults(template),
      },
    }));
  }

  function updateTemplateOption(key: string, value: TemplateOptionValue) {
    updateProject((current) => ({
      ...current,
      templateOptions: {
        ...current.templateOptions,
        [activeTemplate.id]: {
          ...(current.templateOptions[activeTemplate.id] ??
            activeTemplateOptions),
          [key]: value,
        },
      },
    }));
  }

  function resetCardStyle() {
    updateCardStyle(createDefaultCardStyle());
  }

  function generateInvitations() {
    if (isGenerating || isProcessingImage) return;
    void generate(project, activeTemplate, backgroundAsset?.renderBlob);
  }
  return (
    <main className="maker-shell">
      <div className="mx-auto w-full max-w-360 px-4 pb-12 pt-6 sm:px-7 sm:pt-9 lg:px-10">
        <header className="mb-7 flex flex-col gap-5 border-b border-(--maker-border-header) pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-(--maker-border-paper) bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wide text-(--maker-text-accent)">
              <span className="h-2 w-2 rounded-full bg-(--maker-accent)" />{" "}
              THIỆP MỜI TỐT NGHIỆP
            </div>
            <h1 className="font-playfair text-3xl font-bold leading-tight tracking-tight text-(--maker-ink) sm:text-4xl">
              Một lời mời, một kỷ niệm riêng
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-(--maker-text-muted)">
              Tạo thiệp tốt nghiệp mang dấu ấn của bạn, cá nhân hóa tên từng
              khách mời và tải ảnh ngay trên thiết bị.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-(--maker-border-header) bg-white/70 px-3 py-2 text-xs text-(--maker-text-muted-deep) sm:self-auto">
            <ShieldCheck
              size={16}
              className="shrink-0 text-(--maker-success)"
            />
            Ảnh được xử lý ngay trong trình duyệt
          </div>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(330px,0.92fr)] lg:gap-7">
          <div className="space-y-4">
            <EventDetailsForm
              event={project.event}
              errors={validation}
              disabled={isGenerating}
              stepNumber={getStepNumber("event")}
              onChange={updateEvent}
            />

            <TemplatePicker
              templateId={project.templateId}
              optionsByTemplate={project.templateOptions}
              stepNumber={getStepNumber("template")}
              disabled={isGenerating}
              onSelect={selectTemplate}
            />

            <TemplateOptionsPanel
              template={activeTemplate}
              values={activeTemplateOptions}
              disabled={isGenerating}
              onChange={updateTemplateOption}
            />

            <BackgroundControls
              asset={backgroundAsset}
              settings={project.backgroundSettings}
              error={backgroundError}
              isProcessing={isProcessingImage}
              disabled={isGenerating}
              stepNumber={getStepNumber("photo")}
              onFile={selectBackground}
              onRemove={removeBackground}
              onSettingsChange={updateBackgroundSettings}
            />

            <RecipientListEditor
              recipients={project.recipients}
              selectedRecipientId={selectedRecipientId}
              errors={{
                recipients: validation?.recipients ?? {},
                recipientList: validation?.recipientList,
              }}
              disabled={isGenerating}
              stepNumber={getStepNumber("recipients")}
              onAdd={addRecipient}
              onChange={updateRecipient}
              onRemove={removeRecipient}
              onPreview={selectRecipient}
            />

            <DesignControls
              cardStyle={project.cardStyle}
              contrastPairs={activeTemplate.contrastPairs}
              disabled={isGenerating}
              stepNumber={getStepNumber("theme")}
              onChange={updateCardStyle}
              onReset={resetCardStyle}
            />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-5">
            <section className="maker-panel">
              <div className="maker-section-heading">
                <span className="maker-section-icon">
                  <Sparkles size={18} />
                </span>
                <div>
                  <p className="maker-eyebrow">BẢN XEM TRƯỚC</p>
                  <h2>Thiệp của bạn</h2>
                </div>
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-(--maker-text-muted-soft)">
                  <Check size={14} className="text-(--maker-success)" /> Mẫu{" "}
                  {activeTemplate.name}
                </span>
              </div>

              <div
                className="mx-auto w-full maker-card-shadow"
                style={{ maxWidth: activeTemplate.size.width }}
              >
                <InvitationTemplate
                  content={selectedViewModel}
                  template={activeTemplate}
                  templateOptions={activeTemplateOptions}
                  backgroundUrl={backgroundAsset?.objectUrl}
                  backgroundSettings={project.backgroundSettings}
                  cardStyle={project.cardStyle}
                />
              </div>

              <p className="mt-4 text-center text-xs leading-5 text-(--maker-text-muted-soft)">
                Đang xem thiệp dành cho{" "}
                <span className="font-semibold text-(--maker-ink-secondary)">
                  {selectedViewModel.recipientName}
                </span>
                {project.event.eventDate && (
                  <> · {formatEventDate(project.event.eventDate)}</>
                )}
              </p>
            </section>

            <section className="maker-panel">
              <div className="maker-section-heading mb-3">
                <span className="maker-section-icon">
                  <Download size={18} />
                </span>
                <div>
                  <p className="maker-eyebrow">
                    BƯỚC {getStepNumber("download")} · TẢI THIỆP
                  </p>
                  <h2>Tạo ảnh PNG và PDF</h2>
                </div>
              </div>

              <p className="mb-4 text-sm leading-6 text-(--maker-text-muted)">
                Tạo một ảnh cho mỗi người nhận, tối đa {MAX_RECIPIENTS} ảnh
                trong một lần. Tên trùng nhau vẫn được lưu riêng.
              </p>

              <Button
                type="button"
                className="maker-primary-button h-12 w-full text-sm cursor-p"
                onClick={generateInvitations}
                disabled={isGenerating || isProcessingImage}
              >
                {isGenerating ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Sparkles size={17} />
                )}
                {isGenerating
                  ? "Đang tạo thiệp…"
                  : `Tạo ${project.recipients.length} tấm thiệp`}
              </Button>

              {progress && (
                <div className="mt-4" aria-live="polite">
                  <div className="mb-2 flex items-center justify-between gap-3 text-xs text-(--maker-text-muted-deep)">
                    <span>
                      Đang tạo thiệp cho{" "}
                      {progress.name || TEMPLATE_PLACEHOLDERS.recipientName}…
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {progress.completed}/{progress.total}
                    </span>
                  </div>
                  <progress
                    className="maker-progress w-full"
                    max={progress.total}
                    value={progress.completed}
                    aria-label="Tiến độ tạo thiệp"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="maker-download-button mt-3"
                    onClick={cancelGeneration}
                  >
                    Hủy tạo
                  </Button>
                </div>
              )}

              {(generated.length > 0 || failures.length > 0) && (
                <div
                  className="mt-5 border-t border-(--maker-border-soft) pt-4"
                  aria-live="polite"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-(--maker-ink)">
                      Đã tạo {generated.length}/{project.recipients.length} ảnh
                    </p>
                    {generated.length > 0 && (
                      <Button
                        type="button"
                        className="maker-zip-button"
                        onClick={downloadZip}
                        disabled={isCreatingZip || isGenerating}
                      >
                        {isCreatingZip ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Archive size={15} />
                        )}
                        {isCreatingZip
                          ? `Đang nén ${Math.round(zipProgress)}%`
                          : "Tải tất cả (.zip)"}
                      </Button>
                    )}
                  </div>

                  {generated.length > 0 && (
                    <ul className="space-y-2">
                      {generated.map((invitation) => (
                        <li
                          key={invitation.recipientId}
                          className="flex items-center justify-between gap-3 rounded-xl bg-(--maker-surface-soft) px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-(--maker-ink)">
                              {invitation.recipientName}
                            </p>
                            <p className="truncate text-[0.68rem] text-(--maker-text-muted-light)">
                              {invitation.fileName}
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              className="maker-download-button"
                              onClick={() => downloadOne(invitation)}
                              disabled={isGenerating}
                            >
                              <ArrowDownToLine size={15} /> PNG
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="maker-download-button"
                              onClick={() => downloadPdf(invitation)}
                              disabled={isGenerating}
                            >
                              <FileDown size={15} /> PDF
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {failures.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {failures.map((failure) => (
                        <li
                          key={failure.recipientId}
                          className="rounded-xl border border-(--maker-border-danger) bg-(--maker-surface-danger) px-3 py-2.5 text-xs text-(--maker-text-danger)"
                        >
                          <span className="font-semibold">
                            {failure.recipientName ||
                              TEMPLATE_PLACEHOLDERS.recipientName}
                            :
                          </span>{" "}
                          {failure.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>

      {exportTarget && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-[-12000px] top-0"
        >
          <InvitationTemplate
            key={exportTarget.key}
            ref={exportElementRef}
            content={exportTarget.content}
            template={exportTarget.template}
            templateOptions={exportTarget.templateOptions}
            backgroundUrl={exportTarget.backgroundUrl}
            backgroundSettings={exportTarget.backgroundSettings}
            cardStyle={exportTarget.cardStyle}
            exportMode
          />
        </div>
      )}
    </main>
  );
}
