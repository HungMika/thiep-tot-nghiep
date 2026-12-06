"use client";

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import type { CSSProperties } from "react";
import { MapPin, Phone } from "lucide-react";
import { cardStyleToCssVars } from "../config/card-style";
import { getCardFont } from "../config/card-fonts";
import type { TemplateRendererProps } from "../domain/types";
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit";
import { TEMPLATE_DEFINITIONS } from "./definitions";
import { readRangeOption, readToggleOption } from "./options";
import { ARCH_FRAME_COPY } from "./copy";

type ArchStyle = CSSProperties & {
  "--arch-photo-shade": string;
};

export function ArchFrameRenderer({
  content,
  theme,
  photo,
  options,
  size,
  exportMode = false,
  rootRef,
}: TemplateRendererProps) {
  const { graduateName, recipientName, eventDate, schoolName, venue, contact } =
    content;
  const photoShade = readRangeOption(
    TEMPLATE_DEFINITIONS["arch-frame"],
    options,
    "photoShade",
  );
  const outlineOffset = readRangeOption(
    TEMPLATE_DEFINITIONS["arch-frame"],
    options,
    "outlineOffset",
  );
  const showOutline = readToggleOption(
    TEMPLATE_DEFINITIONS["arch-frame"],
    options,
    "showOutline",
  );
  const frameWidth = 286;
  const frameHeight = 306;
  const frameX = (size.width - frameWidth) / 2;
  const frameY = 50;
  const outerRadius = (frameWidth + outlineOffset * 2) / 2;
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: size.width * 0.82,
    maxFontSize: size.width * 0.077,
    minFontSize: size.width * 0.02,
    maxLines: 2,
  });
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: size.width * 0.78,
    maxFontSize: 28,
    minFontSize: size.width * 0.018,
    maxLines: 2,
  });
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`;
  const rootStyle: ArchStyle = {
    ...(exportMode
      ? {
          width: size.width,
          height: size.height,
          maxWidth: "none",
          border: "none",
          borderRadius: 0,
          boxShadow: "none",
        }
      : {
          width: "100%",
          maxWidth: size.width,
          aspectRatio: `${size.width}/${size.height}`,
        }),
    ...cardStyleToCssVars(theme),
    "--arch-photo-shade": String(photoShade / 100),
  };
  const photoPosition: CSSProperties = {
    left: toCqw(frameX, size.width),
    top: toCqw(frameY, size.width),
    width: toCqw(frameWidth, size.width),
    height: toCqw(frameHeight, size.width),
    borderRadius: `${toCqw(frameWidth / 2, size.width)} ${toCqw(frameWidth / 2, size.width)} 0 0 / ${toCqw(frameWidth / 2, size.width)} ${toCqw(frameWidth / 2, size.width)} 0 0`,
  };
  const outlinePosition: CSSProperties = {
    left: toCqw(frameX - outlineOffset, size.width),
    top: toCqw(frameY - outlineOffset, size.width),
    width: toCqw(frameWidth + outlineOffset * 2, size.width),
    height: toCqw(frameHeight + outlineOffset * 2, size.width),
    borderWidth: toCqw(1, size.width),
    borderRadius: `${toCqw(outerRadius, size.width)} ${toCqw(outerRadius, size.width)} 0 0 / ${toCqw(outerRadius, size.width)} ${toCqw(outerRadius, size.width)} 0 0`,
  };

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard arch-frame-artboard ${fontClasses}`}
      data-template="arch-frame"
      data-fit-ready={
        graduateFit.ready && recipientFit.ready ? "true" : "false"
      }
      data-title-font={theme.titleFontId}
      data-body-font={theme.bodyFontId}
      data-export={exportMode ? "true" : undefined}
      style={rootStyle}
      aria-label={ARCH_FRAME_COPY.previewLabel(recipientName)}
    >
      <span className="arch-frame-kicker">{ARCH_FRAME_COPY.kicker}</span>
      <div className="arch-frame-photo-wrap" style={photoPosition}>
        {photo ? (
          <img
            src={photo.url}
            alt=""
            className="arch-frame-photo"
            style={{
              objectPosition: `${photo.settings.positionX}% ${photo.settings.positionY}%`,
              filter: `blur(${Math.max(0, Math.min(20, photo.settings.blur)) * 0.2}cqw)`,
              transform: `scale(${photo.settings.zoom * (1 + Math.max(0, Math.min(20, photo.settings.blur)) / 100)})`,
            }}
          />
        ) : (
          <div className="arch-frame-photo-default" aria-hidden="true" />
        )}
      </div>
      <div
        className="arch-frame-photo-shade"
        style={photoPosition}
        aria-hidden="true"
      />
      {showOutline && (
        <div
          className="arch-frame-outline"
          style={outlinePosition}
          aria-hidden="true"
        />
      )}

      <header
        className="arch-frame-header"
        style={{
          left: toCqw(frameX + 16, size.width),
          right: toCqw(frameX + 16, size.width),
          bottom: toCqw(size.height - frameY - frameHeight + 12, size.width),
        }}
      >
        <h2
          className="arch-frame-graduate"
          aria-label={graduateName}
          style={{
            fontSize: `${(graduateFit.fontSize / size.width) * 100}cqw`,
          }}
        >
          {graduateFit.lines.map((line, index) => (
            <span className="block" key={`${index}-${line}`}>
              {line}
            </span>
          ))}
        </h2>
        {schoolName && <p className="arch-frame-school">{schoolName}</p>}
      </header>

      <section
        className="arch-frame-info"
        aria-label={ARCH_FRAME_COPY.eventKicker}
      >
        <span className="arch-frame-event-kicker">
          {ARCH_FRAME_COPY.eventKicker}
        </span>
        <span className="arch-frame-accent" aria-hidden="true" />
        <p className="arch-frame-recipient-label">
          {ARCH_FRAME_COPY.recipientLabel}
        </p>
        <p
          className="arch-frame-recipient"
          aria-label={recipientName}
          style={{
            fontSize: `${(recipientFit.fontSize / size.width) * 100}cqw`,
          }}
        >
          {recipientFit.lines.map((line, index) => (
            <span className="block" key={`${index}-${line}`}>
              {line}
            </span>
          ))}
        </p>
        <p className="arch-frame-message">
          {ARCH_FRAME_COPY.invitationMessage(graduateName)}
        </p>
        <div className="arch-frame-date">
          <span>{ARCH_FRAME_COPY.dateLabel}</span>
          <strong>{eventDate}</strong>
        </div>
        {venue && (
          <div className="arch-frame-detail">
            <MapPin size="1em" aria-hidden="true" />
            <span>{venue}</span>
          </div>
        )}
        {contact && (
          <div className="arch-frame-detail">
            <Phone size="1em" aria-hidden="true" />
            <span>{contact}</span>
          </div>
        )}
      </section>
    </article>
  );
}

function toCqw(value: number, designWidth: number): string {
  return `${(value / designWidth) * 100}cqw`;
}
