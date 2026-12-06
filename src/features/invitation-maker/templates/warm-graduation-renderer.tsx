"use client";

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import type { CSSProperties } from "react";
import { MapPin, Phone } from "lucide-react";
import { cardStyleToCssVars } from "../config/card-style";
import { getCardFont } from "../config/card-fonts";
import type { TemplateRendererProps } from "../domain/types";
import { useMeasuredTextFit } from "../hooks/useMeasuredTextFit";
import { TEMPLATE_DEFINITIONS } from "./definitions";
import { readRangeOption } from "./options";
import { WARM_GRADUATION_COPY } from "./copy";

type WarmRendererStyle = CSSProperties & {
  "--card-shade-opacity": string;
  "--warm-photo-height": string;
  "--warm-body-inset": string;
  "--warm-shade-bottom": string;
};

export function WarmGraduationRenderer({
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
  const graduateFit = useMeasuredTextFit(graduateName, theme.titleFontId, {
    maxWidth: size.width * 0.84,
    maxFontSize: size.width * 0.077,
    minFontSize: size.width * 0.024,
    maxLines: 2,
  });
  const recipientFit = useMeasuredTextFit(recipientName, theme.titleFontId, {
    maxWidth: size.width * 0.84,
    maxFontSize: size.width * 0.074,
    minFontSize: size.width * 0.024,
    maxLines: 2,
  });
  const settings = photo?.settings;
  const blur = Math.min(20, Math.max(0, settings?.blur ?? 0));
  const seamSoftness = readRangeOption(
    TEMPLATE_DEFINITIONS["warm-graduation"],
    options,
    "seamSoftness",
  );
  const photoShade = readRangeOption(
    TEMPLATE_DEFINITIONS["warm-graduation"],
    options,
    "photoShade",
  );
  const fontClasses = `${getCardFont(theme.titleFontId).nextFont.variable} ${getCardFont(theme.bodyFontId).nextFont.variable}`;
  const rootStyle: WarmRendererStyle = {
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
    "--card-shade-opacity": String(photoShade / 100),
    "--warm-photo-height": "58%",
    "--warm-body-inset": "42%",
    "--warm-shade-bottom": "39%",
  };

  const bodyTop = size.height * 0.42;
  const fadeLength = (seamSoftness / 100) * bodyTop * 0.5;
  const cornerCover = size.width * 0.08;
  const fadeStyle: CSSProperties = {
    top: toCqw(bodyTop - fadeLength, size.width),
    height: toCqw(fadeLength + cornerCover, size.width),
    background: `linear-gradient(to bottom, transparent 0, var(--card-bg) ${toCqw(fadeLength, size.width)}, var(--card-bg) 100%)`,
  };

  return (
    <article
      ref={rootRef}
      className={`invitation-artboard ${photo ? "invitation-artboard-with-photo" : ""} ${fontClasses}`}
      data-template="warm-graduation"
      data-fit-ready={
        graduateFit.ready && recipientFit.ready ? "true" : "false"
      }
      data-title-font={theme.titleFontId}
      data-body-font={theme.bodyFontId}
      data-export={exportMode ? "true" : undefined}
      style={rootStyle}
      aria-label={WARM_GRADUATION_COPY.previewLabel(recipientName)}
    >
      {photo ? (
        <img
          src={photo.url}
          alt=""
          className="invitation-artboard-photo"
          style={{
            objectPosition: `${settings?.positionX ?? 50}% ${settings?.positionY ?? 45}%`,
            filter: `blur(${blur * 0.2}cqw)`,
            transform: `scale(${(settings?.zoom ?? 1) * (1 + blur / 100)})`,
          }}
        />
      ) : (
        <div className="invitation-artboard-default" aria-hidden="true" />
      )}

      {photo && seamSoftness > 0 && (
        <div
          className="invitation-artboard-photo-fade"
          style={fadeStyle}
          aria-hidden="true"
        />
      )}

      <div className="invitation-artboard-shade" aria-hidden="true" />

      <header className="invitation-header">
        <span className="invitation-kicker">{WARM_GRADUATION_COPY.kicker}</span>
        <h2
          className="invitation-graduate"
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
        {schoolName && <p className="invitation-school">{schoolName}</p>}
      </header>

      <div className="invitation-body">
        <span className="invitation-accent" aria-hidden="true" />
        <p className="invitation-body-kicker">
          {WARM_GRADUATION_COPY.eventKicker}
        </p>
        <p className="invitation-recipient-label">
          {WARM_GRADUATION_COPY.recipientLabel}
        </p>
        <p
          className="invitation-recipient"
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
        <p className="invitation-message">
          {WARM_GRADUATION_COPY.invitationMessage(graduateName)}
        </p>

        <div className="invitation-date-block">
          <span className="invitation-date-label">
            {WARM_GRADUATION_COPY.dateLabel}
          </span>
          <span className="invitation-date-value">{eventDate}</span>
        </div>

        {venue && (
          <div className="invitation-venue">
            <MapPin
              size="1em"
              aria-hidden="true"
              className="invitation-venue-icon"
            />
            <span className="invitation-venue-text">{venue}</span>
          </div>
        )}
        {contact && (
          <div className="invitation-contact">
            <Phone
              size="1em"
              aria-hidden="true"
              className="invitation-contact-icon"
            />
            <span className="invitation-contact-text">{contact}</span>
          </div>
        )}
      </div>
    </article>
  );
}

function toCqw(value: number, designWidth: number): string {
  return `${(value / designWidth) * 100}cqw`;
}
